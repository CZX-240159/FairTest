# FairTest — Serverless WebRTC & Client-Side AI Proctored Exam Platform

> **100% Free-Tier & Zero Dedicated Media Server Infrastructure**  
> Direct Peer-to-Peer (P2P) on-demand WebRTC live inspection, client-side MediaPipe computer vision proctoring, deterministic seeded PRNG anti-collaboration shuffling, and modern Apple HIG exam builder.

---

## 1. Architectural Highlights

| Core Pillar | Traditional Proctoring (Expensive) | **FairTest Architecture (100% Free Tier)** |
|---|---|---|
| **Live Video Streams** | Centralized SFU/MCU (LiveKit, Agora, Twilio) ($$$ / minute) | **P2P WebRTC On-Demand:** Triggered strictly when an admin inspects a candidate. Zero idle bandwidth. |
| **Signaling** | Dedicated Socket.io / WebSocket server clusters | **Supabase Realtime Broadcast:** Ephemeral SDP/ICE candidates exchanged in memory. Zero database writes. |
| **AI Computer Vision** | High-cost cloud GPU clusters processing video frames | **Client-Side MediaPipe:** Runs ObjectDetector & FaceLandmarker directly in the candidate's browser via WebGL/WebGPU. |
| **Candidate Tracking** | Persistent database polling / redis heartbeats | **Supabase Presence:** In-memory presence state tracking active questions and connection status. |
| **Anti-Collaboration** | Shared static question banks | **Deterministic PRNG Seed:** Each student gets a unique sequence seeded by `attempt_id` that remains stable across reloads. |
| **Browser Throttling** | Background tab freezes `setInterval` in Chrome/Safari | **Dedicated Web Worker:** Runs precision timer and heartbeat on an isolated background thread. |

---

## 2. Core Modules & Functionality

### A. Interactive Exam & Quiz Builder (Admin)
- **6 Flexible Question Types (Stored in PostgreSQL JSONB):**
  1. **Single Choice (MCQ):** Radio options, 1 correct choice, image attachments, explanations.
  2. **Multiple Select (MSQ):** Checkboxes, partial credit or all-or-nothing scoring modes.
  3. **True / False:** Binary evaluation.
  4. **Fill in the Blank:** Synonym list matching, case-sensitivity toggles.
  5. **Descriptive / Essay:** Word count constraints, grading rubrics for manual evaluation.
  6. **Code Snippet / Programming:** Monospace editor, language selection (JS, TS, Python, SQL, Rust, C++), boilerplate starter code, and test case notes.
- **Interactive Drag-and-Drop Reordering:** Powered by `@dnd-kit/core` and `@dnd-kit/sortable`, synchronizing `order_index`.
- **Per-Question Weights & Penalties:** Configurable point weights, negative marking deductions.
- **Anti-Collaboration Shuffling:** Toggleable `shuffle_questions` and `shuffle_options` with deterministic PRNG and question pool sampling ("Pick N random questions from bank of M").

### B. Granular Proctoring Profiles & Rules
- **Presets:** `Low`, `Standard`, `Strict`, and `Custom`.
- **Hardware & Environment Rules:**
  - Mandatory Webcam & Microphone.
  - Mandate Entire Screen Share (strictly verifies `displaySurface === 'monitor'`).
  - Block Multiple / Secondary Monitors (`screen.isExtended`).
  - Exclusive Fullscreen Lock with configurable exit actions: `warn_only`, `pause_until_restored`, or `auto_submit`.
- **Browser Lockdown Rules:**
  - Detect Tab/App switch (`visibilitychange` & `window.blur`).
  - Detect Split-Screen / Window resizing below 75% display width.
  - Detect Developer Tools / AI Sidebars (`outerWidth - innerWidth > 160`).
  - Disable Right-Click Context Menu, Clipboard operations (Copy, Cut, Paste), and inspection shortcuts (F12, Ctrl+Shift+I, etc.).
- **Client-Side MediaPipe AI:**
  - Real-time Object Detection: Prohibited classes (`cell phone`, `book`, `laptop`, `multiple_persons`) with confidence slider.
  - Continuous Face Presence Verification with configurable absence timeout.
  - Forensic Snapshot Watermarking: Captures JPEG frame with candidate ID and timestamp watermark on violation.
- **Violation Thresholds & Auto-Actions:**
  - Maximum allowed violations before auto-termination.
  - Grace period countdown timers (e.g. 5 seconds to return to fullscreen).

### C. Candidate Pre-Exam Gate
- Strict linear setup wizard matching enabled exam rules:
  1. **Display & Environment Check:** Verifies single monitor and no browser sidebars.
  2. **Camera & Microphone Check:** Live video tile and Web Audio VU meter.
  3. **Entire Screen Share Mandate:** Enforces monitor capture, looping if a single window or tab is chosen.
  4. **System Readiness & Fullscreen Entry:** Requests fullscreen last, arms security listeners, and launches exam.

### D. Test-Taking Engine
- Apple-grade clean exam interface with live countdown timer and question navigation matrix.
- Live Proctor HUD showing real-time camera preview, AI status badge ("Face Verified", "Attention Center"), and violation counter.
- Background Web Worker heartbeat bypassing background tab throttling.
- Auto-save answers locally to `localStorage` and remotely to Supabase.
- Instant submission score report with breakdown, explanations, and confetti celebration.

### E. Live Proctor Dashboard & On-Demand WebRTC
- Real-time grid of all active candidates with progress bars and violation badges.
- **On-Demand P2P WebRTC Inspection:**
  - Admin clicks "Inspect Stream".
  - Establishes direct P2P connection streaming candidate **Webcam**, **Microphone**, and **Entire Screen** simultaneously.
  - Broadcast warning tool to push immediate alerts to candidate.
  - Remote Force-Termination action.
  - Clean teardown on modal close drops bandwidth consumption to zero.
- **Audit Timeline & Snapshots:** View timestamped audit trail with captured forensic JPEG evidence snapshots.

---

## 3. Database Schema (Supabase PostgreSQL)

See `/supabase/schema.sql` for the complete DDL script:
- `exams`: Exam configurations, timing, JSONB `proctoring_config`.
- `questions`: Polymorphic question bank with JSONB options, accepted answers, code boilerplate, and rubrics.
- `attempts`: Candidate sessions, deterministic seed, shuffled question sequence, violation counter.
- `answers`: Candidate responses and awarded points.
- `violation_logs`: Forensic audit records with JPEG base64/storage snapshot links and incident reasons.

---

## 4. Running the Project

```bash
# Install dependencies
npm install

# Start Next.js development server
npm run dev

# Or build and launch production server
npm run build
npm run start
```
