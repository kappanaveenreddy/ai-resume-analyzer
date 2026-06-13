import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { connectMongo } from "@/lib/mongodb";
import Resume from "@/models/Resume";
import Analysis from "@/models/Analysis";
import User from "@/models/User";

export default async function ProfilePage() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return null;

  await connectMongo();
  const user = (await User.findById(session.user.id).lean()) as {
    name?: string;
    email?: string;
    createdAt?: Date;
  } | null;
  const resumes = (await Resume.find({ userId: session.user.id }).lean()) as Array<{
    _id: { toString(): string };
  }>;
  const analyses = (await Analysis.find({ userId: session.user.id }).lean()) as Array<{
    overallScore: number;
  }>;

  const averageScore = analyses.length
    ? Math.round(analyses.reduce((sum, item) => sum + item.overallScore, 0) / analyses.length)
    : 0;
  const bestScore = analyses.length ? Math.max(...analyses.map((item) => item.overallScore)) : 0;

  return (
    <div className="w-full space-y-8">
      {/* Header */}
      <div className="rounded-3xl bg-gradient-to-r from-cyan-600 to-blue-600 p-8">
        <h1 className="text-3xl font-bold text-white">Your Profile</h1>
        <p className="mt-2 text-cyan-100">Account details and performance statistics</p>
      </div>

      {/* Account Info Card */}
      <section className="rounded-3xl bg-slate-800 p-8 shadow-lg">
        <h2 className="text-xl font-semibold text-white mb-6">Account Information</h2>
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl bg-slate-900 p-6">
            <p className="text-sm uppercase tracking-[0.15em] text-slate-400">Name</p>
            <p className="mt-3 text-lg font-semibold text-white">{user?.name || session.user.name}</p>
          </div>
          <div className="rounded-2xl bg-slate-900 p-6">
            <p className="text-sm uppercase tracking-[0.15em] text-slate-400">Email</p>
            <p className="mt-3 text-lg font-semibold text-white">{user?.email || session.user.email}</p>
          </div>
          <div className="rounded-2xl bg-slate-900 p-6">
            <p className="text-sm uppercase tracking-[0.15em] text-slate-400">Member Since</p>
            <p className="mt-3 text-lg font-semibold text-white">
              {user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : "—"}
            </p>
          </div>
        </div>
      </section>

      {/* Stats Grid */}
      <section className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-3xl bg-slate-800 p-6 shadow-lg">
          <p className="text-sm uppercase tracking-[0.25em] text-slate-400">Total Resumes</p>
          <p className="mt-4 text-4xl font-bold text-cyan-400">{resumes.length}</p>
          <p className="mt-2 text-xs text-slate-500">Uploaded</p>
        </div>
        <div className="rounded-3xl bg-slate-800 p-6 shadow-lg">
          <p className="text-sm uppercase tracking-[0.25em] text-slate-400">Average Score</p>
          <p className="mt-4 text-4xl font-bold text-green-400">{averageScore}</p>
          <p className="mt-2 text-xs text-slate-500">All analyses</p>
        </div>
        <div className="rounded-3xl bg-slate-800 p-6 shadow-lg">
          <p className="text-sm uppercase tracking-[0.25em] text-slate-400">Best Score</p>
          <p className="mt-4 text-4xl font-bold text-yellow-400">{bestScore}</p>
          <p className="mt-2 text-xs text-slate-500">Highest</p>
        </div>
      </section>
    </div>
  );
}
