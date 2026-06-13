"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { resetPasswordSchema } from "@/lib/validators";
import LoadingSpinner from "@/components/LoadingSpinner";

type ResetPasswordFormData = {
  password: string;
  confirmPassword: string;
};

export default function ResetPasswordForm() {
  const [error, setError] = useState("");
  const searchParams = useSearchParams();
  const router = useRouter();
  const token = searchParams.get("token");

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ResetPasswordFormData>({ resolver: zodResolver(resetPasswordSchema) });

  const onSubmit = async (values: ResetPasswordFormData) => {
    setError("");

    if (!token) {
      setError("Invalid or missing reset token.");
      return;
    }

    const response = await fetch("/api/auth/reset-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        password: values.password,
        token,
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      setError(data.error || "Failed to reset password. Please try again.");
      return;
    }

    router.push("/auth/login?message=Password reset successful. Please sign in with your new password.");
  };

  if (!token) {
    return (
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-semibold">Reset Password</h1>
          <p className="mt-2 text-rose-400">Invalid or missing reset token. Please request a new password reset link.</p>
        </div>
        <p className="text-sm text-slate-400">
          <Link href="/auth/forget-password" className="text-cyan-300 hover:text-cyan-200">Request a new reset link</Link>
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-semibold">Reset Your Password</h1>
        <p className="mt-2 text-slate-400">Enter your new password below.</p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <label className="block">
          <span className="text-sm font-semibold text-slate-200">New Password</span>
          <input
            type="password"
            {...register("password")}
            className="mt-2 w-full rounded-3xl border border-slate-700 bg-slate-950 px-4 py-3 text-slate-100 outline-none focus:border-cyan-500"
          />
          <p className="mt-2 text-sm text-rose-400">{errors.password?.message}</p>
        </label>

        <label className="block">
          <span className="text-sm font-semibold text-slate-200">Confirm Password</span>
          <input
            type="password"
            {...register("confirmPassword")}
            className="mt-2 w-full rounded-3xl border border-slate-700 bg-slate-950 px-4 py-3 text-slate-100 outline-none focus:border-cyan-500"
          />
          <p className="mt-2 text-sm text-rose-400">{errors.confirmPassword?.message}</p>
        </label>

        {error ? <p className="text-sm text-rose-400">{error}</p> : null}

        {isSubmitting && <div className="flex justify-center"><LoadingSpinner /></div>}

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full rounded-full bg-cyan-500 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-cyan-400 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isSubmitting ? "Resetting..." : "Reset Password"}
        </button>
      </form>

      <p className="text-sm text-slate-400">
        Remember your password? <Link href="/auth/login" className="text-cyan-300 hover:text-cyan-200">Sign in</Link>
      </p>
    </div>
  );
}
