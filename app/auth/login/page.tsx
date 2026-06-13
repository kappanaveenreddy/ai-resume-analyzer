"use client";

import Link from "next/link";
import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { loginSchema } from "@/lib/validators";
import LoadingSpinner from "@/components/LoadingSpinner";

type LoginForm = {
  email: string;
  password: string;
};

export default function LoginPage() {
  const [error, setError] = useState("");
  const router = useRouter();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginForm>({ resolver: zodResolver(loginSchema) });

  const onSubmit = async (values: LoginForm) => {
    setError("");
    const result = await signIn("credentials", {
      redirect: false,
      email: values.email,
      password: values.password,
    });

    if (!result?.ok) {
      setError("Invalid email or password.");
      return;
    }

    router.push("/dashboard");
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-semibold">Sign in to AI Resume Analyzer</h1>
        <p className="mt-2 text-slate-400">Use your account to upload resumes and view AI insights.</p>
      </div>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <label className="block">
          <span className="text-sm font-semibold text-slate-200">Email</span>
          <input
            type="email"
            {...register("email")}
            className="mt-2 w-full rounded-3xl border border-slate-700 bg-slate-950 px-4 py-3 text-slate-100 outline-none focus:border-cyan-500"
          />
          <p className="mt-2 text-sm text-rose-400">{errors.email?.message}</p>
        </label>
        <label className="block">
          <span className="text-sm font-semibold text-slate-200">Password</span>
          <input
            type="password"
            {...register("password")}
            className="mt-2 w-full rounded-3xl border border-slate-700 bg-slate-950 px-4 py-3 text-slate-100 outline-none focus:border-cyan-500"
          />
          <p className="mt-2 text-sm text-rose-400">{errors.password?.message}</p>
          <p className="mt-2 text-right text-sm">
            <Link href="/auth/forget-password" className="text-cyan-300 hover:text-cyan-200">Forgot password?</Link>
          </p>
        </label>
        {error ? <p className="text-sm text-rose-400">{error}</p> : null}
        {isSubmitting && <div className="flex justify-center"><LoadingSpinner /></div>}
        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full rounded-full bg-cyan-500 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-cyan-400 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isSubmitting ? "Signing in..." : "Sign in"}
        </button>
      </form>
      <p className="text-sm text-slate-400">
        Don&apos;t have an account? <Link href="/auth/register" className="text-cyan-300 hover:text-cyan-200">Register</Link>
      </p>
    </div>
  );
}
