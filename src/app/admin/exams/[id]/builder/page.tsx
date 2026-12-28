'use client';

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { FairTestStore } from '@/lib/store';
import { Exam } from '@/types/exam';
import { ExamBuilder } from '@/components/builder/ExamBuilder';
import { ArrowLeft, Video, ShieldCheck } from 'lucide-react';
import Link from 'next/link';

export default function AdminExamBuilderRoute() {
  const params = useParams();
  const router = useRouter();
  const examId = String(params?.id || '');
  const [exam, setExam] = useState<Exam | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!FairTestStore.isAdminAuthenticated()) {
      router.push('/admin/login');
      return;
    }
    const found = FairTestStore.getExamById(examId);
    if (found) {
      setExam(found);
    }
    setLoading(false);
  }, [examId, router]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#fbfbfd]">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 rounded-xl bg-blue-600 animate-pulse" />
          <span className="text-xs font-semibold text-zinc-400">Loading Exam Builder...</span>
        </div>
      </div>
    );
  }

  if (!exam) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6 text-center">
        <ShieldCheck className="w-12 h-12 text-zinc-400 mb-3" />
        <h2 className="text-xl font-bold text-zinc-800">Exam Not Found</h2>
        <Link
          href="/admin/dashboard"
          className="inline-flex items-center gap-2 px-4 py-2 mt-4 rounded-xl bg-blue-600 text-white text-xs font-semibold"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Return to Admin Dashboard</span>
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#fbfbfd] flex flex-col">
      {/* Admin Subheader Bar */}
      <header className="apple-glass sticky top-0 z-40 border-b border-zinc-200/80 px-6 py-3">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <Link
            href="/admin/dashboard"
            className="inline-flex items-center gap-2 text-xs font-semibold text-zinc-600 hover:text-zinc-900 transition-all"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Dashboard</span>
          </Link>

          <div className="flex items-center gap-3">
            <Link
              href={`/admin/exams/${exam.id}/proctor`}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-semibold border border-blue-200 transition-all"
            >
              <Video className="w-3.5 h-3.5" />
              <span>Open Proctor Console</span>
            </Link>
          </div>
        </div>
      </header>

      <main className="max-w-7xl w-full mx-auto p-4 sm:p-8 flex-1">
        <ExamBuilder
          initialExam={exam}
          onSave={(updated) => setExam(updated)}
        />
      </main>
    </div>
  );
}
