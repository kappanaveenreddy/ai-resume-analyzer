import OpenAI from "openai";

export const openaiClient = process.env.OPENAI_API_KEY
  ? new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
  : null;

export function getMockAnalysis(text: string) {
  const normalized = text.slice(0, 300).replace(/\s+/g, " ");
  return {
    overallScore: 78,
    atsScore: 71,
    summary: `Resume text preview: ${normalized}`,
    experienceLevel: "Mid-Level",
    strengths: ["Clear professional summary", "Relevant skills section", "Strong action verbs"],
    weaknesses: ["Needs more quantified achievements", "Formatting can be tighter"],
    suggestions: [
      "Add metrics to work achievements.",
      "Include a concise technical summary at the top.",
      "Use consistent date formatting.",
    ],
    skills: [
      { name: "Communication", score: 86 },
      { name: "Problem Solving", score: 82 },
      { name: "Project Management", score: 74 },
    ],
    recommendedRoles: ["Product Analyst", "Operations Specialist", "Business Consultant"],
    keywordsFound: ["Resume", "Skills", "Experience"],
    keywordsMissing: ["Leadership", "AWS", "Machine Learning"],
  };
}
