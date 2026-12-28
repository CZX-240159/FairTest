"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { FairTestStore } from "@/lib/store";
import { Exam, PROCTORING_PRESETS, DEFAULT_CREDENTIAL_RULES } from "@/types/exam";
import { AdminDevicePreviewModal } from "@/components/builder/AdminDevicePreviewModal";
import {
  Plus,
  Layers,
  Video,
  KeyRound,
  LogOut,
  Copy,
  Check,
  AlertTriangle,
  Award,
  Trash2,
  Search,
  Smartphone,
  Lock,
  Unlock,
  Palette,
} from "lucide-react";
import {
  Mark,
  Status,
  Button,
  Dialog,
  Segmented,
  ThemeToggle,
  RegMarks,
  useToast,
  cx,
} from "@/components/ui/groundwork";

export default function AdminDashboardPage() {
  const router = useRouter();
  const toast = useToast();
  const [exams, setExams] = useState<Exam[]>([]);
  const [isClient, setIsClient] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [previewExam, setPreviewExam] = useState<Exam | null>(null);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterTab, setFilterTab] = useState<"all" | "published" | "draft">("all");

  const [newTitle, setNewTitle] = useState("");
  const [newDuration, setNewDuration] = useState(45);
  const [newPreset, setNewPreset] = useState<"Standard" | "Strict" | "Low">("Standard");

  useEffect(() => {
    setIsClient(true);
    if (!FairTestStore.isAdminAuthenticated()) {
      router.push("/admin/login");
      return;
    }
    setExams(FairTestStore.getExams());
  }, [router]);

  // Keyboard shortcut: N for New Exam
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (
        (e.key === "n" || e.key === "N") &&
        !isCreateModalOpen &&
        !(e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement)
      ) {
        e.preventDefault();
        setIsCreateModalOpen(true);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isCreateModalOpen]);

  const handleSignOut = () => {
    FairTestStore.setAdminAuthenticated(false);
    router.push("/admin/login");
  };

  const copyMagicLink = (exam: Exam) => {
    const origin = typeof window !== "undefined" ? window.location.origin : "http://localhost:3000";
    const link = `${origin}/exam/${exam.id}${
      exam.credential_rules.require_access_code && exam.credential_rules.access_code
        ? `?code=${encodeURIComponent(exam.credential_rules.access_code)}`
        : ""
    }`;
    navigator.clipboard.writeText(link);
    setCopiedId(exam.id);
    toast(`Copied magic link for "${exam.title}" to clipboard`);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleCreateExam = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    const newId = "exam-" + Math.random().toString(36).substring(2, 8);
    const created: Exam = {
      id: newId,
      title: newTitle.trim(),
      description: "Online assessment proctored with client-side AI and on-demand WebRTC.",
      duration_minutes: newDuration,
      passing_score: 70,
      shuffle_questions: true,
      shuffle_options: true,
      sample_pool_size: null,
      is_published: true,
      pre_exam_notice: "Ensure your testing area is quiet, well-lit, and undisturbed.",
      require_honor_code_agreement: true,
      allow_return_to_previous_questions: true,
      proctoring_config: { ...PROCTORING_PRESETS[newPreset] },
      result_release_policy: {
        result_release_mode: "immediate",
        show_score_to_student: true,
        show_explanations_to_student: true,
        results_released: true,
      },
      credential_rules: {
        ...DEFAULT_CREDENTIAL_RULES,
        access_code: "CODE-" + Math.random().toString(36).substring(2, 6).toUpperCase(),
      },
      questions: [
        {
          id: "q_" + Math.random().toString(36).substring(2, 8),
          exam_id: newId,
          order_index: 0,
          type: "single_choice",
          question_text: "Sample Multiple Choice Question Prompt",
          points: 2,
          has_negative_marking: false,
          negative_points: 0,
          options: [
            { id: "opt_1", text: "Option A (Correct)", is_correct: true },
            { id: "opt_2", text: "Option B", is_correct: false },
          ],
        },
      ],
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    FairTestStore.saveExam(created);
    setExams(FairTestStore.getExams());
    setIsCreateModalOpen(false);
    setNewTitle("");
    toast(`Assessment "${created.title}" created successfully`);
    router.push(`/admin/exams/${newId}/builder`);
  };

  const handleDeleteExam = (id: string) => {
    if (confirm("Are you sure you want to delete this examination?")) {
      FairTestStore.deleteExam(id);
      setExams(FairTestStore.getExams());
      toast("Assessment removed");
    }
  };

  if (!isClient) return null;

  const allAttempts = exams.flatMap((ex) => FairTestStore.getAttempts(ex.id));
  const activeNowCount = allAttempts.filter((a) => a.status === "in_progress").length;
  const flaggedCount = allAttempts.filter((a) => a.is_flagged || a.violation_count > 0).length;
  const completedCount = allAttempts.filter((a) => a.status === "submitted").length;

  const filteredExams = exams.filter((ex) => {
    if (filterTab === "published" && !ex.is_published) return false;
    if (filterTab === "draft" && ex.is_published) return false;
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      return ex.title.toLowerCase().includes(q) || ex.description.toLowerCase().includes(q);
    }
    return true;
  });

  return (
    <div className="min-h-screen bg-bg text-ink flex flex-col selection:bg-accent selection:text-accent-ink">
      {/* Device Frame Preview Modal */}
      {previewExam && (
        <AdminDevicePreviewModal
          exam={previewExam}
          isOpen={Boolean(previewExam)}
          onClose={() => setPreviewExam(null)}
        />
      )}

      {/* Groundwork Header */}
      <header className="sticky top-0 z-40 border-b border-line bg-bg/90 backdrop-blur-md">
        <div className="shell flex h-16 items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Link href="/" className="flex items-center gap-2.5 text-ink group">
              <Mark className="size-5 text-ink transition-transform duration-200 group-hover:scale-105" />
              <span className="text-sm font-semibold tracking-tight [font-stretch:112%]">
                FairTest Admin
              </span>
            </Link>
            <span className="text-line-strong">/</span>
            <span className="label text-muted">Instructor Workspace</span>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <Link
              href="/design-system"
              className="hidden sm:inline-flex items-center gap-1 h-9 px-2.5 rounded-md border border-line text-xs font-medium text-muted hover:text-ink hover:border-line-strong transition-colors"
            >
              <Palette className="size-3 text-accent-text" />
              <span>Tokens</span>
            </Link>

            <Button
              variant="primary"
              size="sm"
              onClick={() => setIsCreateModalOpen(true)}
              className="gap-1.5"
            >
              <Plus className="size-3.5" />
              <span>New Exam</span>
              <kbd className="mono text-[10px] bg-bg text-ink px-1 py-0.2 rounded-xs ml-1">N</kbd>
            </Button>

            <ThemeToggle />

            <button
              type="button"
              onClick={handleSignOut}
              title="Sign Out"
              className="grid size-9 place-items-center rounded-md border border-line text-muted hover:text-ink hover:bg-ink/6 transition-colors"
            >
              <LogOut className="size-3.5" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Workspace Body */}
      <main className="shell flex-1 py-8 sm:py-10 space-y-8">
        {/* Title and Summary Metrics Strip */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 pb-6 border-b border-line">
          <div>
            <p className="label mb-2 text-accent-text">Monitoring &amp; Administration</p>
            <h1 className="display text-2xl sm:text-3xl text-ink">
              Assessments &amp; Live Cockpit
            </h1>
            <p className="prose-measure text-xs sm:text-sm text-muted mt-1">
              Active exams, candidate credentials, automated MediaPipe AI rules, and on-demand WebRTC streams.
            </p>
          </div>

          {/* Quick Metrics Cards */}
          <div className="grid grid-cols-3 gap-3">
            <div className="relative rounded-lg border border-line-strong bg-surface p-3.5 min-w-[120px]">
              <RegMarks />
              <span className="label text-muted block">Active Now</span>
              <div className="flex items-center gap-1.5 mt-1">
                <span className="size-1.5 rounded-full bg-ok" />
                <span className="mono text-base font-bold text-ink">{activeNowCount}</span>
              </div>
            </div>

            <div className="relative rounded-lg border border-line-strong bg-surface p-3.5 min-w-[120px]">
              <RegMarks />
              <span className="label text-muted block">Incidents</span>
              <div className="flex items-center gap-1.5 mt-1">
                <span className="size-1.5 rounded-full bg-warn" />
                <span className="mono text-base font-bold text-warn">{flaggedCount}</span>
              </div>
            </div>

            <div className="relative rounded-lg border border-line-strong bg-surface p-3.5 min-w-[120px]">
              <RegMarks />
              <span className="label text-muted block">Submissions</span>
              <div className="flex items-center gap-1.5 mt-1">
                <span className="size-1.5 rounded-full bg-accent" />
                <span className="mono text-base font-bold text-ink">{completedCount}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Filter and Search Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <Segmented
            legend="Filter examinations"
            options={[
              { id: "all", name: "All Exams" },
              { id: "published", name: "Published" },
              { id: "draft", name: "Drafts" },
            ]}
            value={filterTab}
            onChange={(val) => setFilterTab(val as "all" | "published" | "draft")}
          />

          <div className="relative sm:w-80">
            <Search className="size-3.5 text-muted absolute left-3 top-3" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter assessments by title..."
              className="mono block h-9 w-full rounded-md border border-line-strong bg-surface pl-9 pr-3 text-xs text-ink placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-ink"
            />
          </div>
        </div>

        {/* Exam Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredExams.map((exam) => {
            const attempts = FairTestStore.getAttempts(exam.id);
            const activeCount = attempts.filter((a) => a.status === "in_progress").length;
            const flags = attempts.filter((a) => a.is_flagged || a.violation_count > 0).length;

            return (
              <div
                key={exam.id}
                className="relative rounded-lg border border-line-strong bg-surface p-6 flex flex-col justify-between space-y-5 transition-all hover:border-ink"
              >
                <RegMarks />

                <div className="space-y-3.5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <h2 className="text-base font-semibold tracking-tight text-ink">
                          {exam.title}
                        </h2>
                        <Status tone={exam.is_published ? "ok" : "neutral"}>
                          {exam.is_published ? "Published" : "Draft"}
                        </Status>
                      </div>
                      <p className="text-xs text-muted line-clamp-2 leading-relaxed">
                        {exam.description}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleDeleteExam(exam.id)}
                      title="Delete Exam"
                      className="text-muted hover:text-fail p-1 rounded-sm hover:bg-ink/6 transition-colors"
                    >
                      <Trash2 className="size-3.5" />
                    </button>
                  </div>

                  {/* Micro Specs Badges */}
                  <div className="flex flex-wrap items-center gap-1.5 text-xs">
                    <span className="mono rounded-xs bg-sunken px-2 py-0.5 text-[11px] text-ink border border-line">
                      {exam.questions.length} Questions
                    </span>
                    <span className="mono rounded-xs bg-sunken px-2 py-0.5 text-[11px] text-ink border border-line">
                      {exam.duration_minutes} Mins
                    </span>
                    <span className="mono rounded-xs bg-sunken px-2 py-0.5 text-[11px] text-ink border border-line">
                      {exam.proctoring_config.preset_name || "Standard"} Profile
                    </span>

                    {exam.allow_return_to_previous_questions === false ? (
                      <span className="mono rounded-xs bg-sunken text-warn border border-line px-2 py-0.5 text-[11px] font-semibold flex items-center gap-1">
                        <Lock className="size-2.5" />
                        Linear Mode
                      </span>
                    ) : (
                      <span className="mono rounded-xs bg-sunken text-accent-text border border-line px-2 py-0.5 text-[11px] font-semibold flex items-center gap-1">
                        <Unlock className="size-2.5" />
                        Flexible Review
                      </span>
                    )}

                    {exam.require_honor_code_agreement && (
                      <span className="mono rounded-xs bg-sunken text-muted border border-line px-2 py-0.5 text-[11px]">
                        Honor Code Req.
                      </span>
                    )}

                    {activeCount > 0 && (
                      <Status tone="ok">
                        {activeCount} Active Now
                      </Status>
                    )}

                    {flags > 0 && (
                      <Status tone="warn">
                        {flags} Flags
                      </Status>
                    )}
                  </div>

                  {/* Passcode & Magic Link Strip */}
                  <div className="p-2.5 bg-sunken rounded-md border border-line flex items-center justify-between gap-2 text-xs">
                    <div className="flex items-center gap-2 min-w-0">
                      <KeyRound className="size-3.5 text-muted shrink-0" />
                      <span className="mono text-[11px] text-ink truncate">
                        Passcode: <strong>{exam.credential_rules.access_code || "None"}</strong>
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => copyMagicLink(exam)}
                        className="h-7 px-2 text-[11px]"
                      >
                        {copiedId === exam.id ? (
                          <>
                            <Check className="size-3 text-ok" />
                            <span>Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="size-3 text-muted" />
                            <span>Magic Link</span>
                          </>
                        )}
                      </Button>

                      <button
                        type="button"
                        onClick={() => setPreviewExam(exam)}
                        title="Simulate Multi-Device View"
                        className="grid size-7 place-items-center rounded-sm text-muted hover:text-ink hover:bg-ink/8 transition-colors"
                      >
                        <Smartphone className="size-3.5" />
                      </button>
                    </div>
                  </div>
                </div>

                {/* Primary Actions Row */}
                <div className="grid grid-cols-2 gap-2 pt-3 border-t border-line">
                  <Link
                    href={`/admin/exams/${exam.id}/builder`}
                    className="inline-flex h-10 items-center justify-center gap-1.5 rounded-md border border-line-strong bg-bg text-xs font-medium text-ink hover:bg-ink hover:text-bg transition-colors"
                  >
                    <Layers className="size-3.5" />
                    <span>Edit Exam</span>
                  </Link>

                  <Link
                    href={`/admin/exams/${exam.id}/proctor`}
                    className="inline-flex h-10 items-center justify-center gap-1.5 rounded-md bg-ink text-bg text-xs font-medium hover:bg-accent hover:text-accent-ink transition-colors"
                  >
                    <Video className="size-3.5 text-accent-text" />
                    <span>Live Cockpit</span>
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </main>

      {/* New Exam Dialog */}
      <Dialog
        open={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        title="Create Assessment"
      >
        <p className="text-xs text-muted mb-4">
          Author questions with Google Drive CDN diagrams and choose an initial proctoring security profile.
        </p>

        <form onSubmit={handleCreateExam} className="space-y-4">
          <div className="space-y-1">
            <label className="label text-muted">Assessment Title</label>
            <input
              type="text"
              required
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="e.g. CS401: Distributed Systems Final"
              className="mono block h-10 w-full rounded-md border border-line-strong bg-bg px-3 text-xs text-ink focus:outline-none focus:ring-2 focus:ring-ink"
            />
          </div>

          <div className="space-y-1">
            <label className="label text-muted">Duration (Minutes)</label>
            <input
              type="number"
              min={5}
              max={300}
              value={newDuration}
              onChange={(e) => setNewDuration(parseInt(e.target.value) || 45)}
              className="mono block h-10 w-full rounded-md border border-line-strong bg-bg px-3 text-xs text-ink focus:outline-none focus:ring-2 focus:ring-ink"
            />
          </div>

          <div className="space-y-1.5">
            <label className="label text-muted">Security Profile</label>
            <Segmented
              legend="Security Profile"
              options={[
                { id: "Low", name: "Low" },
                { id: "Standard", name: "Standard" },
                { id: "Strict", name: "Strict" },
              ]}
              value={newPreset}
              onChange={(p) => setNewPreset(p as "Low" | "Standard" | "Strict")}
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-line">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setIsCreateModalOpen(false)}
            >
              Cancel
            </Button>

            <Button type="submit" variant="primary" size="sm">
              Create &amp; Open Builder
            </Button>
          </div>
        </form>
      </Dialog>
    </div>
  );
}
