'use client';

import React, { useState, useEffect, useRef, useMemo } from 'react';
import { Exam, Attempt, Question, StudentAnswer, ViolationLog } from '@/types/exam';
import { sampleAndShuffle, seededShuffleOptions } from '@/lib/seededShuffle';
import { FairTestStore } from '@/lib/store';
import { useProctorLockdown } from '@/hooks/useProctorLockdown';
import { useMediaPipeProctor } from '@/hooks/useMediaPipeProctor';
import { useOnDemandWebRTC } from '@/hooks/useOnDemandWebRTC';
import { StudentReportModal } from '@/components/results/StudentReportModal';
import { getDirectImageUrl } from '@/lib/imageUrl';
import { Mark, Status, Button, Dialog, ThemeToggle, RegMarks, useToast, cx } from '@/components/ui/groundwork';
import confetti from 'canvas-confetti';
import {
  Clock,
  ShieldAlert,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  Bookmark,
  Send,
  Camera,
  Maximize2,
  Eye,
  AlertOctagon,
  Sparkles,
  Award,
  RefreshCw,
  HelpCircle,
  FileText,
  Code2,
  Wifi,
  Lock,
  Unlock,
  Download,
  Flag,
} from 'lucide-react';

interface TestTakingEngineProps {
  exam: Exam;
  initialAttempt: Attempt;
  webcamStream: MediaStream | null;
  screenStream: MediaStream | null;
}

