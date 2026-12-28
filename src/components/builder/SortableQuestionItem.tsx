'use client';

import React from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Question } from '@/types/exam';
import {
  GripVertical,
  CheckCircle2,
  ListOrdered,
  ToggleLeft,
  FileText,
  Code2,
  Trash2,
  HelpCircle,
  Image as ImageIcon,
} from 'lucide-react';

interface SortableQuestionItemProps {
  question: Question;
  index: number;
  isSelected: boolean;
  onSelect: () => void;
  onDelete: () => void;
}

export function SortableQuestionItem({
  question,
  index,
  isSelected,
  onSelect,
  onDelete,
}: SortableQuestionItemProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: question.id,
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const getTypeMeta = () => {
    switch (question.type) {
      case 'single_choice':
        return { label: 'MCQ', icon: CheckCircle2 };
      case 'multiple_select':
        return { label: 'MSQ', icon: ListOrdered };
      case 'true_false':
        return { label: 'T/F', icon: ToggleLeft };
      case 'fill_blank':
        return { label: 'Blank', icon: HelpCircle };
      case 'essay':
        return { label: 'Essay', icon: FileText };
      case 'code':
        return { label: 'Code', icon: Code2 };
    }
  };

  const meta = getTypeMeta();
  const IconComponent = meta.icon;

  return (
    <div
      ref={setNodeRef}
      style={style}
      onClick={onSelect}
      className={`group relative flex items-center justify-between p-2.5 rounded-xl border text-left cursor-pointer transition-all ${
        isDragging ? 'opacity-40 scale-95 shadow-md z-50' : ''
      } ${
        isSelected
          ? 'bg-zinc-100 border-zinc-300 ring-1 ring-zinc-300 shadow-2xs font-semibold'
          : 'bg-white hover:bg-zinc-50/80 border-zinc-200/80'
      }`}
    >
      <div className="flex items-center gap-2.5 min-w-0 pr-2">
        <button
          type="button"
          {...attributes}
          {...listeners}
          onClick={(e) => e.stopPropagation()}
          className="text-zinc-400 hover:text-zinc-700 cursor-grab active:cursor-grabbing p-1 rounded hover:bg-zinc-200/60 transition-all"
        >
          <GripVertical className="w-3.5 h-3.5" />
        </button>

        <span className="font-mono text-[11px] text-zinc-400 font-semibold w-5 text-center">
          {(index + 1).toString().padStart(2, '0')}
        </span>

        <span className="inline-flex items-center gap-1 text-[10px] font-mono font-medium px-1.5 py-0.5 rounded bg-zinc-100 text-zinc-700 border border-zinc-200">
          <IconComponent className="w-3 h-3 text-zinc-500" />
          {meta.label}
        </span>

        {question.media_url && (
          <span title="Contains Image">
            <ImageIcon className="w-3 h-3 text-blue-500 flex-shrink-0" />
          </span>
        )}

        <p className="text-xs text-zinc-800 truncate max-w-[180px] sm:max-w-[220px]">
          {question.question_text || 'Untitled Question Prompt'}
        </p>
      </div>

      <div className="flex items-center gap-2 flex-shrink-0">
        <span className="font-mono text-[10px] font-medium text-zinc-500 bg-zinc-50 px-1.5 py-0.5 rounded border border-zinc-200">
          {question.points} {question.points === 1 ? 'pt' : 'pts'}
        </span>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onDelete();
          }}
          className="opacity-0 group-hover:opacity-100 text-zinc-400 hover:text-red-600 p-1 rounded hover:bg-red-50 transition-all"
        >
          <Trash2 className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
