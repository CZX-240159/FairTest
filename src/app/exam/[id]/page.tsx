'use client';

import React, { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import { FairTestStore } from '@/lib/store';
import { Exam } from '@/types/exam';
import { CandidateExamFlow } from '@/components/candidate/CandidateExamFlow';
import { ShieldCheck, ArrowLeft } from 'lucide-react';
import Link from 'next/link';

export default function CandidateExamPortalPage() {
  const params = useParams();
  const examId = String(params?.id || '');
  const [exam, setExam] = useState<Exam | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const found = FairTestStore.getExamById(examId);
    if (found) {
      setExam(found);
    }
    setLoading(false);
  }, [examId]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#fbfbfd]">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 rounded-xl bg-blue-600 animate-pulse" />
          <span className="text-xs font-semibold text-zinc-400">Loading exam portal...</span>
        </div>
      </div>
    );
  }

  if (!exam) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6 text-center">
        <ShieldCheck className="w-12 h-12 text-zinc-400 mb-3" />
        <h2 className="text-xl font-bold text-zinc-800">Exam Session Not Found</h2>
        <p className="text-xs text-zinc-500 mt-1 mb-6">
          The requested examination URL is invalid or has expired.
        </p>
        <Link
          href="/"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-semibold"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Return to FairTest Home</span>
        </Link>
      </div>
    );
  }

  return <CandidateExamFlow exam={exam} />;
}
