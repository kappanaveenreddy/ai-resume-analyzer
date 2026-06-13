"use client";

import Link from "next/link";
import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { registerSchema } from "@/lib/validators";
import LoadingSpinner from "@/components/LoadingSpinner";

type RegisterForm = {
  name: string;
  email: string;
  password: string;
};

export default function RegisterPage() {
  const [error, setError] = useState("");
  const router = useRouter();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterForm>({ resolver: zodResolver(registerSchema) });

  const onSubmit = async (values: RegisterForm) => {
    setError("");
    const response = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values),
    });
    
      console.log("Registration response :", response);

    if (!response.ok) {
      const payload = await response.json();
      console.log("Registration payload:", payload);
      setError(payload.error || "Registration failed.");
      return;
    }

    const signInResult = await signIn("credentials", {
      redirect: false,
      email: values.email,
      password: values.password,
    });

    if (!signInResult?.ok) {
      setError("Unable to sign in after registration.");
      return;
    }

    router.push("/dashboard");
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-semibold">Create your account</h1>
        <p className="mt-2 text-slate-400">Register to start analyzing resumes with AI.</p>
      </div>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <label className="block">
          <span className="text-sm font-semibold text-slate-200">Name</span>
          <input
            type="text"
            {...register("name")}
            className="mt-2 w-full rounded-3xl border border-slate-700 bg-slate-950 px-4 py-3 text-slate-100 outline-none focus:border-cyan-500"
          />
          <p className="mt-2 text-sm text-rose-400">{errors.name?.message}</p>
        </label>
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
        </label>
        {error ? <p className="text-sm text-rose-400">{error}</p> : null}
        {isSubmitting && <div className="flex justify-center"><LoadingSpinner /></div>}
        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full rounded-full bg-cyan-500 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-cyan-400 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isSubmitting ? "Creating account..." : "Register"}
        </button>
      </form>
      <p className="text-sm text-slate-400">
        Already have an account? <Link href="/auth/login" className="text-cyan-300 hover:text-cyan-200">Sign in</Link>
      </p>
    </div>
  );
}
