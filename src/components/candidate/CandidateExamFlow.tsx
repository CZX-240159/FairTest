"use client";

import React, { useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { Exam, Attempt } from "@/types/exam";
import { FairTestStore } from "@/lib/store";
import { PreExamGateWizard } from "./PreExamGateWizard";
import { TestTakingEngine } from "./TestTakingEngine";
import {
  User,
  Mail,
  KeyRound,
  Hash,
  BadgeAlert,
  ArrowRight,
  AlertCircle,
  Clock,
  Sparkles,
  FileText,
  Lock,
  Unlock,
  ArrowLeft,
} from "lucide-react";
import {
  Mark,
  Status,
  Button,
  ThemeToggle,
  RegMarks,
  useToast,
  cx,
} from "@/components/ui/groundwork";

interface CandidateExamFlowProps {
  exam: Exam;
}

export function CandidateExamFlow({ exam }: CandidateExamFlowProps) {
  const searchParams = useSearchParams();
  const toast = useToast();

  const [candidateName, setCandidateName] = useState("");
  const [candidateEmail, setCandidateEmail] = useState("");
  const [accessCode, setAccessCode] = useState("");
  const [studentId, setStudentId] = useState("");
  const [customFieldVal, setCustomFieldVal] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [honorAgreed, setHonorAgreed] = useState(false);

  const [activeAttempt, setActiveAttempt] = useState<Attempt | null>(null);
  const [webcamStream, setWebcamStream] = useState<MediaStream | null>(null);
  const [screenStream, setScreenStream] = useState<MediaStream | null>(null);

  useEffect(() => {
    const queryCode = searchParams.get("code");
    if (queryCode) {
      setAccessCode(queryCode);
    }
  }, [searchParams]);

  const handleQuickCandidateFill = () => {
    setCandidateName("Jordan Reed");
    setCandidateEmail("jordan.reed@university.edu");
    setStudentId("STU-8820");
    setCustomFieldVal("Section B");
    if (exam.credential_rules.access_code) {
      setAccessCode(exam.credential_rules.access_code);
    }
    setHonorAgreed(true);
    setErrorMsg("");
    toast("Populated candidate evaluation credentials");
  };

  const handleStartGate = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");

    const rules = exam.credential_rules;

    if (exam.require_honor_code_agreement && !honorAgreed) {
      setErrorMsg("You must affirm the academic integrity pledge before proceeding.");
      return;
    }

    if (rules.require_access_code) {
      if (!accessCode.trim()) {
        setErrorMsg("An examination access code / passcode is required.");
        return;
      }
      if (
        rules.access_code &&
        accessCode.trim().toUpperCase() !== rules.access_code.trim().toUpperCase()
      ) {
        setErrorMsg("Incorrect access code. Verify your invitation link.");
        return;
      }
    }

    if (rules.require_name && !candidateName.trim()) {
      setErrorMsg("Please enter your full name.");
      return;
    }

    if (rules.require_email && !candidateEmail.trim()) {
      setErrorMsg("Please enter your institutional email.");
      return;
    }

    if (rules.require_student_id && !studentId.trim()) {
      setErrorMsg(`Please enter your ${rules.student_id_label || "Student ID"}.`);
      return;
    }

    const newAttemptId = "att_" + Math.random().toString(36).substring(2, 9);
    const newAttempt: Attempt = {
      id: newAttemptId,
      exam_id: exam.id,
      student_name: candidateName.trim() || "Candidate",
      student_email: candidateEmail.trim() || "candidate@university.edu",
      student_id: studentId.trim() || undefined,
      custom_field_value: customFieldVal.trim() || undefined,
      student_avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${candidateName.trim() || newAttemptId}`,
      start_time: new Date().toISOString(),
      status: "in_progress",
      current_question_index: 0,
      answers: {},
      seed: `seed_${newAttemptId}_${Date.now()}`,
      shuffled_question_ids: exam.questions.map((q) => q.id),
      violation_count: 0,
      violation_logs: [],
      is_flagged: false,
      last_heartbeat: new Date().toISOString(),
      client_metadata: {
        userAgent: typeof navigator !== "undefined" ? navigator.userAgent : "",
        screenResolution:
          typeof window !== "undefined"
            ? `${window.screen.width}x${window.screen.height}`
            : "",
        displaySurface: "monitor",
      },
    };

    FairTestStore.saveAttempt(newAttempt);
    setActiveAttempt(newAttempt);
    toast("Candidate verified: opening security gate");
  };

  const handleGateSuccess = (streams: {
    webcamStream: MediaStream | null;
    screenStream: MediaStream | null;
  }) => {
    setWebcamStream(streams.webcamStream);
    setScreenStream(streams.screenStream);
  };

  if (activeAttempt && (webcamStream || !exam.proctoring_config.require_webcam)) {
    return (
      <TestTakingEngine
        exam={exam}
        initialAttempt={activeAttempt}
        webcamStream={webcamStream}
        screenStream={screenStream}
      />
    );
  }

  if (activeAttempt && !webcamStream && exam.proctoring_config.require_webcam) {
    return (
      <PreExamGateWizard
        exam={exam}
        candidateName={candidateName}
        candidateEmail={candidateEmail}
        onGateSuccess={handleGateSuccess}
      />
    );
  }

  const rules = exam.credential_rules;

  return (
    <div className="min-h-screen bg-bg text-ink flex flex-col selection:bg-accent selection:text-accent-ink pb-16">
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
            <Status tone="ok">Gate Authorization</Status>
            <ThemeToggle />
          </div>
        </div>
      </header>

      <div className="flex-1 flex items-center justify-center p-4">
        <div className="w-full max-w-lg space-y-6">
          <div className="text-center space-y-2">
            <div className="inline-flex items-center justify-center size-12 rounded-lg border border-line-strong bg-surface text-ink shadow-xs">
              <Mark className="size-6 text-ink" />
            </div>
            <h1 className="display text-2xl sm:text-3xl text-ink">
              Candidate Verification Portal
            </h1>
            <p className="text-xs text-muted max-w-xs mx-auto">
              Please enter the required authorization credentials to access this proctored evaluation.
            </p>
          </div>

          {/* Exam Summary Box */}
          <div className="relative rounded-lg border border-line-strong bg-surface p-5 sm:p-6 space-y-3.5">
            <RegMarks />
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-base font-semibold text-ink">{exam.title}</h2>
                <p className="text-xs text-muted mt-0.5 line-clamp-2">{exam.description}</p>
              </div>
              <span className="mono text-xs font-semibold text-ink bg-sunken px-2.5 py-1 rounded-md border border-line flex items-center gap-1.5 shrink-0">
                <Clock className="size-3 text-muted" />
                {exam.duration_minutes} Mins
              </span>
            </div>

            <div
              className={cx(
                "p-3 rounded-md border text-xs flex items-center gap-2.5",
                exam.allow_return_to_previous_questions === false
                  ? "bg-sunken border-warn text-ink"
                  : "bg-sunken border-line text-ink"
              )}
            >
              {exam.allow_return_to_previous_questions === false ? (
                <Lock className="size-4 text-warn shrink-0" />
              ) : (
                <Unlock className="size-4 text-accent-text shrink-0" />
              )}
              <div>
                <span className="font-semibold block">
                  {exam.allow_return_to_previous_questions === false
                    ? "Strict Linear Progression Enforced"
                    : "Flexible Question Navigation Permitted"}
                </span>
                <span className="text-[11px] text-muted">
                  {exam.allow_return_to_previous_questions === false
                    ? "You must answer each question sequentially. You cannot return or edit previous answers once submitted."
                    : "You may freely flag, navigate, and edit answers to any question before final submission."}
                </span>
              </div>
            </div>

            {exam.pre_exam_notice && (
              <div className="p-3.5 rounded-md bg-sunken border border-line space-y-1">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-ink">
                  <FileText className="size-3.5 text-accent-text" />
                  <span>Instructor Pre-Exam Notice:</span>
                </div>
                <p className="text-xs text-muted leading-relaxed whitespace-pre-wrap">
                  {exam.pre_exam_notice}
                </p>
              </div>
            )}
          </div>

          {/* Credentials Form Card */}
          <div className="relative rounded-lg border border-line-strong bg-surface p-6 sm:p-7 space-y-5">
            <RegMarks />

            {errorMsg && (
              <div className="p-3 rounded-md border border-fail bg-sunken text-fail text-xs flex items-center gap-2">
                <AlertCircle className="size-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            <form onSubmit={handleStartGate} className="space-y-4">
              {rules.require_access_code && (
                <div className="space-y-1">
                  <label className="label text-muted">
                    Exam Access Code / Passcode <span className="text-fail">*</span>
                  </label>
                  <div className="relative">
                    <KeyRound className="size-3.5 text-muted absolute left-3.5 top-3.5" />
                    <input
                      type="text"
                      required
                      value={accessCode}
                      onChange={(e) => setAccessCode(e.target.value.toUpperCase())}
                      placeholder="Enter exam access code..."
                      className="mono block h-10 w-full rounded-md border border-line-strong bg-bg pl-9 pr-3 text-xs font-bold tracking-wider text-ink uppercase focus:outline-none focus:ring-2 focus:ring-ink"
                    />
                  </div>
                </div>
              )}

              {rules.require_name && (
                <div className="space-y-1">
                  <label className="label text-muted">
                    Candidate Full Name <span className="text-fail">*</span>
                  </label>
                  <div className="relative">
                    <User className="size-3.5 text-muted absolute left-3.5 top-3.5" />
                    <input
                      type="text"
                      required
                      value={candidateName}
                      onChange={(e) => setCandidateName(e.target.value)}
                      placeholder="e.g. Jordan Reed"
                      className="mono block h-10 w-full rounded-md border border-line-strong bg-bg pl-9 pr-3 text-xs text-ink focus:outline-none focus:ring-2 focus:ring-ink"
                    />
                  </div>
                </div>
              )}

              {rules.require_email && (
                <div className="space-y-1">
                  <label className="label text-muted">
                    Institutional Email <span className="text-fail">*</span>
                  </label>
                  <div className="relative">
                    <Mail className="size-3.5 text-muted absolute left-3.5 top-3.5" />
                    <input
                      type="email"
                      required
                      value={candidateEmail}
                      onChange={(e) => setCandidateEmail(e.target.value)}
                      placeholder="e.g. jordan.reed@university.edu"
                      className="mono block h-10 w-full rounded-md border border-line-strong bg-bg pl-9 pr-3 text-xs text-ink focus:outline-none focus:ring-2 focus:ring-ink"
                    />
                  </div>
                </div>
              )}

              {rules.require_student_id && (
                <div className="space-y-1">
                  <label className="label text-muted">
                    {rules.student_id_label || "Student ID"} <span className="text-fail">*</span>
                  </label>
                  <div className="relative">
                    <Hash className="size-3.5 text-muted absolute left-3.5 top-3.5" />
                    <input
                      type="text"
                      required
                      value={studentId}
                      onChange={(e) => setStudentId(e.target.value)}
                      placeholder="e.g. STU-99214"
                      className="mono block h-10 w-full rounded-md border border-line-strong bg-bg pl-9 pr-3 text-xs text-ink focus:outline-none focus:ring-2 focus:ring-ink"
                    />
                  </div>
                </div>
              )}

              {rules.require_custom_field && (
                <div className="space-y-1">
                  <label className="label text-muted">
                    {rules.custom_field_label || "Institutional Detail"} <span className="text-fail">*</span>
                  </label>
                  <div className="relative">
                    <BadgeAlert className="size-3.5 text-muted absolute left-3.5 top-3.5" />
                    <input
                      type="text"
                      required
                      value={customFieldVal}
                      onChange={(e) => setCustomFieldVal(e.target.value)}
                      placeholder={`Enter your ${rules.custom_field_label || "detail"}...`}
                      className="mono block h-10 w-full rounded-md border border-line-strong bg-bg pl-9 pr-3 text-xs text-ink focus:outline-none focus:ring-2 focus:ring-ink"
                    />
                  </div>
                </div>
              )}

              {exam.require_honor_code_agreement && (
                <div className="p-3.5 rounded-md bg-sunken border border-line space-y-2">
                  <label className="flex items-start gap-3 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={honorAgreed}
                      onChange={(e) => setHonorAgreed(e.target.checked)}
                      className="mt-0.5 size-4 rounded-xs border-line-strong text-ink focus:ring-ink"
                    />
                    <div className="text-xs">
                      <span className="font-semibold text-ink block">
                        Honor Code &amp; Academic Integrity Affirmation
                      </span>
                      <span className="text-muted text-[11px] leading-relaxed block mt-0.5">
                        I solemnly affirm that I will uphold academic integrity and adhere strictly to the ground rules. I will not give, receive, or use unauthorized assistance.
                      </span>
                    </div>
                  </label>
                </div>
              )}

              <Button
                type="submit"
                variant="primary"
                disabled={exam.require_honor_code_agreement && !honorAgreed}
                className="w-full text-xs"
              >
                <span>Verify &amp; Launch Security Gate</span>
                <ArrowRight className="size-3.5" />
              </Button>
            </form>

            <div className="pt-3 border-t border-line">
              <Button
                variant="secondary"
                size="sm"
                onClick={handleQuickCandidateFill}
                className="w-full text-xs gap-1.5"
              >
                <Sparkles className="size-3.5 text-accent-text" />
                <span>Auto-Fill Demo Candidate Credentials</span>
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
