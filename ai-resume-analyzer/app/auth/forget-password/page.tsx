"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { forgetPasswordSchema } from "@/lib/validators";
import LoadingSpinner from "@/components/LoadingSpinner";

type ForgetPasswordForm = {
  email: string;
};

export default function ForgetPasswordPage() {
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [resetLink, setResetLink] = useState("");
  const router = useRouter();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ForgetPasswordForm>({ resolver: zodResolver(forgetPasswordSchema) });

  const onSubmit = async (values: ForgetPasswordForm) => {
    setError("");
    setSuccess("");
    setResetLink("");

    const response = await fetch("/api/auth/forget-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values),
    });

    const data = await response.json();

    if (!response.ok) {
      setError(data.error?.email?.[0] || "Failed to process request. Please try again.");
      return;
    }

    setSuccess(data.message);
    if (data.resetLink) {
      setResetLink(data.resetLink);
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-semibold">Forgot your password?</h1>
        <p className="mt-2 text-slate-400">Enter your email address and we'll send you a link to reset your password.</p>
      </div>

      {resetLink && (
        <div className="rounded-lg border border-amber-600 bg-amber-950 p-4">
          <p className="text-sm text-amber-200">
            <strong>Development Mode:</strong> Reset Link: <a href={resetLink} className="text-cyan-400 hover:text-cyan-300 underline">{resetLink}</a>
          </p>
        </div>
      )}

      {success && (
        <div className="rounded-lg border border-green-600 bg-green-950 p-4">
          <p className="text-sm text-green-200">{success}</p>
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <label className="block">
          <span className="text-sm font-semibold text-slate-200">Email</span>
          <input
            type="email"
            {...register("email")}
            placeholder="you@example.com"
            className="mt-2 w-full rounded-3xl border border-slate-700 bg-slate-950 px-4 py-3 text-slate-100 outline-none focus:border-cyan-500"
          />
          <p className="mt-2 text-sm text-rose-400">{errors.email?.message}</p>
        </label>
        {error ? <p className="text-sm text-rose-400">{error}</p> : null}
        {isSubmitting && <div className="flex justify-center"><LoadingSpinner /></div>}
        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full rounded-full bg-cyan-500 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-cyan-400 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isSubmitting ? "Sending..." : "Send Reset Link"}
        </button>
      </form>

      <p className="text-sm text-slate-400">
        Remember your password? <Link href="/auth/login" className="text-cyan-300 hover:text-cyan-200">Sign in</Link>
      </p>
    </div>
  );
}
