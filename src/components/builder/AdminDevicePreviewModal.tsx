'use client';

import React, { useState } from 'react';
import { Exam } from '@/types/exam';
import { ExamPreview } from './ExamPreview';
import {
  X,
  Monitor,
  Tablet,
  Smartphone,
  RotateCcw,
  Sparkles,
} from 'lucide-react';

interface AdminDevicePreviewModalProps {
  exam: Exam;
  isOpen: boolean;
  onClose: () => void;
}

export function AdminDevicePreviewModal({
  exam,
  isOpen,
  onClose,
}: AdminDevicePreviewModalProps) {
  const [device, setDevice] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');

  if (!isOpen) return null;

  const getFrameWidth = () => {
    switch (device) {
      case 'mobile':
        return 'max-w-[420px]';
      case 'tablet':
        return 'max-w-[840px]';
      case 'desktop':
      default:
        return 'max-w-5xl';
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex flex-col items-center justify-between p-3 sm:p-6 overflow-hidden">
      {/* Device Toolbar Header */}
      <div className="w-full max-w-4xl flex items-center justify-between bg-zinc-900/90 text-white px-5 py-2.5 rounded-2xl border border-zinc-800 shadow-apple-modal">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-blue-400" />
          <span className="text-xs font-bold tracking-tight">Admin Candidate Preview</span>
          <span className="text-[10px] font-mono bg-zinc-800 text-zinc-400 px-2 py-0.5 rounded-md">
            {exam.title}
          </span>
        </div>

        {/* Device Switcher */}
        <div className="flex items-center gap-1 p-1 bg-zinc-950 rounded-xl border border-zinc-800">
          <button
            type="button"
            onClick={() => setDevice('desktop')}
            className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-medium transition-all ${
              device === 'desktop'
                ? 'bg-blue-600 text-white font-semibold'
                : 'text-zinc-400 hover:text-white'
            }`}
          >
            <Monitor className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Desktop</span>
          </button>

          <button
            type="button"
            onClick={() => setDevice('tablet')}
            className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-medium transition-all ${
              device === 'tablet'
                ? 'bg-blue-600 text-white font-semibold'
                : 'text-zinc-400 hover:text-white'
            }`}
          >
            <Tablet className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Tablet</span>
          </button>

          <button
            type="button"
            onClick={() => setDevice('mobile')}
            className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-medium transition-all ${
              device === 'mobile'
                ? 'bg-blue-600 text-white font-semibold'
                : 'text-zinc-400 hover:text-white'
            }`}
          >
            <Smartphone className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Mobile</span>
          </button>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="text-zinc-400 hover:text-white p-1.5 rounded-xl hover:bg-zinc-800 transition-all"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Device Frame Container */}
      <div className="flex-1 w-full flex items-center justify-center p-2 sm:p-4 overflow-hidden">
        <div
          className={`w-full ${getFrameWidth()} h-full max-h-[82vh] bg-white rounded-3xl border-4 border-zinc-800 shadow-apple-modal overflow-y-auto p-4 sm:p-6 transition-all duration-300`}
        >
          <ExamPreview exam={exam} />
        </div>
      </div>
    </div>
  );
}
