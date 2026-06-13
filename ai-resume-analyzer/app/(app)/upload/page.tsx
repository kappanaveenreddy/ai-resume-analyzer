"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import ModalLoading from "@/components/ModalLoading";

export default function UploadPage() {
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState<string>("");
  const [isLoading, setIsLoading] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const router = useRouter();

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = event.target.files?.[0] ?? null;
    setError("");
    if (!selectedFile) {
      setFile(null);
      return;
    }

    if (selectedFile.size > 5 * 1024 * 1024) {
      setError("File must be 5 MB or smaller.");
      return;
    }

    const name = selectedFile.name.toLowerCase();
    const isPdf = selectedFile.type === "application/pdf" || name.endsWith(".pdf");
    const isDocx = selectedFile.type === "application/vnd.openxmlformats-officedocument.wordprocessingml.document" || selectedFile.type === "application/msword" || name.endsWith(".docx") || name.endsWith(".doc");
    if (!isPdf && !isDocx) {
      setError("Only PDF and DOC/DOCX files are accepted.");
      return;
    }

    setFile(selectedFile);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setDragActive(true);
  };
  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setDragActive(false);
  };
  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragActive(false);
    const dropped = e.dataTransfer.files?.[0] ?? null;
    if (dropped) {
      const fakeEvent = { target: { files: [dropped] } } as unknown as React.ChangeEvent<HTMLInputElement>;
      handleFileChange(fakeEvent);
    }
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();

    if (!file) {
      setError("Please select a PDF resume.");
      return;
    }

    setIsLoading(true);
    setError("");

    const formData = new FormData();
    formData.append("resume", file);

    const uploadResponse = await fetch("/api/upload", {
      method: "POST",
      body: formData,
    });

    if (!uploadResponse.ok) {
      const payload = await uploadResponse.json();
      setError(payload.error || "Upload failed.");
      setIsLoading(false);
      return;
    }

    const { resumeId } = await uploadResponse.json();
    const analyzeResponse = await fetch("/api/analyze", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ resumeId }),
    });

    setIsLoading(false);
    if (!analyzeResponse.ok) {
      const payload = await analyzeResponse.json();
      setError(payload.error || "Analysis failed.");
      return;
    }

    router.push(`/analysis/${resumeId}`);
  };

  return (
    <>
      <ModalLoading isOpen={isLoading} message="Processing your resume..." />
      <div className="w-full space-y-8">
      <div className="rounded-3xl bg-gradient-to-r from-cyan-600 to-blue-600 p-8">
        <h1 className="text-3xl font-bold text-white">Upload Your Resume</h1>
        <p className="mt-2 text-cyan-100">Upload a PDF or DOCX file and get instant AI-powered analysis including ATS compatibility, strengths, weaknesses, and role recommendations.</p>
      </div>
      <form onSubmit={handleSubmit} className="rounded-3xl bg-slate-800 p-8 shadow-lg">
        <label className="block">
          <span className="mb-4 block text-lg font-semibold text-white">Select Your Resume</span>
          <div
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            className={`flex items-center justify-between w-full rounded-3xl border-2 border-dashed p-6 transition ${dragActive ? 'border-cyan-400 bg-cyan-900/20' : 'border-slate-600 bg-slate-900 hover:border-cyan-500'}`}>
            <input
              type="file"
              accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
              onChange={handleFileChange}
              className="hidden"
              id="resume-input"
            />
            <label htmlFor="resume-input" className="flex-1 cursor-pointer text-sm text-slate-300">
              {file ? (
                <div>
                  <p className="font-semibold text-cyan-400">✓ {file.name}</p>
                  <p className="text-xs text-slate-400 mt-1">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
                </div>
              ) : (
                <div className="text-center">
                  <p className="text-base font-semibold text-slate-200">📁 Drop your resume here or click to browse</p>
                  <p className="text-xs text-slate-400 mt-1">Supports PDF, DOC, and DOCX (max 5 MB)</p>
                </div>
              )}
            </label>
          </div>
        </label>
        {error && <div className="mt-4 rounded-2xl bg-red-900/30 border border-red-700 p-4"><p className="text-sm text-red-200">⚠️ {error}</p></div>}
        <button
          type="submit"
          disabled={isLoading || !file}
          className="mt-6 w-full rounded-full bg-cyan-500 px-6 py-3 text-sm font-semibold text-slate-950 transition hover:bg-cyan-400 disabled:cursor-not-allowed disabled:opacity-50 disabled:bg-slate-700"
        >
          {isLoading ? "⏳ Processing..." : "🚀 Upload and Analyze"}
        </button>
      </form>
      </div>
    </>
  );
}
