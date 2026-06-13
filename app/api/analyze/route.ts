import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { connectMongo } from "@/lib/mongodb";
import Resume from "@/models/Resume";
import Analysis from "@/models/Analysis";
import { analyzeSchema } from "@/lib/validators";
import { openaiClient, getMockAnalysis } from "@/lib/openai";

export async function POST(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const body = await request.json();
  const parseResult = analyzeSchema.safeParse(body);
  if (!parseResult.success) {
    return NextResponse.json({ error: parseResult.error.flatten() }, { status: 400 });
  }

  await connectMongo();
  const resume = await Resume.findOne({ _id: parseResult.data.resumeId, userId: session.user.id });
  if (!resume) {
    return NextResponse.json({ error: "Resume not found." }, { status: 404 });
  }

  resume.status = "analyzing";
  await resume.save();

  const promptText = resume.extractedText.slice(0, 6000);

  let analysisData;
  if (!openaiClient) {
    analysisData = getMockAnalysis(promptText);
  } else {
    try {
      const response = await openaiClient.chat.completions.create({
        model: "gpt-4o-mini",
        temperature: 0.3,
        messages: [
          {
            role: "system",
            content: "You are a resume analysis assistant that returns JSON exactly matching the requested schema.",
          },
          {
            role: "user",
            content: `Analyze the following resume text and respond with JSON containing overallScore, atsScore, summary, experienceLevel, strengths, weaknesses, suggestions, skills, recommendedRoles, keywordsFound, keywordsMissing. Resume text:\n\n${promptText}`,
          },
        ],
      });

      const message = response.choices?.[0]?.message?.content || "";
      analysisData = JSON.parse(message);
    } catch (error) {
      resume.status = "failed";
      await resume.save();
      return NextResponse.json({ error: "OpenAI analysis failed." }, { status: 502 });
    }
  }

  const analysis = await Analysis.findOneAndUpdate(
    { resumeId: resume._id },
    {
      resumeId: resume._id,
      userId: session.user.id,
      overallScore: analysisData.overallScore,
      atsScore: analysisData.atsScore,
      summary: analysisData.summary,
      experienceLevel: analysisData.experienceLevel,
      strengths: analysisData.strengths || [],
      weaknesses: analysisData.weaknesses || [],
      suggestions: analysisData.suggestions || [],
      skills: analysisData.skills || [],
      recommendedRoles: analysisData.recommendedRoles || [],
      keywordsFound: analysisData.keywordsFound || [],
      keywordsMissing: analysisData.keywordsMissing || [],
    },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );

  resume.status = "completed";
  await resume.save();

  return NextResponse.json({ analysisId: analysis._id.toString(), analysis });
}
