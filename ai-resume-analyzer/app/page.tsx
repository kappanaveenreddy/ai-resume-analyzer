import Link from "next/link";

export default function Home() {
  return (
    <div className="min-h-screen bg-slate-950 px-4 py-16 text-slate-100">
      <div className="mx-auto flex max-w-6xl flex-col gap-12 rounded-3xl bg-slate-900/90 p-10 shadow-2xl ring-1 ring-white/10 lg:flex-row lg:items-center lg:justify-between">
        <div className="max-w-2xl space-y-6">
          <p className="text-sm uppercase tracking-[0.3em] text-cyan-300">AI Resume Analyzer</p>
          <h1 className="text-5xl font-semibold leading-tight text-white sm:text-6xl">
            Resume evaluation with GPT-4o-mini and ATS-ready insights.
          </h1>
          <p className="max-w-xl text-lg leading-8 text-slate-300">
            Upload your PDF or DOCX resume to get a full AI-powered report with overall score, ATS score, skill ratings, strengths, weaknesses, and recommended roles.
          </p>
          <div className="flex flex-col gap-4 sm:flex-row">
            <Link href="/auth/register" className="inline-flex items-center justify-center rounded-full bg-cyan-500 px-6 py-4 text-sm font-semibold text-slate-950 transition hover:bg-cyan-400">
              Get started
            </Link>
            <Link href="/auth/login" className="inline-flex items-center justify-center rounded-full border border-slate-700 px-6 py-4 text-sm font-semibold text-slate-200 transition hover:border-cyan-400 hover:text-white">
              Sign in
            </Link>
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          {[
            { title: "Upload PDF / DOCX", description: "Easy file upload with drag-and-drop or file selection." },
            { title: "AI feedback", description: "Automatic resume scoring, strengths, and action items." },
            { title: "History", description: "Track previous uploads and review past analyses." },
            { title: "Responsive", description: "Designed for phone, tablet, laptop, and desktop." },
          ].map((feature) => (
            <div key={feature.title} className="rounded-3xl bg-slate-800 p-6">
              <h2 className="text-lg font-semibold text-white">{feature.title}</h2>
              <p className="mt-3 text-slate-400">{feature.description}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
