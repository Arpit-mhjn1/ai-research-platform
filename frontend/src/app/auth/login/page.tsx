"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Sparkles, Mail, Lock, ArrowRight, Loader2, Eye, EyeOff } from "lucide-react";
import { HeartbeatLoader } from "@/components/ui/HeartbeatLoader";
import { authApi } from "@/lib/api";
import { useAppStore } from "@/lib/store";
import { useToast } from "@/components/ui/Toast";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const { setAuth } = useAppStore();
  const { addToast } = useToast();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      addToast("Please provide both email and password.", "error");
      return;
    }

    setLoading(true);
    try {
      const formData = new FormData();
      formData.append("username", email);
      formData.append("password", password);

      const tokenData = await authApi.login(formData);
      localStorage.setItem("access_token", tokenData.access_token);

      const user = await authApi.getMe();
      setAuth(user, tokenData.access_token);
      addToast(`Welcome back to Docly, ${user.full_name || user.email}!`, "success");
      router.push("/dashboard");
    } catch (err: any) {
      const msg = err.response?.data?.message || "Invalid credentials. Please verify your email and password.";
      addToast(msg, "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-[calc(100vh-8rem)] items-center justify-center p-4">
      <div className="w-full max-w-md glass-panel rounded-3xl border border-white/15 p-8 shadow-2xl relative overflow-hidden">
        {/* Glow backdrop */}
        <div className="absolute -top-24 -left-24 h-48 w-48 rounded-full bg-primary/20 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -right-24 h-48 w-48 rounded-full bg-blue-600/20 blur-3xl pointer-events-none" />

        <div className="flex flex-col items-center text-center mb-8 relative z-10">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white p-1 shadow-xl shadow-sky-500/20 mb-3">
            <img src="/logo.png" alt="Docly Logo" className="h-full w-full object-contain" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">Sign in to Docly</h1>
          <p className="text-xs text-muted-foreground mt-1.5">Enter your enterprise credentials to access your research workspace</p>
        </div>

        <form onSubmit={handleLogin} className="space-y-4 relative z-10">
          <div>
            <label className="block text-xs font-semibold text-foreground/80 mb-1.5">Email Address</label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-3.5 h-4 w-4 text-muted-foreground" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="researcher@cognidoc.ai"
                className="w-full rounded-xl glass-input pl-10 pr-4 py-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-foreground/80 mb-1.5">Password</label>
            <div className="relative">
              <Lock className="absolute left-3.5 top-3.5 h-4 w-4 text-muted-foreground" />
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full rounded-xl glass-input pl-10 pr-10 py-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3.5 top-3.5 text-muted-foreground hover:text-white transition"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-primary to-blue-600 py-3 text-sm font-semibold text-white shadow-lg shadow-primary/25 transition hover:opacity-90 disabled:opacity-50 mt-2"
          >
            {loading ? (
              <>
                <img src="/Loading.png" alt="Loading..." className="h-4 w-4 object-contain animate-heartbeat inline-block mr-1.5" /> Authenticating...
              </>
            ) : (
              <>
                Sign In to Platform <ArrowRight className="h-4 w-4" />
              </>
            )}
          </button>
        </form>

        <div className="mt-6 text-center text-xs text-muted-foreground relative z-10 border-t border-white/10 pt-6 flex flex-col items-center space-y-3">
          <div>
            Don't have an enterprise account?{" "}
            <Link href="/auth/signup" className="font-semibold text-primary hover:underline">
              Request Access / Register
            </Link>
          </div>
          <Link href="/" className="font-semibold text-slate-400 hover:text-white transition hover:underline">
            &larr; Go Back to Home Page
          </Link>
        </div>
      </div>
    </div>
  );
}