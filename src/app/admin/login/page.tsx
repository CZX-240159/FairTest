"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { FairTestStore } from "@/lib/store";
import { Lock, Mail, ArrowRight, Sparkles, ArrowLeft } from "lucide-react";
import {
  Mark,
  Button,
  ThemeToggle,
  RegMarks,
  Status,
  useToast,
} from "@/components/ui/groundwork";

export default function AdminLoginPage() {
  const router = useRouter();
  const toast = useToast();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    if (email.trim() === "admin@fairtest.io" && password === "fairtest2026") {
      FairTestStore.setAdminAuthenticated(true);
      toast("Authenticated as Administrator");
      setTimeout(() => {
        router.push("/admin/dashboard");
      }, 300);
    } else {
      setLoading(false);
      setError("Invalid credentials. Please click the demo autofill button below.");
    }
  };

  const handleQuickDemoFill = () => {
    setEmail("admin@fairtest.io");
    setPassword("fairtest2026");
    setError("");
    toast("Populated administrator demo credentials");
  };

  return (
    <div className="min-h-screen bg-bg text-ink flex flex-col selection:bg-accent selection:text-accent-ink">
      <header className="border-b border-line bg-bg/90 backdrop-blur-md">
        <div className="shell flex h-16 items-center justify-between">
          <Link
            href="/"
            className="flex items-center gap-2 text-xs font-medium text-muted hover:text-ink transition-colors"
          >
            <ArrowLeft className="size-3.5" />
            <span>Public Portal</span>
          </Link>
          <div className="flex items-center gap-2">
            <Status tone="ok">Console Gateway</Status>
            <ThemeToggle />
          </div>
        </div>
      </header>

      <div className="flex-1 flex items-center justify-center p-4">
        <div className="w-full max-w-md space-y-6">
          <div className="text-center space-y-2">
            <div className="inline-flex items-center justify-center size-12 rounded-lg border border-line-strong bg-surface text-ink shadow-xs">
              <Mark className="size-6 text-ink" />
            </div>
            <h1 className="display text-2xl sm:text-3xl text-ink">
              FairTest Admin Console
            </h1>
            <p className="text-xs text-muted max-w-xs mx-auto">
              Sign in to manage proctored evaluations, review AI audit logs, and conduct live WebRTC streams.
            </p>
          </div>

          <div className="relative rounded-lg border border-line-strong bg-surface p-7 sm:p-8 space-y-5">
            <RegMarks />

            {error && (
              <div className="p-3 rounded-md border border-fail bg-sunken text-xs text-fail">
                {error}
              </div>
            )}

            <form onSubmit={handleLogin} className="space-y-4">
              <div className="space-y-1">
                <label className="label text-muted">Instructor Email</label>
                <div className="relative">
                  <Mail className="size-3.5 text-muted absolute left-3.5 top-3.5" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="admin@fairtest.io"
                    className="mono block h-10 w-full rounded-md border border-line-strong bg-bg pl-9 pr-3 text-xs text-ink placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-ink"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="label text-muted">Password</label>
                <div className="relative">
                  <Lock className="size-3.5 text-muted absolute left-3.5 top-3.5" />
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••••••"
                    className="mono block h-10 w-full rounded-md border border-line-strong bg-bg pl-9 pr-3 text-xs text-ink placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-ink"
                  />
                </div>
              </div>

              <Button
                type="submit"
                variant="primary"
                loading={loading}
                className="w-full mt-2"
              >
                <span>Sign In to Admin Workspace</span>
                <ArrowRight className="size-3.5" />
              </Button>
            </form>

            <div className="pt-3 border-t border-line">
              <Button
                variant="secondary"
                size="sm"
                onClick={handleQuickDemoFill}
                className="w-full text-xs gap-1.5"
              >
                <Sparkles className="size-3.5 text-accent-text" />
                <span>Auto-Fill Demo Credentials (admin@fairtest.io)</span>
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
