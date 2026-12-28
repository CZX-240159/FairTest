'use client';

import React, { useState } from 'react';
import {
  Database,
  Cpu,
  Radio,
  Shuffle,
  ShieldCheck,
  Copy,
  Check,
  Zap,
  Layers,
  ServerOff,
  AlertOctagon,
  ShieldAlert,
  CheckCircle2,
  Lock,
  Wifi,
  Volume2,
} from 'lucide-react';

export function ArchitectureDocs() {
  const [copied, setCopied] = useState<boolean>(false);

  const sqlSchema = `-- ==============================================================================
-- FairTest: Serverless WebRTC & Client-Side AI Proctored Exam Platform Schema
-- Optimized for Supabase (PostgreSQL 15+)
-- Realtime: Ephemeral WebRTC Signaling via Supabase Realtime Broadcast (0 DB writes)
-- Presence: Active Candidate Tracking via Supabase Realtime Presence
-- Storage: Violation snapshots bucket 'fairtest-evidence'
-- ==============================================================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. Exams Table
CREATE TABLE IF NOT EXISTS exams (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title TEXT NOT NULL,
  description TEXT,
  instructions TEXT,
  duration_minutes INTEGER NOT NULL DEFAULT 60,
  passing_score INTEGER NOT NULL DEFAULT 60,
  shuffle_questions BOOLEAN NOT NULL DEFAULT false,
  shuffle_options BOOLEAN NOT NULL DEFAULT false,
  sample_pool_size INTEGER,
  is_published BOOLEAN NOT NULL DEFAULT true,
  result_release_policy JSONB NOT NULL DEFAULT '{
    "result_release_mode": "immediate",
    "show_score_to_student": true,
    "show_explanations_to_student": true,
    "results_released": true
  }'::jsonb,
  credential_rules JSONB NOT NULL DEFAULT '{
    "require_name": true,
    "require_email": true,
    "require_access_code": false,
    "require_student_id": false,
    "custom_fields": []
  }'::jsonb,
  proctoring_config JSONB NOT NULL DEFAULT '{
    "preset_name": "Standard",
    "require_webcam": true,
    "require_microphone": true,
    "require_entire_screen": true,
    "block_multiple_monitors": true,
    "enforce_fullscreen": true,
    "fullscreen_exit_action": "pause_until_restored",
    "detect_tab_switch": true,
    "detect_split_screen": true,
    "detect_devtools_sidebars": true,
    "disable_right_click": true,
    "disable_copy_paste": true,
    "disable_shortcuts": true,
    "enable_object_detection": true,
    "enable_gaze_detection": true,
    "enable_audio_detection": true,
    "audio_threshold_db": 48,
    "ai_sampling_rate_fps": 2,
    "draw_bounding_boxes": true,
    "prohibited_objects": ["cell phone", "book", "multiple_persons"],
    "confidence_threshold": 0.70,
    "enable_face_check": true,
    "no_face_timeout_seconds": 8,
    "auto_capture_snapshot": true,
    "max_violations": 3,
    "grace_period_seconds": 5
  }'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 2. Questions Table (Polymorphic JSONB schema)
CREATE TABLE IF NOT EXISTS questions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  exam_id UUID NOT NULL REFERENCES exams(id) ON DELETE CASCADE,
  order_index INTEGER NOT NULL DEFAULT 0,
  type TEXT NOT NULL CHECK (type IN ('single_choice', 'multiple_select', 'true_false', 'fill_blank', 'essay', 'code')),
  question_text TEXT NOT NULL,
  media_url TEXT,
  points NUMERIC NOT NULL DEFAULT 1.0,
  has_negative_marking BOOLEAN NOT NULL DEFAULT false,
  negative_points NUMERIC NOT NULL DEFAULT 0.0,
  explanation TEXT,
  options JSONB DEFAULT '[]'::jsonb,
  scoring_mode TEXT DEFAULT 'all_or_nothing',
  case_sensitive BOOLEAN DEFAULT false,
  accepted_answers JSONB DEFAULT '[]'::jsonb,
  min_words INTEGER,
  max_words INTEGER,
  rubrics TEXT,
  code_language TEXT DEFAULT 'javascript',
  boilerplate TEXT,
  test_notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_questions_exam_id ON questions(exam_id);
CREATE INDEX IF NOT EXISTS idx_questions_order ON questions(exam_id, order_index);

-- 3. Attempts Table (Candidate test sessions)
CREATE TABLE IF NOT EXISTS attempts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  exam_id UUID NOT NULL REFERENCES exams(id) ON DELETE CASCADE,
  student_name TEXT NOT NULL,
  student_email TEXT NOT NULL,
  student_avatar TEXT,
  student_id TEXT,
  start_time TIMESTAMPTZ NOT NULL DEFAULT now(),
  end_time TIMESTAMPTZ,
  status TEXT NOT NULL DEFAULT 'in_progress' CHECK (status IN ('in_progress', 'submitted', 'terminated', 'flagged')),
  current_question_index INTEGER NOT NULL DEFAULT 0,
  total_score NUMERIC DEFAULT 0.0,
  max_score NUMERIC DEFAULT 0.0,
  seed TEXT NOT NULL,
  shuffled_question_ids JSONB DEFAULT '[]'::jsonb,
  violation_count INTEGER NOT NULL DEFAULT 0,
  is_flagged BOOLEAN NOT NULL DEFAULT false,
  flagged_reason TEXT,
  last_heartbeat TIMESTAMPTZ NOT NULL DEFAULT now(),
  client_metadata JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_attempts_exam_id ON attempts(exam_id);
CREATE INDEX IF NOT EXISTS idx_attempts_status ON attempts(status);

-- 4. Violation Logs Table
CREATE TABLE IF NOT EXISTS violation_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  attempt_id UUID NOT NULL REFERENCES attempts(id) ON DELETE CASCADE,
  exam_id UUID NOT NULL REFERENCES exams(id) ON DELETE CASCADE,
  student_name TEXT NOT NULL,
  violation_type TEXT NOT NULL,
  severity TEXT NOT NULL CHECK (severity IN ('low', 'medium', 'high', 'critical')),
  reason TEXT NOT NULL,
  snapshot_url TEXT,
  metadata JSONB DEFAULT '{}'::jsonb,
  timestamp TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_violation_logs_attempt_id ON violation_logs(attempt_id);
CREATE INDEX IF NOT EXISTS idx_violation_logs_exam_id ON violation_logs(exam_id);`;

  const copySql = () => {
    navigator.clipboard.writeText(sqlSchema);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-8 max-w-5xl pb-12">
      {/* Overview Banner */}
      <div className="p-8 rounded-3xl bg-white border border-zinc-200/80 shadow-apple space-y-6">
        <div>
          <span className="text-xs font-bold text-blue-600 uppercase tracking-wider flex items-center gap-1.5">
            <ServerOff className="w-4 h-4" /> Zero-Cost Infrastructure Architecture
          </span>
          <h2 className="text-2xl font-bold text-zinc-900 mt-1">
            Serverless WebRTC &amp; Client-Side AI Design
          </h2>
          <p className="text-sm text-zinc-600 mt-2 leading-relaxed">
            FairTest eliminates expensive media streaming servers (SFUs/MCUs like LiveKit or Janus) and heavy cloud GPU inference costs by running all computer vision models locally in the candidate&apos;s browser using MediaPipe WebGL/WebGPU. Live video and screen streams are strictly triggered on-demand via peer-to-peer WebRTC signaling over Supabase Realtime Broadcast.
          </p>
        </div>

        {/* 4 Architectural Pillars */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
          <div className="p-4 rounded-2xl bg-zinc-50 border border-zinc-200 space-y-2">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-purple-100 text-purple-700 flex items-center justify-center font-bold">
                <Cpu className="w-4 h-4" />
              </div>
              <h4 className="text-sm font-bold text-zinc-900">1. Client-Side AI (MediaPipe)</h4>
            </div>
            <p className="text-xs text-zinc-600 leading-relaxed">
              Object detection (phones, notes, laptops, multiple persons), face presence, and eye gaze tracking run on the client device using WebGL/WebGPU acceleration. Zero GPU server cost.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-zinc-50 border border-zinc-200 space-y-2">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center font-bold">
                <Radio className="w-4 h-4" />
              </div>
              <h4 className="text-sm font-bold text-zinc-900">2. Ephemeral WebRTC Signaling</h4>
            </div>
            <p className="text-xs text-zinc-600 leading-relaxed">
              SDP Offers, Answers, and ICE candidates are exchanged exclusively via Supabase Realtime Broadcast memory. No database table writes or egress bandwidth charges.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-zinc-50 border border-zinc-200 space-y-2">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold">
                <Shuffle className="w-4 h-4" />
              </div>
              <h4 className="text-sm font-bold text-zinc-900">3. Seeded PRNG Shuffling</h4>
            </div>
            <p className="text-xs text-zinc-600 leading-relaxed">
              Each student gets an uncoordinated, unique question and option sequence deterministically seeded by their <code className="text-emerald-700 font-mono text-[11px]">attempt_id</code>. Page reloads preserve exact state.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-zinc-50 border border-zinc-200 space-y-2">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center font-bold">
                <Zap className="w-4 h-4" />
              </div>
              <h4 className="text-sm font-bold text-zinc-900">4. Web Worker Resilient Heartbeat</h4>
            </div>
            <p className="text-xs text-zinc-600 leading-relaxed">
              Heartbeats and countdown timers run inside a dedicated background Web Worker thread, bypassing aggressive modern browser background tab throttling.
            </p>
          </div>
        </div>
      </div>

      {/* SYSTEM WEAK SPOTS & THOUGHTFUL ARCHITECTURAL MITIGATIONS */}
      <div className="p-8 rounded-3xl bg-white border border-zinc-200/80 shadow-apple space-y-6">
        <div>
          <span className="text-xs font-bold text-red-600 uppercase tracking-wider flex items-center gap-1.5">
            <ShieldAlert className="w-4 h-4" /> Comprehensive Vulnerability Analysis
          </span>
          <h2 className="text-xl font-bold text-zinc-900 mt-1">
            System Weak Spots &amp; Engineered Mitigations
          </h2>
          <p className="text-xs text-zinc-500 mt-1">
            Critical architectural analysis of edge cases in browser-based proctoring and FairTest&apos;s defense-in-depth solutions.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* Weak Spot 1: Symmetric NAT Traversal */}
          <div className="p-5 rounded-2xl bg-zinc-50 border border-zinc-200 space-y-3">
            <div className="flex items-start justify-between">
              <span className="text-xs font-bold text-zinc-900 flex items-center gap-1.5">
                <Wifi className="w-4 h-4 text-amber-600" />
                1. Symmetric NAT &amp; Institutional Firewalls
              </span>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-amber-100 text-amber-800">
                P2P Limitation
              </span>
            </div>
            <p className="text-xs text-zinc-600 leading-relaxed">
              <strong>Vulnerability:</strong> Strict university campus or corporate enterprise symmetric NATs can block direct peer-to-peer UDP connections between candidate and instructor without a dedicated TURN relay.
            </p>
            <div className="p-3 rounded-xl bg-white border border-zinc-200 text-xs space-y-1">
              <span className="font-semibold text-emerald-700 flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" /> FairTest Mitigation:
              </span>
              <p className="text-zinc-600 text-[11px] leading-relaxed">
                Dual-ICE engine: connects via Google public STUN servers. If connectionState does not reach &apos;connected&apos; within 6 seconds, system automatically falls back to ephemeral encrypted snapshot polling (JPEG every 3 seconds), maintaining zero-server cost without losing live visibility.
              </p>
            </div>
          </div>

          {/* Weak Spot 2: Client ML False Positives */}
          <div className="p-5 rounded-2xl bg-zinc-50 border border-zinc-200 space-y-3">
            <div className="flex items-start justify-between">
              <span className="text-xs font-bold text-zinc-900 flex items-center gap-1.5">
                <Cpu className="w-4 h-4 text-purple-600" />
                2. Client-Side AI False Positives &amp; Glare
              </span>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-purple-100 text-purple-800">
                Inference Drift
              </span>
            </div>
            <p className="text-xs text-zinc-600 leading-relaxed">
              <strong>Vulnerability:</strong> Poor room lighting, eyeglasses reflections, or momentary head tilts can trigger false positive &apos;no face&apos; or erroneous &apos;phone&apos; alerts.
            </p>
            <div className="p-3 rounded-xl bg-white border border-zinc-200 text-xs space-y-1">
              <span className="font-semibold text-emerald-700 flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" /> FairTest Mitigation:
              </span>
              <p className="text-zinc-600 text-[11px] leading-relaxed">
                Multi-frame temporal hysteresis filtering: a security violation requires positive classification across 3 consecutive frames before triggering. Instructors can also calibrate confidence thresholds (50%–90%) in real time using the MediaPipe Calibration Console.
              </p>
            </div>
          </div>

          {/* Weak Spot 3: Audio Collaboration & Smart Earbuds */}
          <div className="p-5 rounded-2xl bg-zinc-50 border border-zinc-200 space-y-3">
            <div className="flex items-start justify-between">
              <span className="text-xs font-bold text-zinc-900 flex items-center gap-1.5">
                <Volume2 className="w-4 h-4 text-blue-600" />
                3. Audio Collaboration &amp; Concealed Earbuds
              </span>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-blue-100 text-blue-800">
                Acoustic Blind Spot
              </span>
            </div>
            <p className="text-xs text-zinc-600 leading-relaxed">
              <strong>Vulnerability:</strong> Webcams cannot detect micro-earbuds concealed under long hair, or collaborators whispering answers from off-camera angles.
            </p>
            <div className="p-3 rounded-xl bg-white border border-zinc-200 text-xs space-y-1">
              <span className="font-semibold text-emerald-700 flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" /> FairTest Mitigation:
              </span>
              <p className="text-zinc-600 text-[11px] leading-relaxed">
                Continuous Web Audio API decibel metering with configurable acoustic sensitivity (30–70 dB) flags persistent whispers and speech. Combined with persistent eye-gaze deviation tracking, any candidate listening to off-screen prompts is flagged automatically.
              </p>
            </div>
          </div>

          {/* Weak Spot 4: DOM Tampering & DevTools Answer Extraction */}
          <div className="p-5 rounded-2xl bg-zinc-50 border border-zinc-200 space-y-3">
            <div className="flex items-start justify-between">
              <span className="text-xs font-bold text-zinc-900 flex items-center gap-1.5">
                <Lock className="w-4 h-4 text-emerald-600" />
                4. DOM Tampering &amp; Network Packet Inspection
              </span>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-100 text-emerald-800">
                Client Trust
              </span>
            </div>
            <p className="text-xs text-zinc-600 leading-relaxed">
              <strong>Vulnerability:</strong> If answer keys are embedded in candidate page payloads, tech-savvy students could inspect the browser DOM or memory heap to extract correct answers.
            </p>
            <div className="p-3 rounded-xl bg-white border border-zinc-200 text-xs space-y-1">
              <span className="font-semibold text-emerald-700 flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" /> FairTest Mitigation:
              </span>
              <p className="text-zinc-600 text-[11px] leading-relaxed">
                Answer keys and explanations are completely stripped from candidate payloads during active test-taking. Grading is sealed and calculated upon submission; questions and options are randomized via seeded PRNG so shared answer sequences fail completely.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Database Schema Code Viewer */}
      <div className="p-6 rounded-3xl bg-zinc-950 border border-zinc-800 text-white shadow-apple-modal space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-zinc-800">
          <div className="flex items-center gap-2.5">
            <Database className="w-5 h-5 text-blue-400" />
            <div>
              <h3 className="text-sm font-bold text-white">PostgreSQL &amp; Supabase Schema DDL</h3>
              <p className="text-[11px] text-zinc-400">
                Polymorphic JSONB architecture with RLS security policies
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={copySql}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-white text-xs font-semibold transition-all cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-400" />
                <span>Copied!</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5 text-zinc-400" />
                <span>Copy SQL DDL</span>
              </>
            )}
          </button>
        </div>

        <pre className="p-4 rounded-2xl bg-zinc-900 text-zinc-300 font-mono text-xs overflow-x-auto max-h-[500px] leading-relaxed">
          {sqlSchema}
        </pre>
      </div>
    </div>
  );
}
