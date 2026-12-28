'use client';

import React, { useState } from 'react';
import { CandidateCredentialRules } from '@/types/exam';
import {
  KeyRound,
  User,
  Mail,
  BadgeAlert,
  Copy,
  Check,
  ExternalLink,
  ShieldCheck,
  Hash,
} from 'lucide-react';

interface CandidateCredentialsPanelProps {
  examId: string;
  rules: CandidateCredentialRules;
  onChange: (updated: CandidateCredentialRules) => void;
}

export function CandidateCredentialsPanel({
  examId,
  rules,
  onChange,
}: CandidateCredentialsPanelProps) {
  const [copiedLink, setCopiedLink] = useState(false);

  const updateRule = (field: keyof CandidateCredentialRules, val: any) => {
    onChange({
      ...rules,
      [field]: val,
    });
  };

  const origin = typeof window !== 'undefined' ? window.location.origin : 'http://localhost:3000';
  const magicLink = `${origin}/exam/${examId}${
    rules.require_access_code && rules.access_code ? `?code=${encodeURIComponent(rules.access_code)}` : ''
  }`;

  const copyMagicLink = () => {
    navigator.clipboard.writeText(magicLink);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  return (
    <div className="space-y-6 max-w-3xl pb-16">
      {/* Magic Link Banner */}
      <div className="p-6 rounded-3xl bg-gradient-to-r from-blue-50/90 via-indigo-50/50 to-white border border-blue-200/70 shadow-apple space-y-4">
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <KeyRound className="w-5 h-5 text-blue-600" />
              <h3 className="text-base font-bold text-zinc-900">
                Candidate Unique Access &amp; Magic Link
              </h3>
            </div>
            <p className="text-xs text-zinc-600 mt-1">
              Share this unique URL with authorized candidates. If an access code is required, the magic link auto-authorizes them on arrival.
            </p>
          </div>

          <button
            type="button"
            onClick={copyMagicLink}
            className="flex-shrink-0 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-xs transition-all"
          >
            {copiedLink ? (
              <>
                <Check className="w-3.5 h-3.5 text-white" />
                <span>Copied!</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>Copy Magic Link</span>
              </>
            )}
          </button>
        </div>

        <div className="p-3 bg-white/90 rounded-2xl border border-blue-100 flex items-center justify-between gap-2 overflow-hidden">
          <code className="text-xs font-mono text-zinc-700 truncate select-all">{magicLink}</code>
          <a
            href={magicLink}
            target="_blank"
            rel="noopener noreferrer"
            className="text-blue-600 hover:text-blue-800 p-1 flex-shrink-0"
            title="Open in new tab"
          >
            <ExternalLink className="w-4 h-4" />
          </a>
        </div>
      </div>

      {/* Configurable Credential Rules Form */}
      <div className="p-6 rounded-3xl bg-white border border-zinc-200/80 shadow-apple space-y-6">
        <div>
          <h4 className="text-sm font-bold text-zinc-900">Required Candidate Credentials</h4>
          <p className="text-xs text-zinc-500 mt-1">
            Configure the required fields candidates must provide prior to entering the pre-exam security gate.
          </p>
        </div>

        <div className="space-y-4">
          {/* 1. Name */}
          <div className="flex items-center justify-between p-4 rounded-2xl border border-zinc-200 bg-zinc-50/50">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center font-bold">
                <User className="w-4 h-4" />
              </div>
              <div className="text-xs">
                <span className="font-semibold text-zinc-900 block">Candidate Full Name</span>
                <span className="text-zinc-500">Recorded on audit evidence snapshots</span>
              </div>
            </div>

            <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-zinc-700">
              <input
                type="checkbox"
                checked={rules.require_name}
                onChange={(e) => updateRule('require_name', e.target.checked)}
                className="rounded border-zinc-300 text-blue-600 h-4 w-4"
              />
              <span>Mandatory</span>
            </label>
          </div>

          {/* 2. Email */}
          <div className="flex items-center justify-between p-4 rounded-2xl border border-zinc-200 bg-zinc-50/50">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-purple-100 text-purple-700 flex items-center justify-center font-bold">
                <Mail className="w-4 h-4" />
              </div>
              <div className="text-xs">
                <span className="font-semibold text-zinc-900 block">Institutional Email</span>
                <span className="text-zinc-500">Ensures 1 attempt per candidate</span>
              </div>
            </div>

            <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-zinc-700">
              <input
                type="checkbox"
                checked={rules.require_email}
                onChange={(e) => updateRule('require_email', e.target.checked)}
                className="rounded border-zinc-300 text-blue-600 h-4 w-4"
              />
              <span>Mandatory</span>
            </label>
          </div>

          {/* 3. Access Code */}
          <div className="p-4 rounded-2xl border border-zinc-200 bg-zinc-50/50 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center font-bold">
                  <KeyRound className="w-4 h-4" />
                </div>
                <div className="text-xs">
                  <span className="font-semibold text-zinc-900 block">Exam Passcode / Access Code</span>
                  <span className="text-zinc-500">Proctors distribute this in the exam hall or via magic link</span>
                </div>
              </div>

              <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-zinc-700">
                <input
                  type="checkbox"
                  checked={rules.require_access_code}
                  onChange={(e) => updateRule('require_access_code', e.target.checked)}
                  className="rounded border-zinc-300 text-blue-600 h-4 w-4"
                />
                <span>Enforce Code</span>
              </label>
            </div>

            {rules.require_access_code && (
              <div className="pt-2 pl-12">
                <label className="block text-[11px] font-semibold text-zinc-500 uppercase tracking-wider mb-1">
                  Custom Access Code String:
                </label>
                <input
                  type="text"
                  value={rules.access_code || ''}
                  onChange={(e) => updateRule('access_code', e.target.value.toUpperCase())}
                  placeholder="e.g. CS301-FINAL-2026"
                  className="w-full sm:w-64 px-3.5 py-2 text-xs font-mono font-bold uppercase tracking-wider bg-white border border-zinc-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                />
              </div>
            )}
          </div>

          {/* 4. Student ID / Matriculation No */}
          <div className="p-4 rounded-2xl border border-zinc-200 bg-zinc-50/50 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold">
                  <Hash className="w-4 h-4" />
                </div>
                <div className="text-xs">
                  <span className="font-semibold text-zinc-900 block">Student Identification Number</span>
                  <span className="text-zinc-500">Official university registration or seat number</span>
                </div>
              </div>

              <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-zinc-700">
                <input
                  type="checkbox"
                  checked={rules.require_student_id}
                  onChange={(e) => updateRule('require_student_id', e.target.checked)}
                  className="rounded border-zinc-300 text-blue-600 h-4 w-4"
                />
                <span>Require Field</span>
              </label>
            </div>

            {rules.require_student_id && (
              <div className="pt-2 pl-12">
                <label className="block text-[11px] font-semibold text-zinc-500 uppercase tracking-wider mb-1">
                  Field Display Label:
                </label>
                <input
                  type="text"
                  value={rules.student_id_label || ''}
                  onChange={(e) => updateRule('student_id_label', e.target.value)}
                  placeholder="e.g. Matriculation ID / Seat No."
                  className="w-full sm:w-64 px-3.5 py-2 text-xs bg-white border border-zinc-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                />
              </div>
            )}
          </div>

          {/* 5. Custom Configurable Institutional Field */}
          <div className="p-4 rounded-2xl border border-zinc-200 bg-zinc-50/50 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-zinc-200 text-zinc-700 flex items-center justify-center font-bold">
                  <BadgeAlert className="w-4 h-4" />
                </div>
                <div className="text-xs">
                  <span className="font-semibold text-zinc-900 block">Custom Institutional Field</span>
                  <span className="text-zinc-500">E.g., Laboratory section, campus code, department</span>
                </div>
              </div>

              <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-zinc-700">
                <input
                  type="checkbox"
                  checked={rules.require_custom_field}
                  onChange={(e) => updateRule('require_custom_field', e.target.checked)}
                  className="rounded border-zinc-300 text-blue-600 h-4 w-4"
                />
                <span>Enable Custom Field</span>
              </label>
            </div>

            {rules.require_custom_field && (
              <div className="pt-2 pl-12">
                <label className="block text-[11px] font-semibold text-zinc-500 uppercase tracking-wider mb-1">
                  Custom Field Label:
                </label>
                <input
                  type="text"
                  value={rules.custom_field_label || ''}
                  onChange={(e) => updateRule('custom_field_label', e.target.value)}
                  placeholder="e.g. Lab Group / Campus Section"
                  className="w-full sm:w-64 px-3.5 py-2 text-xs bg-white border border-zinc-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                />
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
