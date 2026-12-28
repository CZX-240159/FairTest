"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { Exam, Attempt, ViolationLog } from "@/types/exam";
import { FairTestStore } from "@/lib/store";
import { useOnDemandWebRTC } from "@/hooks/useOnDemandWebRTC";
import { StudentReportModal } from "@/components/results/StudentReportModal";
import { ExamLeaderboard } from "./ExamLeaderboard";
import {
  Video,
  Monitor,
  Mic,
  AlertTriangle,
  Eye,
  CheckCircle2,
  X,
  Volume2,
  AlertOctagon,
  Clock,
  Send,
  Camera,
  Search,
  Trophy,
  FileText,
  Users,
  ArrowLeft,
} from "lucide-react";
import {
  Mark,
  Status,
  Button,
  Segmented,
  ThemeToggle,
  RegMarks,
  useToast,
  cx,
} from "@/components/ui/groundwork";

interface LiveProctorDashboardProps {
  exam: Exam;
}

export function LiveProctorDashboard({ exam }: LiveProctorDashboardProps) {
  const toast = useToast();
  const [attempts, setAttempts] = useState<Attempt[]>(() =>
    FairTestStore.getAttempts(exam.id)
  );
  const [activeView, setActiveView] = useState<"grid" | "leaderboard">("grid");
  const [filterStatus, setFilterStatus] = useState<"all" | "in_progress" | "flagged" | "submitted">("all");
  const [searchQuery, setSearchQuery] = useState<string>("");

  // Modals state
  const [inspectingAttemptId, setInspectingAttemptId] = useState<string | null>(null);
  const [inspectLayoutMode, setInspectLayoutMode] = useState<"dual" | "camera" | "screen">("dual");
  const [auditAttemptId, setAuditAttemptId] = useState<string | null>(null);
  const [selectedStudentForReport, setSelectedStudentForReport] = useState<Attempt | null>(null);
  const [customWarningText, setCustomWarningText] = useState<string>(
    "Please keep your eyes focused on the screen."
  );

  // Video element refs for on-demand WebRTC
  const inspectWebcamRef = useRef<HTMLVideoElement | null>(null);
  const inspectScreenRef = useRef<HTMLVideoElement | null>(null);

  // WebRTC Hook for Admin
  const {
    inspectStudent,
    stopInspection,
    sendAdminAlert,
    forceSubmitCandidate,
    remoteWebcamStream,
    remoteScreenStream,
    connectionState,
    isSignaling,
  } = useOnDemandWebRTC({
    examId: exam.id,
    role: "admin",
  });

  // Attach remote WebRTC media streams
  useEffect(() => {
    if (inspectWebcamRef.current && remoteWebcamStream) {
      inspectWebcamRef.current.srcObject = remoteWebcamStream;
    }
  }, [remoteWebcamStream]);

  useEffect(() => {
    if (inspectScreenRef.current && remoteScreenStream) {
      inspectScreenRef.current.srcObject = remoteScreenStream;
    }
  }, [remoteScreenStream]);

  // Sync attempts periodically
  useEffect(() => {
    const interval = setInterval(() => {
      setAttempts(FairTestStore.getAttempts(exam.id));
    }, 2500);
    return () => clearInterval(interval);
  }, [exam.id]);

  const handleStartInspection = (attempt: Attempt) => {
    setInspectingAttemptId(attempt.id);
    inspectStudent(attempt.id);
    toast(`Initiating P2P WebRTC connection to ${attempt.student_name}`);
  };

  const handleCloseInspection = () => {
    stopInspection();
    setInspectingAttemptId(null);
  };

  const activeInspectedCandidate = attempts.find(
    (a) => a.id === inspectingAttemptId
  );
  const activeAuditCandidate = attempts.find((a) => a.id === auditAttemptId);

  // Filtered candidate list
  const filteredAttempts = attempts.filter((att) => {
    if (filterStatus === "in_progress" && att.status !== "in_progress") return false;
    if (filterStatus === "submitted" && att.status !== "submitted") return false;
    if (filterStatus === "flagged" && !att.is_flagged && att.violation_count === 0) return false;
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      return (
        att.student_name.toLowerCase().includes(q) ||
        (att.student_id && att.student_id.toLowerCase().includes(q))
      );
    }
    return true;
  });

  return (
    <div className="min-h-screen bg-bg text-ink flex flex-col selection:bg-accent selection:text-accent-ink pb-20">
      {/* Top Proctored Exam Header */}
      <header className="sticky top-0 z-40 border-b border-line bg-bg/90 backdrop-blur-md">
        <div className="shell flex h-16 items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Link
              href="/admin/dashboard"
              className="flex items-center gap-2 text-xs font-medium text-muted hover:text-ink transition-colors"
            >
              <ArrowLeft className="size-3.5" />
              <span className="hidden sm:inline">Instructor Dashboard</span>
            </Link>
            <span className="text-line-strong">/</span>
            <div className="flex items-center gap-2">
              <Mark className="size-4 text-ink" />
              <h1 className="text-sm font-semibold tracking-tight [font-stretch:112%] truncate max-w-[200px] sm:max-w-xs">
                {exam.title}
              </h1>
            </div>
            <Status tone="ok" className="hidden lg:inline-flex">
              Realtime Cockpit
            </Status>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <Segmented
              legend="Dashboard View"
              options={[
                { id: "grid", name: "Candidate Grid" },
                { id: "leaderboard", name: "Leaderboard" },
              ]}
              value={activeView}
              onChange={(v) => setActiveView(v as "grid" | "leaderboard")}
              size="sm"
            />
            <ThemeToggle />
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="shell flex-1 py-8 space-y-6">
        {activeView === "grid" ? (
          <>
            {/* Filter and Telemetry Strip */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-line">
              <div className="flex items-center gap-2">
                <Segmented
                  legend="Candidate Status"
                  options={[
                    { id: "all", name: "All Candidates" },
                    { id: "in_progress", name: "Active Now" },
                    { id: "flagged", name: "Flagged Incidents" },
                    { id: "submitted", name: "Submitted" },
                  ]}
                  value={filterStatus}
                  onChange={(v) => setFilterStatus(v as any)}
                  size="sm"
                />
              </div>

              <div className="relative sm:w-72">
                <Search className="size-3.5 text-muted absolute left-3 top-3" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search candidate name or ID..."
                  className="mono block h-9 w-full rounded-md border border-line-strong bg-surface pl-9 pr-3 text-xs text-ink placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-ink"
                />
              </div>
            </div>

            {/* Candidates Grid */}
            {filteredAttempts.length === 0 ? (
              <div className="rounded-lg border border-line-strong bg-surface p-12 text-center space-y-3">
                <Users className="size-8 text-muted mx-auto" />
                <h3 className="text-sm font-semibold text-ink">No candidates matching filter</h3>
                <p className="text-xs text-muted max-w-sm mx-auto">
                  Adjust your search or status filter to view active students.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredAttempts.map((attempt) => {
                  const isFlagged = attempt.is_flagged || attempt.violation_count > 0;
                  const isSubmitted = attempt.status === "submitted";

                  return (
                    <div
                      key={attempt.id}
                      className={cx(
                        "relative rounded-lg border bg-surface p-5 flex flex-col justify-between space-y-4 transition-all",
                        isFlagged
                          ? "border-warn/70 shadow-xs"
                          : "border-line-strong hover:border-ink"
                      )}
                    >
                      <RegMarks />

                      <div className="space-y-3">
                        {/* Header: Candidate ID & Status */}
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <div className="flex items-center gap-2">
                              <h3 className="text-sm font-semibold text-ink">
                                {attempt.student_name}
                              </h3>
                              {attempt.status === "in_progress" && (
                                <span className="size-1.5 rounded-full bg-ok" />
                              )}
                            </div>
                            <span className="mono text-[11px] text-muted">
                              {attempt.student_id}
                            </span>
                          </div>

                          <div className="flex items-center gap-1.5">
                            {isFlagged ? (
                              <Status tone="warn">
                                {attempt.violation_count} Flag{attempt.violation_count === 1 ? "" : "s"}
                              </Status>
                            ) : isSubmitted ? (
                              <Status tone="ok">Submitted</Status>
                            ) : (
                              <Status tone="neutral">In Progress</Status>
                            )}
                          </div>
                        </div>

                        {/* Stream Simulated Window or Placeholder */}
                        <div className="relative aspect-video rounded-md bg-sunken border border-line overflow-hidden flex items-center justify-center">
                          {attempt.status === "in_progress" ? (
                            <div className="w-full h-full flex flex-col items-center justify-center space-y-2 p-3 text-center">
                              <div className="size-8 rounded-full border border-line-strong bg-bg grid place-items-center text-muted">
                                <Camera className="size-4 text-accent-text" />
                              </div>
                              <span className="label text-[10px] text-muted">
                                Client MediaPipe Inference Active
                              </span>
                              <div className="flex items-center gap-2 text-[10px] text-muted">
                                <span>Eye Gaze: Center</span>
                                <span>·</span>
                                <span>Face: 1</span>
                              </div>
                            </div>
                          ) : (
                            <div className="text-center space-y-1 p-3">
                              <CheckCircle2 className="size-6 text-ok mx-auto" />
                              <span className="label text-[10px] text-ok">Exam Complete</span>
                            </div>
                          )}

                          {/* Top-left live badge */}
                          {attempt.status === "in_progress" && (
                            <div className="absolute top-2 left-2 flex items-center gap-1.5 px-2 py-0.5 rounded-xs bg-bg/90 border border-line text-[10px] font-medium text-ink backdrop-blur-xs">
                              <span className="size-1 rounded-full bg-ok" />
                              <span className="mono text-[10px]">P2P READY</span>
                            </div>
                          )}

                          {/* Bottom-right decibel bar */}
                          {attempt.status === "in_progress" && (
                            <div className="absolute bottom-2 right-2 flex items-center gap-1 px-2 py-0.5 rounded-xs bg-bg/90 border border-line text-[10px] text-ink backdrop-blur-xs">
                              <Volume2 className="size-3 text-muted" />
                              <span className="mono text-[10px]">-48 dBFS</span>
                            </div>
                          )}
                        </div>

                        {/* Progress and Question Counter */}
                        <div className="grid grid-cols-2 gap-2 text-xs">
                          <div className="p-2 rounded-md bg-sunken border border-line">
                            <span className="label text-[10px] text-muted block">Answered</span>
                            <span className="mono text-xs font-semibold text-ink">
                              {Object.keys(attempt.answers).length} / {exam.questions.length}
                            </span>
                          </div>

                          <div className="p-2 rounded-md bg-sunken border border-line">
                            <span className="label text-[10px] text-muted block">Violations</span>
                            <span className={cx("mono text-xs font-semibold", isFlagged ? "text-warn" : "text-ink")}>
                              {attempt.violation_count} Logged
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Action Buttons */}
                      <div className="grid grid-cols-2 gap-2 pt-2 border-t border-line">
                        {attempt.status === "in_progress" ? (
                          <Button
                            variant="primary"
                            size="sm"
                            onClick={() => handleStartInspection(attempt)}
                            className="text-xs"
                          >
                            <Video className="size-3 text-accent" />
                            <span>Inspect</span>
                          </Button>
                        ) : (
                          <Button
                            variant="secondary"
                            size="sm"
                            onClick={() => setSelectedStudentForReport(attempt)}
                            className="text-xs"
                          >
                            <FileText className="size-3 text-muted" />
                            <span>Report</span>
                          </Button>
                        )}

                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => setAuditAttemptId(attempt.id)}
                          className="text-xs"
                        >
                          <span>Audit Trail</span>
                        </Button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </>
        ) : (
          <ExamLeaderboard exam={exam} attempts={attempts} />
        )}
      </main>

      {/* ------------------------------------------------------------------- */}
      {/* GROUNDWORK INSPECT CANDIDATE MODAL */}
      {/* ------------------------------------------------------------------- */}
      {inspectingAttemptId && activeInspectedCandidate && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 md:p-6 overflow-y-auto overscroll-contain">
          <div className="w-[96vw] max-w-4xl max-h-[92vh] max-h-[92dvh] my-auto bg-surface rounded-lg p-5 sm:p-6 border border-line-strong text-ink space-y-4 shadow-2xl flex flex-col justify-between overflow-y-auto">
            {/* Modal Header */}
            <div className="flex items-center justify-between pb-3 border-b border-line shrink-0">
              <div className="flex items-center gap-3">
                <div className="size-9 rounded-md border border-line-strong bg-sunken grid place-items-center text-ink">
                  <Video className="size-4 text-accent-text" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-base font-semibold tracking-tight text-ink">
                      Live Inspection: {activeInspectedCandidate.student_name}
                    </h2>
                    <Status tone="ok">P2P WebRTC Direct</Status>
                  </div>
                  <p className="text-xs text-muted">
                    Direct candidate peer stream · Zero relay bandwidth
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <Segmented
                  legend="Layout"
                  options={[
                    { id: "dual", name: "Dual" },
                    { id: "camera", name: "Camera" },
                    { id: "screen", name: "Screen" },
                  ]}
                  value={inspectLayoutMode}
                  onChange={(v) => setInspectLayoutMode(v as any)}
                  size="sm"
                />

                <button
                  type="button"
                  onClick={handleCloseInspection}
                  className="grid size-8 place-items-center rounded-md border border-line text-muted hover:text-ink hover:bg-ink/6 transition-colors"
                >
                  <X className="size-4" />
                </button>
              </div>
            </div>

            {/* Candidate Quick Stats Strip */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 shrink-0">
              <div className="p-2.5 rounded-md bg-sunken border border-line">
                <span className="label text-[10px] text-muted block">Violations</span>
                <span className={cx("mono text-xs font-semibold", activeInspectedCandidate.violation_count > 0 ? "text-warn" : "text-ink")}>
                  {activeInspectedCandidate.violation_count} Logged
                </span>
              </div>

              <div className="p-2.5 rounded-md bg-sunken border border-line">
                <span className="label text-[10px] text-muted block">Status</span>
                <span className="mono text-xs font-semibold text-ink">
                  {activeInspectedCandidate.status}
                </span>
              </div>

              <div className="p-2.5 rounded-md bg-sunken border border-line">
                <span className="label text-[10px] text-muted block">Answered</span>
                <span className="mono text-xs font-semibold text-accent-text">
                  {Object.keys(activeInspectedCandidate.answers).length} / {exam.questions.length}
                </span>
              </div>

              <div className="p-2.5 rounded-md bg-sunken border border-line">
                <span className="label text-[10px] text-muted block">Candidate ID</span>
                <span className="mono text-xs font-semibold text-ink">
                  {activeInspectedCandidate.student_id}
                </span>
              </div>
            </div>

            {/* Video Feeds (Proportionally Shrunk for Viewport Comfort) */}
            <div
              className={cx(
                "grid gap-3 flex-1 min-h-0",
                inspectLayoutMode === "dual"
                  ? "grid-cols-1 sm:grid-cols-2"
                  : "grid-cols-1"
              )}
            >
              {/* Camera Video Window */}
              {(inspectLayoutMode === "dual" || inspectLayoutMode === "camera") && (
                <div
                  className={cx(
                    "relative aspect-video rounded-md bg-sunken border border-line-strong overflow-hidden flex items-center justify-center",
                    inspectLayoutMode === "dual"
                      ? "max-h-[18vh] sm:max-h-[22vh] md:max-h-[28vh]"
                      : "max-h-[32vh] sm:max-h-[38vh] md:max-h-[44vh]"
                  )}
                >
                  <video
                    ref={inspectWebcamRef}
                    autoPlay
                    playsInline
                    muted
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute top-2 left-2 flex items-center gap-1.5 px-2 py-0.5 rounded-xs bg-bg/90 border border-line text-[10px] font-medium text-ink backdrop-blur-xs">
                    <span className="size-1.5 rounded-full bg-ok" />
                    <span className="mono text-[10px]">Candidate Camera Feed</span>
                  </div>
                </div>
              )}

              {/* Screen Share Video Window */}
              {(inspectLayoutMode === "dual" || inspectLayoutMode === "screen") && (
                <div
                  className={cx(
                    "relative aspect-video rounded-md bg-sunken border border-line-strong overflow-hidden flex items-center justify-center",
                    inspectLayoutMode === "dual"
                      ? "max-h-[18vh] sm:max-h-[22vh] md:max-h-[28vh]"
                      : "max-h-[32vh] sm:max-h-[38vh] md:max-h-[44vh]"
                  )}
                >
                  <video
                    ref={inspectScreenRef}
                    autoPlay
                    playsInline
                    muted
                    className="w-full h-full object-contain bg-black"
                  />
                  <div className="absolute top-2 left-2 flex items-center gap-1.5 px-2 py-0.5 rounded-xs bg-bg/90 border border-line text-[10px] font-medium text-ink backdrop-blur-xs">
                    <span className="size-1.5 rounded-full bg-accent" />
                    <span className="mono text-[10px]">Desktop Screen Share</span>
                  </div>
                </div>
              )}
            </div>

            {/* Warning Action Bar */}
            <div className="flex flex-col sm:flex-row items-center gap-2 pt-3 border-t border-line shrink-0">
              <input
                type="text"
                value={customWarningText}
                onChange={(e) => setCustomWarningText(e.target.value)}
                placeholder="Type proctor warning message to candidate..."
                className="mono block h-10 w-full sm:flex-1 rounded-md border border-line-strong bg-bg px-3 text-xs text-ink placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-ink"
              />

              <Button
                variant="primary"
                size="sm"
                onClick={() => {
                  if (customWarningText.trim()) {
                    sendAdminAlert(activeInspectedCandidate.id, customWarningText.trim());
                    toast(`Warning transmitted to ${activeInspectedCandidate.student_name}`);
                  }
                }}
                className="w-full sm:w-auto text-xs"
              >
                <Send className="size-3" />
                <span>Send Alert</span>
              </Button>

              <Button
                variant="secondary"
                size="sm"
                onClick={() => {
                  if (
                    confirm(
                      `Are you sure you want to forcibly terminate ${activeInspectedCandidate.student_name}'s attempt?`
                    )
                  ) {
                    forceSubmitCandidate(
                      activeInspectedCandidate.id,
                      "Terminated remotely by proctor for security violation."
                    );
                    handleCloseInspection();
                    toast(`Terminated candidate session`);
                  }
                }}
                className="w-full sm:w-auto text-xs border-fail text-fail hover:bg-fail hover:text-bg"
              >
                <AlertOctagon className="size-3" />
                <span>Force Terminate</span>
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* ------------------------------------------------------------------- */}
      {/* AUDIT EVIDENCE TIMELINE MODAL */}
      {/* ------------------------------------------------------------------- */}
      {auditAttemptId && activeAuditCandidate && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 md:p-6 overflow-y-auto overscroll-contain">
          <div className="w-[96vw] max-w-2xl max-h-[90vh] my-auto bg-surface rounded-lg p-5 sm:p-6 border border-line-strong text-ink space-y-4 shadow-2xl overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-line">
              <div>
                <h3 className="text-base font-semibold text-ink">
                  Integrity Audit Trail: {activeAuditCandidate.student_name}
                </h3>
                <p className="text-xs text-muted">
                  {activeAuditCandidate.violation_count} recorded incidents · Status:{" "}
                  {activeAuditCandidate.status}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setAuditAttemptId(null)}
                className="grid size-8 place-items-center rounded-md border border-line text-muted hover:text-ink hover:bg-ink/6 transition-colors"
              >
                <X className="size-4" />
              </button>
            </div>

            {activeAuditCandidate.violation_logs.length === 0 ? (
              <div className="p-8 text-center text-muted space-y-2">
                <CheckCircle2 className="size-8 text-ok mx-auto" />
                <p className="text-xs font-medium text-ink">Clean Record: No security violations logged.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {activeAuditCandidate.violation_logs.map((log) => (
                  <div
                    key={log.id}
                    className="p-3.5 rounded-md border border-line bg-sunken space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <span className="label text-[10px] text-warn">
                        {log.violation_type}
                      </span>
                      <span className="mono text-[10px] text-muted">
                        {new Date(log.timestamp).toLocaleTimeString()}
                      </span>
                    </div>

                    <p className="text-xs text-ink">{log.reason}</p>

                    {log.snapshot_url && (
                      <div className="pt-2">
                        <span className="label text-[9px] text-muted block mb-1">
                          Forensic Snapshot Evidence
                        </span>
                        <img
                          src={log.snapshot_url}
                          alt="Violation Snapshot"
                          className="max-h-40 rounded-md border border-line object-contain"
                        />
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Student Report Modal */}
      {selectedStudentForReport && (
        <StudentReportModal
          exam={exam}
          attempt={selectedStudentForReport}
          isOpen={Boolean(selectedStudentForReport)}
          onClose={() => setSelectedStudentForReport(null)}
        />
      )}
    </div>
  );
}
