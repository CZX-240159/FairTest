'use client';

import React, { useState } from 'react';
import { Question, QuestionType, QuestionOption } from '@/types/exam';
import { normalizeImageUrl, formatImageUrl } from '@/lib/imageUrl';
import {
  CheckCircle2,
  ListOrdered,
  ToggleLeft,
  FileText,
  Code2,
  HelpCircle,
  Plus,
  Trash2,
  Image as ImageIcon,
  Sparkles,
  Link as LinkIcon,
  Check,
  X,
} from 'lucide-react';

interface QuestionEditorProps {
  question: Question;
  onChange: (updated: Question) => void;
}

export function QuestionEditor({ question, onChange }: QuestionEditorProps) {
  const [optionImageInputOpen, setOptionImageInputOpen] = useState<Record<string, boolean>>({});

  const handleTypeChange = (newType: QuestionType) => {
    let defaultOptions: QuestionOption[] = [];
    if (newType === 'single_choice' || newType === 'multiple_select') {
      defaultOptions = [
        { id: 'opt_1', text: 'Option A', is_correct: true },
        { id: 'opt_2', text: 'Option B', is_correct: false },
        { id: 'opt_3', text: 'Option C', is_correct: false },
        { id: 'opt_4', text: 'Option D', is_correct: false },
      ];
    } else if (newType === 'true_false') {
      defaultOptions = [
        { id: 'opt_true', text: 'True', is_correct: true },
        { id: 'opt_false', text: 'False', is_correct: false },
      ];
    }

    onChange({
      ...question,
      type: newType,
      options: defaultOptions,
      scoring_mode: newType === 'multiple_select' ? 'partial' : undefined,
      accepted_answers: newType === 'fill_blank' ? [''] : undefined,
      code_language: newType === 'code' ? 'javascript' : undefined,
      boilerplate: newType === 'code' ? '// Write your solution here\nfunction solution() {\n  \n}' : undefined,
    });
  };

  const handleOptionChange = (optionId: string, text: string) => {
    const updatedOptions = (question.options || []).map((opt) =>
      opt.id === optionId ? { ...opt, text } : opt
    );
    onChange({ ...question, options: updatedOptions });
  };

  const handleOptionImageChange = (optionId: string, rawUrl: string) => {
    const normalized = normalizeImageUrl(rawUrl);
    const updatedOptions = (question.options || []).map((opt) =>
      opt.id === optionId ? { ...opt, image_url: normalized.directUrl } : opt
    );
    onChange({ ...question, options: updatedOptions });
  };

  const handleOptionCorrectToggle = (optionId: string) => {
    if (question.type === 'single_choice' || question.type === 'true_false') {
      const updatedOptions = (question.options || []).map((opt) => ({
        ...opt,
        is_correct: opt.id === optionId,
      }));
      onChange({ ...question, options: updatedOptions });
    } else if (question.type === 'multiple_select') {
      const updatedOptions = (question.options || []).map((opt) =>
        opt.id === optionId ? { ...opt, is_correct: !opt.is_correct } : opt
      );
      onChange({ ...question, options: updatedOptions });
    }
  };

  const addOption = () => {
    const currentOptions = question.options || [];
    const newId = 'opt_' + Math.random().toString(36).substring(2, 7);
    const newOption: QuestionOption = {
      id: newId,
      text: `Option ${String.fromCharCode(65 + currentOptions.length)}`,
      is_correct: false,
    };
    onChange({ ...question, options: [...currentOptions, newOption] });
  };

  const removeOption = (optionId: string) => {
    const updated = (question.options || []).filter((opt) => opt.id !== optionId);
    onChange({ ...question, options: updated });
  };

  const handleAcceptedAnswerChange = (index: number, val: string) => {
    const answers = [...(question.accepted_answers || [])];
    answers[index] = val;
    onChange({ ...question, accepted_answers: answers });
  };

  const addAcceptedAnswer = () => {
    const answers = [...(question.accepted_answers || []), ''];
    onChange({ ...question, accepted_answers: answers });
  };

  const removeAcceptedAnswer = (index: number) => {
    const answers = [...(question.accepted_answers || [])];
    answers.splice(index, 1);
    onChange({ ...question, accepted_answers: answers });
  };

  // Check if main question media URL is Google Drive
  const mainMediaInfo = normalizeImageUrl(question.media_url || '');

  return (
    <div className="space-y-6">
      {/* Top Bar: Question Type Selector */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-zinc-200">
        <div>
          <label className="block text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-1.5">
            Question Type
          </label>
          <div className="inline-flex p-1 bg-zinc-100 rounded-xl gap-1">
            {[
              { type: 'single_choice', label: 'Single Choice (MCQ)', icon: CheckCircle2 },
              { type: 'multiple_select', label: 'Multiple Select (MSQ)', icon: ListOrdered },
              { type: 'true_false', label: 'True / False', icon: ToggleLeft },
              { type: 'fill_blank', label: 'Fill in Blank', icon: HelpCircle },
              { type: 'essay', label: 'Essay / Descriptive', icon: FileText },
              { type: 'code', label: 'Code Snippet', icon: Code2 },
            ].map((item) => {
              const Icon = item.icon;
              const isActive = question.type === item.type;
              return (
                <button
                  key={item.type}
                  type="button"
                  onClick={() => handleTypeChange(item.type as QuestionType)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                    isActive
                      ? 'bg-white text-zinc-900 shadow-sm font-semibold'
                      : 'text-zinc-600 hover:text-zinc-900 hover:bg-zinc-200/50'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Points & Negative Marking */}
        <div className="flex items-center gap-4">
          <div>
            <label className="block text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-1">
              Points
            </label>
            <input
              type="number"
              min="0.5"
              step="0.5"
              value={question.points}
              onChange={(e) => onChange({ ...question, points: parseFloat(e.target.value) || 1 })}
              className="w-20 px-2.5 py-1.5 text-sm font-medium border border-zinc-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
            />
          </div>

          <div className="flex flex-col justify-end">
            <label className="flex items-center gap-2 cursor-pointer text-xs font-medium text-zinc-700 select-none pt-4">
              <input
                type="checkbox"
                checked={question.has_negative_marking}
                onChange={(e) =>
                  onChange({
                    ...question,
                    has_negative_marking: e.target.checked,
                    negative_points: e.target.checked ? question.negative_points || 0.5 : 0,
                  })
                }
                className="rounded border-zinc-300 text-blue-600 focus:ring-blue-500 h-4 w-4"
              />
              <span>Negative Marking</span>
            </label>
          </div>

          {question.has_negative_marking && (
            <div>
              <label className="block text-xs font-semibold text-red-600 uppercase tracking-wider mb-1">
                Deduction
              </label>
              <input
                type="number"
                min="0.25"
                step="0.25"
                value={question.negative_points}
                onChange={(e) =>
                  onChange({ ...question, negative_points: parseFloat(e.target.value) || 0 })
                }
                className="w-20 px-2.5 py-1.5 text-sm font-medium border border-red-200 rounded-lg text-red-600 focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-500"
              />
            </div>
          )}
        </div>
      </div>

      {/* Question Text Area */}
      <div>
        <label className="block text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-1.5">
          Question Prompt
        </label>
        <textarea
          rows={3}
          value={question.question_text}
          onChange={(e) => onChange({ ...question, question_text: e.target.value })}
          placeholder="Enter your question statement or scenario here..."
          className="w-full px-3.5 py-2.5 text-sm text-zinc-900 border border-zinc-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
        />
      </div>

      {/* Question Image Attachment with Google Drive Auto-Detection */}
      <div className="p-4 rounded-2xl bg-zinc-50 border border-zinc-200/80 space-y-3">
        <div className="flex items-center justify-between">
          <label className="flex items-center gap-1.5 text-xs font-semibold text-zinc-700 uppercase tracking-wider">
            <ImageIcon className="w-3.5 h-3.5 text-blue-600" />
            <span>Question Image / Diagram Attachment (Optional)</span>
          </label>
          <span className="text-[11px] text-zinc-500 flex items-center gap-1">
            <LinkIcon className="w-3 h-3 text-blue-500" /> Google Drive & Web URLs Auto-Converted
          </span>
        </div>

        <div className="flex gap-2">
          <input
            type="url"
            value={question.media_url || ''}
            onChange={(e) => {
              const normalized = normalizeImageUrl(e.target.value);
              onChange({ ...question, media_url: normalized.directUrl });
            }}
            placeholder="Paste Google Drive share link (drive.google.com/file/d/... or uc?export=view&id=...) or direct image URL"
            className="flex-1 px-3.5 py-2 text-xs text-zinc-900 bg-white border border-zinc-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
          />
          {question.media_url && (
            <button
              type="button"
              onClick={() => onChange({ ...question, media_url: undefined })}
              className="p-2 text-zinc-400 hover:text-red-600 rounded-xl hover:bg-zinc-200 transition-all"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Google Drive Detection Feedback Badge */}
        {mainMediaInfo.isGoogleDrive && (
          <div className="flex items-center gap-1.5 text-[11px] text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-200 w-fit">
            <Check className="w-3.5 h-3.5 text-emerald-600" />
            <span>
              Google Drive file detected (<code className="font-mono">{mainMediaInfo.fileId}</code>) • Auto-converted to direct view link
            </span>
          </div>
        )}

        {/* Live Image Preview */}
        {question.media_url && (
          <div className="mt-2 p-2 bg-white border border-zinc-200 rounded-xl inline-block max-w-sm shadow-xs">
            <img
              src={formatImageUrl(question.media_url)}
              alt="Question preview"
              referrerPolicy="no-referrer"
              className="max-h-48 rounded-lg object-contain"
              onError={(e) => {
                const target = e.target as HTMLImageElement;
                target.style.display = 'none';
              }}
            />
          </div>
        )}
      </div>

      {/* Dynamic Type-Specific Controls */}

      {/* 1. Single Choice & 2. Multiple Select & 3. True/False */}
      {(question.type === 'single_choice' ||
        question.type === 'multiple_select' ||
        question.type === 'true_false') && (
        <div className="space-y-3 pt-2">
          <div className="flex items-center justify-between">
            <label className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">
              {question.type === 'multiple_select'
                ? 'Options (Check all correct answers — images supported)'
                : 'Options (Select the correct answer — images supported)'}
            </label>

            {question.type === 'multiple_select' && (
              <div className="flex items-center gap-2">
                <span className="text-xs text-zinc-500">Scoring:</span>
                <select
                  value={question.scoring_mode || 'partial'}
                  onChange={(e) =>
                    onChange({
                      ...question,
                      scoring_mode: e.target.value as 'all_or_nothing' | 'partial',
                    })
                  }
                  className="text-xs font-medium bg-zinc-100 border-none rounded-lg px-2 py-1 text-zinc-700"
                >
                  <option value="partial">Partial Credit</option>
                  <option value="all_or_nothing">All or Nothing</option>
                </select>
              </div>
            )}
          </div>

          <div className="space-y-3">
            {(question.options || []).map((option, idx) => {
              const isImageOpen = optionImageInputOpen[option.id] || Boolean(option.image_url);
              const optMediaInfo = normalizeImageUrl(option.image_url || '');

              return (
                <div
                  key={option.id}
                  className={`p-3.5 rounded-2xl border transition-all ${
                    option.is_correct
                      ? 'border-emerald-300 bg-emerald-50/40'
                      : 'border-zinc-200 bg-white'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => handleOptionCorrectToggle(option.id)}
                      title={option.is_correct ? 'Correct Answer' : 'Click to mark correct'}
                      className={`flex-shrink-0 w-6 h-6 rounded-full flex items-center justify-center border transition-all ${
                        option.is_correct
                          ? 'border-emerald-600 bg-emerald-600 text-white'
                          : 'border-zinc-300 text-transparent hover:border-zinc-400'
                      }`}
                    >
                      <CheckCircle2 className="w-4 h-4" />
                    </button>

                    <span className="text-xs font-semibold text-zinc-400 w-4">
                      {String.fromCharCode(65 + idx)}
                    </span>

                    <input
                      type="text"
                      value={option.text}
                      onChange={(e) => handleOptionChange(option.id, e.target.value)}
                      placeholder={`Option ${String.fromCharCode(65 + idx)} text`}
                      className="flex-1 text-sm bg-transparent border-none focus:outline-none focus:ring-0 text-zinc-900 font-medium"
                    />

                    {/* Toggle Option Image Button */}
                    <button
                      type="button"
                      onClick={() =>
                        setOptionImageInputOpen((prev) => ({
                          ...prev,
                          [option.id]: !prev[option.id],
                        }))
                      }
                      title="Attach Image to this Option"
                      className={`p-1.5 rounded-lg border text-xs flex items-center gap-1 transition-all ${
                        option.image_url
                          ? 'bg-blue-50 text-blue-700 border-blue-300'
                          : 'text-zinc-400 hover:text-zinc-700 border-zinc-200 hover:bg-zinc-100'
                      }`}
                    >
                      <ImageIcon className="w-3.5 h-3.5" />
                      <span className="hidden sm:inline text-[11px]">
                        {option.image_url ? 'Has Image' : 'Add Image'}
                      </span>
                    </button>

                    {question.type !== 'true_false' && (question.options || []).length > 2 && (
                      <button
                        type="button"
                        onClick={() => removeOption(option.id)}
                        className="text-zinc-400 hover:text-red-600 p-1.5 rounded-md hover:bg-red-50"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>

                  {/* Expandable Option Image URL Box */}
                  {isImageOpen && (
                    <div className="mt-2.5 pt-2.5 border-t border-zinc-200/70 pl-9 space-y-2">
                      <div className="flex items-center gap-2">
                        <input
                          type="url"
                          value={option.image_url || ''}
                          onChange={(e) => handleOptionImageChange(option.id, e.target.value)}
                          placeholder="Option Image URL (Google Drive share link or direct URL)"
                          className="flex-1 px-3 py-1.5 text-xs bg-zinc-50 border border-zinc-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500"
                        />
                        {option.image_url && (
                          <button
                            type="button"
                            onClick={() => handleOptionImageChange(option.id, '')}
                            className="text-xs text-red-500 hover:text-red-700 p-1"
                          >
                            Remove
                          </button>
                        )}
                      </div>

                      {optMediaInfo.isGoogleDrive && (
                        <div className="text-[10px] text-emerald-700 font-medium">
                          ✓ Google Drive link converted: <code className="font-mono">{optMediaInfo.directUrl}</code>
                        </div>
                      )}

                      {option.image_url && (
                        <div className="p-1.5 bg-white border border-zinc-200 rounded-lg inline-block shadow-xs">
                          <img
                            src={formatImageUrl(option.image_url)}
                            alt={`Option ${String.fromCharCode(65 + idx)} preview`}
                            referrerPolicy="no-referrer"
                            className="max-h-24 rounded object-contain"
                            onError={(e) => ((e.target as HTMLElement).style.display = 'none')}
                          />
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {question.type !== 'true_false' && (
            <button
              type="button"
              onClick={addOption}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 hover:text-blue-700 bg-blue-50/70 hover:bg-blue-100/70 px-3 py-1.5 rounded-lg transition-all"
            >
              <Plus className="w-3.5 h-3.5" />
              Add Option
            </button>
          )}
        </div>
      )}

      {/* 4. Fill in the Blank */}
      {question.type === 'fill_blank' && (
        <div className="space-y-3 pt-2">
          <div className="flex items-center justify-between">
            <label className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">
              Accepted Answer Keywords (Exact or Synonym Match)
            </label>
            <label className="flex items-center gap-1.5 text-xs text-zinc-600 cursor-pointer">
              <input
                type="checkbox"
                checked={question.case_sensitive}
                onChange={(e) => onChange({ ...question, case_sensitive: e.target.checked })}
                className="rounded border-zinc-300 text-blue-600 h-3.5 w-3.5"
              />
              <span>Case Sensitive</span>
            </label>
          </div>

          <div className="space-y-2">
            {(question.accepted_answers || ['']).map((ans, idx) => (
              <div key={idx} className="flex items-center gap-2">
                <input
                  type="text"
                  value={ans}
                  onChange={(e) => handleAcceptedAnswerChange(idx, e.target.value)}
                  placeholder={`Accepted keyword/phrase ${idx + 1}`}
                  className="flex-1 px-3 py-2 text-sm border border-zinc-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                />
                {(question.accepted_answers || []).length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeAcceptedAnswer(idx)}
                    className="text-zinc-400 hover:text-red-600 p-2"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={addAcceptedAnswer}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 hover:text-blue-700 bg-blue-50/70 hover:bg-blue-100/70 px-3 py-1.5 rounded-lg"
          >
            <Plus className="w-3.5 h-3.5" />
            Add Synonym Keyword
          </button>
        </div>
      )}

      {/* 5. Essay / Descriptive */}
      {question.type === 'essay' && (
        <div className="space-y-4 pt-2">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-1">
                Minimum Word Count (Optional)
              </label>
              <input
                type="number"
                min="0"
                value={question.min_words || ''}
                onChange={(e) =>
                  onChange({ ...question, min_words: parseInt(e.target.value) || undefined })
                }
                placeholder="e.g. 50 words"
                className="w-full px-3 py-2 text-sm border border-zinc-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-1">
                Maximum Word Count (Optional)
              </label>
              <input
                type="number"
                min="0"
                value={question.max_words || ''}
                onChange={(e) =>
                  onChange({ ...question, max_words: parseInt(e.target.value) || undefined })
                }
                placeholder="e.g. 400 words"
                className="w-full px-3 py-2 text-sm border border-zinc-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-1">
              Grading Rubric / Criteria (For Admin Evaluator)
            </label>
            <textarea
              rows={2}
              value={question.rubrics || ''}
              onChange={(e) => onChange({ ...question, rubrics: e.target.value })}
              placeholder="Guidelines for graders: check for mention of trade-offs, proof of correctness, and clean structure..."
              className="w-full px-3 py-2 text-sm border border-zinc-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            />
          </div>
        </div>
      )}

      {/* 6. Code Snippet */}
      {question.type === 'code' && (
        <div className="space-y-4 pt-2">
          <div className="flex items-center justify-between">
            <label className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">
              Programming Language
            </label>
            <select
              value={question.code_language || 'javascript'}
              onChange={(e) => onChange({ ...question, code_language: e.target.value as any })}
              className="text-xs font-medium bg-zinc-100 border border-zinc-200 rounded-lg px-2.5 py-1.5 text-zinc-800 focus:outline-none"
            >
              <option value="javascript">JavaScript (Node.js)</option>
              <option value="typescript">TypeScript</option>
              <option value="python">Python 3</option>
              <option value="sql">SQL (PostgreSQL)</option>
              <option value="cpp">C++ (GCC)</option>
              <option value="rust">Rust</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-1">
              Boilerplate / Starter Code
            </label>
            <textarea
              rows={6}
              value={question.boilerplate || ''}
              onChange={(e) => onChange({ ...question, boilerplate: e.target.value })}
              placeholder="Write the starting function skeleton and type definitions..."
              className="w-full px-3 py-2 font-mono text-xs bg-zinc-900 text-emerald-400 border border-zinc-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-1">
              Test Notes / Evaluation Requirements
            </label>
            <input
              type="text"
              value={question.test_notes || ''}
              onChange={(e) => onChange({ ...question, test_notes: e.target.value })}
              placeholder="e.g. Expected time complexity O(n), handles empty array and negative numbers."
              className="w-full px-3 py-2 text-sm border border-zinc-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            />
          </div>
        </div>
      )}

      {/* Explanation Post-Grading */}
      <div className="pt-3 border-t border-zinc-200">
        <label className="flex items-center gap-1.5 text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-1.5">
          <Sparkles className="w-3.5 h-3.5 text-amber-500" />
          <span>Solution Explanation & Learning Feedback (Shown Post-Grading)</span>
        </label>
        <textarea
          rows={2}
          value={question.explanation || ''}
          onChange={(e) => onChange({ ...question, explanation: e.target.value })}
          placeholder="Explain why the answer is correct and provide learning citations for the student..."
          className="w-full px-3 py-2 text-sm text-zinc-900 border border-zinc-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
        />
      </div>
    </div>
  );
}
