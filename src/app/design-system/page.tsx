"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Check, Copy, RotateCcw, SlidersHorizontal } from "lucide-react";
import { usePrefs, ACCENTS, CORNERS } from "@/lib/prefs";
import {
  Button,
  Status,
  Switch,
  Segmented,
  Tabs,
  Dialog,
  SectionHead,
  Mark,
  ThemeToggle,
  Tuner,
  RegMarks,
  useToast,
  cx,
} from "@/components/ui/groundwork";

const SWATCH: Record<string, string> = {
  signal: "#ff4f17",
  cobalt: "#2f5bff",
  moss: "#b6e33a",
  teal: "#17c3a8",
};

export default function DesignSystemPage() {
  const { theme, accent, corners, reduced, systemReduced, setReduce, reset } = usePrefs();
  const toast = useToast();
  const [activeTab, setActiveTab] = useState<"specimen" | "tokens" | "components" | "motion">("specimen");
  const [demoDialogOpen, setDemoDialogOpen] = useState(false);
  const [demoSwitch, setDemoSwitch] = useState(true);
  const [demoSegmented, setDemoSegmented] = useState("option1");

  const copyToken = (val: string, label: string) => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(val);
      toast(`Copied ${label} (${val}) to clipboard`);
    }
  };

  return (
    <div className="min-h-screen bg-bg text-ink selection:bg-accent selection:text-accent-ink pb-24">
      {/* Top Header */}
      <header className="sticky top-0 z-40 border-b border-line bg-bg/90 backdrop-blur-md">
        <div className="shell flex h-16 items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="flex items-center gap-2 text-xs font-medium text-muted hover:text-ink transition-colors"
            >
              <ArrowLeft className="size-3.5" />
              <span>Back to FairTest</span>
            </Link>
            <span className="text-line-strong">/</span>
            <div className="flex items-center gap-2">
              <Mark className="size-4 text-ink" />
              <span className="text-sm font-semibold tracking-tight [font-stretch:112%]">
                Groundwork Design System
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Status tone="ok">Tokens Active</Status>
            <ThemeToggle />
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-x-clip border-b border-line">
        <div aria-hidden="true" className="plot absolute inset-0 -z-10 opacity-60" />
        <div className="shell pt-10 pb-12 sm:pt-14 sm:pb-16">
          <div className="max-w-3xl">
            <p className="label mb-3 text-accent-text">Design Architecture</p>
            <h1 className="display text-[clamp(2.2rem,5vw,4.2rem)]">
              Precision design tokens, motion rules, and editorial craft.
            </h1>
            <p className="prose-measure mt-4 text-base sm:text-lg text-muted">
              FairTest is built upon Groundwork: a token-driven interface system featuring native typography (Archivo Variable &amp; Martian Mono), dual-theme luminance control, customizable accents, and accessible focus outlines.
            </p>
          </div>

          {/* Navigation Tabs */}
          <div className="mt-8">
            <Tabs
              label="System views"
              idBase="ds-tabs"
              tabs={[
                { id: "specimen", name: "Interactive Specimen" },
                { id: "tokens", name: "Color & Typography Tokens" },
                { id: "components", name: "Component Library" },
                { id: "motion", name: "Motion & Durations" },
              ]}
              value={activeTab}
              onChange={setActiveTab}
            />
          </div>
        </div>
      </section>

      {/* Main Tab Content */}
      <main className="shell pt-10">
        {activeTab === "specimen" && (
          <div className="grid gap-8 lg:grid-cols-12 items-start">
            <div className="lg:col-span-5 space-y-6">
              <div>
                <h2 className="text-xl font-semibold tracking-tight text-ink">
                  Live Global Tuner
                </h2>
                <p className="text-xs text-muted mt-1 leading-relaxed">
                  Toggle accent palettes, corner radii, and color schemes. These changes propagate dynamically to CSS variables across the entire platform.
                </p>
              </div>

              <div className="rounded-lg border border-line-strong bg-surface p-5 shadow-xs">
                <Tuner />
              </div>

              <div className="rounded-lg border border-line-strong bg-surface p-5 space-y-4">
                <h3 className="label text-muted">Accessibility &amp; Motion</h3>
                <Switch
                  label="Reduce Motion"
                  hint={
                    systemReduced
                      ? "System prefers reduced motion (enabled automatically)."
                      : "Suppresses transitions and motion animations across all pages."
                  }
                  checked={reduced}
                  disabled={systemReduced}
                  onChange={setReduce}
                />
              </div>
            </div>

            <div className="lg:col-span-7">
              <section
                aria-label="Live specimen"
                className="relative rounded-lg border border-line-strong bg-surface p-6 sm:p-8 space-y-6"
              >
                <RegMarks />

                <div className="border-b border-line pb-4 flex items-center justify-between">
                  <span className="label text-muted">Specimen Preview</span>
                  <span className="label text-accent-text">Real-time Render</span>
                </div>

                <div>
                  <h3 className="display text-3xl sm:text-4xl text-ink">
                    Integrity that <span className="bg-accent px-1.5 text-accent-ink">holds</span>
                  </h3>
                  <p className="mono mt-2 text-xs text-muted">
                    Archivo 620 · width 116 · tracking −0.04em · Martian Mono numerals
                  </p>
                </div>

                <div className="flex flex-wrap gap-2.5">
                  <Button variant="primary" onClick={() => toast("Primary button pressed")}>
                    Primary Action
                  </Button>
                  <Button variant="accent" onClick={() => toast("Accent button pressed")}>
                    Accent Action
                  </Button>
                  <Button variant="secondary" onClick={() => toast("Secondary button pressed")}>
                    Secondary
                  </Button>
                  <Button variant="ghost" onClick={() => toast("Ghost button pressed")}>
                    Ghost
                  </Button>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-medium text-ink">Passcode / Input Specimen</label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      readOnly
                      value="CS301-PROCTORED-SEEDED"
                      className="mono block h-10 flex-1 rounded-md border border-line-strong bg-bg px-3 text-xs text-ink focus:outline-none"
                    />
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => copyToken("CS301-PROCTORED-SEEDED", "Passcode")}
                    >
                      <Copy className="size-3.5" />
                      <span>Copy</span>
                    </Button>
                  </div>
                </div>

                <div className="pt-2 border-t border-line flex items-center justify-between text-xs text-muted">
                  <Status tone="ok">All tokens verified</Status>
                  <span className="mono">Theme: {theme} · Accent: {accent} · Corners: {corners}</span>
                </div>
              </section>
            </div>
          </div>
        )}

        {activeTab === "tokens" && (
          <div className="space-y-10">
            <div>
              <SectionHead
                kicker="Palette"
                title="Semantic CSS Custom Properties"
              >
                <p>
                  Tokens are defined by role rather than absolute value. In dark mode, surfaces invert while contrast ratios remain strictly above WCAG AA (4.5:1).
                </p>
              </SectionHead>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {[
                { name: "--bg", label: "Background Ground", role: "Page ground canvas" },
                { name: "--surface", label: "Surface Layer", role: "Raised cards and dialogs" },
                { name: "--sunken", label: "Sunken Well", role: "Code blocks and inputs" },
                { name: "--ink", label: "Primary Ink", role: "Main text and solid buttons" },
                { name: "--muted", label: "Muted Text", role: "Sub-headings, captions, hints" },
                { name: "--line", label: "Subtle Line", role: "Dividers and table rows" },
                { name: "--line-strong", label: "Strong Line", role: "Card borders and focus rings" },
                { name: "--accent", label: "Signal Accent", role: "Focal micro-fills" },
                { name: "--ok", label: "Success Tone", role: "Passing checks and verified state" },
                { name: "--warn", label: "Warning Tone", role: "Suspicious gaze / audio anomalies" },
                { name: "--fail", label: "Failure Tone", role: "Violations and lockouts" },
              ].map((token) => (
                <div
                  key={token.name}
                  onClick={() => copyToken(`var(${token.name})`, token.label)}
                  className="group relative cursor-pointer rounded-lg border border-line bg-surface p-4 transition-all hover:border-line-strong hover:shadow-xs"
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="mono text-xs font-semibold text-ink">{token.name}</span>
                    <span className="label text-[10px] text-muted group-hover:text-ink">Copy</span>
                  </div>
                  <div className="flex items-center gap-3 mt-3">
                    <div
                      className="size-8 rounded-md border border-line-strong shrink-0"
                      style={{ background: `var(${token.name})` }}
                    />
                    <div>
                      <div className="text-xs font-medium text-ink">{token.label}</div>
                      <div className="text-[11px] text-muted">{token.role}</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === "components" && (
          <div className="space-y-12">
            <SectionHead kicker="Elements" title="Accessible Native Primitives">
              <p>
                Components prioritize native HTML elements (`&lt;dialog&gt;`, `&lt;input type=&quot;radio&quot;&gt;`, `&lt;button&gt;`) with full keyboard navigability and high-craft tactile transitions.
              </p>
            </SectionHead>

            <div className="grid gap-6 sm:grid-cols-2">
              {/* Segmented Controls */}
              <div className="rounded-lg border border-line-strong bg-surface p-6 space-y-4">
                <h3 className="label text-muted">Segmented Control</h3>
                <p className="text-xs text-muted">
                  Arrow keys navigate between segments. Tab cycles out. Focus outlines are distinct and offset.
                </p>
                <Segmented
                  legend="Mode selection"
                  options={[
                    { id: "option1", name: "Dual Stream" },
                    { id: "option2", name: "Camera Feed" },
                    { id: "option3", name: "Screen Only" },
                  ]}
                  value={demoSegmented}
                  onChange={setDemoSegmented}
                />
              </div>

              {/* Status Indicators */}
              <div className="rounded-lg border border-line-strong bg-surface p-6 space-y-4">
                <h3 className="label text-muted">Status Indicators</h3>
                <p className="text-xs text-muted">
                  High-contrast semantic states with animated micro-dots.
                </p>
                <div className="flex flex-wrap gap-4">
                  <Status tone="ok">Stream Verified</Status>
                  <Status tone="warn">Gaze Anomaly</Status>
                  <Status tone="fail">Multiple Faces</Status>
                  <Status tone="neutral">Idle Session</Status>
                </div>
              </div>

              {/* Dialog Modal */}
              <div className="rounded-lg border border-line-strong bg-surface p-6 space-y-4">
                <h3 className="label text-muted">Native Dialog</h3>
                <p className="text-xs text-muted">
                  Uses the HTML5 `&lt;dialog&gt;` element with backdrop blur and smooth exit scaling.
                </p>
                <Button variant="secondary" onClick={() => setDemoDialogOpen(true)}>
                  Open Sample Dialog
                </Button>
              </div>

              {/* Switch Component */}
              <div className="rounded-lg border border-line-strong bg-surface p-6 space-y-4">
                <h3 className="label text-muted">Accessible Switch</h3>
                <p className="text-xs text-muted">
                  Includes miniature checkmark inside knob with spring transition.
                </p>
                <Switch
                  label="Audio Decibel Lockout"
                  hint="Automatically log incident if ambient decibels exceed -42 dBFS"
                  checked={demoSwitch}
                  onChange={setDemoSwitch}
                />
              </div>
            </div>

            <Dialog
              open={demoDialogOpen}
              onClose={() => setDemoDialogOpen(false)}
              title="Native Dialog Demonstration"
            >
              <p className="text-xs text-muted leading-relaxed">
                This dialog uses native browser modal semantics. Pressing <kbd className="mono bg-sunken px-1 rounded">Escape</kbd> or clicking the backdrop dismisses it automatically. Focus is trapped within the dialog container.
              </p>
              <div className="mt-5 flex justify-end gap-2">
                <Button variant="secondary" size="sm" onClick={() => setDemoDialogOpen(false)}>
                  Cancel
                </Button>
                <Button variant="primary" size="sm" onClick={() => setDemoDialogOpen(false)}>
                  Acknowledge
                </Button>
              </div>
            </Dialog>
          </div>
        )}

        {activeTab === "motion" && (
          <div className="space-y-10">
            <SectionHead kicker="Timing" title="Motion Ladder &amp; Easing Curves">
              <p>
                Animation durations follow strict perceptual thresholds. Transitions apply exclusively to `transform` and `opacity` to maintain 60 FPS performance.
              </p>
            </SectionHead>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-lg border border-line-strong bg-surface p-6 space-y-3">
                <span className="label text-accent-text">Ease-Out Strong</span>
                <p className="mono text-xs text-ink">cubic-bezier(0.23, 1, 0.32, 1)</p>
                <p className="text-xs text-muted">
                  Used for elements entering or leaving the viewport, modal dialogs, and floating toasts.
                </p>
              </div>

              <div className="rounded-lg border border-line-strong bg-surface p-6 space-y-3">
                <span className="label text-accent-text">Ease-In-Out Strong</span>
                <p className="mono text-xs text-ink">cubic-bezier(0.77, 0, 0.175, 1)</p>
                <p className="text-xs text-muted">
                  Used for persistent elements traveling across the screen (such as loading progress sweeps).
                </p>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
