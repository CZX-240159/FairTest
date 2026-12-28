'use client';

import React, { useState } from 'react';
import { Exam } from '@/types/exam';
import { seededShuffle, seededShuffleOptions } from '@/lib/seededShuffle';
import { getDirectImageUrl } from '@/lib/imageUrl';
import {
  Clock,
  ShieldAlert,
  CheckCircle2,
  ListOrdered,
  HelpCircle,
  FileText,
  Code2,
  Sparkles,
  Shuffle,
} from 'lucide-react';

interface ExamPreviewProps {
  exam: Exam;
}

export function ExamPreview({ exam }: ExamPreviewProps) {
  const [testSeed, setTestSeed] = useState<string>('candidate_preview_123');
  const [showExplanations, setShowExplanations] = useState<boolean>(true);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, any>>({});

  const displayQuestions = exam.shuffle_questions
    ? seededShuffle(exam.questions, testSeed)
    : exam.questions;

  const handleSelectRadio = (questionId: string, optionId: string) => {
    setSelectedAnswers((prev) => ({ ...prev, [questionId]: optionId }));
  };

  const handleToggleCheckbox = (questionId: string, optionId: string) => {
    const current = (selectedAnswers[questionId] as string[]) || [];
    const next = current.includes(optionId)
      ? current.filter((id) => id !== optionId)
      : [...current, optionId];
    setSelectedAnswers((prev) => ({ ...prev, [questionId]: next }));
  };

  return (
    <div className="space-y-6 max-w-3xl pb-16">
      {/* Simulation Controls Banner */}
      <div className="p-4 rounded-2xl bg-zinc-900 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-md">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-amber-400" />
          <span className="text-xs font-semibold tracking-wide">
            Interactive Candidate Simulator
          </span>
          <span className="text-[11px] px-2 py-0.5 rounded-full bg-zinc-800 text-zinc-300">
            {displayQuestions.length} Questions
          </span>
        </div>

        <div className="flex items-center gap-3">
          <label className="flex items-center gap-1.5 text-xs text-zinc-300 cursor-pointer">
            <input
              type="checkbox"
              checked={showExplanations}
              onChange={(e) => setShowExplanations(e.target.checked)}
              className="rounded border-zinc-700 bg-zinc-800 text-blue-500 h-3.5 w-3.5"
            />
            <span>Show Explanations</span>
          </label>

          <button
            type="button"
            onClick={() => setTestSeed('seed_' + Math.random().toString(36).substring(2, 7))}
            className="inline-flex items-center gap-1 text-xs font-medium bg-zinc-800 hover:bg-zinc-700 px-2.5 py-1 rounded-lg text-zinc-200 transition-all"
          >
            <Shuffle className="w-3 h-3" />
            Re-Shuffle Seed
          </button>
        </div>
      </div>

      {/* Simulated Exam Header */}
      <div className="p-6 rounded-2xl bg-white border border-zinc-200/80 shadow-xs space-y-2">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-zinc-900">{exam.title || 'Untitled Exam'}</h2>
          <div className="flex items-center gap-1.5 text-xs font-semibold text-zinc-600 bg-zinc-100 px-3 py-1 rounded-full">
            <Clock className="w-3.5 h-3.5 text-zinc-500" />
            <span>{exam.duration_minutes} Mins</span>
          </div>
        </div>
        <p className="text-xs text-zinc-600">{exam.description}</p>
      </div>

      {/* Questions List */}
      <div className="space-y-6">
        {displayQuestions.map((q, qIndex) => {
          const options =
            exam.shuffle_options && q.options
              ? seededShuffleOptions(q.options, q.id, testSeed)
              : q.options || [];

          return (
            <div
              key={q.id}
              className="p-6 rounded-2xl bg-white border border-zinc-200/80 shadow-xs space-y-4"
            >
              {/* Question Header */}
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-2">
                  <span className="w-6 h-6 rounded-full bg-blue-100 text-blue-700 text-xs font-bold flex items-center justify-center">
                    {qIndex + 1}
                  </span>
                  <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                    {q.type.replace('_', ' ')}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold text-zinc-600 bg-zinc-100 px-2 py-0.5 rounded-md">
                    {q.points} {q.points === 1 ? 'Point' : 'Points'}
                  </span>
                  {q.has_negative_marking && (
                    <span className="text-xs font-semibold text-red-600 bg-red-50 border border-red-200 px-2 py-0.5 rounded-md">
                      -{q.negative_points} pt penalty
                    </span>
                  )}
                </div>
              </div>

              {/* Question Text */}
              <p className="text-sm font-medium text-zinc-900 leading-relaxed whitespace-pre-wrap">
                {q.question_text}
              </p>

              {/* Image if any */}
              {q.media_url && (
                <div className="p-2 bg-zinc-50 border border-zinc-200 rounded-xl inline-block max-w-md">
                  <img
                    src={getDirectImageUrl(q.media_url)}
                    alt="Question Diagram"
                    referrerPolicy="no-referrer"
                    className="max-h-56 rounded-lg object-contain"
                  />
                </div>
              )}

              {/* Option Inputs */}
              {(q.type === 'single_choice' || q.type === 'true_false') && (
                <div className="space-y-2 pt-1">
                  {options.map((opt) => {
                    const isSelected = selectedAnswers[q.id] === opt.id;
                    return (
                      <label
                        key={opt.id}
                        onClick={() => handleSelectRadio(q.id, opt.id)}
                        className={`flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-xl border text-xs font-medium cursor-pointer transition-all ${
                          isSelected
                            ? 'border-blue-500 bg-blue-50/60 text-blue-900 shadow-xs'
                            : 'border-zinc-200 bg-zinc-50/50 hover:bg-zinc-100/60 text-zinc-800'
                        }`}
                      >
                        <div className="flex items-center gap-3 flex-1">
                          <div
                            className={`w-4 h-4 rounded-full border flex items-center justify-center flex-shrink-0 ${
                              isSelected
                                ? 'border-blue-600 bg-blue-600'
                                : 'border-zinc-300 bg-white'
                            }`}
                          >
                            {isSelected && <div className="w-1.5 h-1.5 rounded-full bg-white" />}
                          </div>
                          <span className="flex-1">{opt.text}</span>
                        </div>

                        {opt.image_url && (
                          <div className="p-1 bg-white border border-zinc-200 rounded-lg inline-block shadow-xs flex-shrink-0">
                            <img
                              src={getDirectImageUrl(opt.image_url)}
                              alt={opt.text}
                              referrerPolicy="no-referrer"
                              className="max-h-20 rounded object-contain"
                              onError={(e) => ((e.target as HTMLElement).style.display = 'none')}
                            />
                          </div>
                        )}

                        {showExplanations && opt.is_correct && (
                          <span className="text-[10px] font-semibold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-md flex-shrink-0">
                            Correct Answer
                          </span>
                        )}
                      </label>
                    );
                  })}
                </div>
              )}

              {q.type === 'multiple_select' && (
                <div className="space-y-2 pt-1">
                  <p className="text-[11px] text-zinc-500 italic">Select all matching answers:</p>
                  {options.map((opt) => {
                    const isChecked = (
                      (selectedAnswers[q.id] as string[]) || []
                    ).includes(opt.id);
                    return (
                      <label
                        key={opt.id}
                        onClick={() => handleToggleCheckbox(q.id, opt.id)}
                        className={`flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-xl border text-xs font-medium cursor-pointer transition-all ${
                          isChecked
                            ? 'border-purple-500 bg-purple-50/60 text-purple-900 shadow-xs'
                            : 'border-zinc-200 bg-zinc-50/50 hover:bg-zinc-100/60 text-zinc-800'
                        }`}
                      >
                        <div className="flex items-center gap-3 flex-1">
                          <div
                            className={`w-4 h-4 rounded-md border flex items-center justify-center flex-shrink-0 ${
                              isChecked
                                ? 'border-purple-600 bg-purple-600 text-white'
                                : 'border-zinc-300 bg-white'
                            }`}
                          >
                            {isChecked && <CheckCircle2 className="w-3.5 h-3.5" />}
                          </div>
                          <span className="flex-1">{opt.text}</span>
                        </div>

                        {opt.image_url && (
                          <div className="p-1 bg-white border border-zinc-200 rounded-lg inline-block shadow-xs flex-shrink-0">
                            <img
                              src={getDirectImageUrl(opt.image_url)}
                              alt={opt.text}
                              referrerPolicy="no-referrer"
                              className="max-h-20 rounded object-contain"
                              onError={(e) => ((e.target as HTMLElement).style.display = 'none')}
                            />
                          </div>
                        )}

                        {showExplanations && opt.is_correct && (
                          <span className="text-[10px] font-semibold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-md flex-shrink-0">
                            Correct Answer
                          </span>
                        )}
                      </label>
                    );
                  })}
                </div>
              )}

              {q.type === 'fill_blank' && (
                <div className="space-y-2 pt-1">
                  <input
                    type="text"
                    placeholder="Type your answer here..."
                    className="w-full px-3.5 py-2 text-xs border border-zinc-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  />
                  {showExplanations && q.accepted_answers && (
                    <div className="text-[11px] text-zinc-500">
                      <span className="font-semibold text-emerald-700">Accepted Answers: </span>
                      {q.accepted_answers.join(', ')}
                    </div>
                  )}
                </div>
              )}

              {q.type === 'code' && (
                <div className="space-y-2 pt-1">
                  <div className="flex items-center justify-between text-xs text-zinc-500">
                    <span className="font-mono text-zinc-700">Language: {q.code_language}</span>
                  </div>
                  <textarea
                    rows={6}
                    defaultValue={q.boilerplate}
                    className="w-full p-3 font-mono text-xs bg-zinc-900 text-emerald-400 border border-zinc-800 rounded-xl focus:outline-none"
                  />
                </div>
              )}

              {q.type === 'essay' && (
                <div className="space-y-2 pt-1">
                  <textarea
                    rows={4}
                    placeholder="Compose your response here..."
                    className="w-full p-3 text-xs border border-zinc-200 rounded-xl focus:outline-none"
                  />
                  {q.rubrics && (
                    <div className="p-2.5 rounded-xl bg-zinc-50 border border-zinc-200 text-[11px] text-zinc-600">
                      <span className="font-semibold text-zinc-800">Evaluator Rubric: </span>
                      {q.rubrics}
                    </div>
                  )}
                </div>
              )}

              {/* Explanation note */}
              {showExplanations && q.explanation && (
                <div className="p-3 rounded-xl bg-amber-50/70 border border-amber-200/80 text-xs text-amber-900 space-y-1">
                  <div className="flex items-center gap-1.5 font-semibold text-amber-800">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Explanation & Reference</span>
                  </div>
                  <p className="text-zinc-700 leading-relaxed">{q.explanation}</p>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
