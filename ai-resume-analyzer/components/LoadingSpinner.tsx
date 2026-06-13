"use client";

export default function LoadingSpinner() {
  return (
    <div className="flex items-center justify-center gap-2">
      <div className="h-4 w-4 animate-spin rounded-full border-2 border-cyan-400 border-t-transparent"></div>
      <span className="text-sm text-slate-300">Loading...</span>
    </div>
  );
}
