"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Layers,
  Video,
  Database,
  RefreshCw,
  BookOpen,
  SlidersHorizontal,
  LayoutDashboard,
  Palette,
} from "lucide-react";
import { Exam } from "@/types/exam";
import { Mark, Status, ThemeToggle, Dialog, Tuner, Button, cx } from "@/components/ui/groundwork";

interface FairTestHeaderProps {
  currentView: "builder" | "take" | "proctor" | "schema";
  onViewChange: (view: "builder" | "take" | "proctor" | "schema") => void;
  exams: Exam[];
  selectedExamId: string;
  onSelectExamId: (id: string) => void;
  onResetData: () => void;
}

export function FairTestHeader({
  currentView,
  onViewChange,
  exams,
  selectedExamId,
  onSelectExamId,
  onResetData,
}: FairTestHeaderProps) {
  const [showTuner, setShowTuner] = useState(false);

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-line bg-bg/90 backdrop-blur-md transition-colors">
        <div className="shell flex h-16 items-center justify-between gap-3">
          {/* Brand Mark & Title */}
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="group flex items-center gap-2.5 rounded-md text-ink"
              aria-label="FairTest Platform"
            >
              <Mark className="size-5 text-ink transition-transform duration-200 group-hover:scale-105" />
              <div className="flex items-baseline gap-2">
                <span className="text-[17px] font-semibold tracking-tight [font-stretch:112%] text-ink">
                  FairTest
                </span>
                <span className="hidden sm:inline-block label text-muted border-l border-line pl-2">
                  Groundwork Engine
                </span>
              </div>
            </Link>

            <Status tone="ok" className="hidden lg:inline-flex">
              P2P Ready
            </Status>
          </div>

          {/* Module Navigation Tabs */}
          <nav aria-label="Modules" className="hidden md:flex items-center">
            <div className="inline-flex rounded-md border border-line-strong bg-surface p-0.5">
              <button
                type="button"
                onClick={() => onViewChange("take")}
                className={cx(
                  "flex h-9 items-center gap-1.5 rounded-sm px-3 text-xs font-medium transition-colors duration-150",
                  currentView === "take"
                    ? "bg-ink text-bg shadow-xs"
                    : "text-muted hover:text-ink hover:bg-ink/4"
                )}
              >
                <BookOpen className="size-3.5" />
                <span>Candidate Portal</span>
              </button>

              <button
                type="button"
                onClick={() => onViewChange("proctor")}
                className={cx(
                  "flex h-9 items-center gap-1.5 rounded-sm px-3 text-xs font-medium transition-colors duration-150",
                  currentView === "proctor"
                    ? "bg-ink text-bg shadow-xs"
                    : "text-muted hover:text-ink hover:bg-ink/4"
                )}
              >
                <Video className="size-3.5 text-accent" />
                <span>Proctor Cockpit</span>
              </button>

              <button
                type="button"
                onClick={() => onViewChange("builder")}
                className={cx(
                  "flex h-9 items-center gap-1.5 rounded-sm px-3 text-xs font-medium transition-colors duration-150",
                  currentView === "builder"
                    ? "bg-ink text-bg shadow-xs"
                    : "text-muted hover:text-ink hover:bg-ink/4"
                )}
              >
                <Layers className="size-3.5" />
                <span>Exam Builder</span>
              </button>

              <button
                type="button"
                onClick={() => onViewChange("schema")}
                className={cx(
                  "flex h-9 items-center gap-1.5 rounded-sm px-3 text-xs font-medium transition-colors duration-150",
                  currentView === "schema"
                    ? "bg-ink text-bg shadow-xs"
                    : "text-muted hover:text-ink hover:bg-ink/4"
                )}
              >
                <Database className="size-3.5" />
                <span className="hidden xl:inline">Supabase Schema</span>
              </button>
            </div>
          </nav>

          {/* Right Tools: Exam Picker, Admin Link, Design System, Tuner, ThemeToggle */}
          <div className="flex items-center gap-2">
            <Link
              href="/admin/dashboard"
              className="hidden sm:inline-flex items-center gap-1 h-9 px-2.5 rounded-md border border-line-strong text-xs font-medium text-ink bg-surface hover:bg-ink hover:text-bg transition-colors"
            >
              <LayoutDashboard className="size-3.5" />
              <span>Admin</span>
            </Link>

            <Link
              href="/design-system"
              className="hidden xl:inline-flex items-center gap-1 h-9 px-2.5 rounded-md border border-line text-xs font-medium text-muted hover:text-ink hover:border-line-strong transition-colors"
              title="Design System & Token Specimen"
            >
              <Palette className="size-3.5 text-accent-text" />
              <span>System</span>
            </Link>

            {/* Active Exam Selector */}
            <select
              value={selectedExamId}
              onChange={(e) => onSelectExamId(e.target.value)}
              className="h-9 text-xs font-medium bg-surface border border-line-strong rounded-md px-2.5 text-ink focus:outline-none focus:ring-2 focus:ring-ink max-w-[130px] sm:max-w-[160px] truncate"
              title="Active Assessment"
            >
              {exams.map((exam) => (
                <option key={exam.id} value={exam.id}>
                  {exam.title}
                </option>
              ))}
            </select>

            {/* Reset Data */}
            <button
              type="button"
              onClick={onResetData}
              title="Reset mock assessment & session states"
              className="grid size-9 place-items-center rounded-md border border-line text-muted hover:text-ink hover:bg-ink/6 transition-colors"
            >
              <RefreshCw className="size-3.5" />
            </button>

            {/* Design Tuner Dialog Button */}
            <button
              type="button"
              onClick={() => setShowTuner(true)}
              title="Adjust Design Tokens (Theme, Accent, Corners)"
              className="grid size-9 place-items-center rounded-md border border-line text-muted hover:text-ink hover:bg-ink/6 transition-colors"
            >
              <SlidersHorizontal className="size-3.5 text-accent-text" />
            </button>

            {/* Theme Toggle (Light / Dark) */}
            <ThemeToggle />
          </div>
        </div>

        {/* Mobile Module Subnav */}
        <div className="md:hidden border-t border-line px-3 py-2 flex items-center justify-around bg-surface overflow-x-auto">
          <button
            type="button"
            onClick={() => onViewChange("take")}
            className={cx(
              "px-2.5 py-1 text-xs font-medium rounded-sm whitespace-nowrap",
              currentView === "take" ? "bg-ink text-bg" : "text-muted hover:text-ink"
            )}
          >
            Candidate Portal
          </button>
          <button
            type="button"
            onClick={() => onViewChange("proctor")}
            className={cx(
              "px-2.5 py-1 text-xs font-medium rounded-sm whitespace-nowrap",
              currentView === "proctor" ? "bg-ink text-bg" : "text-muted hover:text-ink"
            )}
          >
            Proctor Cockpit
          </button>
          <button
            type="button"
            onClick={() => onViewChange("builder")}
            className={cx(
              "px-2.5 py-1 text-xs font-medium rounded-sm whitespace-nowrap",
              currentView === "builder" ? "bg-ink text-bg" : "text-muted hover:text-ink"
            )}
          >
            Exam Builder
          </button>
          <button
            type="button"
            onClick={() => onViewChange("schema")}
            className={cx(
              "px-2.5 py-1 text-xs font-medium rounded-sm whitespace-nowrap",
              currentView === "schema" ? "bg-ink text-bg" : "text-muted hover:text-ink"
            )}
          >
            Schema
          </button>
        </div>
      </header>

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
    </>
  );
}
