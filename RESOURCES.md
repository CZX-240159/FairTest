# FairTest — Resources & Architectural Reference

This document provides a comprehensive catalog of all technical resources, CDNs, endpoints, models, schemas, and design specifications provided and integrated across the **FairTest** platform, along with their exact usage and code references.

---

## Table of Contents
1. [Google Drive Image CDN & CORS Direct Link Formats](#1-google-drive-image-cdn--cors-direct-link-formats)
2. [MediaPipe & TensorFlow Lite Client AI Vision Models](#2-mediapipe--tensorflow-lite-client-ai-vision-models)
3. [Web Audio API Acoustic Decibel Analyzer](#3-web-audio-api-acoustic-decibel-analyzer)
4. [Public WebRTC STUN Server Infrastructure](#4-public-webrtc-stun-server-infrastructure)
5. [Supabase Serverless Database & Schema Reference](#5-supabase-serverless-database--schema-reference)
6. [Apple Human Interface Guidelines (HIG) Design Tokens](#6-apple-human-interface-guidelines-hig-design-tokens)
7. [Linear Design System Component Patterns](#7-linear-design-system-component-patterns)
8. [Groundwork Editorial Design System & Token Hierarchy](#8-groundwork-editorial-design-system--token-hierarchy)

---

## 1. Google Drive Image CDN & CORS Direct Link Formats

### Resource URLs & Formats Handled:
- `https://drive.google.com/uc?export=view&id=1jhDhJHtuGbUwfKjnN8HL1_fE8I8JbCC4`
- `https://drive.google.com/file/d/1jhDhJHtuGbUwfKjnN8HL1_fE8I8JbCC4/view?usp=sharing`
- `https://drive.google.com/open?id=1jhDhJHtuGbUwfKjnN8HL1_fE8I8JbCC4`

### Direct CDN Transformation Endpoint:
```
https://lh3.googleusercontent.com/d/{FILE_ID}
```

### Purpose & Problem Solved:
Standard Google Drive sharing links trigger a 302 redirect to `drive.usercontent.google.com`, which sets `cross-origin-resource-policy: same-site`, causing browsers to block images across third-party domains. FairTest auto-detects Google Drive links and translates them into direct high-speed Google CDN URLs with `referrerPolicy="no-referrer"`, enabling 100% reliable rendering of question diagrams and multiple-choice option graphics.

### Code Locations:
- `src/lib/imageUrl.ts`: URL detection, ID regex extraction, and CDN transformation logic.
- `src/components/builder/QuestionEditor.tsx`: Real-time auto-conversion badge for uploaded diagram links.
- `src/components/builder/SortableQuestionItem.tsx`: In-card diagram thumbnail preview.
- `src/components/candidate/TestTakingEngine.tsx`: Question reference diagrams and option image displays.
- `src/components/results/StudentReportModal.tsx`: Official candidate report diagram rendering.

---

## 2. MediaPipe & TensorFlow Lite Client AI Vision Models

### Resource URLs & Binaries:
- **TFLite Model**:  
  `https://storage.googleapis.com/mediapipe-models/object_detector/efficientdet_lite0/float16/1/efficientdet_lite0.tflite`
- **WASM Binaries CDN**:  
  `https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@latest/wasm`
- **NPM Package**: `@mediapipe/tasks-vision`

### Purpose & Technical Execution:
Provides 100% client-side computer vision inference running on the candidate's local GPU (via WebGL / WebGPU). Eliminates the need for expensive cloud GPU servers or media streaming ingestion gateways.
- **Prohibited Object Detection**: Continuously detects unauthorized physical items (`cell phone`, `book`, `laptop`, `headphones`) with configurable confidence thresholds (40%–90%).
- **Multi-Face & Impersonation Detection**: Tracks candidate count, flagging `no_face_detected` (> 3s absence) or `multi_face_detected` (> 1 person in frame).
- **Eye-Gaze Diversion**: Detects persistent head rotation and pupil deviation away from the primary display.

### Code Locations:
- `src/hooks/useMediaPipeProctor.ts`: Main computer vision inference loop, off-screen canvas analysis, and violation dispatcher.
- `src/components/builder/MediaPipeCalibrationModal.tsx`: Interactive calibration console testing camera feed, bounding boxes, and detection confidence in real time.

---

## 3. Web Audio API Acoustic Decibel Analyzer

### Native Browser Audio Subsystems:
- `AudioContext` / `webkitAudioContext`
- `MediaStreamAudioSourceNode`
- `AnalyserNode` (FFT Size: 512, Frequency Domain Smoothing: 0.8)

### Purpose & Technical Execution:
Monitors ambient acoustic pressure in real time. Calculates Root Mean Square (RMS) energy and decibel levels ($20 \times \log_{10}(\text{RMS})$). Flags unauthorized vocal reading, whispering, or external conversational assistance exceeding the instructor's configured threshold (30 dB to 70 dB).

### Code Locations:
- `src/hooks/useMediaPipeProctor.ts`: Audio stream capture and decibel violation logging.
- `src/components/builder/MediaPipeCalibrationModal.tsx`: Real-time audio spectrum visualization and whisper threshold test meter.

---

## 4. Public WebRTC STUN Server Infrastructure

### STUN Server Endpoints:
```json
[
  { "urls": "stun:stun.l.google.com:19302" },
  { "urls": "stun:stun1.l.google.com:19302" },
  { "urls": "stun:stun2.l.google.com:19302" }
]
```

### Purpose & Technical Execution:
Facilitates peer-to-peer NAT traversal and ICE candidate discovery for direct P2P connections.
- Enables **On-Demand Candidate Inspection**: When an instructor clicks "Inspect Stream", an ephemeral WebRTC peer connection is established directly between the instructor's browser and the student's browser.
- Transmits simultaneous **Webcam Feed** and **Entire Screen Stream**.
- Incurs **0 server bandwidth cost** because media packets travel directly between peers without an SFU or media relay.

### Code Locations:
- `src/lib/webrtc.ts`: `RTCPeerConnection` configuration, ICE candidate handling, and stream attachment.
- `src/hooks/useOnDemandWebRTC.ts`: Signaling orchestration, offer/answer exchange via Supabase Presence/Broadcast, and admin alert messaging.
- `src/components/proctor/LiveProctorDashboard.tsx`: Responsive WebRTC inspection modal and video player rendering.

---

## 5. Supabase Serverless Database & Schema Reference

### Resource File:
- `supabase/schema.sql` (PostgreSQL 15+ compatible with Row Level Security).

### Data Model Entities:
1. `exams`: Exam configurations, durations, proctoring presets, credential rules, results release policies, ground rules notices, and navigation policies.
2. `questions`: Question text, question type (`single_choice`, `multiple_select`, `true_false`, `fill_blank`, `code`, `essay`), points, media attachments, accepted answers, and options.
3. `attempts`: Candidate sessions, deterministic PRNG attempt seed, student metadata, answers map, scores, and completion status.
4. `violation_logs`: Forensic proctoring audit entries with timestamps, violation types, severity levels, and camera snapshots.
5. `broadcast_alerts`: Real-time administrative notices sent to candidate screens.

### Code Locations:
- `src/lib/supabase.ts`: Supabase client initialization.
- `src/lib/store.ts`: Local persistence engine with fallback to Supabase cloud synchronization.

---

## 6. Apple Human Interface Guidelines (HIG) Design Tokens

### Guideline Specification:
- [https://developer.apple.com/design/](https://developer.apple.com/design/)

### Integrated Design Patterns:
- **Typography**: San Francisco typographic scale, optical weights, tabular monospace numerals for countdown clocks.
- **Touch Ergonomics**: All interactive elements (buttons, inputs, option rows, matrix cells) adhere to the **44×44 pt minimum touch target** rule (`min-h-[44px] min-w-[44px]`).
- **Cards & Surfaces**: Inset Grouped card structures (`rounded-3xl`, `border-zinc-200/80`, subtle Apple shadows `shadow-apple`, elevated modal sheets with backdrop blur).
- **System Palette**:
  - System Blue: `#0071e3` (interactive CTAs, current question indicator)
  - System Amber: `#ff9500` (flagged questions, active alerts)
  - System Emerald: `#34c759` (answered questions, passing states)
  - Neutral Grays: `#fbfbfd`, `#f5f5f7`, `#86868b`

### Code Locations:
- `src/components/candidate/TestTakingEngine.tsx`: Apple HIG question matrix, prominent flag button, and responsive proctor HUD.
- `src/components/candidate/PreExamGateWizard.tsx`: Stepped hardware verification wizard.
- `src/components/candidate/CandidateExamFlow.tsx`: Verification portal with ground rules and honor code agreement.

---

## 7. Linear Design System Component Patterns

### Integrated Component Patterns:
- **Floating Toast Notifications**: Dismissible pill alerts floating at bottom center with entry animations and status icons.
- **Keyboard Shortcuts (<kbd>)**: Tactile shortcut badges (`kbd-badge`) showing keyboard affordances (<kbd>A</kbd>–<kbd>D</kbd>, <kbd>←</kbd>/<kbd>→</kbd>, <kbd>F</kbd>, <kbd>N</kbd>).
- **Micro Badges**: High-density metadata indicators (Linear Mode, Flexible Review, Honor Code, Active Students).
- **Segmented Stream Layout Controls**: Dual View / Camera Only / Screen Only toggles in the Proctor Inspection Console.

### Code Locations:
- `src/app/admin/dashboard/page.tsx`: Linear metrics strip, filter pill controls, and floating toast system.
- `src/components/proctor/LiveProctorDashboard.tsx`: High-density live cockpit, candidate telemetry tiles, and responsive WebRTC inspection modal.

---

## 8. Groundwork Editorial Design System & Token Hierarchy

Adopted from the reference design archive (`gofile.io/d/iCENe08m`), Groundwork is an editorial, Swiss-engineering inspired design system emphasizing variable typography, semantic color tokens, tactile feedback, and accessible native elements.

### Token Specifications:
| Token Name | Light Value | Dark Value (`[data-theme="dark"]`) | Semantic Role |
| :--- | :--- | :--- | :--- |
| `--bg` | `#f2f1ec` | `#0c0d0c` | Ground canvas background |
| `--surface` | `#fbfaf7` | `#151716` | Raised panels, cards, and modal bodies |
| `--sunken` | `#e6e4dc` | `#070807` | Wells, input grounds, and code blocks |
| `--ink` | `#131412` | `#ecebe4` | Primary high-contrast text and solid buttons |
| `--muted` | `#55574f` | `#a3a59c` | Secondary labels, hints, and timestamps |
| `--line` | `rgba(19,20,18,0.14)` | `rgba(236,235,228,0.14)` | Subtle dividers and table borders |
| `--line-strong` | `rgba(19,20,18,0.34)` | `rgba(236,235,228,0.36)` | Outer card borders and focus outlines |
| `--accent` | `#ff4f17` (Signal) | `#ff4f17` (Signal) | Primary action fill & brand mark quadrant |
| `--ok` | `#1c6e3d` | `#6fd596` | Passing checks and positive states |
| `--warn` | `#7d5200` | `#f0b84a` | Gaze warnings, volume spikes, and incidents |
| `--fail` | `#ab231c` | `#ff8a80` | Termination notices and validation errors |

### Variable Fonts:
- **`Archivo Variable`**: Used for editorial displays (`.display`), headings, and body prose.
- **`Martian Mono Variable`**: Used for metadata labels (`.label`), tabular timers, code snippets, and candidate IDs (`.mono`).

### Micro-Patterns & Visual Accents:
- **Corner Crosshairs (`.reg`)**: Fine corner crosshairs inspired by architectural drawings and precision drafting.
- **Plot Grid (`.plot`)**: 56px subtle coordinate grid with vertical fade mask.
- **Segmented Radio Controls**: Native HTML radio inputs styled into accessible segmented tabs with arrow key keyboard navigation.
- **Micro-Dot Status Badges**: `<Status tone="ok">` with colored pulse dots.
- **Theme & Token Tuner**: Dynamic real-time switching between Light/Dark, 4 Accents (Signal, Cobalt, Moss, Teal), and 3 Corner settings (Sharp: 0px, Soft: 6px, Round: 14px).

### Code Locations:
- `src/lib/prefs.ts` & `src/lib/PrefsProvider.tsx`: Global preferences store, localStorage synchronization, contrast calculator.
- `src/components/ui/groundwork.tsx`: Accessible component suite (`Button`, `Status`, `Switch`, `Segmented`, `Tabs`, `Dialog`, `ToastProvider`, `Mark`, `ThemeToggle`, `Tuner`, `RegMarks`).
- `src/app/design-system/page.tsx`: Interactive Design System and Token Specimen explorer.
- `src/app/globals.css`: Base CSS variables, typography utility classes, plot grids, and animation keyframes.

---

*FairTest — Complete Zero-Cost Serverless & Client-Side AI Proctoring Platform.*
