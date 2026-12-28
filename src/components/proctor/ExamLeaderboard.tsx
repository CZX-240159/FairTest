'use client';

import React, { useState } from 'react';
import { Exam, Attempt } from '@/types/exam';
import { FairTestStore } from '@/lib/store';
import { StudentReportModal } from '@/components/results/StudentReportModal';
import {
  Trophy,
  Award,
  Medal,
  Clock,
  ShieldCheck,
  ShieldAlert,
  FileText,
  Lock,
  Unlock,
  CheckCircle2,
  TrendingUp,
  Percent,
} from 'lucide-react';

interface ExamLeaderboardProps {
  exam: Exam;
  attempts: Attempt[];
  onExamUpdated?: (updated: Exam) => void;
}

export function ExamLeaderboard({
  exam,
  attempts,
  onExamUpdated,
}: ExamLeaderboardProps) {
  const [selectedAttemptForReport, setSelectedAttemptForReport] = useState<Attempt | null>(null);
  const [isResultsReleased, setIsResultsReleased] = useState<boolean>(
    exam.result_release_policy?.results_released || false
  );

  // Toggle results release
  const handleToggleRelease = (released: boolean) => {
    setIsResultsReleased(released);
    const updated = FairTestStore.toggleResultRelease(exam.id, released);
    if (updated) {
      onExamUpdated?.(updated);
    }
  };

  // Sort completed/submitted attempts by score descending, then by time taken
  const completedAttempts = attempts
    .filter((a) => a.status === 'submitted')
    .sort((a, b) => {
      const scoreDiff = (b.total_score || 0) - (a.total_score || 0);
      if (scoreDiff !== 0) return scoreDiff;
      return (a.time_spent_seconds || 0) - (b.time_spent_seconds || 0);
    });

  const totalMax = exam.questions.reduce((sum, q) => sum + (q.points || 0), 0);
  const avgScore = completedAttempts.length
    ? completedAttempts.reduce((acc, a) => acc + (a.total_score || 0), 0) /
      completedAttempts.length
    : 0;
  const avgPct = totalMax > 0 ? Math.round((avgScore / totalMax) * 100) : 0;
  const passCount = completedAttempts.filter(
    (a) => ((a.total_score || 0) / totalMax) * 100 >= exam.passing_score
  ).length;
  const passRate = completedAttempts.length
    ? Math.round((passCount / completedAttempts.length) * 100)
    : 0;

  const getRankBadge = (rankIndex: number) => {
    if (rankIndex === 0) {
      return (
        <span className="w-6 h-6 rounded-full bg-amber-100 text-amber-700 flex items-center justify-center font-bold text-xs shadow-xs">
          🥇
        </span>
      );
    }
    if (rankIndex === 1) {
      return (
        <span className="w-6 h-6 rounded-full bg-zinc-200 text-zinc-700 flex items-center justify-center font-bold text-xs shadow-xs">
          🥈
        </span>
      );
    }
    if (rankIndex === 2) {
      return (
        <span className="w-6 h-6 rounded-full bg-orange-100 text-orange-700 flex items-center justify-center font-bold text-xs shadow-xs">
          🥉
        </span>
      );
    }
    return (
      <span className="w-6 h-6 rounded-full bg-zinc-100 text-zinc-500 flex items-center justify-center font-semibold text-xs">
        {rankIndex + 1}
      </span>
    );
  };

  return (
    <div className="space-y-6">
      {/* Student Report Modal */}
      {selectedAttemptForReport && (
        <StudentReportModal
          exam={exam}
          attempt={selectedAttemptForReport}
          isOpen={Boolean(selectedAttemptForReport)}
          onClose={() => setSelectedAttemptForReport(null)}
        />
      )}

      {/* Release Results Controller & Metrics Banner */}
      <div className="p-6 rounded-3xl bg-white border border-zinc-200/80 shadow-apple space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-zinc-100">
          <div>
            <div className="flex items-center gap-2">
              <Trophy className="w-5 h-5 text-amber-500" />
              <h3 className="text-base font-bold text-zinc-900">
                Examination Leaderboard &amp; Cohort Analytics
              </h3>
            </div>
            <p className="text-xs text-zinc-500 mt-1">
              Real-time student rankings, integrity distribution, and official performance reports.
            </p>
          </div>

          {/* Results Release Toggle */}
          <div className="flex items-center gap-3 p-2 bg-zinc-50 rounded-2xl border border-zinc-200">
            <div className="text-xs">
              <span className="font-semibold text-zinc-900 block flex items-center gap-1.5">
                {isResultsReleased ? (
                  <>
                    <Unlock className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Results Released to Students</span>
                  </>
                ) : (
                  <>
                    <Lock className="w-3.5 h-3.5 text-amber-600" />
                    <span>Results Sealed (Admin Only)</span>
                  </>
                )}
              </span>
              <span className="text-[11px] text-zinc-500">
                {isResultsReleased
                  ? 'Students can view their scores & explanations.'
                  : 'Scores hidden from candidates until toggled.'}
              </span>
            </div>

            <button
              type="button"
              onClick={() => handleToggleRelease(!isResultsReleased)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold shadow-xs transition-all ${
                isResultsReleased
                  ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                  : 'bg-zinc-900 hover:bg-black text-white'
              }`}
            >
              {isResultsReleased ? 'Seal Results' : 'Release Results Now'}
            </button>
          </div>
        </div>

        {/* Aggregate Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="p-4 rounded-2xl bg-zinc-50/70 border border-zinc-200">
            <span className="text-[11px] font-semibold text-zinc-400 uppercase tracking-wider">
              Completed Submissions
            </span>
            <p className="text-2xl font-extrabold text-zinc-900 mt-0.5">
              {completedAttempts.length}{' '}
              <span className="text-xs font-normal text-zinc-400">/ {attempts.length}</span>
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-zinc-50/70 border border-zinc-200">
            <span className="text-[11px] font-semibold text-zinc-400 uppercase tracking-wider">
              Class Average
            </span>
            <p className="text-2xl font-extrabold text-blue-600 mt-0.5">
              {avgPct}%{' '}
              <span className="text-xs font-normal text-zinc-400">
                ({avgScore.toFixed(1)} / {totalMax} pts)
              </span>
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-zinc-50/70 border border-zinc-200">
            <span className="text-[11px] font-semibold text-zinc-400 uppercase tracking-wider">
              Pass Rate
            </span>
            <p className="text-2xl font-extrabold text-emerald-600 mt-0.5">{passRate}%</p>
          </div>

          <div className="p-4 rounded-2xl bg-zinc-50/70 border border-zinc-200">
            <span className="text-[11px] font-semibold text-zinc-400 uppercase tracking-wider">
              Clean Integrity Rate
            </span>
            <p className="text-2xl font-extrabold text-zinc-800 mt-0.5">
              {completedAttempts.length
                ? Math.round(
                    (completedAttempts.filter((a) => a.violation_count === 0).length /
                      completedAttempts.length) *
                      100
                  )
                : 100}
              %
            </p>
          </div>
        </div>
      </div>

      {/* Leaderboard Table Card */}
      <div className="p-6 rounded-3xl bg-white border border-zinc-200/80 shadow-apple space-y-4">
        <h4 className="text-sm font-bold text-zinc-900">Ranked Student Submissions</h4>

        {completedAttempts.length === 0 ? (
          <div className="p-8 text-center text-zinc-400 text-xs">
            No completed student submissions recorded yet. Once candidates submit their exams, rankings and performance reports will populate here.
          </div>
        ) : (
          <div className="divide-y divide-zinc-100">
            {completedAttempts.map((candidate, idx) => {
              const score = candidate.total_score || 0;
              const pct = totalMax > 0 ? Math.round((score / totalMax) * 100) : 0;
              const passed = pct >= exam.passing_score;

              return (
                <div
                  key={candidate.id}
                  className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-zinc-50/60 p-3 rounded-2xl transition-all"
                >
                  {/* Left: Rank & Student Profile */}
                  <div className="flex items-center gap-3">
                    {getRankBadge(idx)}

                    <img
                      src={
                        candidate.student_avatar ||
                        `https://api.dicebear.com/7.x/avataaars/svg?seed=${candidate.student_name}`
                      }
                      alt={candidate.student_name}
                      className="w-10 h-10 rounded-2xl object-cover bg-zinc-100 border border-zinc-200"
                    />

                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold text-zinc-900">
                          {candidate.student_name}
                        </span>
                        {candidate.student_id && (
                          <span className="text-[10px] font-mono text-zinc-500 bg-zinc-100 px-2 py-0.5 rounded">
                            {candidate.student_id}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-zinc-500">{candidate.student_email}</p>
                    </div>
                  </div>

                  {/* Center: Score & Integrity Indicators */}
                  <div className="flex items-center gap-6 text-xs">
                    <div>
                      <span className="text-[10px] font-semibold text-zinc-400 block uppercase">
                        Score
                      </span>
                      <span className="font-bold text-zinc-900 text-sm">
                        {score} / {totalMax} ({pct}%)
                      </span>
                    </div>

                    <div>
                      <span className="text-[10px] font-semibold text-zinc-400 block uppercase">
                        Result
                      </span>
                      <span
                        className={`font-semibold text-xs ${
                          passed ? 'text-emerald-600' : 'text-red-600'
                        }`}
                      >
                        {passed ? 'Passed' : 'Not Passed'}
                      </span>
                    </div>

                    <div>
                      <span className="text-[10px] font-semibold text-zinc-400 block uppercase">
                        Integrity
                      </span>
                      <span
                        className={`font-semibold text-xs flex items-center gap-1 ${
                          candidate.violation_count === 0
                            ? 'text-emerald-700'
                            : 'text-amber-600'
                        }`}
                      >
                        {candidate.violation_count === 0 ? (
                          <>
                            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                            <span>100% Clean</span>
                          </>
                        ) : (
                          <>
                            <ShieldAlert className="w-3.5 h-3.5 text-amber-600" />
                            <span>{candidate.violation_count} Flags</span>
                          </>
                        )}
                      </span>
                    </div>
                  </div>

                  {/* Right: View Report Button */}
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setSelectedAttemptForReport(candidate)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-zinc-200 hover:bg-zinc-100 text-zinc-700 text-xs font-semibold shadow-xs transition-all"
                    >
                      <FileText className="w-3.5 h-3.5" />
                      <span>Full Student Report</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
