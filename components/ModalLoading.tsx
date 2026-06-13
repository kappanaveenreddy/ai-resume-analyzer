"use client";

interface ModalLoadingProps {
  isOpen: boolean;
  message?: string;
}

export default function ModalLoading({ isOpen, message = "Processing..." }: ModalLoadingProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
      <div className="rounded-2xl bg-slate-900 p-8 text-center shadow-2xl">
        <div className="inline-flex h-12 w-12 animate-spin rounded-full border-4 border-cyan-400 border-t-transparent mb-4"></div>
        <p className="text-slate-200 font-medium">{message}</p>
      </div>
    </div>
  );
}
