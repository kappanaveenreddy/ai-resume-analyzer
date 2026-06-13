import Link from "next/link";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { connectMongo } from "@/lib/mongodb";
import Resume from "@/models/Resume";
import Analysis from "@/models/Analysis";

export default async function HistoryPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return null;

  await connectMongo();
  const resumes = (await Resume.find({ userId: session.user.id }).sort({ createdAt: -1 }).lean()) as Array<{
    _id: { toString(): string };
    originalName: string;
    status: string;
  }>;
  const analyses = (await Analysis.find({ resumeId: { $in: resumes.map((resume) => resume._id) } }).lean()) as Array<{
    resumeId: { toString(): string };
    overallScore: number;
    atsScore: number;
    experienceLevel: string;
  }>;
  const analysisMap = new Map(analyses.map((item) => [item.resumeId.toString(), item]));

  return (
    <div className="w-full space-y-8">
      {/* Header */}
      <div className="rounded-3xl bg-gradient-to-r from-cyan-600 to-blue-600 p-8">
        <h1 className="text-3xl font-bold text-white">Upload History</h1>
        <p className="mt-2 text-cyan-100">Review all your uploaded resumes and their analysis results</p>
      </div>

      {/* Resumes List */}
      <section className="space-y-4">
        {resumes.length === 0 ? (
          <div className="rounded-3xl bg-slate-800 p-8 text-center shadow-lg">
            <p className="text-slate-400 text-lg">No resumes uploaded yet.</p>
            <Link href="/upload" className="mt-4 inline-block text-cyan-400 hover:text-cyan-300 font-semibold">
              Upload your first resume →
            </Link>
          </div>
        ) : (
          resumes.map((resume) => {
            const analysis = analysisMap.get(resume._id.toString());
            return (
              <div
                key={resume._id.toString()}
                className="rounded-3xl bg-slate-800 p-6 shadow-lg hover:bg-slate-750 transition"
              >
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                  {/* Resume Info */}
                  <div className="flex-1">
                    <div className="flex items-center gap-3">
                      <span className="text-2xl">📄</span>
                      <div>
                        <p className="font-semibold text-white text-lg break-all">{resume.originalName}</p>
                        <p className="text-sm text-slate-400 mt-1">
                          Status:{" "}
                          <span
                            className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${
                              resume.status === "completed"
                                ? "bg-green-900 text-green-200"
                                : resume.status === "pending"
                                ? "bg-yellow-900 text-yellow-200"
                                : "bg-slate-700 text-slate-300"
                            }`}
                          >
                            {resume.status}
                          </span>
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Action Button */}
                  <Link
                    href={`/analysis/${resume._id.toString()}`}
                    className="rounded-full bg-cyan-500 px-6 py-3 text-sm font-semibold text-slate-950 transition hover:bg-cyan-400 whitespace-nowrap"
                  >
                    View Analysis →
                  </Link>
                </div>

                {/* Analysis Scores */}
                {analysis ? (
                  <div className="mt-6 grid gap-3 sm:grid-cols-3">
                    <div className="rounded-2xl bg-slate-900 p-4">
                      <p className="text-xs uppercase tracking-[0.15em] text-slate-400">Overall Score</p>
                      <p className="mt-3 text-3xl font-bold text-cyan-400">{analysis.overallScore}</p>
                    </div>
                    <div className="rounded-2xl bg-slate-900 p-4">
                      <p className="text-xs uppercase tracking-[0.15em] text-slate-400">ATS Score</p>
                      <p className="mt-3 text-3xl font-bold text-green-400">{analysis.atsScore}</p>
                    </div>
                    <div className="rounded-2xl bg-slate-900 p-4">
                      <p className="text-xs uppercase tracking-[0.15em] text-slate-400">Experience Level</p>
                      <p className="mt-3 text-xl font-semibold text-yellow-400 capitalize">{analysis.experienceLevel}</p>
                    </div>
                  </div>
                ) : (
                  <div className="mt-4 rounded-2xl bg-slate-900 p-4 text-center">
                    <p className="text-slate-400 text-sm">Analysis in progress...</p>
                  </div>
                )}
              </div>
            );
          })
        )}
      </section>
    </div>
  );
}
