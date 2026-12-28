'use client';

import React, { useState } from 'react';
import { ProctoringConfig, PROCTORING_PRESETS } from '@/types/exam';
import { MediaPipeCalibrationModal } from './MediaPipeCalibrationModal';
import {
  ShieldCheck,
  Video,
  Mic,
  Monitor,
  Maximize2,
  Eye,
  Camera,
  AlertTriangle,
  Sparkles,
  Lock,
  Layers,
  Shuffle,
  Clock,
  Volume2,
  Sliders,
  Cpu,
} from 'lucide-react';

interface ProctoringSettingsPanelProps {
  config: ProctoringConfig;
  onChange: (updated: ProctoringConfig) => void;
  shuffleQuestions: boolean;
  onShuffleQuestionsChange: (val: boolean) => void;
  shuffleOptions: boolean;
  onShuffleOptionsChange: (val: boolean) => void;
  samplePoolSize: number | null | undefined;
  onSamplePoolSizeChange: (val: number | null) => void;
  totalQuestionsCount: number;
}

export function ProctoringSettingsPanel({
  config,
  onChange,
  shuffleQuestions,
  onShuffleQuestionsChange,
  shuffleOptions,
  onShuffleOptionsChange,
  samplePoolSize,
  onSamplePoolSizeChange,
  totalQuestionsCount,
}: ProctoringSettingsPanelProps) {
  const [isCalibrationOpen, setIsCalibrationOpen] = useState(false);

  const handlePresetSelect = (presetKey: 'Low' | 'Standard' | 'Strict') => {
    onChange({ ...PROCTORING_PRESETS[presetKey] });
  };

  const updateConfig = (field: keyof ProctoringConfig, value: any) => {
    onChange({
      ...config,
      preset_name: 'Custom',
      [field]: value,
    });
  };

  const toggleProhibitedObject = (objectName: string) => {
    const list = [...config.prohibited_objects];
    const index = list.indexOf(objectName);
    if (index >= 0) {
      list.splice(index, 1);
    } else {
      list.push(objectName);
    }
    updateConfig('prohibited_objects', list);
  };

  return (
    <div className="space-y-8 max-w-4xl pb-10">
      {/* MediaPipe Calibration Modal */}
      <MediaPipeCalibrationModal
        isOpen={isCalibrationOpen}
        onClose={() => setIsCalibrationOpen(false)}
        config={config}
        onUpdateConfig={(patch) => onChange({ ...config, ...patch, preset_name: 'Custom' })}
      />

      {/* Preset Selection Banner */}
      <div className="p-5 rounded-2xl bg-gradient-to-r from-blue-50/80 via-indigo-50/40 to-zinc-50 border border-blue-100 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-blue-600" />
            <h3 className="text-base font-semibold text-zinc-900">
              Proctoring Security Profiles
            </h3>
            <span className="text-xs px-2 py-0.5 rounded-full bg-blue-100 text-blue-700 font-medium">
              Active: {config.preset_name || 'Custom'}
            </span>
          </div>
          <p className="text-xs text-zinc-600 mt-1">
            Choose an automated security profile or customize individual lockdown rules below.
          </p>
        </div>

        <div className="flex items-center gap-1.5 p-1 bg-white/80 rounded-xl border border-zinc-200/80 shadow-xs">
          {(['Low', 'Standard', 'Strict'] as const).map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => handlePresetSelect(preset)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                config.preset_name === preset
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-zinc-600 hover:text-zinc-900 hover:bg-zinc-100'
              }`}
            >
              {preset}
            </button>
          ))}
        </div>
      </div>

      {/* 1. Hardware & Environment Rules */}
      <div className="space-y-4">
        <div className="flex items-center gap-2 text-sm font-semibold text-zinc-900 pb-2 border-b border-zinc-200">
          <Monitor className="w-4 h-4 text-blue-600" />
          <span>Hardware &amp; Multi-Display Environment Rules</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {/* Webcam */}
          <label className="flex items-start gap-3 p-3.5 rounded-xl border border-zinc-200/80 bg-white hover:bg-zinc-50 cursor-pointer">
            <input
              type="checkbox"
              checked={config.require_webcam}
              onChange={(e) => updateConfig('require_webcam', e.target.checked)}
              className="mt-0.5 rounded border-zinc-300 text-blue-600 h-4 w-4"
            />
            <div className="text-xs">
              <span className="font-semibold text-zinc-900">Require Live Webcam</span>
              <p className="text-zinc-500 mt-0.5">
                Continuously streams camera feed for presence and object inspection.
              </p>
            </div>
          </label>

          {/* Microphone */}
          <label className="flex items-start gap-3 p-3.5 rounded-xl border border-zinc-200/80 bg-white hover:bg-zinc-50 cursor-pointer">
            <input
              type="checkbox"
              checked={config.require_microphone}
              onChange={(e) => updateConfig('require_microphone', e.target.checked)}
              className="mt-0.5 rounded border-zinc-300 text-blue-600 h-4 w-4"
            />
            <div className="text-xs">
              <span className="font-semibold text-zinc-900">Require Microphone</span>
              <p className="text-zinc-500 mt-0.5">
                Monitors ambient sound, whispering, and room conversations.
              </p>
            </div>
          </label>

          {/* Entire Screen Share */}
          <label className="flex items-start gap-3 p-3.5 rounded-xl border border-zinc-200/80 bg-white hover:bg-zinc-50 cursor-pointer">
            <input
              type="checkbox"
              checked={config.require_entire_screen}
              onChange={(e) => updateConfig('require_entire_screen', e.target.checked)}
              className="mt-0.5 rounded border-zinc-300 text-blue-600 h-4 w-4"
            />
            <div className="text-xs">
              <span className="font-semibold text-zinc-900">Entire Screen Share</span>
              <p className="text-zinc-500 mt-0.5">
                Enforces <code className="font-mono text-[10px]">displaySurface === &apos;monitor&apos;</code> (rejects single tab/window).
              </p>
            </div>
          </label>

          {/* Block Multi-Monitor */}
          <label className="flex items-start gap-3 p-3.5 rounded-xl border border-zinc-200/80 bg-white hover:bg-zinc-50 cursor-pointer">
            <input
              type="checkbox"
              checked={config.block_multiple_monitors}
              onChange={(e) => updateConfig('block_multiple_monitors', e.target.checked)}
              className="mt-0.5 rounded border-zinc-300 text-blue-600 h-4 w-4"
            />
            <div className="text-xs">
              <span className="font-semibold text-zinc-900">Block Multiple Monitors</span>
              <p className="text-zinc-500 mt-0.5">
                Detects extended displays via Screen Details API and flags secondary screens.
              </p>
            </div>
          </label>
        </div>

        {/* Fullscreen Policy Sub-panel */}
        <div className="p-4 rounded-xl border border-zinc-200/80 bg-white space-y-3">
          <div className="flex items-center justify-between">
            <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-zinc-900">
              <input
                type="checkbox"
                checked={config.enforce_fullscreen}
                onChange={(e) => updateConfig('enforce_fullscreen', e.target.checked)}
                className="rounded border-zinc-300 text-blue-600 h-4 w-4"
              />
              <span className="flex items-center gap-1.5">
                <Maximize2 className="w-3.5 h-3.5 text-zinc-500" /> Strict Fullscreen Enforcement
              </span>
            </label>

            {config.enforce_fullscreen && (
              <div className="flex items-center gap-2">
                <span className="text-xs text-zinc-500">Action on Exit:</span>
                <select
                  value={config.fullscreen_exit_action}
                  onChange={(e) => updateConfig('fullscreen_exit_action', e.target.value)}
                  className="text-xs font-medium bg-zinc-100 border border-zinc-200 rounded-lg px-2.5 py-1 text-zinc-800"
                >
                  <option value="warn_only">Warn Only (Log Violation)</option>
                  <option value="pause_until_restored">Freeze &amp; Pause Exam Until Restored</option>
                  <option value="auto_submit">Auto-Submit &amp; Terminate Attempt</option>
                </select>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 2. Browser Lockdown Rules */}
      <div className="space-y-4">
        <div className="flex items-center gap-2 text-sm font-semibold text-zinc-900 pb-2 border-b border-zinc-200">
          <Lock className="w-4 h-4 text-blue-600" />
          <span>Browser Lockdown &amp; Anti-Cheating Restrictions</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
          <label className="flex items-start gap-3 p-3.5 rounded-xl border border-zinc-200/80 bg-white hover:bg-zinc-50 cursor-pointer">
            <input
              type="checkbox"
              checked={config.detect_tab_switch}
              onChange={(e) => updateConfig('detect_tab_switch', e.target.checked)}
              className="mt-0.5 rounded border-zinc-300 text-blue-600 h-4 w-4"
            />
            <div className="text-xs">
              <span className="font-semibold text-zinc-900">Tab / Window Switch</span>
              <p className="text-zinc-500 mt-0.5">
                Detects <code className="font-mono text-[10px]">visibilitychange</code> and focus loss.
              </p>
            </div>
          </label>

          <label className="flex items-start gap-3 p-3.5 rounded-xl border border-zinc-200/80 bg-white hover:bg-zinc-50 cursor-pointer">
            <input
              type="checkbox"
              checked={config.detect_devtools_sidebars}
              onChange={(e) => updateConfig('detect_devtools_sidebars', e.target.checked)}
              className="mt-0.5 rounded border-zinc-300 text-blue-600 h-4 w-4"
            />
            <div className="text-xs">
              <span className="font-semibold text-zinc-900">DevTools / AI Sidebars</span>
              <p className="text-zinc-500 mt-0.5">
                Flags window width discrepancy (<code className="font-mono text-[10px]">&gt; 160px</code>).
              </p>
            </div>
          </label>

          <label className="flex items-start gap-3 p-3.5 rounded-xl border border-zinc-200/80 bg-white hover:bg-zinc-50 cursor-pointer">
            <input
              type="checkbox"
              checked={config.disable_shortcuts}
              onChange={(e) => updateConfig('disable_shortcuts', e.target.checked)}
              className="mt-0.5 rounded border-zinc-300 text-blue-600 h-4 w-4"
            />
            <div className="text-xs">
              <span className="font-semibold text-zinc-900">Lock F12 / Shortcuts</span>
              <p className="text-zinc-500 mt-0.5">
                Blocks DevTools, View Source, Print, and Inspect shortcuts.
              </p>
            </div>
          </label>

          <label className="flex items-start gap-3 p-3.5 rounded-xl border border-zinc-200/80 bg-white hover:bg-zinc-50 cursor-pointer">
            <input
              type="checkbox"
              checked={config.disable_right_click}
              onChange={(e) => updateConfig('disable_right_click', e.target.checked)}
              className="mt-0.5 rounded border-zinc-300 text-blue-600 h-4 w-4"
            />
            <div className="text-xs">
              <span className="font-semibold text-zinc-900">Disable Right-Click</span>
              <p className="text-zinc-500 mt-0.5">
                Suppresses browser context menus throughout the session.
              </p>
            </div>
          </label>

          <label className="flex items-start gap-3 p-3.5 rounded-xl border border-zinc-200/80 bg-white hover:bg-zinc-50 cursor-pointer">
            <input
              type="checkbox"
              checked={config.disable_copy_paste}
              onChange={(e) => updateConfig('disable_copy_paste', e.target.checked)}
              className="mt-0.5 rounded border-zinc-300 text-blue-600 h-4 w-4"
            />
            <div className="text-xs">
              <span className="font-semibold text-zinc-900">Block Copy / Paste</span>
              <p className="text-zinc-500 mt-0.5">
                Stops candidate clipboard operations and text smuggling.
              </p>
            </div>
          </label>

          <label className="flex items-start gap-3 p-3.5 rounded-xl border border-zinc-200/80 bg-white hover:bg-zinc-50 cursor-pointer">
            <input
              type="checkbox"
              checked={config.detect_split_screen}
              onChange={(e) => updateConfig('detect_split_screen', e.target.checked)}
              className="mt-0.5 rounded border-zinc-300 text-blue-600 h-4 w-4"
            />
            <div className="text-xs">
              <span className="font-semibold text-zinc-900">Detect Split Screen</span>
              <p className="text-zinc-500 mt-0.5">
                Flags window resizing below 75% of available screen width.
              </p>
            </div>
          </label>
        </div>
      </div>

      {/* 3. Granular MediaPipe AI & Audio Section */}
      <div className="space-y-4">
        <div className="flex items-center justify-between pb-2 border-b border-zinc-200">
          <div className="flex items-center gap-2 text-sm font-semibold text-zinc-900">
            <Sparkles className="w-4 h-4 text-purple-600" />
            <span>Granular MediaPipe AI &amp; Audio Inspection (Client-Side GPU)</span>
          </div>

          {/* Live Calibration Console Button */}
          <button
            type="button"
            onClick={() => setIsCalibrationOpen(true)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-xs font-semibold shadow-xs transition-all cursor-pointer"
          >
            <Cpu className="w-3.5 h-3.5" />
            <span>Live AI Calibration Console</span>
          </button>
        </div>

        <div className="p-5 rounded-2xl border border-zinc-200/80 bg-white space-y-4">
          {/* Object Detection Toggle */}
          <div className="flex items-center justify-between">
            <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-zinc-900">
              <input
                type="checkbox"
                checked={config.enable_object_detection}
                onChange={(e) => updateConfig('enable_object_detection', e.target.checked)}
                className="rounded border-zinc-300 text-purple-600 h-4 w-4"
              />
              <span className="flex items-center gap-1.5">
                <Camera className="w-3.5 h-3.5 text-zinc-500" /> Enable Real-Time Object Detection
              </span>
            </label>
          </div>

          {config.enable_object_detection && (
            <div className="space-y-4 pl-6 border-l-2 border-purple-200">
              <div>
                <label className="block text-xs font-semibold text-zinc-600 mb-2">
                  Prohibited AI Detection Classes:
                </label>
                <div className="flex flex-wrap gap-2">
                  {[
                    { id: 'cell phone', label: '📱 Mobile Phone' },
                    { id: 'book', label: '📖 Physical Book / Notes' },
                    { id: 'laptop', label: '💻 Secondary Laptop / Screen' },
                    { id: 'multiple_persons', label: '👥 Multiple Individuals in View' },
                  ].map((item) => {
                    const isChecked = config.prohibited_objects.includes(item.id);
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => toggleProhibitedObject(item.id)}
                        className={`text-xs px-3 py-1.5 rounded-lg border font-medium transition-all ${
                          isChecked
                            ? 'bg-purple-50 text-purple-700 border-purple-300 font-semibold'
                            : 'bg-zinc-50 text-zinc-600 border-zinc-200 hover:bg-zinc-100'
                        }`}
                      >
                        {item.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Confidence Threshold Slider */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-semibold text-zinc-600">
                    Detection Confidence Threshold:
                  </label>
                  <span className="text-xs font-mono font-semibold text-purple-700">
                    {Math.round(config.confidence_threshold * 100)}%
                  </span>
                </div>
                <input
                  type="range"
                  min="0.50"
                  max="0.90"
                  step="0.05"
                  value={config.confidence_threshold}
                  onChange={(e) =>
                    updateConfig('confidence_threshold', parseFloat(e.target.value))
                  }
                  className="w-full accent-purple-600"
                />
                <div className="flex justify-between text-[10px] text-zinc-400 mt-0.5">
                  <span>50% (Sensitive)</span>
                  <span>70% (Balanced)</span>
                  <span>90% (Strict)</span>
                </div>
              </div>
            </div>
          )}

          {/* Granular Gaze Tracking Control */}
          <div className="pt-3 border-t border-zinc-100 flex flex-col md:flex-row md:items-center justify-between gap-3">
            <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-zinc-900">
              <input
                type="checkbox"
                checked={config.enable_gaze_detection ?? true}
                onChange={(e) => updateConfig('enable_gaze_detection', e.target.checked)}
                className="rounded border-zinc-300 text-purple-600 h-4 w-4"
              />
              <span className="flex items-center gap-1.5">
                <Eye className="w-3.5 h-3.5 text-zinc-500" /> Continuous Gaze Deviation &amp; Off-Screen Tracking
              </span>
            </label>

            <span className="text-[11px] text-zinc-400">
              Flags persistent eye diversion (&gt; 4 seconds)
            </span>
          </div>

          {/* Granular Audio & Whisper Detection */}
          <div className="pt-3 border-t border-zinc-100 space-y-3">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
              <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-zinc-900">
                <input
                  type="checkbox"
                  checked={config.enable_audio_detection ?? true}
                  onChange={(e) => updateConfig('enable_audio_detection', e.target.checked)}
                  className="rounded border-zinc-300 text-purple-600 h-4 w-4"
                />
                <span className="flex items-center gap-1.5">
                  <Volume2 className="w-3.5 h-3.5 text-zinc-500" /> Ambient Noise &amp; Speech / Whisper Decibel Threshold
                </span>
              </label>

              <span className="text-xs font-mono font-semibold text-blue-700">
                {config.audio_threshold_db || 48} dB Threshold
              </span>
            </div>

            {config.enable_audio_detection && (
              <div className="pl-6">
                <input
                  type="range"
                  min="30"
                  max="70"
                  step="2"
                  value={config.audio_threshold_db || 48}
                  onChange={(e) => updateConfig('audio_threshold_db', parseInt(e.target.value))}
                  className="w-full accent-blue-600"
                />
                <div className="flex justify-between text-[10px] text-zinc-400 mt-0.5">
                  <span>30 dB (Pencil taps)</span>
                  <span>48 dB (Standard Whisper)</span>
                  <span>65 dB (Normal Voice)</span>
                </div>
              </div>
            )}
          </div>

          {/* AI Sampling Rate (FPS) */}
          <div className="pt-3 border-t border-zinc-100 flex items-center justify-between text-xs">
            <div>
              <span className="font-semibold text-zinc-900 block">AI Sampling Rate (FPS)</span>
              <span className="text-zinc-500">Balances detection speed vs candidate device battery/CPU</span>
            </div>
            <select
              value={config.ai_sampling_rate_fps || 2}
              onChange={(e) => updateConfig('ai_sampling_rate_fps', parseInt(e.target.value))}
              className="text-xs font-medium bg-zinc-100 border border-zinc-200 rounded-lg px-2.5 py-1 text-zinc-800"
            >
              <option value={1}>1 FPS (Ultra-Lightweight)</option>
              <option value={2}>2 FPS (Recommended Standard)</option>
              <option value={4}>4 FPS (High Frequency)</option>
            </select>
          </div>

          {/* Face Presence Check */}
          <div className="pt-3 border-t border-zinc-100 flex flex-col md:flex-row md:items-center justify-between gap-3">
            <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-zinc-900">
              <input
                type="checkbox"
                checked={config.enable_face_check}
                onChange={(e) => updateConfig('enable_face_check', e.target.checked)}
                className="rounded border-zinc-300 text-blue-600 h-4 w-4"
              />
              <span className="flex items-center gap-1.5">
                <Eye className="w-3.5 h-3.5 text-zinc-500" /> Continuous Face Presence Verification
              </span>
            </label>

            {config.enable_face_check && (
              <div className="flex items-center gap-2">
                <span className="text-xs text-zinc-500">Flag if absent for:</span>
                <select
                  value={config.no_face_timeout_seconds}
                  onChange={(e) =>
                    updateConfig('no_face_timeout_seconds', parseInt(e.target.value))
                  }
                  className="text-xs font-medium bg-zinc-100 border border-zinc-200 rounded-lg px-2.5 py-1 text-zinc-800"
                >
                  <option value={3}>3 Seconds</option>
                  <option value={5}>5 Seconds</option>
                  <option value={8}>8 Seconds (Standard)</option>
                  <option value={15}>15 Seconds</option>
                </select>
              </div>
            )}
          </div>

          {/* Auto Evidence Snapshot */}
          <div className="pt-3 border-t border-zinc-100">
            <label className="flex items-start gap-2.5 cursor-pointer text-xs font-semibold text-zinc-900">
              <input
                type="checkbox"
                checked={config.auto_capture_snapshot}
                onChange={(e) => updateConfig('auto_capture_snapshot', e.target.checked)}
                className="mt-0.5 rounded border-zinc-300 text-blue-600 h-4 w-4"
              />
              <div>
                <span>Auto-Capture Forensic JPEG Evidence Snapshot</span>
                <p className="text-xs font-normal text-zinc-500 mt-0.5">
                  When a violation is triggered, captures candidate frame with embedded timestamp watermark and stores in violation log.
                </p>
              </div>
            </label>
          </div>
        </div>
      </div>

      {/* 4. Violation Thresholds & Auto-Actions */}
      <div className="space-y-4">
        <div className="flex items-center gap-2 text-sm font-semibold text-zinc-900 pb-2 border-b border-zinc-200">
          <AlertTriangle className="w-4 h-4 text-amber-600" />
          <span>Violation Thresholds &amp; Grace Periods</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-4 rounded-xl border border-zinc-200/80 bg-white">
            <label className="block text-xs font-semibold text-zinc-900 mb-1">
              Maximum Allowed Violations
            </label>
            <p className="text-xs text-zinc-500 mb-2">
              Number of security flags before candidate attempt is automatically submitted or terminated.
            </p>
            <select
              value={config.max_violations}
              onChange={(e) => updateConfig('max_violations', parseInt(e.target.value))}
              className="w-full text-xs font-medium bg-zinc-50 border border-zinc-200 rounded-lg px-2.5 py-1.5 text-zinc-800"
            >
              <option value={0}>0 (Unlimited - Instructor Discretion)</option>
              <option value={3}>3 Violations (Strict)</option>
              <option value={5}>5 Violations (Standard)</option>
              <option value={10}>10 Violations (Forgiving)</option>
            </select>
          </div>

          <div className="p-4 rounded-xl border border-zinc-200/80 bg-white">
            <label className="block text-xs font-semibold text-zinc-900 mb-1">
              Action Upon Exceeding Threshold
            </label>
            <p className="text-xs text-zinc-500 mb-2">
              Automated system action taken when maximum violation limit is reached.
            </p>
            <select
              value={config.action_on_max_violations}
              onChange={(e) => updateConfig('action_on_max_violations', e.target.value)}
              className="w-full text-xs font-medium bg-zinc-50 border border-zinc-200 rounded-lg px-2.5 py-1.5 text-zinc-800"
            >
              <option value="terminate_attempt">Terminate Attempt Immediately</option>
              <option value="flag_for_review">Flag for Post-Exam Administrative Review</option>
              <option value="force_submit">Auto-Submit Work Completed So Far</option>
            </select>
          </div>
        </div>
      </div>

      {/* 5. Anti-Collision Randomization & Question Pool */}
      <div className="space-y-4">
        <div className="flex items-center gap-2 text-sm font-semibold text-zinc-900 pb-2 border-b border-zinc-200">
          <Shuffle className="w-4 h-4 text-blue-600" />
          <span>Anti-Collaboration Randomization (Seeded Shuffling)</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          <label className="flex items-start gap-3 p-3.5 rounded-xl border border-zinc-200/80 bg-white hover:bg-zinc-50 cursor-pointer">
            <input
              type="checkbox"
              checked={shuffleQuestions}
              onChange={(e) => onShuffleQuestionsChange(e.target.checked)}
              className="mt-0.5 rounded border-zinc-300 text-blue-600 h-4 w-4"
            />
            <div className="text-xs">
              <span className="font-semibold text-zinc-900">Shuffle Question Order</span>
              <p className="text-zinc-500 mt-0.5">
                Randomizes question sequencing deterministically based on candidate attempt seed.
              </p>
            </div>
          </label>

          <label className="flex items-start gap-3 p-3.5 rounded-xl border border-zinc-200/80 bg-white hover:bg-zinc-50 cursor-pointer">
            <input
              type="checkbox"
              checked={shuffleOptions}
              onChange={(e) => onShuffleOptionsChange(e.target.checked)}
              className="mt-0.5 rounded border-zinc-300 text-blue-600 h-4 w-4"
            />
            <div className="text-xs">
              <span className="font-semibold text-zinc-900">Shuffle Answer Options</span>
              <p className="text-zinc-500 mt-0.5">
                Randomizes option choices (A, B, C, D) for each question independently per candidate.
              </p>
            </div>
          </label>
        </div>

        {/* Question Pooling */}
        <div className="p-4 rounded-xl border border-zinc-200/80 bg-white space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-xs font-semibold text-zinc-900 flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5 text-blue-600" /> Random Question Sub-Sampling (Pool)
            </label>
            <span className="text-xs text-zinc-500">
              Total Questions in Exam: <strong>{totalQuestionsCount}</strong>
            </span>
          </div>

          <p className="text-xs text-zinc-500">
            Serve a random subset of questions to each student to prevent question-leakage across test takers.
          </p>

          <div className="flex items-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => onSamplePoolSizeChange(null)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold border ${
                samplePoolSize == null
                  ? 'bg-blue-50 text-blue-700 border-blue-200'
                  : 'bg-white text-zinc-600 border-zinc-200'
              }`}
            >
              Serve All ({totalQuestionsCount}) Questions
            </button>

            <div className="flex items-center gap-2">
              <span className="text-xs text-zinc-500">Or sample:</span>
              <input
                type="number"
                min={1}
                max={totalQuestionsCount}
                value={samplePoolSize || ''}
                onChange={(e) => {
                  const val = parseInt(e.target.value);
                  onSamplePoolSizeChange(isNaN(val) ? null : val);
                }}
                placeholder="e.g. 5"
                className="w-20 px-2.5 py-1 text-xs border border-zinc-200 rounded-lg text-zinc-900 focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
              <span className="text-xs text-zinc-500">questions per student</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
