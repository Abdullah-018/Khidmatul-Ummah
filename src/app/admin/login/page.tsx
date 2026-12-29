"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Lock, ShieldAlert } from "lucide-react";
import { createBrowserSupabaseClient, isSupabaseConfigured } from "@/lib/supabase/client";

const ADMIN_ID_ALIASES: Record<string, string> = {
  "khidmatul ummah": "khidmatul-ummah@khidmatulummah.local",
  "khidmatul-ummah": "khidmatul-ummah@khidmatulummah.local",
  "ku-admin": "khidmatul-ummah@khidmatulummah.local",
};

function resolveLoginEmail(raw: string): string {
  const cleaned = raw.trim().toLowerCase().replace(/\s+/g, " ");
  if (cleaned.includes("@")) return cleaned;
  return ADMIN_ID_ALIASES[cleaned] || `${cleaned.replace(/\s+/g, "-")}@khidmatulummah.local`;
}

export default function AdminLoginPage() {
  const router = useRouter();
  const configured = isSupabaseConfigured();

  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const supabase = createBrowserSupabaseClient();
    if (!supabase) {
      setError("Supabase কনফিগার করা হয়নি। .env.local সেটআপ করুন।");
      return;
    }

    setLoading(true);
    try {
      const loginEmail = resolveLoginEmail(identifier);
      const { error: authError } = await supabase.auth.signInWithPassword({
        email: loginEmail,
        password,
      });

      if (authError) {
        setError(authError.message || "লগইন ব্যর্থ হয়েছে। সঠিক এডমিন আইডি/ইমেইল ও পাসওয়ার্ড দিন।");
        return;
      }

      router.push("/admin");
      router.refresh();
    } catch {
      setError("সার্ভারের সাথে সংযোগ করা যায়নি।");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-gradient-to-br from-emerald-50 via-white to-emerald-100/70 px-4 py-12">
      <div className="w-full max-w-md rounded-3xl border border-emerald-950/10 bg-white p-8 shadow-xl">
        <div className="mb-6 flex flex-col items-center text-center">
          <img
            src="/images/logo.png"
            alt="Khidmatul Ummah"
            className="h-20 w-20 rounded-full border border-emerald-200 bg-white p-1 shadow-xs"
          />
          <h1 className="mt-4 text-2xl font-bold text-emerald-950">এডমিন লগইন</h1>
          <p className="mt-1 text-xs text-slate-500">
            খিদমাতুল উম্মাহ কন্ট্রোল প্যানেল (Supabase Auth Protected)
          </p>
        </div>

        {!configured && (
          <div className="mb-5 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs leading-relaxed text-amber-900">
            <p className="flex items-center gap-1.5 font-bold">
              <ShieldAlert className="h-4 w-4 text-amber-700" />
              <span>Supabase কনফিগারেশন প্রয়োজন</span>
            </p>
            <p className="mt-1">
              নিরাপদ সার্ভার-ভিত্তিক এডমিন লগইনের জন্য `.env.local`-এ{" "}
              <code>NEXT_PUBLIC_SUPABASE_URL</code> ও{" "}
              <code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code> যুক্ত করে{" "}
              <code>supabase/schema.sql</code> রান করুন (বিস্তারিত <code>SUPABASE_SETUP.md</code>-এ)।
            </p>
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-4">
          <label className="block">
            <span className="mb-1.5 block text-xs font-bold text-slate-700">
              এডমিন আইডি বা ইমেইল
            </span>
            <input
              type="text"
              required
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              placeholder="KHIDMATUL UMMAH অথবা ইমেইল"
              className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-emerald-600"
            />
          </label>

          <label className="block">
            <span className="mb-1.5 block text-xs font-bold text-slate-700">
              পাসওয়ার্ড
            </span>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-emerald-600"
            />
          </label>

          {error && (
            <p className="rounded-xl bg-red-50 px-4 py-2.5 text-xs font-semibold text-red-700">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading || !configured}
            className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-emerald-700 px-5 py-3.5 text-sm font-bold text-white shadow-sm hover:bg-emerald-800 disabled:opacity-50"
          >
            <Lock className="h-4 w-4" />
            <span>{loading ? "যাচাই হচ্ছে..." : "নিরাপদ লগইন করুন"}</span>
          </button>
        </form>

        <div className="mt-6 border-t border-slate-100 pt-4 text-center">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 hover:text-emerald-950"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>মূল ওয়েবসাইটে ফিরে যান</span>
          </Link>
        </div>
      </div>
    </main>
  );
}
