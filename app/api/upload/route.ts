import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { connectMongo } from "@/lib/mongodb";
import Resume from "@/models/Resume";
import { extractText, getDocumentProxy } from "unpdf";
import mammoth from "mammoth";
import { ObjectId } from "mongodb";

const MAX_BYTES = 5 * 1024 * 1024;

export const runtime = "nodejs";

export async function POST(request: Request) {
  // Dev helper: allow bypassing auth locally by sending header `x-dev-bypass-auth: true`
  const bypass = request.headers.get("x-dev-bypass-auth") === "true" && process.env.NODE_ENV !== "production";
  const session = bypass ? { user: { id: new ObjectId().toHexString(), email: "dev@example.com" } } : await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const contentType = request.headers.get("content-type") || "";
  if (!contentType.includes("multipart/form-data")) {
    return NextResponse.json({ error: "Invalid content type." }, { status: 400 });
  }

  const formData = await request.formData();
  const file = formData.get("resume");
  if (!file || !(file instanceof File)) {
    return NextResponse.json({ error: "No file uploaded." }, { status: 400 });
  }

  if (file.size > MAX_BYTES) {
    return NextResponse.json({ error: "File size must be 5 MB or smaller." }, { status: 400 });
  }

  const acceptedMIMEs = [
    "application/pdf",
    "application/msword",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    // sometimes browsers provide empty mime for local files; we'll also check extension
  ];

  const nameLower = (file.name || "").toLowerCase();
  const hasPdfExt = nameLower.endsWith(".pdf");
  const hasDocxExt = nameLower.endsWith(".docx") || nameLower.endsWith(".doc");

  if (!acceptedMIMEs.includes(file.type) && !hasPdfExt && !hasDocxExt) {
    return NextResponse.json({ error: "Only PDF and DOC/DOCX files are accepted." }, { status: 400 });
  }

  const fileBuffer = Buffer.from(await file.arrayBuffer());
  let extractedText = "";

  if (file.type === "application/pdf" || hasPdfExt) {
    try {
      // unpdf requires Uint8Array, not Buffer
      const uint8Array = new Uint8Array(fileBuffer);
      const doc = await getDocumentProxy(uint8Array);
      const extractResult = await extractText(doc, { mergePages: true });
      // `extractText` returns { totalPages, text } when mergePages:true
      extractedText = typeof extractResult === "string" ? extractResult : (extractResult as any).text || "";
      if (!extractedText && (extractResult as any).textArray) {
        // fallback: join pages
        extractedText = (extractResult as any).textArray.join('\n\n');
      }
    } catch (error) {
      console.error("PDF extraction error:", error);
      return NextResponse.json({ error: "Unable to extract text from PDF.", detail: String(error) }, { status: 422 });
    }
  } else if (file.type === "application/vnd.openxmlformats-officedocument.wordprocessingml.document" || hasDocxExt || file.type === "application/msword") {
    try {
      const result = await mammoth.extractRawText({ buffer: fileBuffer });
      extractedText = String(result?.value || "").trim();
    } catch (error) {
      console.error("DOCX extraction error:", error);
      return NextResponse.json({ error: "Unable to extract text from DOC/DOCX.", detail: String(error) }, { status: 422 });
    }
  }

  if (!extractedText) {
    return NextResponse.json({ error: "Uploaded file does not contain extractable text." }, { status: 422 });
  }

  await connectMongo();

  const resume = await Resume.create({
    userId: session.user.id,
    fileName: `${Date.now()}-${file.name}`,
    originalName: file.name,
    fileSize: file.size,
    extractedText,
    status: "pending",
  });

  return NextResponse.json({ resumeId: resume._id.toString() });
}
