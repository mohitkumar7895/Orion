"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Lock, ShieldCheck } from "lucide-react";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || `Sign-in failed (HTTP ${res.status}).`);
        return;
      }
      router.push("/admin");
      router.refresh();
    } catch {
      setError("Network error connecting to authentication service.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F4F6F9] px-5 py-16 text-[#16202C]">
      <div className="w-full max-w-md border border-slate-200 bg-white p-8 shadow-xl sm:p-10">
        <div className="text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center bg-[#0F243E] text-[#E6C88B]">
            <Lock className="h-5 w-5" />
          </div>
          <h1 className="mt-4 font-monument text-2xl tracking-[0.24em] text-[#0F243E]">
            ORION <span className="text-[#B88E4A]">CMS</span>
          </h1>
          <p className="mt-2 text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
            Authorized Admin Sign-In
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-7 space-y-4">
          <div>
            <label htmlFor="admin-email" className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-[#0F243E]">
              Admin Email
            </label>
            <input
              id="admin-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@orionone32.com"
              className="mt-1 w-full border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#16202C] focus:border-[#0F243E] focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="admin-password" className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-[#0F243E]">
              Password
            </label>
            <input
              id="admin-password"
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••••••"
              className="mt-1 w-full border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#16202C] focus:border-[#0F243E] focus:outline-none"
            />
          </div>

          {error && (
            <div role="alert" className="border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs text-rose-700">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="flex min-h-[44px] w-full items-center justify-center gap-2 bg-[#0F243E] py-3 text-xs font-semibold uppercase tracking-[0.2em] text-white transition hover:bg-[#19375C] disabled:opacity-60 cursor-pointer"
          >
            {loading && <Loader2 className="h-4 w-4 animate-spin" />}
            <span>{loading ? "Authenticating..." : "Sign In to Console"}</span>
          </button>
        </form>

        <p className="mt-6 flex items-center justify-center gap-1.5 text-[11px] text-slate-500">
          <ShieldCheck className="h-3.5 w-3.5 text-[#B88E4A]" />
          <span>Admin Session Protected · Bcrypt · Rate Limited</span>
        </p>
      </div>
    </div>
  );
}
