'use client';

import React from 'react';
import { Exam, Attempt } from '@/types/exam';
import {
  X,
  Printer,
  ShieldCheck,
  ShieldAlert,
  Award,
  CheckCircle2,
  Clock,
  User,
  Mail,
  Hash,
  Sparkles,
} from 'lucide-react';

interface StudentReportModalProps {
  exam: Exam;
  attempt: Attempt;
  isOpen: boolean;
  onClose: () => void;
}

export function StudentReportModal({
  exam,
  attempt,
  isOpen,
  onClose,
}: StudentReportModalProps) {
  if (!isOpen) return null;

  const scorePct = attempt.max_score
    ? Math.round(((attempt.total_score || 0) / attempt.max_score) * 100)
    : 0;
  const isPassed = scorePct >= exam.passing_score;

  const handlePrint = () => {
    window.print();
  };

  const formatSeconds = (secs?: number) => {
    if (!secs) return 'N/A';
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m}m ${s}s`;
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 overflow-y-auto print:p-0 print:bg-white print:static print:h-auto">
      <div className="bg-white rounded-3xl max-w-3xl w-full p-6 sm:p-8 shadow-apple-modal border border-zinc-200/80 space-y-6 max-h-[92vh] overflow-y-auto print:max-h-none print:shadow-none print:border-none print:rounded-none">
        {/* Modal Actions (Hidden when printing) */}
        <div className="flex items-center justify-between pb-4 border-b border-zinc-200 print:hidden">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-zinc-500 uppercase tracking-wider">
              Forensic Performance &amp; Integrity Report
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-zinc-900 hover:bg-black text-white text-xs font-semibold shadow-xs transition-all"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print / Save PDF</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              className="text-zinc-400 hover:text-zinc-700 p-1.5 rounded-xl hover:bg-zinc-100 transition-all"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Report Official Document Header */}
        <div className="text-center pb-4 border-b border-zinc-200 space-y-1.5">
          <div className="inline-flex items-center justify-center w-10 h-10 rounded-2xl bg-blue-600 text-white shadow-md shadow-blue-500/20 mb-1">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <h2 className="text-xl font-bold text-zinc-900 tracking-tight">
            FairTest Official Candidate Performance &amp; Integrity Audit
          </h2>
          <p className="text-xs text-zinc-500">
            Generated on {new Date().toLocaleDateString()} • Examination Session ID: <code className="font-mono">{attempt.id}</code>
          </p>
        </div>

        {/* Candidate & Session Info Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-4 rounded-2xl bg-zinc-50 border border-zinc-200/80 text-xs">
          <div>
            <span className="text-zinc-400 font-semibold block text-[10px] uppercase">Candidate</span>
            <span className="font-bold text-zinc-900">{attempt.student_name}</span>
          </div>
          <div>
            <span className="text-zinc-400 font-semibold block text-[10px] uppercase">Email</span>
            <span className="font-medium text-zinc-700 truncate block">{attempt.student_email}</span>
          </div>
          <div>
            <span className="text-zinc-400 font-semibold block text-[10px] uppercase">Student ID</span>
            <span className="font-mono font-medium text-zinc-800">{attempt.student_id || 'N/A'}</span>
          </div>
          <div>
            <span className="text-zinc-400 font-semibold block text-[10px] uppercase">Course / Exam</span>
            <span className="font-medium text-zinc-800 truncate block">{exam.title}</span>
          </div>
        </div>

        {/* Summary Metric Score Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="p-4 rounded-2xl bg-white border border-zinc-200/80 shadow-xs text-center">
            <span className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wider">Score</span>
            <p className="text-2xl font-extrabold text-zinc-900 mt-0.5">
              {attempt.total_score} <span className="text-sm font-normal text-zinc-400">/ {attempt.max_score}</span>
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-white border border-zinc-200/80 shadow-xs text-center">
            <span className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wider">Percentage</span>
            <p
              className={`text-2xl font-extrabold mt-0.5 ${
                isPassed ? 'text-emerald-600' : 'text-amber-600'
              }`}
            >
              {scorePct}%
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-white border border-zinc-200/80 shadow-xs text-center">
            <span className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wider">Result Status</span>
            <p
              className={`text-base font-bold mt-1.5 ${
                isPassed ? 'text-emerald-700' : 'text-red-600'
              }`}
            >
              {isPassed ? 'PASSED' : 'NOT PASSED'}
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-white border border-zinc-200/80 shadow-xs text-center">
            <span className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wider">Integrity Index</span>
            <p
              className={`text-base font-bold mt-1.5 flex items-center justify-center gap-1 ${
                attempt.violation_count === 0
                  ? 'text-emerald-700'
                  : attempt.violation_count <= 1
                  ? 'text-amber-600'
                  : 'text-red-600'
              }`}
            >
              {attempt.integrity_score ?? 100}% {attempt.violation_count === 0 ? 'Verified' : 'Flagged'}
            </p>
          </div>
        </div>

        {/* Proctoring & Forensic Snapshot Timeline */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-bold text-zinc-800 uppercase tracking-wider flex items-center gap-1.5">
              <ShieldAlert className="w-3.5 h-3.5 text-zinc-500" />
              Proctoring Audit Trail ({attempt.violation_logs.length} Incidents)
            </h4>
            <span className="text-[11px] text-zinc-500">
              Exam Grace Policy: {exam.proctoring_config.grace_period_seconds}s
            </span>
          </div>

          {attempt.violation_logs.length === 0 ? (
            <div className="p-4 rounded-2xl bg-emerald-50/60 border border-emerald-200 text-xs text-emerald-800 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
              <span>Clean Audit: No unauthorized tab switches, prohibited objects, or presence anomalies detected.</span>
            </div>
          ) : (
            <div className="space-y-2.5">
              {attempt.violation_logs.map((log) => (
                <div
                  key={log.id}
                  className="p-3.5 rounded-2xl bg-zinc-50 border border-zinc-200 space-y-2 text-xs"
                >
                  <div className="flex items-center justify-between">
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-md ${
                        log.severity === 'critical'
                          ? 'bg-red-100 text-red-700'
                          : log.severity === 'high'
                          ? 'bg-orange-100 text-orange-700'
                          : 'bg-amber-100 text-amber-700'
                      }`}
                    >
                      {log.violation_type}
                    </span>
                    <span className="text-zinc-400 text-[11px]">
                      {new Date(log.timestamp).toLocaleTimeString()}
                    </span>
                  </div>

                  <p className="font-medium text-zinc-800">{log.reason}</p>

                  {log.snapshot_url && (
                    <div className="pt-1">
                      <span className="text-[10px] font-bold text-zinc-400 block mb-1">
                        Captured Forensic Frame:
                      </span>
                      <img
                        src={log.snapshot_url}
                        alt="Violation Frame"
                        className="max-h-36 rounded-xl border border-zinc-300 object-contain shadow-xs"
                      />
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Question-By-Question Detailed Breakdown */}
        <div className="space-y-3 pt-2 border-t border-zinc-200">
          <h4 className="text-xs font-bold text-zinc-800 uppercase tracking-wider">
            Responses &amp; Evaluation Breakdown
          </h4>

          <div className="space-y-3">
            {exam.questions.map((q, qIndex) => {
              const ans = attempt.answers[q.id];
              return (
                <div
                  key={q.id}
                  className="p-4 rounded-2xl bg-zinc-50 border border-zinc-200/80 space-y-2 text-xs"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-zinc-600">
                      Q{qIndex + 1} ({q.type.replace('_', ' ')})
                    </span>
                    <span
                      className={`font-semibold px-2 py-0.5 rounded-full ${
                        ans?.is_correct
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-red-100 text-red-800'
                      }`}
                    >
                      +{ans?.points_awarded ?? 0} / {q.points} pts
                    </span>
                  </div>

                  <p className="text-zinc-800 font-medium">{q.question_text}</p>

                  <div className="p-2.5 rounded-xl bg-white border border-zinc-200 text-zinc-700">
                    <span className="text-zinc-400 font-medium">Candidate Answer: </span>
                    <span className="font-mono text-zinc-900">
                      {Array.isArray(ans?.value)
                        ? ans.value.join(', ')
                        : String(ans?.value || 'No response recorded')}
                    </span>
                  </div>

                  {q.explanation && (
                    <div className="text-[11px] text-zinc-600 italic">
                      Solution Note: {q.explanation}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Instructor Signature Footer for Official Certification */}
        <div className="pt-6 border-t border-zinc-200 flex justify-between items-end text-xs text-zinc-500">
          <div>
            <span className="block font-medium">Official Audit Hash:</span>
            <code className="text-[10px] font-mono text-zinc-400">{attempt.seed}</code>
          </div>

          <div className="text-right space-y-1">
            <div className="w-44 border-b border-zinc-400" />
            <span className="text-[10px] text-zinc-400 block">Authorized Instructor Signature</span>
          </div>
        </div>
      </div>
    </div>
  );
}
