import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { connectMongo } from "@/lib/mongodb";
import Resume from "@/models/Resume";
import Analysis from "@/models/Analysis";
import { resumeIdParamsSchema } from "@/lib/validators";
import Link from "next/link";

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function AnalysisPage({ params }: PageProps) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return null;

  const resolvedParams = await params;
  const parseResult = resumeIdParamsSchema.safeParse(resolvedParams);
  if (!parseResult.success) return null;

  await connectMongo();
  const resume = (await Resume.findOne({ _id: parseResult.data.id, userId: session.user.id }).lean()) as {
    _id: { toString(): string };
    originalName: string;
  } | null;
  if (!resume) {
    return <p className="text-slate-300">Resume not found.</p>;
  }

  const analysis = (await Analysis.findOne({ resumeId: resume._id }).lean()) as {
    overallScore: number;
    atsScore: number;
    experienceLevel: string;
    summary: string;
    recommendedRoles: string[];
    strengths: string[];
    weaknesses: string[];
    suggestions: string[];
    skills: { name: string; score: number }[];
    keywordsFound: string[];
    keywordsMissing: string[];
  } | null;
  if (!analysis) {
    return <p className="text-slate-300">Analysis not available yet.</p>;
  }

  return (
    <div className="w-full space-y-8">
      {/* Header */}
      <div className="rounded-3xl bg-gradient-to-r from-cyan-600 to-blue-600 p-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-3xl font-bold text-white">Resume Analysis</h1>
            <p className="mt-2 text-cyan-100">{resume.originalName}</p>
          </div>
          <Link href="/history" className="text-sm font-semibold text-cyan-100 hover:text-white transition">
            ← Back to History
          </Link>
        </div>
      </div>

      {/* Main Scores */}
      <section className="grid gap-4 lg:grid-cols-3">
        <div className="rounded-3xl bg-slate-800 p-6 shadow-lg">
          <p className="text-sm uppercase tracking-[0.25em] text-slate-400">Overall Score</p>
          <p className="mt-4 text-5xl font-bold text-cyan-400">{analysis.overallScore}</p>
          <div className="mt-4 h-2 w-full bg-slate-700 rounded-full overflow-hidden">
            <div className="h-2 bg-cyan-500 rounded-full" style={{ width: `${analysis.overallScore}%` }} />
          </div>
        </div>
        <div className="rounded-3xl bg-slate-800 p-6 shadow-lg">
          <p className="text-sm uppercase tracking-[0.25em] text-slate-400">ATS Score</p>
          <p className="mt-4 text-5xl font-bold text-green-400">{analysis.atsScore}</p>
          <div className="mt-4 h-2 w-full bg-slate-700 rounded-full overflow-hidden">
            <div className="h-2 bg-green-500 rounded-full" style={{ width: `${analysis.atsScore}%` }} />
          </div>
        </div>
        <div className="rounded-3xl bg-slate-800 p-6 shadow-lg">
          <p className="text-sm uppercase tracking-[0.25em] text-slate-400">Experience Level</p>
          <p className="mt-4 text-3xl font-bold text-yellow-400 capitalize">{analysis.experienceLevel}</p>
        </div>
      </section>

      {/* Summary & Roles */}
      <section className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-3xl bg-slate-800 p-6 shadow-lg">
          <h2 className="text-xl font-semibold text-white">📋 Professional Summary</h2>
          <p className="mt-4 text-slate-300 leading-relaxed">{analysis.summary}</p>
        </div>
        <div className="rounded-3xl bg-slate-800 p-6 shadow-lg">
          <h2 className="text-xl font-semibold text-white">🎯 Recommended Roles</h2>
          <div className="mt-4 space-y-2">
            {analysis.recommendedRoles.map((role) => (
              <p key={role} className="rounded-2xl bg-slate-900 px-4 py-3 text-slate-200">
                ✓ {role}
              </p>
            ))}
          </div>
        </div>
      </section>

      {/* Strengths, Weaknesses, Suggestions */}
      <section className="grid gap-4 lg:grid-cols-3">
        <div className="rounded-3xl bg-slate-800 p-6 shadow-lg">
          <h3 className="text-lg font-semibold text-white">💪 Strengths</h3>
          <ul className="mt-4 space-y-2 text-slate-300">
            {analysis.strengths.map((item) => (
              <li key={item} className="flex gap-2">
                <span className="text-green-400">✓</span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="rounded-3xl bg-slate-800 p-6 shadow-lg">
          <h3 className="text-lg font-semibold text-white">⚠️ Weaknesses</h3>
          <ul className="mt-4 space-y-2 text-slate-300">
            {analysis.weaknesses.map((item) => (
              <li key={item} className="flex gap-2">
                <span className="text-red-400">✗</span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="rounded-3xl bg-slate-800 p-6 shadow-lg">
          <h3 className="text-lg font-semibold text-white">💡 Suggestions</h3>
          <ul className="mt-4 space-y-2 text-slate-300">
            {analysis.suggestions.map((item) => (
              <li key={item} className="flex gap-2">
                <span className="text-blue-400">→</span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Skills & Keywords */}
      <section className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-3xl bg-slate-800 p-6 shadow-lg">
          <h3 className="text-lg font-semibold text-white">🔧 Skills Analysis</h3>
          <div className="mt-4 space-y-4">
            {analysis.skills.map((skill) => (
              <div key={skill.name}>
                <div className="flex items-center justify-between text-sm text-slate-200">
                  <span className="font-medium">{skill.name}</span>
                  <span className="text-cyan-400 font-semibold">{skill.score}%</span>
                </div>
                <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-700">
                  <div className="h-2 rounded-full bg-cyan-500 transition-all" style={{ width: `${skill.score}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="grid gap-4">
          <div className="rounded-3xl bg-slate-800 p-6 shadow-lg">
            <h3 className="text-lg font-semibold text-white">✅ Keywords Found</h3>
            <div className="mt-4 flex flex-wrap gap-2">
              {analysis.keywordsFound.length > 0 ? (
                analysis.keywordsFound.map((keyword) => (
                  <span key={keyword} className="rounded-full bg-emerald-600/30 px-3 py-2 text-sm text-emerald-200">
                    {keyword}
                  </span>
                ))
              ) : (
                <p className="text-slate-400 text-sm">No keywords found</p>
              )}
            </div>
          </div>
          <div className="rounded-3xl bg-slate-800 p-6 shadow-lg">
            <h3 className="text-lg font-semibold text-white">❌ Keywords Missing</h3>
            <div className="mt-4 flex flex-wrap gap-2">
              {analysis.keywordsMissing.length > 0 ? (
                analysis.keywordsMissing.map((keyword) => (
                  <span key={keyword} className="rounded-full bg-rose-600/30 px-3 py-2 text-sm text-rose-200">
                    {keyword}
                  </span>
                ))
              ) : (
                <p className="text-slate-400 text-sm">No keywords missing</p>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
