"use client";

import React, { useState, useRef, useEffect } from "react";
import { Exam } from "@/types/exam";
import { usePreExamGate, GateStep } from "@/hooks/usePreExamGate";
import {
  Monitor,
  Video,
  Mic,
  Maximize2,
  AlertCircle,
  CheckCircle2,
  ArrowRight,
  Camera,
  Layers,
  Lock,
  Unlock,
  FileText,
} from "lucide-react";
import {
  Mark,
  Status,
  Button,
  RegMarks,
  cx,
} from "@/components/ui/groundwork";

interface PreExamGateWizardProps {
  exam: Exam;
  candidateName: string;
  candidateEmail: string;
  onGateSuccess: (streams: {
    webcamStream: MediaStream | null;
    screenStream: MediaStream | null;
  }) => void;
}

export function PreExamGateWizard({
  exam,
  candidateName,
  candidateEmail,
  onGateSuccess,
}: PreExamGateWizardProps) {
  const [honorAgreed, setHonorAgreed] = useState(false);

  const {
    currentStep,
    errorMsg,
    webcamStream,
    screenStream,
    micVolume,
    runDisplayCheck,
    requestMediaPermissions,
    requestScreenShare,
    completeGateAndLaunch,
  } = usePreExamGate({
    config: exam.proctoring_config,
    onGatePassed: onGateSuccess,
  });

  const videoPreviewRef = useRef<HTMLVideoElement | null>(null);
  const screenPreviewRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    if (videoPreviewRef.current && webcamStream) {
      videoPreviewRef.current.srcObject = webcamStream;
      videoPreviewRef.current.play().catch(() => {});
    }
  }, [webcamStream]);

  useEffect(() => {
    if (screenPreviewRef.current && screenStream) {
      screenPreviewRef.current.srcObject = screenStream;
      screenPreviewRef.current.play().catch(() => {});
    }
  }, [screenStream]);

  const cfg = exam.proctoring_config;

  const stepsList: { key: GateStep; label: string; icon: any }[] = [
    { key: "display_check", label: "Display Check", icon: Monitor },
    ...(cfg.require_webcam || cfg.require_microphone
      ? [{ key: "media_permissions" as GateStep, label: "Hardware Media", icon: Video }]
      : []),
    ...(cfg.require_entire_screen
      ? [{ key: "screen_share" as GateStep, label: "Screen Share", icon: Layers }]
      : []),
    { key: "rules_and_fullscreen", label: "Rules & Launch", icon: Maximize2 },
  ];

  const currentStepIndex = stepsList.findIndex((s) => s.key === currentStep);

  return (
    <div className="max-w-2xl mx-auto py-10 px-4 text-ink">
      {/* Brand Header */}
      <div className="text-center mb-8 space-y-2">
        <div className="inline-flex items-center justify-center size-12 rounded-lg border border-line-strong bg-surface text-ink shadow-xs mb-1">
          <Mark className="size-6 text-ink" />
        </div>
        <h1 className="display text-2xl sm:text-3xl text-ink">
          Security Gate &amp; Calibration
        </h1>
        <p className="mono text-xs text-muted">
          Candidate: <span className="text-ink font-semibold">{candidateName}</span> ({candidateEmail})
        </p>
        <p className="label text-muted">Assessment: {exam.title}</p>
      </div>

      {/* Progress Step Indicator */}
      <div className="flex items-center justify-between mb-8 px-2">
        {stepsList.map((step, idx) => {
          const isPassed = idx < currentStepIndex;
          const isCurrent = idx === currentStepIndex;
          const Icon = step.icon;
          return (
            <React.Fragment key={step.key}>
              <div className="flex flex-col items-center">
                <div
                  className={cx(
                    "size-9 rounded-md border flex items-center justify-center transition-all",
                    isPassed
                      ? "border-ok bg-ok text-bg"
                      : isCurrent
                      ? "border-ink bg-ink text-bg shadow-xs"
                      : "border-line bg-sunken text-muted"
                  )}
                >
                  {isPassed ? <CheckCircle2 className="size-4" /> : <Icon className="size-4" />}
                </div>
                <span
                  className={cx(
                    "label mt-2 hidden sm:block",
                    isCurrent ? "text-ink font-semibold" : "text-muted"
                  )}
                >
                  {step.label}
                </span>
              </div>
              {idx < stepsList.length - 1 && (
                <div
                  className={cx(
                    "flex-1 h-0.5 mx-2 transition-all",
                    idx < currentStepIndex ? "bg-ok" : "bg-line"
                  )}
                />
              )}
            </React.Fragment>
          );
        })}
      </div>

      {/* Error Alert Banner */}
      {errorMsg && (
        <div className="mb-6 p-4 rounded-md border border-fail bg-sunken text-fail flex items-start gap-3">
          <AlertCircle className="size-5 shrink-0 mt-0.5" />
          <div className="text-xs">
            <span className="font-semibold block mb-0.5">Verification Diagnostic Notice</span>
            <span>{errorMsg}</span>
          </div>
        </div>
      )}

      {/* Step 1: Display & Environment Check */}
      {currentStep === "display_check" && (
        <div className="relative rounded-lg border border-line-strong bg-surface p-6 sm:p-7 space-y-6">
          <RegMarks />
          <div>
            <h2 className="text-base font-semibold text-ink">
              Step 1: Display &amp; Workspace Environment Check
            </h2>
            <p className="text-xs text-muted mt-1 leading-relaxed">
              Verifying that your workspace environment complies with examination security policies.
            </p>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between p-3.5 rounded-md border border-line bg-sunken">
              <div className="flex items-center gap-3">
                <Monitor className="size-4 text-muted" />
                <div className="text-xs">
                  <span className="font-medium text-ink block">Single Display Verification</span>
                  <span className="text-muted">Prohibiting auxiliary external monitors</span>
                </div>
              </div>
              <Status tone="ok">Ready</Status>
            </div>

            <div className="flex items-center justify-between p-3.5 rounded-md border border-line bg-sunken">
              <div className="flex items-center gap-3">
                <Lock className="size-4 text-muted" />
                <div className="text-xs">
                  <span className="font-medium text-ink block">Browser Geometry Compliance</span>
                  <span className="text-muted">Checking for unauthorized dev tools or floating frames</span>
                </div>
              </div>
              <Status tone="ok">Verified</Status>
            </div>
          </div>

          <Button
            variant="primary"
            onClick={runDisplayCheck}
            className="w-full"
          >
            <span>Proceed to Hardware Check</span>
            <ArrowRight className="size-3.5" />
          </Button>
        </div>
      )}

      {/* Step 2: Camera & Microphone Authorization */}
      {currentStep === "media_permissions" && (
        <div className="relative rounded-lg border border-line-strong bg-surface p-6 sm:p-7 space-y-6">
          <RegMarks />
          <div>
            <h2 className="text-base font-semibold text-ink">
              Step 2: Camera &amp; Audio Media Authorization
            </h2>
            <p className="text-xs text-muted mt-1 leading-relaxed">
              Webcam and microphone streams will be calibrated for in-browser client AI inference and on-demand inspection.
            </p>
          </div>

          <div className="space-y-4">
            <div className="relative aspect-video rounded-md overflow-hidden bg-sunken border border-line-strong flex items-center justify-center">
              <video
                ref={videoPreviewRef}
                playsInline
                muted
                className="w-full h-full object-cover"
                style={{ transform: "scaleX(-1)" }}
              />
              {!webcamStream && (
                <div className="absolute inset-0 flex flex-col items-center justify-center text-muted gap-2">
                  <Camera className="size-8 text-muted" />
                  <span className="mono text-xs">Awaiting Camera Authorization</span>
                </div>
              )}
              {webcamStream && (
                <div className="absolute bottom-3 left-3 bg-bg/90 border border-line px-2.5 py-1 rounded-xs text-[10px] text-ink flex items-center gap-1.5 backdrop-blur-xs">
                  <span className="size-1.5 rounded-full bg-ok" />
                  <span className="mono text-[10px]">Camera Feed Active</span>
                </div>
              )}
            </div>

            {/* Mic VU meter */}
            {cfg.require_microphone && (
              <div className="p-3.5 rounded-md border border-line bg-sunken space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-ink flex items-center gap-1.5">
                    <Mic className="size-3.5 text-muted" /> Ambient Audio Decibel Level:
                  </span>
                  <span className="mono text-muted">{micVolume}%</span>
                </div>
                <div className="w-full h-1.5 rounded-full bg-bg overflow-hidden border border-line">
                  <div
                    className="h-full bg-ok transition-all duration-75"
                    style={{ width: `${micVolume}%` }}
                  />
                </div>
              </div>
            )}
          </div>

          {!webcamStream ? (
            <Button
              variant="primary"
              onClick={requestMediaPermissions}
              className="w-full"
            >
              <Video className="size-3.5" />
              <span>Allow Camera &amp; Microphone</span>
            </Button>
          ) : (
            <Button
              variant="accent"
              onClick={() => {
                if (cfg.require_entire_screen) {
                  runDisplayCheck();
                } else {
                  completeGateAndLaunch();
                }
              }}
              className="w-full"
            >
              <CheckCircle2 className="size-3.5" />
              <span>Hardware Verified · Continue</span>
            </Button>
          )}
        </div>
      )}

      {/* Step 3: Entire Screen Share Verification */}
      {currentStep === "screen_share" && (
        <div className="relative rounded-lg border border-line-strong bg-surface p-6 sm:p-7 space-y-6">
          <RegMarks />
          <div>
            <h2 className="text-base font-semibold text-ink">
              Step 3: Entire Screen Share Mandate
            </h2>
            <p className="text-xs text-muted mt-1 leading-relaxed">
              Select <span className="font-semibold text-ink">&quot;Entire Screen&quot;</span> in the system dialog. Single tabs or window crops are strictly rejected.
            </p>
          </div>

          {screenStream && (
            <div className="relative aspect-video rounded-md overflow-hidden bg-sunken border border-line-strong">
              <video
                ref={screenPreviewRef}
                playsInline
                muted
                className="w-full h-full object-contain bg-black"
              />
              <div className="absolute top-3 left-3 bg-bg/90 border border-line text-ink text-[10px] px-2 py-0.5 rounded-xs flex items-center gap-1 backdrop-blur-xs">
                <CheckCircle2 className="size-3 text-ok" />
                <span>Entire Screen Confirmed</span>
              </div>
            </div>
          )}

          {!screenStream ? (
            <Button
              variant="primary"
              onClick={requestScreenShare}
              className="w-full"
            >
              <Monitor className="size-3.5" />
              <span>Select &amp; Share Entire Screen</span>
            </Button>
          ) : (
            <Button
              variant="accent"
              onClick={() => runDisplayCheck()}
              className="w-full"
            >
              <CheckCircle2 className="size-3.5" />
              <span>Screen Confirmed · Continue to Rules</span>
            </Button>
          )}
        </div>
      )}

      {/* Step 4: Rules & Fullscreen */}
      {currentStep === "rules_and_fullscreen" && (
        <div className="relative rounded-lg border border-line-strong bg-surface p-6 sm:p-8 space-y-6">
          <RegMarks />
          <div>
            <h2 className="text-base font-semibold text-ink">
              Step 4: Examination Ground Rules &amp; Integrity Pledge
            </h2>
            <p className="text-xs text-muted mt-1 leading-relaxed">
              Review active examination ground rules and progression policies before entering locked fullscreen mode.
            </p>
          </div>

          {/* Navigation Policy Banner */}
          <div
            className={cx(
              "p-3.5 rounded-md border text-xs flex items-center gap-3",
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
                  ? "You must answer questions sequentially. Returning to or modifying previous answers is strictly locked."
                  : "You can navigate freely between questions and modify answers prior to submission."}
              </span>
            </div>
          </div>

          {exam.pre_exam_notice && (
            <div className="p-3.5 rounded-md bg-sunken border border-line space-y-1">
              <div className="flex items-center gap-2 text-xs font-semibold text-ink">
                <FileText className="size-3.5 text-accent-text" />
                <span>Instructor Ground Rules &amp; Notice:</span>
              </div>
              <p className="text-xs text-muted whitespace-pre-wrap leading-relaxed">
                {exam.pre_exam_notice}
              </p>
            </div>
          )}

          <div className="space-y-2 text-xs">
            <div className="p-3 rounded-md bg-sunken border border-line flex items-start gap-2.5">
              <Maximize2 className="size-3.5 text-muted shrink-0 mt-0.5" />
              <div className="text-muted">
                <span className="font-medium text-ink">Fullscreen Lockdown:</span> Exiting fullscreen mode initiates a {cfg.grace_period_seconds}s countdown.
              </div>
            </div>

            <div className="p-3 rounded-md bg-sunken border border-line flex items-start gap-2.5">
              <Lock className="size-3.5 text-muted shrink-0 mt-0.5" />
              <div className="text-muted">
                <span className="font-medium text-ink">Application Lockdown:</span> Right-click, copy-paste, and keyboard shortcuts are suppressed.
              </div>
            </div>
          </div>

          {exam.require_honor_code_agreement && (
            <div className="p-3.5 rounded-md border border-line-strong bg-sunken">
              <label className="flex items-start gap-3 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={honorAgreed}
                  onChange={(e) => setHonorAgreed(e.target.checked)}
                  className="mt-0.5 size-4 rounded-xs border-line-strong text-ink focus:ring-ink"
                />
                <div className="text-xs">
                  <span className="font-semibold text-ink block">
                    Academic Integrity Pledge &amp; Honor Code Affirmation
                  </span>
                  <span className="text-muted text-[11px] leading-relaxed block mt-0.5">
                    I confirm that I have read the pre-exam notice and will complete this examination independently without unauthorized aids.
                  </span>
                </div>
              </label>
            </div>
          )}

          <Button
            variant="primary"
            disabled={exam.require_honor_code_agreement && !honorAgreed}
            onClick={completeGateAndLaunch}
            className="w-full text-xs"
          >
            <Maximize2 className="size-3.5" />
            <span>Enter Fullscreen &amp; Launch Assessment</span>
          </Button>
        </div>
      )}
    </div>
  );
}
