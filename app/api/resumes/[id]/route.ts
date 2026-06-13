import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { connectMongo } from "@/lib/mongodb";
import Resume from "@/models/Resume";
import Analysis from "@/models/Analysis";
import { resumeIdParamsSchema } from "@/lib/validators";

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const params = await context.params;
  const parseResult = resumeIdParamsSchema.safeParse(params);
  if (!parseResult.success) {
    return NextResponse.json({ error: "Invalid resume ID." }, { status: 400 });
  }

  await connectMongo();
  const resume = await Resume.findOne({ _id: parseResult.data.id, userId: session.user.id });
  if (!resume) {
    return NextResponse.json({ error: "Resume not found." }, { status: 404 });
  }

  await Analysis.deleteOne({ resumeId: resume._id });
  await Resume.deleteOne({ _id: resume._id });

  return NextResponse.json({ success: true });
}
