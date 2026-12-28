"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { FairTestStore } from "@/lib/store";
import { ArchitectureDocs } from "@/components/schema/ArchitectureDocs";
import {
  ArrowRight,
  KeyRound,
  Lock,
  Layers,
  Video,
  Database,
  SlidersHorizontal,
  Palette,
  ExternalLink,
} from "lucide-react";
import {
  Mark,
  Status,
  ThemeToggle,
  Button,
  Dialog,
  Tuner,
  RegMarks,
  cx,
} from "@/components/ui/groundwork";

export default function HomePage() {
  const router = useRouter();
  const [examCodeInput, setExamCodeInput] = useState("");
  const [codeError, setCodeError] = useState("");
  const [activeTab, setActiveTab] = useState<"portal" | "schema">("portal");
  const [showTuner, setShowTuner] = useState(false);

  const exams = FairTestStore.getExams();

  const handleAccessCodeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setCodeError("");

    const query = examCodeInput.trim().toUpperCase();
    if (!query) {
      setCodeError("Enter an access code or choose one of the demo evaluations below.");
      return;
    }

    const matched = exams.find(
      (ex) =>
        ex.credential_rules.access_code?.toUpperCase() === query ||
        ex.id.toUpperCase() === query ||
        ex.title.toUpperCase().includes(query)
    );

    if (matched) {
      router.push(
        `/exam/${matched.id}?code=${encodeURIComponent(matched.credential_rules.access_code || "")}`
      );
    } else {
      setCodeError(`No assessment registered with code "${examCodeInput}". Use CS301-PROCTORED or BIO102-CERT.`);
    }
  };

  return (
    <div className="min-h-screen bg-bg text-ink flex flex-col selection:bg-accent selection:text-accent-ink">
      {/* Editorial Groundwork Header */}
      <header className="sticky top-0 z-40 border-b border-line bg-bg/90 backdrop-blur-md transition-colors">
        <div className="shell flex h-16 items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="flex items-center gap-2.5 text-ink group"
              aria-label="FairTest Platform"
            >
              <Mark className="size-5 text-ink transition-transform duration-200 group-hover:scale-105" />
              <div className="flex items-baseline gap-2">
                <span className="text-[17px] font-semibold tracking-tight [font-stretch:112%] text-ink">
                  FairTest
                </span>
                <span className="hidden sm:inline-block label text-muted border-l border-line pl-2">
                  Groundwork Edition
                </span>
              </div>
            </Link>

            <Status tone="ok" className="hidden md:inline-flex">
              P2P Active
            </Status>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <div className="inline-flex rounded-md border border-line-strong bg-surface p-0.5">
              <button
                type="button"
                onClick={() => setActiveTab("portal")}
                className={cx(
                  "flex h-9 items-center rounded-sm px-3 text-xs font-medium transition-colors duration-150",
                  activeTab === "portal"
                    ? "bg-ink text-bg shadow-xs"
                    : "text-muted hover:text-ink hover:bg-ink/4"
                )}
              >
                Portals &amp; Demos
              </button>

              <button
                type="button"
                onClick={() => setActiveTab("schema")}
                className={cx(
                  "flex h-9 items-center rounded-sm px-3 text-xs font-medium transition-colors duration-150",
                  activeTab === "schema"
                    ? "bg-ink text-bg shadow-xs"
                    : "text-muted hover:text-ink hover:bg-ink/4"
                )}
              >
                Architecture &amp; DDL
              </button>
            </div>

            <Link
              href="/admin/login"
              className="inline-flex items-center gap-1.5 h-9 px-3 rounded-md bg-ink text-bg text-xs font-medium hover:bg-accent hover:text-accent-ink transition-colors"
            >
              <Lock className="size-3" />
              <span>Admin</span>
            </Link>

            <Link
              href="/design-system"
              className="hidden lg:inline-flex items-center gap-1 h-9 px-2.5 rounded-md border border-line text-xs font-medium text-muted hover:text-ink hover:border-line-strong transition-colors"
              title="Design System & Token Specimen"
            >
              <Palette className="size-3.5 text-accent-text" />
              <span>Design System</span>
            </Link>

            <button
              type="button"
              onClick={() => setShowTuner(true)}
              title="Adjust Design Tokens"
              className="grid size-9 place-items-center rounded-md border border-line text-muted hover:text-ink hover:bg-ink/6 transition-colors"
            >
              <SlidersHorizontal className="size-3.5 text-accent-text" />
            </button>

            <ThemeToggle />
          </div>
        </div>
      </header>

      {/* Main Content */}
      {activeTab === "portal" ? (
        <main className="flex-1 pb-20 space-y-12 sm:space-y-16">
          {/* Hero Section */}
          <section className="relative overflow-x-clip border-b border-line">
            <div aria-hidden="true" className="plot absolute inset-0 -z-10 opacity-60" />
            <div className="shell pt-12 pb-14 sm:pt-16 sm:pb-20">
              <div className="max-w-3xl">
                <div className="inline-flex items-center gap-2 mb-4">
                  <Status tone="ok">MediaPipe Client AI</Status>
                  <span className="text-muted">·</span>
                  <span className="label text-muted">On-Demand WebRTC</span>
                  <span className="text-muted">·</span>
                  <span className="mono text-xs text-accent-text font-medium">$0.00 SFU Media Bandwidth</span>
                </div>

                <h1 className="display text-[clamp(2.4rem,5.8vw,4.8rem)] text-ink">
                  High-integrity assessment, <br className="hidden sm:inline" />
                  without media server costs.
                </h1>

                <p className="prose-measure mt-5 text-base sm:text-lg text-muted">
                  FairTest moves facial orientation estimation, dual-camera verification, acoustic whisper logging, and PRNG question shuffling entirely into candidate client runtimes. Instructors initiate direct WebRTC live video inspection on demand without centralized media servers.
                </p>

                <div className="mt-8 flex flex-wrap gap-3">
                  <a href="#gate-portals" className="inline-flex h-11 px-5 rounded-md bg-ink text-bg font-medium text-xs items-center gap-2 hover:bg-accent hover:text-accent-ink transition-colors">
                    Launch Candidate Gate <ArrowRight className="size-3.5" />
                  </a>
                  <Link href="/admin/dashboard" className="inline-flex h-11 px-5 rounded-md border border-line-strong bg-surface text-ink font-medium text-xs items-center gap-2 hover:border-ink hover:bg-ink hover:text-bg transition-colors">
                    Instructor Workspace
                  </Link>
                  <Link href="/design-system" className="inline-flex h-11 px-4 rounded-md border border-line text-muted font-medium text-xs items-center gap-2 hover:text-ink hover:border-line-strong transition-colors">
                    Design Tokens Specimen
                  </Link>
                </div>
              </div>

              {/* Telemetry Strip */}
              <div className="mt-12 grid grid-cols-2 sm:grid-cols-4 gap-3 max-w-4xl">
                <div className="relative rounded-lg border border-line-strong bg-surface p-4">
                  <RegMarks />
                  <span className="label text-muted block">Infrastructure Cost</span>
                  <p className="mono text-xl font-bold text-ink mt-1">$0.00</p>
                  <span className="label text-ok mt-1 block">Zero SFU / MCU</span>
                </div>

                <div className="relative rounded-lg border border-line-strong bg-surface p-4">
                  <RegMarks />
                  <span className="label text-muted block">Signaling Latency</span>
                  <p className="mono text-xl font-bold text-ink mt-1">&lt; 85 ms</p>
                  <span className="label text-accent-text mt-1 block">Supabase Realtime</span>
                </div>

                <div className="relative rounded-lg border border-line-strong bg-surface p-4">
                  <RegMarks />
                  <span className="label text-muted block">Client GPU Load</span>
                  <p className="mono text-xl font-bold text-ink mt-1">1.8%</p>
                  <span className="label text-muted mt-1 block">WebGL Acceleration</span>
                </div>

                <div className="relative rounded-lg border border-line-strong bg-surface p-4">
                  <RegMarks />
                  <span className="label text-muted block">Anti-Cheat Shuffle</span>
                  <p className="mono text-xl font-bold text-ink mt-1">PRNG</p>
                  <span className="label text-warn mt-1 block">Deterministic Seed</span>
                </div>
              </div>
            </div>
          </section>

          {/* Dual Gateway Portals */}
          <div id="gate-portals" className="shell grid gap-8 md:grid-cols-2 items-stretch">
            {/* Candidate Portal */}
            <div className="relative rounded-lg border border-line-strong bg-surface p-7 sm:p-8 flex flex-col justify-between space-y-6">
              <RegMarks />

              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="size-10 rounded-md border border-line-strong bg-sunken flex items-center justify-center text-ink">
                    <KeyRound className="size-5" />
                  </div>
                  <span className="label text-muted">Candidate Gateway</span>
                </div>

                <div>
                  <h2 className="text-xl font-semibold tracking-tight text-ink">
                    Enter Examination Gate
                  </h2>
                  <p className="text-xs text-muted mt-1 leading-relaxed">
                    Provide your institutional evaluation code to calibrate MediaPipe computer vision, run camera &amp; screen diagnostics, and begin the assessment.
                  </p>
                </div>

                {codeError && (
                  <div className="p-3 rounded-md border border-fail bg-sunken text-xs text-fail">
                    {codeError}
                  </div>
                )}

                <form onSubmit={handleAccessCodeSubmit} className="space-y-3 pt-1">
                  <div className="space-y-1">
                    <label className="label text-muted">Examination Access Code</label>
                    <input
                      type="text"
                      value={examCodeInput}
                      onChange={(e) => setExamCodeInput(e.target.value)}
                      placeholder="e.g. CS301-PROCTORED"
                      className="mono block h-11 w-full rounded-md border border-line-strong bg-bg px-3.5 text-xs font-semibold text-ink uppercase tracking-wider focus:outline-none focus:ring-2 focus:ring-ink"
                    />
                  </div>

                  <Button type="submit" variant="primary" className="w-full">
                    <span>Validate &amp; Open Gate</span>
                    <ArrowRight className="size-3.5" />
                  </Button>
                </form>

                <div className="pt-4 border-t border-line space-y-2">
                  <span className="label text-muted block">Direct Evaluation Links:</span>
                  <div className="space-y-2">
                    <Link
                      href="/exam/exam-cs301?code=CS301-PROCTORED"
                      className="group flex items-center justify-between p-3 rounded-md border border-line bg-bg hover:border-line-strong transition-colors"
                    >
                      <div>
                        <div className="text-xs font-medium text-ink group-hover:text-accent-text">
                          CS301: Advanced Data Structures
                        </div>
                        <div className="label text-[10px] text-muted">45 mins · 6 Questions · WebRTC Enabled</div>
                      </div>
                      <span className="mono text-[11px] font-semibold text-muted group-hover:text-ink">
                        CS301-PROCTORED →
                      </span>
                    </Link>

                    <Link
                      href="/exam/exam-bio101?code=BIO101-ACCESS"
                      className="group flex items-center justify-between p-3 rounded-md border border-line bg-bg hover:border-line-strong transition-colors"
                    >
                      <div>
                        <div className="text-xs font-medium text-ink group-hover:text-accent-text">
                          BIO101: Molecular &amp; Cell Biology
                        </div>
                        <div className="label text-[10px] text-muted">30 mins · 2 Questions · Strict Lockdown</div>
                      </div>
                      <span className="mono text-[11px] font-semibold text-muted group-hover:text-ink">
                        BIO101-ACCESS →
                      </span>
                    </Link>
                  </div>
                </div>
              </div>
            </div>

            {/* Instructor / Admin Suite */}
            <div className="relative rounded-lg border border-line-strong bg-surface p-7 sm:p-8 flex flex-col justify-between space-y-6">
              <RegMarks />

              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="size-10 rounded-md border border-line-strong bg-ink text-bg flex items-center justify-center">
                    <Lock className="size-5" />
                  </div>
                  <span className="label text-muted">Instructor Suite</span>
                </div>

                <div>
                  <h2 className="text-xl font-semibold tracking-tight text-ink">
                    Instructor Workspace &amp; Live Cockpit
                  </h2>
                  <p className="text-xs text-muted mt-1 leading-relaxed">
                    Create polymorphic question suites, configure MediaPipe anomaly thresholds, monitor real-time candidate decibels, and initiate P2P WebRTC inspect feeds.
                  </p>
                </div>

                <div className="rounded-md border border-line bg-sunken p-3.5 space-y-1.5">
                  <span className="label text-muted block">Demo Credentials</span>
                  <div className="mono text-xs text-ink flex items-center gap-4">
                    <span>Email: <strong>admin@fairtest.io</strong></span>
                    <span>Pass: <strong>fairtest2026</strong></span>
                  </div>
                </div>

                <div className="pt-2 space-y-2.5">
                  <Link
                    href="/admin/login"
                    className="flex h-11 w-full items-center justify-center gap-2 rounded-md bg-accent text-accent-ink font-medium text-xs hover:bg-ink hover:text-bg transition-colors"
                  >
                    <span>Sign In to Admin Workspace</span>
                    <ArrowRight className="size-3.5" />
                  </Link>

                  <div className="grid grid-cols-2 gap-2 pt-1">
                    <Link
                      href="/admin/exams/exam-cs301/builder"
                      className="flex h-10 items-center justify-center gap-1.5 rounded-md border border-line-strong bg-bg text-xs font-medium text-ink hover:bg-ink hover:text-bg transition-colors"
                    >
                      <Layers className="size-3.5" />
                      <span>Exam Builder</span>
                    </Link>

                    <Link
                      href="/admin/exams/exam-cs301/proctor"
                      className="flex h-10 items-center justify-center gap-1.5 rounded-md border border-line-strong bg-bg text-xs font-medium text-ink hover:bg-ink hover:text-bg transition-colors"
                    >
                      <Video className="size-3.5 text-accent-text" />
                      <span>Live Cockpit</span>
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </main>
      ) : (
        <main className="shell py-10 flex-1">
          <ArchitectureDocs />
        </main>
      )}

      {/* Groundwork Editorial Footer */}
      <footer className="border-t border-line bg-surface py-8">
        <div className="shell flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-muted">
          <div className="flex items-center gap-2.5">
            <Mark className="size-4 text-ink" />
            <span className="font-semibold text-ink">FairTest Groundwork Edition</span>
            <span>· Serverless Proctored Architecture</span>
          </div>

          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => setActiveTab("schema")}
              className="hover:text-ink transition-colors"
            >
              Schema &amp; Mitigations
            </button>
            <Link href="/design-system" className="hover:text-ink transition-colors">
              Design System Specimen
            </Link>
            <Link href="/admin/dashboard" className="hover:text-ink transition-colors">
              Admin Workspace
            </Link>
          </div>
        </div>
      </footer>

      {/* Design System Tuner Dialog */}
      <Dialog
        open={showTuner}
        onClose={() => setShowTuner(false)}
        title="Live Token Tuner"
      >
        <p className="text-xs text-muted mb-4">
          Adjust the global design parameters in real-time. Changes are applied immediately to all tokens, surfaces, borders, and typography.
        </p>
        <Tuner />
        <div className="mt-6 flex justify-end">
          <Button variant="primary" size="sm" onClick={() => setShowTuner(false)}>
            Done
          </Button>
        </div>
      </Dialog>
    </div>
  );
}
