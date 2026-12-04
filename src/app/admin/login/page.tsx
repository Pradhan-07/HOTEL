"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ShieldCheck, KeyRound } from "lucide-react";
import { useApp } from "@/components/Providers";

export default function AdminLoginPage() {
  const router = useRouter();
  const { showToast } = useApp();
  const [email, setEmail] = useState("owner@demo.com");
  const [password, setPassword] = useState("demo123");
  const [loading, setLoading] = useState(false);

  const login = async (targetEmail: string, targetPw: string) => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: targetEmail, password: targetPw }),
      });
      if (res.ok) {
        showToast("Signed in to Hotel Management Dashboard");
        router.push("/admin");
        router.refresh();
      } else {
        const d = await res.json();
        showToast(d.error || "Login failed", "error");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-forest-900 flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-cream-50 rounded-3xl p-8 shadow-2xl border border-gold-500/30 space-y-6">
        <div className="text-center">
          <div className="w-12 h-12 rounded-2xl bg-forest-900 text-gold-400 flex items-center justify-center mx-auto mb-3">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <h1 className="font-serif text-2xl font-semibold text-forest-900">
            Hotel Toppers Corner PMS
          </h1>
          <p className="text-xs text-charcoal/70 mt-1">
            Staff &amp; Owner Management Portal (Demo Mode)
          </p>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            login(email, password);
          }}
          className="space-y-4"
        >
          <div>
            <label className="text-xs font-bold uppercase text-forest-900 block mb-1">
              Staff Email
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-forest-900/15 bg-white text-sm"
            />
          </div>
          <div>
            <label className="text-xs font-bold uppercase text-forest-900 block mb-1">
              Password
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-forest-900/15 bg-white text-sm"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-xl bg-forest-800 text-cream-50 font-semibold text-sm hover:bg-forest-700 transition"
          >
            {loading ? "Signing in..." : "Sign In to Dashboard"}
          </button>
        </form>

        <div className="pt-4 border-t border-forest-900/10 space-y-2">
          <p className="text-xs font-bold uppercase text-charcoal/60 flex items-center gap-1.5">
            <KeyRound className="w-3.5 h-3.5 text-gold-600" /> 1-Click Demo Logins (pw: demo123)
          </p>
          <div className="grid grid-cols-3 gap-2">
            {[
              { label: "Owner", email: "owner@demo.com" },
              { label: "Manager", email: "manager@demo.com" },
              { label: "Front Desk", email: "frontdesk@demo.com" },
            ].map((d) => (
              <button
                key={d.email}
                type="button"
                onClick={() => login(d.email, "demo123")}
                className="py-2 px-2 rounded-xl bg-white border border-forest-900/15 text-xs font-semibold text-forest-900 hover:bg-forest-50 transition"
              >
                {d.label}
              </button>
            ))}
          </div>
        </div>

        <div className="text-center">
          <Link href="/" className="text-xs text-forest-800 hover:underline">
            ← Return to Guest Website
          </Link>
        </div>
      </div>
    </div>
  );
}