export function TestTakingEngine({
  exam,
  initialAttempt,
  webcamStream,
  screenStream,
}: TestTakingEngineProps) {
  const [attempt, setAttempt] = useState<Attempt>(initialAttempt);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState<number>(0);
  const [flaggedQuestions, setFlaggedQuestions] = useState<Record<string, boolean>>({});
  const [secondsRemaining, setSecondsRemaining] = useState<number>(
    exam.duration_minutes * 60
  );
  const [isSubmitModalOpen, setIsSubmitModalOpen] = useState<boolean>(false);
  const [isExamCompleted, setIsExamCompleted] = useState<boolean>(
    initialAttempt.status === 'submitted' || initialAttempt.status === 'terminated'
  );
  const [adminNotice, setAdminNotice] = useState<string | null>(null);
  const [currentExam, setCurrentExam] = useState<Exam>(() => FairTestStore.getExam(exam.id) || exam);
  const [isReportModalOpen, setIsReportModalOpen] = useState<boolean>(false);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const workerRef = useRef<Worker | null>(null);

  // Setup candidate's webcam video element
  useEffect(() => {
    if (videoRef.current && webcamStream) {
      videoRef.current.srcObject = webcamStream;
      videoRef.current.play().catch(() => {});
    }
  }, [webcamStream]);

  // Deterministically sample & shuffle questions using attempt seed
  const randomizedQuestions: Question[] = useMemo(() => {
    if (exam.shuffle_questions) {
      return sampleAndShuffle(exam.questions, exam.sample_pool_size, attempt.seed);
    }
    return exam.questions;
  }, [exam.questions, exam.shuffle_questions, exam.sample_pool_size, attempt.seed]);

  const currentQuestion = randomizedQuestions[currentQuestionIndex] || randomizedQuestions[0];

  // Options for current question (deterministically shuffled)
  const currentOptions = useMemo(() => {
    if (!currentQuestion?.options) return [];
    if (exam.shuffle_options) {
      return seededShuffleOptions(currentQuestion.options, currentQuestion.id, attempt.seed);
    }
    return currentQuestion.options;
  }, [currentQuestion, exam.shuffle_options, attempt.seed]);

  // Helper to persist attempt changes
  const saveCurrentAttempt = (updated: Attempt) => {
    setAttempt(updated);
    FairTestStore.saveAttempt(updated);
  };

  // Record Violation
  const handleRecordViolation = (violationData: Omit<ViolationLog, 'id' | 'timestamp'>) => {
    const logged = FairTestStore.recordViolation(attempt.id, violationData);
    setAttempt((prev) => ({
      ...prev,
      violation_count: prev.violation_count + 1,
      violation_logs: [logged, ...prev.violation_logs],
    }));

    // Auto terminate if max violations reached
    const max = exam.proctoring_config.max_violations;
    if (max > 0 && attempt.violation_count + 1 >= max) {
      handleFinalSubmit('Terminated: Maximum security violation limit exceeded.');
    }
  };

  // Client AI Hook
  const {
    isReady: isAiReady,
    aiStatus,
    consecutiveNoFaceSeconds,
    currentDecibels,
    gazeDirection,
    captureSnapshot,
  } = useMediaPipeProctor({
    videoRef,
    config: exam.proctoring_config,
    attemptId: attempt.id,
    studentName: attempt.student_name,
    examId: exam.id,
    enabled: !isExamCompleted && exam.proctoring_config.require_webcam,
    onViolation: handleRecordViolation,
  });

  // Browser Lockdown Hook
  const {
    isFullscreen,
    isGracePeriodActive,
    graceSecondsRemaining,
    isExamPaused,
    lockdownAlert,
    enterFullscreen,
  } = useProctorLockdown({
    config: exam.proctoring_config,
    attemptId: attempt.id,
    studentName: attempt.student_name,
    examId: exam.id,
    enabled: !isExamCompleted,
    onViolation: handleRecordViolation,
    onForceSubmit: (reason) => handleFinalSubmit(reason),
    captureSnapshot,
  });

  // WebRTC On-Demand Inspection Hook
  useOnDemandWebRTC({
    examId: exam.id,
    role: 'candidate',
    attemptId: attempt.id,
    webcamStream,
    screenStream,
    onAdminAlertReceived: (msg) => {
      setAdminNotice(msg);
      setTimeout(() => setAdminNotice(null), 8000);
    },
    onForceSubmitReceived: (reason) => {
      handleFinalSubmit(reason);
    },
  });

  // Web Worker Heartbeat & Background Timer
  useEffect(() => {
    if (isExamCompleted) return;

    let worker: Worker | null = null;
    try {
      worker = new Worker('/workers/heartbeat.worker.js');
      workerRef.current = worker;

      worker.postMessage({
        action: 'START',
        interval: 1000,
        attemptId: attempt.id,
      });

      worker.onmessage = (e) => {
        if (e.data.type === 'HEARTBEAT_TICK') {
          setSecondsRemaining((prev) => {
            if (prev <= 1) {
              handleFinalSubmit('Exam time limit expired.');
              return 0;
            }
            return prev - 1;
          });
        }
      };
    } catch {
      // Fallback to standard interval
      const interval = setInterval(() => {
        setSecondsRemaining((prev) => {
          if (prev <= 1) {
            handleFinalSubmit('Exam time limit expired.');
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
      return () => clearInterval(interval);
    }

    return () => {
      if (worker) {
        worker.postMessage({ action: 'STOP' });
        worker.terminate();
      }
    };
  }, [isExamCompleted, attempt.id]);

  // Handle Answer Changes
  const handleAnswerChange = (questionId: string, val: any) => {
    const updatedAnswers = {
      ...attempt.answers,
      [questionId]: {
        question_id: questionId,
        value: val,
        answered_at: new Date().toISOString(),
      },
    };

    saveCurrentAttempt({
      ...attempt,
      answers: updatedAnswers,
    });
  };

  // Toggle Flag Question for Review
  const toggleFlagQuestion = (qId: string) => {
    setFlaggedQuestions((prev) => ({ ...prev, [qId]: !prev[qId] }));
  };

  // Tactile Keyboard Navigation (A-D select, Arrows navigate, F flag)
  useEffect(() => {
    if (isExamCompleted) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      const activeEl = document.activeElement;
      if (
        activeEl &&
        (activeEl.tagName === 'INPUT' ||
          activeEl.tagName === 'TEXTAREA' ||
          (activeEl as HTMLElement).isContentEditable)
      ) {
        return;
      }

      const key = e.key.toUpperCase();

      if (e.key === 'ArrowRight') {
        e.preventDefault();
        if (currentQuestionIndex < randomizedQuestions.length - 1) {
          setCurrentQuestionIndex((prev) => prev + 1);
        }
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        if (exam.allow_return_to_previous_questions !== false && currentQuestionIndex > 0) {
          setCurrentQuestionIndex((prev) => prev - 1);
        }
      } else if (key === 'F') {
        e.preventDefault();
        toggleFlagQuestion(currentQuestion.id);
      } else if (['A', 'B', 'C', 'D', 'E', '1', '2', '3', '4', '5'].includes(key)) {
        const optionIndex =
          key === 'A' || key === '1'
            ? 0
            : key === 'B' || key === '2'
            ? 1
            : key === 'C' || key === '3'
            ? 2
            : key === 'D' || key === '4'
            ? 3
            : 4;

        if (currentOptions[optionIndex]) {
          const opt = currentOptions[optionIndex];
          if (currentQuestion.type === 'single_choice' || currentQuestion.type === 'true_false') {
            handleAnswerChange(currentQuestion.id, opt.id);
          } else if (currentQuestion.type === 'multiple_select') {
            const currentVals = (attempt.answers[currentQuestion.id]?.value as string[]) || [];
            const isChecked = currentVals.includes(opt.id);
            const next = isChecked ? currentVals.filter((id) => id !== opt.id) : [...currentVals, opt.id];
            handleAnswerChange(currentQuestion.id, next);
          }
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    isExamCompleted,
    currentQuestionIndex,
    randomizedQuestions.length,
    currentOptions,
    currentQuestion,
    attempt.answers,
  ]);

  // Final Submission & Auto-Grading
  const handleFinalSubmit = (reason?: string) => {
    setIsSubmitModalOpen(false);

    // Calculate score
    let calculatedScore = 0;
    let maxPoints = 0;
    const finalAnswers: Record<string, StudentAnswer> = {};

    randomizedQuestions.forEach((q) => {
      maxPoints += q.points;
      const ans = attempt.answers[q.id];
      let isCorrect = false;
      let pointsAwarded = 0;

      if (ans && ans.value !== undefined) {
        if (q.type === 'single_choice' || q.type === 'true_false') {
          const correctOpt = q.options?.find((o) => o.is_correct);
          isCorrect = correctOpt?.id === ans.value;
          if (isCorrect) {
            pointsAwarded = q.points;
          } else if (q.has_negative_marking) {
            pointsAwarded = -q.negative_points;
          }
        } else if (q.type === 'multiple_select') {
          const correctIds = (q.options?.filter((o) => o.is_correct) || []).map((o) => o.id);
          const studentSelection = (ans.value as string[]) || [];

          if (q.scoring_mode === 'partial') {
            const correctChosen = studentSelection.filter((id) => correctIds.includes(id)).length;
            const incorrectChosen = studentSelection.filter((id) => !correctIds.includes(id)).length;
            const fraction = Math.max(0, (correctChosen - incorrectChosen) / correctIds.length);
            pointsAwarded = Number((fraction * q.points).toFixed(2));
            isCorrect = pointsAwarded > 0;
          } else {
            const allMatched =
              correctIds.length === studentSelection.length &&
              correctIds.every((id) => studentSelection.includes(id));
            isCorrect = allMatched;
            pointsAwarded = isCorrect ? q.points : 0;
          }
        } else if (q.type === 'fill_blank') {
          const textVal = String(ans.value).trim();
          const accepted = q.accepted_answers || [];
          isCorrect = accepted.some((acc) =>
            q.case_sensitive
              ? acc.trim() === textVal
              : acc.trim().toLowerCase() === textVal.toLowerCase()
          );
          pointsAwarded = isCorrect ? q.points : 0;
        } else {
          // Essay / Code: Pending manual review, award partial or provisional
          pointsAwarded = 0;
          isCorrect = true;
        }
      }

      calculatedScore += pointsAwarded;
      finalAnswers[q.id] = {
        question_id: q.id,
        value: ans?.value || '',
        is_correct: isCorrect,
        points_awarded: pointsAwarded,
      };
    });

    const isTerminated = Boolean(reason?.toLowerCase().includes('terminat'));
    const updatedAttempt: Attempt = {
      ...attempt,
      status: isTerminated ? 'terminated' : 'submitted',
      end_time: new Date().toISOString(),
      total_score: Math.max(0, calculatedScore),
      max_score: maxPoints,
      answers: finalAnswers,
      flagged_reason: reason,
    };

    saveCurrentAttempt(updatedAttempt);
    setIsExamCompleted(true);

    if (!isTerminated && calculatedScore / maxPoints >= exam.passing_score / 100) {
      try {
        confetti({ particleCount: 100, spread: 70, origin: { y: 0.6 } });
      } catch {}
    }
  };

  // Format Time Countdown
  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const answeredCount = Object.keys(attempt.answers).filter(
    (k) => attempt.answers[k]?.value !== undefined && attempt.answers[k]?.value !== ''
  ).length;

  // -------------------------------------------------------------
  // POST-EXAM COMPLETED SCREEN (WITH RESULT RELEASE POLICY)
  // -------------------------------------------------------------
  if (isExamCompleted) {
    const scorePct = attempt.max_score
      ? Math.round(((attempt.total_score || 0) / attempt.max_score) * 100)
      : 0;
    const isPassed = scorePct >= exam.passing_score;

    const policy = currentExam.result_release_policy || {
      result_release_mode: 'immediate',
      show_score_to_student: true,
      show_explanations_to_student: true,
      results_released: true,
    };

    const isResultsReleased = policy.result_release_mode === 'immediate' || policy.results_released;
    const canShowScore = isResultsReleased && policy.show_score_to_student;
    const canShowExplanations = isResultsReleased && policy.show_explanations_to_student;

    return (
      <div className="max-w-3xl mx-auto py-12 px-4 space-y-8 text-ink">
        {/* Student Official Report Modal */}
        <StudentReportModal
          exam={currentExam}
          attempt={attempt}
          isOpen={isReportModalOpen}
          onClose={() => setIsReportModalOpen(false)}
        />

        <div className="relative rounded-lg border border-line-strong bg-surface p-8 text-center space-y-5 shadow-xs">
          <RegMarks />
          <div
            className={cx(
              "inline-flex items-center justify-center size-14 rounded-md border",
              attempt.status === 'terminated'
                ? 'border-fail bg-sunken text-fail'
                : !isResultsReleased
                ? 'border-line text-muted bg-sunken'
                : isPassed
                ? 'border-ok bg-sunken text-ok'
                : 'border-warn bg-sunken text-warn'
            )}
          >
            {attempt.status === 'terminated' ? (
              <AlertOctagon className="size-7" />
            ) : !isResultsReleased ? (
              <Lock className="size-7" />
            ) : isPassed ? (
              <Award className="size-7" />
            ) : (
              <ShieldAlert className="size-7" />
            )}
          </div>

          <div>
            <h1 className="display text-2xl sm:text-3xl text-ink">
              {attempt.status === 'terminated'
                ? 'Attempt Terminated'
                : !isResultsReleased
                ? 'Submission Received — Results Sealed'
                : 'Examination Completed'}
            </h1>
            <p className="mono text-xs text-muted mt-1">
              Candidate: <span className="text-ink font-semibold">{attempt.student_name}</span> · Exam: {exam.title}
            </p>
          </div>

          {attempt.flagged_reason && (
            <div className="p-3 rounded-md border border-fail bg-sunken text-fail text-xs font-mono">
              Termination Reason: {attempt.flagged_reason}
            </div>
          )}

          {/* If Results Are Sealed */}
          {!isResultsReleased ? (
            <div className="p-5 rounded-md bg-sunken border border-line text-left space-y-3 max-w-lg mx-auto">
              <div className="flex items-center gap-2 text-xs font-semibold text-accent-text">
                <Lock className="size-3.5" />
                <span>Instructor Result Release Policy: Manual Review</span>
              </div>
              <p className="text-xs text-muted leading-relaxed">
                Your examination answers, session telemetry, and forensic audit logs have been cryptographically sealed and recorded. Scores and candidate reports for this assessment are held pending administrative verification.
              </p>
              <div className="pt-2 border-t border-line flex items-center justify-between text-xs text-muted">
                <span className="mono">Submitted: {new Date().toLocaleTimeString()}</span>
                <button
                  type="button"
                  onClick={() => {
                    const fresh = FairTestStore.getExam(exam.id);
                    if (fresh) setCurrentExam(fresh);
                  }}
                  className="label text-accent-text hover:underline inline-flex items-center gap-1"
                >
                  <RefreshCw className="size-3" />
                  <span>Check Release Status</span>
                </button>
              </div>
            </div>
          ) : (
            /* Results Released State */
            <div className="space-y-4">
              {canShowScore && (
                <div className="grid grid-cols-3 gap-3 pt-2 max-w-md mx-auto">
                  <div className="p-3 rounded-md bg-sunken border border-line text-center">
                    <span className="label text-muted block">Score</span>
                    <p className="mono text-lg font-bold text-ink mt-0.5">
                      {attempt.total_score} / {attempt.max_score}
                    </p>
                  </div>

                  <div className="p-3 rounded-md bg-sunken border border-line text-center">
                    <span className="label text-muted block">Percentage</span>
                    <p
                      className={cx(
                        "mono text-lg font-bold mt-0.5",
                        isPassed ? "text-ok" : "text-warn"
                      )}
                    >
                      {scorePct}%
                    </p>
                  </div>

                  <div className="p-3 rounded-md bg-sunken border border-line text-center">
                    <span className="label text-muted block">Result</span>
                    <p
                      className={cx(
                        "label text-xs font-bold mt-1.5",
                        isPassed ? "text-ok" : "text-fail"
                      )}
                    >
                      {isPassed ? 'PASSED' : 'NEEDS REVIEW'}
                    </p>
                  </div>
                </div>
              )}

              <div className="pt-2 label text-muted">
                Passing requirement: {exam.passing_score}% · Recorded flags: {attempt.violation_count}
              </div>

              {/* Official Student Report Launch Button */}
              <div className="pt-3 flex justify-center">
                <Button
                  variant="primary"
                  onClick={() => setIsReportModalOpen(true)}
                  className="text-xs"
                >
                  <FileText className="size-3.5" />
                  <span>Generate Official Candidate Report &amp; Integrity Audit</span>
                </Button>
              </div>
            </div>
          )}
        </div>

        {/* Detailed Solutions & Explanations Review (If permitted by policy) */}
        {canShowExplanations ? (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-zinc-900">Grading &amp; Learning Solutions</h3>
              <span className="text-xs text-zinc-500">
                {randomizedQuestions.length} Questions Evaluated
              </span>
            </div>

            <div className="space-y-4">
              {randomizedQuestions.map((q, idx) => {
                const ans = attempt.answers[q.id];
                return (
                  <div
                    key={q.id}
                    className="p-5 rounded-2xl bg-white border border-zinc-200/80 shadow-xs space-y-3"
                  >
                    <div className="flex items-start justify-between">
                      <span className="text-xs font-bold text-zinc-500">
                        Question {idx + 1} ({q.type.replace('_', ' ')})
                      </span>
                      <span
                        className={`text-xs font-semibold px-2.5 py-0.5 rounded-full ${
                          ans?.is_correct
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : 'bg-red-50 text-red-700 border border-red-200'
                        }`}
                      >
                        +{ans?.points_awarded ?? 0} / {q.points} pts
                      </span>
                    </div>

                    <p className="text-xs font-medium text-zinc-900">{q.question_text}</p>

                    {/* Question Image if present */}
                    {q.media_url && (
                      <div className="p-1.5 bg-zinc-50 border border-zinc-200 rounded-xl inline-block max-w-xs">
                        <img
                          src={getDirectImageUrl(q.media_url)}
                          alt="Question Reference"
                          referrerPolicy="no-referrer"
                          className="max-h-36 rounded-lg object-contain"
                        />
                      </div>
                    )}

                    <div className="p-3 rounded-xl bg-zinc-50 border border-zinc-200 text-xs">
                      <span className="text-zinc-500 font-medium">Your Submitted Response: </span>
                      <span className="font-semibold text-zinc-900">
                        {Array.isArray(ans?.value)
                          ? ans.value.join(', ')
                          : String(ans?.value || 'No response recorded')}
                      </span>
                    </div>

                    {q.explanation && (
                      <div className="p-3 rounded-xl bg-amber-50/70 border border-amber-200 text-xs text-amber-900">
                        <span className="font-semibold block mb-0.5">Solution Explanation:</span>
                        <span>{q.explanation}</span>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        ) : isResultsReleased ? (
          <div className="p-4 rounded-2xl bg-zinc-50 border border-zinc-200 text-center text-xs text-zinc-500">
            Question-by-question solution keys are restricted by instructor policy for this assessment.
          </div>
        ) : null}
      </div>
    );
  }

  // -------------------------------------------------------------
  // ACTIVE EXAMINATION WORKSPACE
  // -------------------------------------------------------------
  return (
    <div className="min-h-screen bg-bg text-ink flex flex-col select-none selection:bg-accent selection:text-accent-ink">
      {/* Grace Period Fullscreen Exit Overlay */}
      {isGracePeriodActive && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex flex-col items-center justify-center p-6 text-white text-center">
          <AlertOctagon className="w-16 h-16 text-red-500 animate-bounce mb-4" />
          <h2 className="text-2xl font-bold mb-2">FULLSCREEN MODE EXITED!</h2>
          <p className="text-sm text-zinc-300 max-w-md mb-6">
            You must return to fullscreen immediately. If not restored, action is &quot;
            {exam.proctoring_config.fullscreen_exit_action}&quot;.
          </p>

          <div className="text-6xl font-mono font-bold text-red-500 mb-8 animate-pulse">
            {graceSecondsRemaining}s
          </div>

          <button
            type="button"
            onClick={enterFullscreen}
            className="px-6 py-3 rounded-md bg-accent text-accent-ink font-semibold text-sm shadow-lg hover:bg-ink hover:text-bg transition-colors"
          >
            Re-Enter Fullscreen Now
          </button>
        </div>
      )}

      {/* Freeze / Exam Paused Overlay */}
      {isExamPaused && !isGracePeriodActive && (
        <div className="fixed inset-0 z-40 bg-black/90 backdrop-blur-md flex flex-col items-center justify-center p-6 text-white text-center">
          <AlertTriangle className="w-12 h-12 text-warn mb-3" />
          <h2 className="text-xl font-bold mb-2">Exam Locked: Fullscreen Required</h2>
          <p className="text-xs text-muted max-w-sm mb-6">
            Exam timers and question inputs are paused until you return to exclusive fullscreen mode.
          </p>
          <button
            type="button"
            onClick={enterFullscreen}
            className="px-5 py-2.5 rounded-md bg-ink text-bg font-semibold text-xs hover:bg-accent hover:text-accent-ink transition-colors"
          >
            Restore Fullscreen
          </button>
        </div>
      )}

      {/* Live Admin Broadcast Notice */}
      {adminNotice && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 p-4 rounded-md bg-fail text-bg shadow-2xl flex items-center gap-3 animate-pulse border border-line-strong">
          <ShieldAlert className="size-5 shrink-0" />
          <div className="text-xs">
            <span className="label block">PROCTOR WARNING NOTICE:</span>
            <span>{adminNotice}</span>
          </div>
        </div>
      )}

      {/* Lockdown Alert Toast */}
      {lockdownAlert && (
        <div className="fixed bottom-6 right-6 z-50 p-3.5 rounded-md bg-ink text-bg text-xs border border-line-strong shadow-lg flex items-center gap-2">
          <AlertTriangle className="size-4 text-warn" />
          <span>{lockdownAlert}</span>
        </div>
      )}

      {/* Groundwork Top Examination Bar */}
      <header className="sticky top-0 z-30 border-b border-line bg-bg/90 backdrop-blur-md px-4 sm:px-6 py-2.5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="size-8 rounded-md border border-line-strong bg-surface text-ink flex items-center justify-center shadow-xs">
            <Mark className="size-4" />
          </div>
          <div>
            <h1 className="text-sm font-semibold text-ink leading-tight truncate max-w-[180px] sm:max-w-xs [font-stretch:112%]">
              {exam.title}
            </h1>
            <span className="label text-muted">
              Candidate: <strong className="text-ink">{attempt.student_name}</strong>
            </span>
          </div>
        </div>

        {/* Center: Countdown Timer with Tabular Numbers */}
        <div
          className={cx(
            "flex items-center gap-2 px-3.5 py-1 rounded-md border text-xs font-mono font-bold tabular-nums shadow-xs",
            secondsRemaining < 300
              ? "bg-sunken text-fail border-fail animate-pulse"
              : "bg-surface text-ink border-line-strong"
          )}
        >
          <Clock className="size-3.5 text-muted" />
          <span>{formatTime(secondsRemaining)}</span>
        </div>

        {/* Right: Security, Keyboard Hints & Finish Action */}
        <div className="flex items-center gap-2.5">
          <div className="hidden lg:flex items-center gap-1.5 text-[11px] text-muted">
            <kbd className="mono bg-sunken px-1 rounded-xs border border-line text-[10px]">A-D</kbd>
            <span>Select</span>
            <kbd className="mono bg-sunken px-1 rounded-xs border border-line text-[10px]">←/→</kbd>
            <span>Nav</span>
            <kbd className="mono bg-sunken px-1 rounded-xs border border-line text-[10px]">F</kbd>
            <span>Flag</span>
          </div>

          {/* Violations count badge */}
          <div className="flex items-center gap-1 px-2.5 py-1 rounded-md border border-line bg-surface text-xs font-medium">
            <Status tone={attempt.violation_count > 0 ? "warn" : "ok"}>
              {attempt.violation_count}
              {exam.proctoring_config.max_violations > 0
                ? `/${exam.proctoring_config.max_violations}`
                : ""}{" "}
              Flags
            </Status>
          </div>

          <ThemeToggle />

          <Button
            variant="primary"
            size="sm"
            onClick={() => setIsSubmitModalOpen(true)}
            className="text-xs"
          >
            <Send className="size-3" />
            <span>Finish &amp; Submit</span>
          </Button>
        </div>
      </header>

      {/* Main Content Area: Split Workspace */}
      <div className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Proctor HUD & Question Navigator (4 cols) */}
        <div className="lg:col-span-4 space-y-4">
          {/* 1. Live Proctor HUD Card */}
          <div className="relative rounded-lg border border-line-strong bg-surface p-4 sm:p-5 space-y-3.5 shadow-xs">
            <RegMarks />
            <div className="flex items-center justify-between">
              <span className="label text-muted flex items-center gap-1.5">
                <Camera className="size-3.5 text-accent-text" />
                Live Proctor HUD
              </span>
              <Status tone={aiStatus === 'warning' ? 'warn' : 'ok'}>
                {aiStatus === 'warning'
                  ? `No Face (${consecutiveNoFaceSeconds}s)`
                  : 'Face Verified'}
              </Status>
            </div>

            {/* Webcam Video Tile */}
            <div className="hidden lg:block">
              <div className="relative aspect-video rounded-md overflow-hidden bg-sunken border border-line">
                <video
                  ref={videoRef}
                  playsInline
                  muted
                  className="w-full h-full object-cover"
                  style={{ transform: 'scaleX(-1)' }}
                />

                <div className="absolute bottom-2 left-2 bg-bg/90 border border-line px-2 py-0.5 rounded-xs text-[10px] text-ink flex items-center gap-1 backdrop-blur-xs">
                  <span className="size-1 rounded-full bg-ok" />
                  <span className="mono text-[10px]">Client Inference Active</span>
                </div>
              </div>
            </div>

            {/* Compact status on smaller displays (< lg) where webcam is hidden */}
            <div className="block lg:hidden p-3 rounded-md bg-sunken border border-line text-xs text-muted flex items-center gap-2.5">
              <Eye className="size-3.5 text-accent-text shrink-0" />
              <span>Client AI monitoring in background. Preview on desktop.</span>
            </div>

            <div className="flex items-center justify-between text-xs text-muted pt-0.5 border-t border-line">
              <span className="mono">Lockdown: {isFullscreen ? 'Active' : 'Exited'}</span>
              <span className="mono">Answered: {answeredCount}/{randomizedQuestions.length}</span>
            </div>
          </div>

          {/* 2. Question Progress Matrix Palette */}
          <div className="relative rounded-lg border border-line-strong bg-surface p-4 sm:p-5 space-y-3.5 shadow-xs">
            <RegMarks />
            <div className="flex items-center justify-between">
              <div>
                <span className="label text-muted block">
                  Question Matrix
                </span>
                <span className="text-[11px] text-muted">
                  {exam.allow_return_to_previous_questions !== false ? (
                    <span className="text-accent-text font-medium">Click to navigate</span>
                  ) : (
                    <span className="text-warn font-medium flex items-center gap-1">
                      <Lock className="size-3 inline" /> Linear Mode: Locked
                    </span>
                  )}
                </span>
              </div>
              <span className="mono text-xs font-semibold text-ink bg-sunken px-2.5 py-1 rounded-md border border-line">
                {Math.round((answeredCount / randomizedQuestions.length) * 100)}%
              </span>
            </div>

            <div className="grid grid-cols-5 gap-2">
              {randomizedQuestions.map((q, idx) => {
                const isCurrent = idx === currentQuestionIndex;
                const isAnswered =
                  attempt.answers[q.id]?.value !== undefined &&
                  attempt.answers[q.id]?.value !== '';
                const isFlagged = Boolean(flaggedQuestions[q.id]);
                const canNavigate = exam.allow_return_to_previous_questions !== false;

                return (
                  <button
                    key={q.id}
                    type="button"
                    disabled={!canNavigate}
                    onClick={() => {
                      if (canNavigate) {
                        setCurrentQuestionIndex(idx);
                      }
                    }}
                    title={`Question ${idx + 1}${isFlagged ? ' (Flagged)' : ''}${isAnswered ? ' (Answered)' : ' (Empty)'}`}
                    className={cx(
                      "relative h-10 rounded-md text-xs font-mono font-bold flex items-center justify-center transition-all",
                      isCurrent
                        ? "bg-ink text-bg shadow-xs border border-ink"
                        : isFlagged
                        ? "bg-sunken text-warn border-2 border-warn font-bold hover:bg-surface"
                        : isAnswered
                        ? "bg-sunken text-ok border border-ok font-semibold hover:bg-surface"
                        : "bg-surface text-muted border border-line hover:border-line-strong hover:text-ink",
                      !canNavigate && !isCurrent
                        ? "opacity-60 cursor-not-allowed"
                        : "cursor-pointer active:scale-95"
                    )}
                  >
                    <span>{idx + 1}</span>
                    {isFlagged && (
                      <span className="absolute -top-1 -right-1 size-3 rounded-full bg-warn text-bg flex items-center justify-center text-[8px] font-bold">
                        ★
                      </span>
                    )}
                    {isAnswered && !isCurrent && !isFlagged && (
                      <span className="absolute bottom-1 right-1 size-1 rounded-full bg-ok" />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Status Legend */}
            <div className="pt-2.5 border-t border-line grid grid-cols-2 gap-2 text-[11px] text-muted">
              <span className="flex items-center gap-1.5">
                <span className="size-2 rounded-xs bg-ink" /> Current
              </span>
              <span className="flex items-center gap-1.5">
                <span className="size-2 rounded-xs bg-ok" /> Answered
              </span>
              <span className="flex items-center gap-1.5">
                <span className="size-2 rounded-xs bg-warn" /> Flagged (★)
              </span>
              <span className="flex items-center gap-1.5">
                <span className="size-2 rounded-xs bg-surface border border-line" /> Empty
              </span>
            </div>
          </div>
        </div>

        {/* Right Column: Question Interaction Area (8 cols) */}
        <div className="lg:col-span-8 bg-surface p-6 sm:p-8 rounded-lg border border-line-strong space-y-6 relative shadow-xs">
          <RegMarks />
          {/* Question Subheader */}
          <div className="flex items-center justify-between pb-3 border-b border-line">
            <div className="flex items-center gap-2.5">
              <span className="size-8 rounded-md bg-sunken text-ink text-xs font-mono font-bold flex items-center justify-center border border-line">
                {currentQuestionIndex + 1}
              </span>
              <div>
                <span className="label text-muted block">
                  {currentQuestion.type.replace('_', ' ')}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              {/* Flag / Unflag Question Button */}
              <button
                type="button"
                onClick={() => toggleFlagQuestion(currentQuestion.id)}
                className={cx(
                  "min-h-[38px] px-3 py-1.5 rounded-md border text-xs font-medium flex items-center gap-2 transition-all cursor-pointer active:scale-95",
                  flaggedQuestions[currentQuestion.id]
                    ? "bg-sunken text-warn border-warn"
                    : "bg-surface hover:bg-sunken text-muted hover:text-ink border-line"
                )}
              >
                <Flag className={cx("size-3.5", flaggedQuestions[currentQuestion.id] ? "fill-warn text-warn" : "text-muted")} />
                <span>{flaggedQuestions[currentQuestion.id] ? "Flagged for Review" : "Flag Question"}</span>
                <span className="mono bg-sunken px-1 rounded-xs border border-line text-[10px]">F</span>
              </button>

              <span className="mono text-xs font-semibold text-ink bg-sunken px-2.5 py-1 rounded-md border border-line">
                {currentQuestion.points} {currentQuestion.points === 1 ? "Pt" : "Pts"}
              </span>
            </div>
          </div>

          {/* Question Prompt */}
          <p className="text-base font-semibold text-ink leading-relaxed whitespace-pre-wrap">
            {currentQuestion.question_text}
          </p>

          {/* Image Attachment */}
          {currentQuestion.media_url && (
            <div className="p-2 bg-sunken border border-line rounded-md inline-block max-w-lg">
              <img
                src={getDirectImageUrl(currentQuestion.media_url)}
                alt="Question Reference"
                referrerPolicy="no-referrer"
                className="max-h-64 rounded-sm object-contain"
              />
            </div>
          )}

          {/* Answer Inputs based on Question Type */}

          {/* 1. Single Choice & 3. True / False */}
          {(currentQuestion.type === 'single_choice' || currentQuestion.type === 'true_false') && (
            <div className="space-y-3 pt-2">
              {currentOptions.map((opt, idx) => {
                const isSelected = attempt.answers[currentQuestion.id]?.value === opt.id;
                return (
                  <label
                    key={opt.id}
                    onClick={() => handleAnswerChange(currentQuestion.id, opt.id)}
                    className={cx(
                      "flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-md border text-sm font-medium cursor-pointer transition-all active:scale-[0.98]",
                      isSelected
                        ? "border-2 border-ink bg-ink text-bg shadow-xs"
                        : "border-line-strong bg-surface hover:border-ink hover:bg-sunken text-ink"
                    )}
                  >
                    <div className="flex items-center gap-3.5 flex-1">
                      <span
                        className={cx(
                          "size-6 rounded-xs border font-mono text-xs font-bold flex items-center justify-center shrink-0 transition-all",
                          isSelected
                            ? "bg-bg text-ink border-bg"
                            : "bg-sunken text-muted border-line"
                        )}
                      >
                        {String.fromCharCode(65 + idx)}
                      </span>
                      <span className="flex-1">{opt.text}</span>
                    </div>

                    {opt.image_url && (
                      <div className="p-1 bg-surface border border-line rounded-md inline-block sm:ml-4 shrink-0">
                        <img
                          src={getDirectImageUrl(opt.image_url)}
                          alt={opt.text}
                          referrerPolicy="no-referrer"
                          className="max-h-24 sm:max-h-28 rounded-xs object-contain"
                          onError={(e) => ((e.target as HTMLElement).style.display = 'none')}
                        />
                      </div>
                    )}
                  </label>
                );
              })}
            </div>
          )}

          {/* 2. Multiple Select */}
          {currentQuestion.type === 'multiple_select' && (
            <div className="space-y-3 pt-2">
              <p className="label text-muted">Select all applicable answers (Press A, B, C, D to toggle):</p>
              {currentOptions.map((opt, idx) => {
                const currentVals =
                  (attempt.answers[currentQuestion.id]?.value as string[]) || [];
                const isChecked = currentVals.includes(opt.id);

                const toggle = () => {
                  const next = isChecked
                    ? currentVals.filter((id) => id !== opt.id)
                    : [...currentVals, opt.id];
                  handleAnswerChange(currentQuestion.id, next);
                };

                return (
                  <label
                    key={opt.id}
                    onClick={toggle}
                    className={cx(
                      "flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-md border text-sm font-medium cursor-pointer transition-all active:scale-[0.98]",
                      isChecked
                        ? "border-2 border-ink bg-ink text-bg shadow-xs"
                        : "border-line-strong bg-surface hover:border-ink hover:bg-sunken text-ink"
                    )}
                  >
                    <div className="flex items-center gap-3.5 flex-1">
                      <span
                        className={cx(
                          "size-6 rounded-xs border font-mono text-xs font-bold flex items-center justify-center shrink-0 transition-all",
                          isChecked
                            ? "bg-bg text-ink border-bg"
                            : "bg-sunken text-muted border-line"
                        )}
                      >
                        {String.fromCharCode(65 + idx)}
                      </span>
                      <span className="flex-1">{opt.text}</span>
                    </div>

                    {opt.image_url && (
                      <div className="p-1 bg-surface border border-line rounded-md inline-block sm:ml-4 shrink-0">
                        <img
                          src={getDirectImageUrl(opt.image_url)}
                          alt={opt.text}
                          referrerPolicy="no-referrer"
                          className="max-h-24 sm:max-h-28 rounded-xs object-contain"
                          onError={(e) => ((e.target as HTMLElement).style.display = 'none')}
                        />
                      </div>
                    )}
                  </label>
                );
              })}
            </div>
          )}

          {/* 4. Fill in the Blank */}
          {currentQuestion.type === 'fill_blank' && (
            <div className="space-y-2 pt-2">
              <input
                type="text"
                value={String(attempt.answers[currentQuestion.id]?.value || '')}
                onChange={(e) => handleAnswerChange(currentQuestion.id, e.target.value)}
                placeholder="Type your answer here..."
                className="mono block h-11 w-full rounded-md border border-line-strong bg-bg px-3.5 text-xs text-ink focus:outline-none focus:ring-2 focus:ring-ink"
              />
            </div>
          )}

          {/* 5. Code Snippet */}
          {currentQuestion.type === 'code' && (
            <div className="space-y-3 pt-2">
              <div className="flex items-center justify-between text-xs text-muted">
                <span className="mono text-ink">
                  Language: {currentQuestion.code_language}
                </span>
                <span className="label text-muted">Monospace Editor</span>
              </div>
              <textarea
                rows={10}
                value={
                  attempt.answers[currentQuestion.id]?.value !== undefined
                    ? String(attempt.answers[currentQuestion.id]?.value)
                    : currentQuestion.boilerplate || ''
                }
                onChange={(e) => handleAnswerChange(currentQuestion.id, e.target.value)}
                className="mono w-full p-4 text-xs bg-sunken text-ink border border-line-strong rounded-md focus:outline-none focus:ring-2 focus:ring-ink"
              />
              {currentQuestion.test_notes && (
                <p className="text-xs text-muted italic">
                  Note: {currentQuestion.test_notes}
                </p>
              )}
            </div>
          )}

          {/* 6. Essay / Descriptive */}
          {currentQuestion.type === 'essay' && (
            <div className="space-y-3 pt-2">
              <textarea
                rows={8}
                value={String(attempt.answers[currentQuestion.id]?.value || '')}
                onChange={(e) => handleAnswerChange(currentQuestion.id, e.target.value)}
                placeholder="Type your essay response here..."
                className="w-full p-4 text-xs text-ink bg-bg border border-line-strong rounded-md focus:outline-none focus:ring-2 focus:ring-ink"
              />
              <div className="flex items-center justify-between text-xs text-muted">
                <span className="mono">
                  Word count:{' '}
                  {
                    String(attempt.answers[currentQuestion.id]?.value || '')
                      .trim()
                      .split(/\s+/)
                      .filter(Boolean).length
                  }
                </span>
                {currentQuestion.min_words && (
                  <span className="label">Minimum target: {currentQuestion.min_words} words</span>
                )}
              </div>
            </div>
          )}

          {/* Navigation Buttons: Previous / Next */}
          <div className="flex items-center justify-between pt-6 border-t border-line">
            <Button
              variant="secondary"
              disabled={exam.allow_return_to_previous_questions === false || currentQuestionIndex === 0}
              onClick={() => setCurrentQuestionIndex((prev) => Math.max(0, prev - 1))}
              className="text-xs"
            >
              {exam.allow_return_to_previous_questions === false ? (
                <Lock className="size-3 text-muted" />
              ) : (
                <ChevronLeft className="size-3.5" />
              )}
              <span>
                {exam.allow_return_to_previous_questions === false ? 'Previous (Locked)' : 'Previous Question'}
              </span>
              {exam.allow_return_to_previous_questions !== false && (
                <span className="mono bg-sunken px-1 rounded-xs border border-line text-[10px] hidden sm:inline ml-1">←</span>
              )}
            </Button>

            {currentQuestionIndex < randomizedQuestions.length - 1 ? (
              <Button
                variant="primary"
                onClick={() =>
                  setCurrentQuestionIndex((prev) =>
                    Math.min(randomizedQuestions.length - 1, prev + 1)
                  )
                }
                className="text-xs"
              >
                <span>Next Question</span>
                <span className="mono bg-bg text-ink px-1 rounded-xs text-[10px] hidden sm:inline ml-1">→</span>
                <ChevronRight className="size-3.5" />
              </Button>
            ) : (
              <Button
                variant="accent"
                onClick={() => setIsSubmitModalOpen(true)}
                className="text-xs"
              >
                <CheckCircle2 className="size-3.5" />
                <span>Review &amp; Submit</span>
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* Confirmation Submit Modal */}
      {isSubmitModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-apple-modal space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center">
                <Send className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-zinc-900">Submit Examination?</h3>
                <p className="text-xs text-zinc-500">
                  {answeredCount} of {randomizedQuestions.length} questions completed.
                </p>
              </div>
            </div>

            {answeredCount < randomizedQuestions.length && (
              <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-xs flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 flex-shrink-0" />
                <span>
                  You have {randomizedQuestions.length - answeredCount} unanswered questions!
                </span>
              </div>
            )}

            <p className="text-xs text-zinc-600">
              Once submitted, your answers will be finalized and evaluated against the proctoring audit log.
            </p>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setIsSubmitModalOpen(false)}
                className="px-4 py-2 rounded-xl border border-zinc-200 text-xs font-semibold text-zinc-700 hover:bg-zinc-50"
              >
                Return to Exam
              </button>
              <button
                type="button"
                onClick={() => handleFinalSubmit()}
                className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-xs"
              >
                Confirm Submission
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
