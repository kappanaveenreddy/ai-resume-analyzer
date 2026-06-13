import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { connectMongo } from "@/lib/mongodb";
import Resume from "@/models/Resume";
import Analysis from "@/models/Analysis";

export async function GET(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  await connectMongo();
  const resumes = (await Resume.find({ userId: session.user.id }).sort({ createdAt: -1 }).lean()) as Array<{
    _id: { toString(): string };
    originalName: string;
    fileSize: number;
    extractedText: string;
    status: string;
    createdAt: Date;
    updatedAt: Date;
  }>;
  const resumeIds = resumes.map((resume) => resume._id);
  const analyses = (await Analysis.find({ resumeId: { $in: resumeIds } }).lean()) as Array<{
    resumeId: { toString(): string };
  }>;
  const analysisByResume = new Map(analyses.map((analysis) => [analysis.resumeId.toString(), analysis]));

  const results = resumes.map((resume) => ({
    ...resume,
    id: resume._id.toString(),
    analysis: analysisByResume.get(resume._id.toString()) || null,
  }));

  return NextResponse.json({ resumes: results });
}
