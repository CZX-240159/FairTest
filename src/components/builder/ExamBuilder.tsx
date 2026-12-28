'use client';

import React, { useState } from 'react';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { Exam, Question, ResultReleasePolicy } from '@/types/exam';
import { FairTestStore } from '@/lib/store';
import { SortableQuestionItem } from './SortableQuestionItem';
import { QuestionEditor } from './QuestionEditor';
import { ProctoringSettingsPanel } from './ProctoringSettingsPanel';
import { CandidateCredentialsPanel } from './CandidateCredentialsPanel';
import { AdminDevicePreviewModal } from './AdminDevicePreviewModal';
import { ExamPreview } from './ExamPreview';
import { Mark, Status, Button, Segmented, RegMarks, useToast, cx } from '@/components/ui/groundwork';
import {
  Plus,
  Save,
  Check,
  Shield,
  Layers,
  Settings,
  Eye,
  KeyRound,
  Share2,
  ExternalLink,
  Smartphone,
  Award,
  Lock,
  Unlock,
  CheckCircle2,
  FileText,
  AlertCircle,
} from 'lucide-react';

interface ExamBuilderProps {
  initialExam: Exam;
  onSave?: (savedExam: Exam) => void;
}

export function ExamBuilder({ initialExam, onSave }: ExamBuilderProps) {
  const [exam, setExam] = useState<Exam>(initialExam);
  const [selectedQuestionId, setSelectedQuestionId] = useState<string>(
    initialExam.questions[0]?.id || ''
  );
  const [activeTab, setActiveTab] = useState<
    'questions' | 'proctoring' | 'credentials' | 'policy' | 'settings' | 'preview'
  >('questions');
  const [isSavedRecently, setIsSavedRecently] = useState<boolean>(false);
  const [isPreviewModalOpen, setIsPreviewModalOpen] = useState<boolean>(false);

  // Setup DND sensors
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 5,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const activeQuestion = exam.questions.find((q) => q.id === selectedQuestionId) || exam.questions[0];

  const persistExam = (updated: Exam) => {
    setExam(updated);
    FairTestStore.saveExam(updated);
    setIsSavedRecently(true);
    setTimeout(() => setIsSavedRecently(false), 2000);
    onSave?.(updated);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (over && active.id !== over.id) {
      const oldIndex = exam.questions.findIndex((q) => q.id === active.id);
      const newIndex = exam.questions.findIndex((q) => q.id === over.id);
      const reordered = arrayMove(exam.questions, oldIndex, newIndex).map((q, idx) => ({
        ...q,
        order_index: idx,
      }));
      persistExam({ ...exam, questions: reordered });
    }
  };

  const handleAddQuestion = (type: Question['type'] = 'single_choice') => {
    const newId = 'q_' + Math.random().toString(36).substring(2, 9);
    const newQ: Question = {
      id: newId,
      exam_id: exam.id,
      order_index: exam.questions.length,
      type,
      question_text: 'Untitled Question Prompt',
      points: 10,
      has_negative_marking: false,
      negative_points: 0,
      options:
        type === 'single_choice' || type === 'multiple_select'
          ? [
              { id: 'opt_1', text: 'First Option', is_correct: true },
              { id: 'opt_2', text: 'Second Option', is_correct: false },
              { id: 'opt_3', text: 'Third Option', is_correct: false },
              { id: 'opt_4', text: 'Fourth Option', is_correct: false },
            ]
          : type === 'true_false'
          ? [
              { id: 'tf_1', text: 'True', is_correct: true },
              { id: 'tf_2', text: 'False', is_correct: false },
            ]
          : undefined,
      accepted_answers: type === 'fill_blank' ? ['Expected Answer'] : undefined,
      code_language: type === 'code' ? 'javascript' : undefined,
    };

    const updatedList = [...exam.questions, newQ];
    persistExam({ ...exam, questions: updatedList });
    setSelectedQuestionId(newId);
  };

  const handleUpdateActiveQuestion = (updated: Question) => {
    const nextQuestions = exam.questions.map((q) => (q.id === updated.id ? updated : q));
    persistExam({ ...exam, questions: nextQuestions });
  };

  const handleDeleteQuestion = (id: string) => {
    if (exam.questions.length <= 1) {
      alert('An exam must contain at least one question.');
      return;
    }
    const filtered = exam.questions.filter((q) => q.id !== id);
    persistExam({ ...exam, questions: filtered });
    if (selectedQuestionId === id) {
      setSelectedQuestionId(filtered[0]?.id || '');
    }
  };

  const totalPoints = exam.questions.reduce((sum, q) => sum + (q.points || 0), 0);

  const policy: ResultReleasePolicy = exam.result_release_policy || {
    result_release_mode: 'immediate',
    show_score_to_student: true,
    show_explanations_to_student: true,
    results_released: true,
  };

  const updatePolicy = (patch: Partial<ResultReleasePolicy>) => {
    persistExam({
      ...exam,
      result_release_policy: {
        ...policy,
        ...patch,
      },
    });
  };

  return (
    <div className="space-y-6 text-ink">
      {/* Device Frame Preview Modal */}
      <AdminDevicePreviewModal
        exam={exam}
        isOpen={isPreviewModalOpen}
        onClose={() => setIsPreviewModalOpen(false)}
      />

      {/* Builder Subheader: Title, Auto-save Badge, Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-line">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-semibold text-ink [font-stretch:112%]">{exam.title}</h1>
            <Status tone={exam.is_published ? 'ok' : 'neutral'}>
              {exam.is_published ? 'Published' : 'Draft'}
            </Status>
          </div>
          <p className="mono text-xs text-muted mt-1">
            {exam.questions.length} Questions · {totalPoints} Total Pts · {exam.duration_minutes} Mins
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <div className="flex items-center gap-1.5 text-xs font-mono px-3 py-1.5 rounded-md border border-line bg-surface">
            {isSavedRecently ? (
              <>
                <Check className="size-3.5 text-ok" />
                <span className="text-ok">Auto-Saved</span>
              </>
            ) : (
              <>
                <Save className="size-3.5 text-muted" />
                <span className="text-muted">Continuous Sync</span>
              </>
            )}
          </div>

          <Button
            variant="secondary"
            size="sm"
            onClick={() => setIsPreviewModalOpen(true)}
            className="text-xs"
          >
            <Smartphone className="size-3.5 text-accent-text" />
            <span>Device Preview</span>
          </Button>

          <a
            href={`/exam/${exam.id}${
              exam.credential_rules.require_access_code && exam.credential_rules.access_code
                ? `?code=${encodeURIComponent(exam.credential_rules.access_code)}`
                : ''
            }`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-9 px-3 items-center justify-center gap-1.5 rounded-md bg-ink text-bg text-xs font-medium hover:bg-accent hover:text-accent-ink transition-colors"
          >
            <Share2 className="size-3.5" />
            <span>Candidate Portal</span>
          </a>
        </div>
      </div>

      {/* Tabs Navigation */}
      <div className="flex flex-wrap items-center gap-1 border-b border-line pb-2">
        {[
          { id: 'questions', label: 'Questions & Scoring', icon: Layers },
          { id: 'proctoring', label: 'Proctoring & MediaPipe', icon: Shield },
          { id: 'credentials', label: 'Access & Magic Link', icon: KeyRound },
          { id: 'policy', label: 'Results Release Policy', icon: Award },
          { id: 'settings', label: 'Exam Configuration', icon: Settings },
          { id: 'preview', label: 'Inline Simulator', icon: Eye },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id as any)}
              className={cx(
                "flex items-center gap-2 px-3 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer",
                isActive
                  ? "bg-ink text-bg shadow-xs"
                  : "text-muted hover:text-ink hover:bg-ink/6"
              )}
            >
              <Icon className="size-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab 1: Questions & Scoring (Split Pane Layout) */}
      {activeTab === 'questions' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Column: Question Reorder List (4 cols) */}
          <div className="lg:col-span-4 space-y-4">
            <div className="p-4 rounded-2xl bg-white border border-zinc-200/80 shadow-xs space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-zinc-700 uppercase tracking-wider">
                  Questions ({exam.questions.length})
                </span>
                <span className="text-xs font-semibold text-zinc-500">
                  {totalPoints} Total Pts
                </span>
              </div>

              {/* DND Sortable Question List */}
              <DndContext
                sensors={sensors}
                collisionDetection={closestCenter}
                onDragEnd={handleDragEnd}
              >
                <SortableContext
                  items={exam.questions.map((q) => q.id)}
                  strategy={verticalListSortingStrategy}
                >
                  <div className="space-y-2">
                    {exam.questions.map((q, idx) => (
                      <SortableQuestionItem
                        key={q.id}
                        question={q}
                        index={idx}
                        isSelected={q.id === activeQuestion?.id}
                        onSelect={() => setSelectedQuestionId(q.id)}
                        onDelete={() => handleDeleteQuestion(q.id)}
                      />
                    ))}
                  </div>
                </SortableContext>
              </DndContext>

              {/* Add Question Button */}
              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => handleAddQuestion('single_choice')}
                  className="w-full py-2.5 px-3 rounded-xl border border-dashed border-zinc-300 hover:border-blue-500 hover:bg-blue-50/50 text-xs font-semibold text-zinc-600 hover:text-blue-700 flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add Question</span>
                </button>
              </div>
            </div>
          </div>

          {/* Right Column: Active Question Editor (8 cols) */}
          <div className="lg:col-span-8">
            {activeQuestion ? (
              <QuestionEditor
                question={activeQuestion}
                onChange={handleUpdateActiveQuestion}
              />
            ) : (
              <div className="p-12 text-center text-zinc-400 bg-white rounded-3xl border border-zinc-200">
                No question selected.
              </div>
            )}
          </div>
        </div>
      )}

      {/* Tab 2: Proctoring & Anti-Cheat */}
      {activeTab === 'proctoring' && (
        <ProctoringSettingsPanel
          config={exam.proctoring_config}
          onChange={(cfg) => persistExam({ ...exam, proctoring_config: cfg })}
          shuffleQuestions={exam.shuffle_questions}
          onShuffleQuestionsChange={(val) => persistExam({ ...exam, shuffle_questions: val })}
          shuffleOptions={exam.shuffle_options}
          onShuffleOptionsChange={(val) => persistExam({ ...exam, shuffle_options: val })}
          samplePoolSize={exam.sample_pool_size}
          onSamplePoolSizeChange={(val) => persistExam({ ...exam, sample_pool_size: val })}
          totalQuestionsCount={exam.questions.length}
        />
      )}

      {/* Tab 3: Candidate Access & Magic Link */}
      {activeTab === 'credentials' && (
        <CandidateCredentialsPanel
          examId={exam.id}
          rules={exam.credential_rules}
          onChange={(rules) => persistExam({ ...exam, credential_rules: rules })}
        />
      )}

      {/* Tab 4: Results Release Policy */}
      {activeTab === 'policy' && (
        <div className="max-w-3xl space-y-6">
          <div className="p-6 rounded-3xl bg-white border border-zinc-200/80 shadow-apple space-y-6">
            <div>
              <div className="flex items-center gap-2">
                <Award className="w-5 h-5 text-amber-500" />
                <h3 className="text-base font-bold text-zinc-900">
                  Candidate Results &amp; Report Release Policy
                </h3>
              </div>
              <p className="text-xs text-zinc-500 mt-1">
                Configure whether candidates receive scores and performance explanations immediately upon exam completion, or whether results remain sealed until manually approved by an instructor.
              </p>
            </div>

            {/* Policy Mode Radio Cards */}
            <div className="space-y-3">
              <label
                className={`p-4 rounded-2xl border flex items-start gap-3 cursor-pointer transition-all ${
                  policy.result_release_mode === 'immediate'
                    ? 'border-blue-500 bg-blue-50/40 ring-1 ring-blue-500 shadow-xs'
                    : 'border-zinc-200 bg-white hover:bg-zinc-50'
                }`}
              >
                <input
                  type="radio"
                  name="release_mode"
                  checked={policy.result_release_mode === 'immediate'}
                  onChange={() =>
                    updatePolicy({
                      result_release_mode: 'immediate',
                      results_released: true,
                    })
                  }
                  className="mt-1 text-blue-600 focus:ring-blue-500"
                />
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-zinc-900">
                      Immediate Release (Auto-Grade &amp; Instant Feedback)
                    </span>
                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-800">
                      Standard
                    </span>
                  </div>
                  <p className="text-xs text-zinc-500">
                    Candidates see their score, pass/fail status, and official student report immediately after clicking Finish &amp; Submit.
                  </p>
                </div>
              </label>

              <label
                className={`p-4 rounded-2xl border flex items-start gap-3 cursor-pointer transition-all ${
                  policy.result_release_mode === 'manual_admin_release'
                    ? 'border-purple-500 bg-purple-50/40 ring-1 ring-purple-500 shadow-xs'
                    : 'border-zinc-200 bg-white hover:bg-zinc-50'
                }`}
              >
                <input
                  type="radio"
                  name="release_mode"
                  checked={policy.result_release_mode === 'manual_admin_release'}
                  onChange={() =>
                    updatePolicy({
                      result_release_mode: 'manual_admin_release',
                      results_released: false,
                    })
                  }
                  className="mt-1 text-purple-600 focus:ring-purple-500"
                />
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-zinc-900">
                      Manual Admin Release (Hold / Seal Results)
                    </span>
                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded-md bg-purple-100 text-purple-800">
                      High-Stakes
                    </span>
                  </div>
                  <p className="text-xs text-zinc-500">
                    Candidate scores remain hidden upon submission. Students see an official receipt that their attempt is locked pending instructor review. You manually release results from the Proctoring Leaderboard.
                  </p>
                </div>
              </label>
            </div>

            {/* Granular Visibility Checkboxes */}
            <div className="pt-4 border-t border-zinc-200/80 space-y-3">
              <span className="text-xs font-bold text-zinc-700 uppercase tracking-wider block">
                Candidate Visibility Details (When Released)
              </span>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="flex items-start gap-2.5 p-3 rounded-xl border border-zinc-200 bg-zinc-50 hover:bg-white cursor-pointer">
                  <input
                    type="checkbox"
                    checked={policy.show_score_to_student}
                    onChange={(e) =>
                      updatePolicy({ show_score_to_student: e.target.checked })
                    }
                    className="mt-0.5 rounded border-zinc-300 text-blue-600"
                  />
                  <div className="text-xs">
                    <span className="font-semibold text-zinc-900 block">
                      Show Score &amp; Percentage
                    </span>
                    <span className="text-zinc-500 text-[11px]">
                      Displays numerical points and pass/fail indicator.
                    </span>
                  </div>
                </label>

                <label className="flex items-start gap-2.5 p-3 rounded-xl border border-zinc-200 bg-zinc-50 hover:bg-white cursor-pointer">
                  <input
                    type="checkbox"
                    checked={policy.show_explanations_to_student}
                    onChange={(e) =>
                      updatePolicy({ show_explanations_to_student: e.target.checked })
                    }
                    className="mt-0.5 rounded border-zinc-300 text-blue-600"
                  />
                  <div className="text-xs">
                    <span className="font-semibold text-zinc-900 block">
                      Show Solution Explanations
                    </span>
                    <span className="text-zinc-500 text-[11px]">
                      Displays question answers and learning rubrics.
                    </span>
                  </div>
                </label>
              </div>
            </div>

            {/* Manual Release State Toggle Bar */}
            {policy.result_release_mode === 'manual_admin_release' && (
              <div className="p-4 rounded-2xl bg-zinc-50 border border-zinc-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  {policy.results_released ? (
                    <div className="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center">
                      <Unlock className="w-4 h-4" />
                    </div>
                  ) : (
                    <div className="w-8 h-8 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center">
                      <Lock className="w-4 h-4" />
                    </div>
                  )}
                  <div>
                    <span className="text-xs font-bold text-zinc-900 block">
                      Current Cohort State:{' '}
                      <strong
                        className={policy.results_released ? 'text-emerald-700' : 'text-amber-700'}
                      >
                        {policy.results_released ? 'Results Released to Cohort' : 'Results Sealed'}
                      </strong>
                    </span>
                    <p className="text-[11px] text-zinc-500">
                      {policy.results_released
                        ? `Scores opened on ${new Date(
                            policy.released_at || Date.now()
                          ).toLocaleString()}`
                        : 'Candidates currently cannot view scores or report certificates.'}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    updatePolicy({
                      results_released: !policy.results_released,
                      released_at: !policy.results_released ? new Date().toISOString() : undefined,
                    })
                  }
                  className={`px-3.5 py-2 rounded-xl text-xs font-semibold shadow-xs transition-all cursor-pointer ${
                    policy.results_released
                      ? 'bg-amber-100 text-amber-800 hover:bg-amber-200'
                      : 'bg-emerald-600 text-white hover:bg-emerald-700'
                  }`}
                >
                  {policy.results_released ? 'Seal Results Again' : 'Release Results Now'}
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Tab 5: Exam Configuration & Metadata */}
      {activeTab === 'settings' && (
        <div className="max-w-2xl space-y-6">
          <div className="p-6 rounded-3xl bg-white border border-zinc-200/80 shadow-apple space-y-4">
            <h3 className="text-base font-bold text-zinc-900">Exam Details &amp; Passing Threshold</h3>

            <div>
              <label className="block text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-1.5">
                Exam Title
              </label>
              <input
                type="text"
                value={exam.title}
                onChange={(e) => persistExam({ ...exam, title: e.target.value })}
                className="w-full px-3.5 py-2 text-sm border border-zinc-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-1.5">
                Description
              </label>
              <textarea
                rows={3}
                value={exam.description}
                onChange={(e) => persistExam({ ...exam, description: e.target.value })}
                className="w-full px-3.5 py-2 text-sm border border-zinc-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-1.5">
                Instructions for Candidate (Shown during Pre-Exam Gate)
              </label>
              <textarea
                rows={3}
                value={exam.instructions || ''}
                onChange={(e) => persistExam({ ...exam, instructions: e.target.value })}
                placeholder="Specific ground rules regarding scratch paper, bathroom breaks, or authorized materials..."
                className="w-full px-3.5 py-2 text-sm border border-zinc-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-1.5">
                  Duration (Minutes)
                </label>
                <input
                  type="number"
                  min="5"
                  max="300"
                  value={exam.duration_minutes}
                  onChange={(e) =>
                    persistExam({ ...exam, duration_minutes: parseInt(e.target.value) || 30 })
                  }
                  className="w-full px-3.5 py-2 text-sm border border-zinc-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-1.5">
                  Passing Score Percentage (%)
                </label>
                <input
                  type="number"
                  min="1"
                  max="100"
                  value={exam.passing_score}
                  onChange={(e) =>
                    persistExam({ ...exam, passing_score: parseInt(e.target.value) || 60 })
                  }
                  className="w-full px-3.5 py-2 text-sm border border-zinc-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                />
              </div>
            </div>

            {/* Candidate Navigation & Revision Policy */}
            <div className="pt-4 border-t border-zinc-200 space-y-3">
              <label className="flex items-start gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={exam.allow_return_to_previous_questions ?? true}
                  onChange={(e) =>
                    persistExam({
                      ...exam,
                      allow_return_to_previous_questions: e.target.checked,
                    })
                  }
                  className="mt-0.5 rounded border-zinc-300 text-blue-600 h-4 w-4"
                />
                <div className="text-xs">
                  <span className="font-semibold text-zinc-900 block">
                    Allow Candidate to Return, Review &amp; Edit Previous Answers
                  </span>
                  <p className="text-zinc-500 mt-0.5 leading-relaxed">
                    When enabled, candidates can flag items, jump between questions via the Question Progress Palette, and revise answers before submission. When disabled (strict linear mode), questions must be answered sequentially without backtracking.
                  </p>
                </div>
              </label>
            </div>

            {/* Pre-Exam Ground Rules Notice & Honor Code */}
            <div className="pt-4 border-t border-zinc-200 space-y-3">
              <div>
                <label className="block text-xs font-semibold text-zinc-700 uppercase tracking-wider mb-1">
                  Pre-Exam Candidate Notice &amp; Assessment Ground Rules
                </label>
                <p className="text-xs text-zinc-500 mb-2">
                  Prominently displayed to candidates on the pre-exam verification screen before they begin.
                </p>
                <textarea
                  rows={4}
                  value={exam.pre_exam_notice || ''}
                  onChange={(e) =>
                    persistExam({ ...exam, pre_exam_notice: e.target.value })
                  }
                  placeholder="e.g. OFFICIAL NOTICE: You are permitted 1 blank sheet of scratch paper and a non-programmable calculator. Background applications and secondary monitors must be closed..."
                  className="w-full px-3.5 py-2 text-xs border border-zinc-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 font-mono"
                />
              </div>

              <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-zinc-900">
                <input
                  type="checkbox"
                  checked={exam.require_honor_code_agreement ?? true}
                  onChange={(e) =>
                    persistExam({
                      ...exam,
                      require_honor_code_agreement: e.target.checked,
                    })
                  }
                  className="rounded border-zinc-300 text-blue-600 h-4 w-4"
                />
                <span>Require Mandatory Honor Code Affirmation Checkbox</span>
              </label>
            </div>

            <div className="pt-4 border-t border-zinc-200">
              <label className="flex items-center gap-2 cursor-pointer text-sm font-semibold text-zinc-900">
                <input
                  type="checkbox"
                  checked={exam.is_published}
                  onChange={(e) => persistExam({ ...exam, is_published: e.target.checked })}
                  className="rounded border-zinc-300 text-blue-600 h-4 w-4"
                />
                <span>Publish Exam (Allow candidate submissions)</span>
              </label>
            </div>
          </div>
        </div>
      )}

      {/* Tab 6: Inline Candidate Simulator */}
      {activeTab === 'preview' && <ExamPreview exam={exam} />}
    </div>
  );
}
