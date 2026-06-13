import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { connectMongo } from "@/lib/mongodb";
import Resume from "@/models/Resume";
import Analysis from "@/models/Analysis";
import Link from "next/link";

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return null;
  }

  await connectMongo();
  const resumes = (await Resume.find({ userId: session.user.id }).sort({ createdAt: -1 }).lean()) as Array<{
    _id: { toString(): string };
    originalName: string;
    status: string;
    createdAt: Date;
  }>;
  const analysis = (await Analysis.find({ userId: session.user.id }).lean()) as Array<{
    overallScore: number;
  }>;

  const total = resumes.length;
  const completed = analysis.length;
  const pending = total - completed;
  const averageScore = analysis.length
    ? Math.round(analysis.reduce((sum, item) => sum + item.overallScore, 0) / analysis.length)
    : 0;
  const bestScore = analysis.length ? Math.max(...analysis.map((item) => item.overallScore)) : 0;

  return (
    <div className="space-y-8 w-full">
      {/* Header */}
      <div className="rounded-3xl bg-gradient-to-r from-cyan-600 to-blue-600 p-8">
        <h1 className="text-3xl font-bold text-white">Welcome back!</h1>
        <p className="mt-2 text-cyan-100">Manage and analyze your resumes with AI-powered insights</p>
      </div>

      {/* Stats Grid */}
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-3xl bg-slate-800 p-6 shadow-lg">
          <p className="text-sm uppercase tracking-[0.25em] text-slate-400">Total Resumes</p>
          <p className="mt-4 text-4xl font-bold text-white">{total}</p>
          <p className="mt-2 text-xs text-slate-500">All uploads</p>
        </div>
        <div className="rounded-3xl bg-slate-800 p-6 shadow-lg">
          <p className="text-sm uppercase tracking-[0.25em] text-slate-400">Completed</p>
          <p className="mt-4 text-4xl font-bold text-green-400">{completed}</p>
          <p className="mt-2 text-xs text-slate-500">Analyzed</p>
        </div>
        <div className="rounded-3xl bg-slate-800 p-6 shadow-lg">
          <p className="text-sm uppercase tracking-[0.25em] text-slate-400">Pending</p>
          <p className="mt-4 text-4xl font-bold text-yellow-400">{pending}</p>
          <p className="mt-2 text-xs text-slate-500">In progress</p>
        </div>
        <div className="rounded-3xl bg-slate-800 p-6 shadow-lg">
          <p className="text-sm uppercase tracking-[0.25em] text-slate-400">Avg Score</p>
          <p className="mt-4 text-4xl font-bold text-cyan-400">{averageScore}</p>
          <p className="mt-2 text-xs text-slate-500">Best: {bestScore}</p>
        </div>
      </section>

      {/* Quick Actions */}
      <section className="rounded-3xl bg-slate-800 p-6 shadow-lg">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm uppercase tracking-[0.25em] text-slate-400">Quick Actions</p>
            <h2 className="mt-2 text-2xl font-semibold text-white">Ready to analyze a resume?</h2>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/upload"
              className="rounded-full bg-cyan-500 px-6 py-3 text-sm font-semibold text-slate-950 transition hover:bg-cyan-400 shadow-lg"
            >
              📤 Upload Resume
            </Link>
            <Link
              href="/history"
              className="rounded-full border-2 border-slate-600 px-6 py-3 text-sm font-semibold text-slate-200 transition hover:border-slate-400 hover:bg-slate-700"
            >
              📜 View History
            </Link>
          </div>
        </div>
      </section>

      {/* Recent Uploads */}
      <section className="rounded-3xl bg-slate-800 p-6 shadow-lg">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-2xl font-semibold text-white">Recent Uploads</h3>
          {resumes.length > 3 && (
            <Link href="/history" className="text-sm font-semibold text-cyan-400 hover:text-cyan-300">
              View all →
            </Link>
          )}
        </div>
        <div className="space-y-3">
          {resumes.length === 0 ? (
            <div className="rounded-2xl bg-slate-900/50 p-6 text-center">
              <p className="text-slate-400">No resumes uploaded yet.</p>
              <Link href="/upload" className="mt-3 inline-block text-cyan-400 hover:text-cyan-300 font-semibold">
                Upload your first resume →
              </Link>
            </div>
          ) : (
            resumes.slice(0, 5).map((resume) => (
              <div key={resume._id.toString()} className="rounded-2xl bg-slate-900 p-4 hover:bg-slate-850 transition">
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex-1">
                    <p className="text-sm text-slate-400">{resume.originalName}</p>
                    <div className="mt-2 flex items-center gap-2">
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
                    </div>
                  </div>
                  <Link
                    href={`/analysis/${resume._id.toString()}`}
                    className="text-sm font-semibold text-cyan-400 hover:text-cyan-300 transition"
                  >
                    View details →
                  </Link>
                </div>
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
}
