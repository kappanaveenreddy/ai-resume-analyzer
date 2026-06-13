"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { signOut } from "next-auth/react";

interface SidebarProps {
  user: {
    name?: string | null;
    email?: string | null;
  };
}

export default function Sidebar({ user }: SidebarProps) {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);

  const navItems = [
    { href: "/dashboard", label: "Dashboard", icon: "📊" },
    { href: "/upload", label: "Upload Resume", icon: "📤" },
    { href: "/history", label: "History", icon: "📜" },
    { href: "/profile", label: "Profile", icon: "👤" },
  ];

  const isActive = (href: string) => pathname === href;

  return (
    <>
      {/* Mobile Menu Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="fixed top-4 left-4 z-50 lg:hidden rounded-lg bg-slate-800 p-2 text-slate-100 hover:bg-slate-700"
        aria-label="Toggle sidebar"
      >
        {isOpen ? "✕" : "☰"}
      </button>

      {/* Mobile Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/50 lg:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={`fixed left-0 top-0 bottom-0 w-64 transform bg-slate-900 shadow-2xl ring-1 ring-white/10 transition-transform duration-300 z-40 lg:relative lg:translate-x-0 lg:rounded-3xl lg:my-6 lg:h-fit ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="p-6 space-y-6 overflow-y-auto h-full flex flex-col">
          {/* Logo/Header */}
          <div>
            <p className="text-sm uppercase tracking-[0.28em] text-slate-500">
              AI Resume Analyzer
            </p>
            <h1 className="mt-4 text-2xl font-semibold text-white">Workspace</h1>
            <p className="mt-2 text-sm text-slate-400">
              Upload, analyze, and review resumes with AI insights.
            </p>
          </div>

          {/* User Card */}
          <div className="rounded-3xl bg-slate-950 p-5">
            <p className="text-sm text-slate-400">Signed in as</p>
            <p className="mt-2 text-base font-semibold text-white truncate">
              {user.name || user.email}
            </p>
            <p className="text-sm text-slate-500 truncate">{user.email}</p>
          </div>

          {/* Navigation */}
          <nav className="space-y-2 flex-1">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setIsOpen(false)}
                className={`flex items-center gap-3 rounded-3xl px-4 py-3 text-sm font-semibold transition ${
                  isActive(item.href)
                    ? "bg-cyan-500 text-slate-950"
                    : "bg-slate-800 text-slate-100 hover:bg-slate-700"
                }`}
              >
                <span className="text-lg">{item.icon}</span>
                <span>{item.label}</span>
              </Link>
            ))}
          </nav>

          {/* Logout Button */}
          <button
            type="button"
            onClick={() => signOut({ callbackUrl: "/auth/login" })}
            className="w-full rounded-3xl bg-red-600 px-4 py-3 text-sm font-semibold text-slate-100 transition hover:bg-red-700"
          >
            Sign out
          </button>
        </div>
      </aside>
    </>
  );
}
