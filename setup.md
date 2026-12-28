# FairTest — Complete Setup, GitHub Workflow, Supabase Backend & Vercel Deployment Guide

> **Zero-Cost, Serverless WebRTC & Client-Side AI Proctored Examination Platform**  
> Operational manual for running, testing, connecting to GitHub, configuring Supabase, and deploying to Vercel on **100% free-tier infrastructure**.

---

## Table of Contents
1. [Overview & Core Architecture](#1-overview--core-architecture)
2. [Prerequisites & Environment Setup](#2-prerequisites--environment-setup)
3. [Connecting Local Project to a GitHub Repository (Step-by-Step)](#3-connecting-local-project-to-a-github-repository-step-by-step)
4. [How to Use Git Properly (Daily Developer Workflow)](#4-how-to-use-git-properly-daily-developer-workflow)
5. [Supabase Free-Tier Backend Setup & SQL Schema](#5-supabase-free-tier-backend-setup--sql-schema)
6. [Environment Variables Configuration (.env.example & .env.local)](#6-environment-variables-configuration-envexample--envlocal)
7. [Deploying to Vercel (Production Hosting)](#7-deploying-to-vercel-production-hosting)
8. [Local Running, Testing & Verification](#8-local-running-testing--verification)
9. [Groundwork Design System & Token Hierarchy](#9-groundwork-design-system--token-hierarchy)
10. [Screenshots Catalog](#10-screenshots-catalog)
11. [Troubleshooting Common Issues](#11-troubleshooting-common-issues)

---

## 1. Overview & Core Architecture

FairTest re-architects proctored examinations to operate with **zero dedicated media servers** (no Twilio/Agora SFU/MCU bandwidth bills) and **zero cloud GPU compute costs**. 

### Architectural Highlights:
- **Client-Side AI Inference**: MediaPipe 3D face mesh, gaze tracking, head pose estimation, and audio frequency analysis execute directly in the candidate's browser via WebGL/WebAssembly and Web Audio API.
- **On-Demand P2P WebRTC Inspection**: Instructors connect peer-to-peer to candidate camera and screen streams only when an active inspection is initiated. Zero bandwidth is consumed during normal, unflagged testing.
- **Deterministic Seeded PRNG**: Questions and options are shuffled with seed values (`seed_candidateId_timestamp`) ensuring deterministic grading without storing duplicated test banks.
- **Groundwork Editorial Design System**: Editorial Swiss typography using `Archivo Variable` and `Martian Mono Variable`, semantic color tokens (`--bg`, `--surface`, `--ink`, `--accent`, `--ok`, `--warn`, `--fail`), tactile micro-interactions (`active:scale-[0.97]`), and corner registration marks (`.reg`).
- **Resilient Fallback Storage**: Runs completely offline out of the box using `FairTestStore` (HTML5 `localStorage`), and automatically switches to Supabase PostgreSQL & Realtime when environment variables are supplied.

---

## 2. Prerequisites & Environment Setup

Before starting, ensure your machine has the following tools installed:

### Required Software:
1. **Node.js**: Version `18.17.0` or higher (`20.x` recommended).  
   Verify installation:
   ```bash
   node -v
   npm -v
   ```
2. **Git**: Version `2.x` or higher.  
   Verify installation:
   ```bash
   git --version
   ```
   - **Windows**: Install via [gitforwindows.org](https://gitforwindows.org/) (includes Git Bash).
   - **macOS**: Install via Homebrew: `brew install git` or Xcode Command Line Tools: `xcode-select --install`.
   - **Linux (Ubuntu/Debian)**: `sudo apt update && sudo apt install git -y`.

---

## 3. Connecting Local Project to a GitHub Repository (Step-by-Step)

Follow this exact sequence to connect your local FairTest folder to a new repository on GitHub.

### Step 3.1: Configure Git Identity (First-Time Setup)
If you haven't configured Git on your machine before, set your global name and email:
```bash
git config --global user.name "Your Name"
git config --global user.email "your.email@example.com"
```
Verify the settings:
```bash
git config --list
```

### Step 3.2: Verify .gitignore
Ensure `.gitignore` is present in the project root to prevent tracking `node_modules`, build artifacts, and private credentials:
```bash
# Verify .gitignore exists
cat .gitignore
```
*(The provided `.gitignore` already ignores `.env`, `.env.local`, `.next/`, `node_modules/`, and `.vercel` while allowing `.env.example`).*

### Step 3.3: Initialize the Local Git Repository
Open a terminal in the `/home/user/fairtest` (or your project) directory and run:
```bash
# 1. Initialize local Git repository
git init

# 2. Stage all project files
git add .

# 3. Create initial commit
git commit -m "feat: initial commit of FairTest Groundwork proctoring platform"
```

### Step 3.4: Create a New Repository on GitHub
1. Open your browser and go to **[github.com/new](https://github.com/new)**.
2. Enter a **Repository name** (e.g. `fairtest` or `fairtest-proctoring`).
3. Choose **Public** or **Private** based on your preference.
4. **IMPORTANT**: Leave **"Initialize this repository with a README"**, **".gitignore"**, and **"license"** **UNCHECKED** (we already created them locally).
5. Click **Create repository**.

### Step 3.5: Link Local Repo to GitHub and Push
Copy the remote repository URL from GitHub (HTTPS or SSH) and run:
```bash
# 1. Rename default branch to main
git branch -M main

# 2. Add GitHub as remote origin (replace with your actual GitHub username and repo name)
git remote add origin https://github.com/<YOUR-GITHUB-USERNAME>/fairtest.git

# 3. Push your codebase to GitHub
git push -u origin main
```

If prompted by GitHub for credentials:
- **Username**: Your GitHub username.
- **Password**: Use a **Personal Access Token (Classic or Fine-Grained)** from [github.com/settings/tokens](https://github.com/settings/tokens) with the `repo` scope (GitHub discontinued account passwords for git over HTTPS in 2021).

---

## 4. How to Use Git Properly (Daily Developer Workflow)

### The Daily Git Cycle
Whenever you add features or fix bugs, follow this standard workflow:

```
Working Directory  ──(git add)──>  Staging Area  ──(git commit)──>  Local Repo  ──(git push)──>  GitHub
```

#### 1. Check Status
Before making commits, always check what files have changed:
```bash
git status
```

#### 2. Review Code Diffs
See exactly which lines were added or removed:
```bash
git diff
```

#### 3. Stage Changed Files
Stage specific files or all changed files:
```bash
# Stage specific files
git add src/app/page.tsx src/components/ui/groundwork.tsx

# Or stage all tracked and new files
git add .
```

#### 4. Commit with Clear Conventional Messages
Write informative commit messages describing the changes:
```bash
# Examples of conventional commit messages:
git commit -m "feat: implement Groundwork segmented layout switcher in proctor modal"
git commit -m "fix: shrink candidate webcam feed to fit 640px laptop displays"
git commit -m "docs: add Supabase schema and Vercel hosting instructions"
```

#### 5. Push Changes to GitHub
Push your committed changes to GitHub:
```bash
git push
```
*(Because you used `git push -u origin main` initially, subsequent pushes only need `git push`)*.

#### 6. Pull Upstream Changes (If collaborating or working across devices)
Always pull latest changes before starting new work:
```bash
git pull origin main
```

---

## 5. Supabase Free-Tier Backend Setup & SQL Schema

FairTest uses Supabase for persistent assessment storage, candidate attempt telemetry, violation logs, and ephemeral WebRTC signaling via Supabase Realtime.

### Step 5.1: Create a Free Supabase Project
1. Visit **[supabase.com](https://supabase.com)** and sign in (or create a free account).
2. Click **New Project**.
3. Choose an organization, enter a project name (`fairtest-db`), set a secure database password, and select the region nearest your users.
4. Click **Create new project** (takes ~60 seconds to provision).

### Step 5.2: Execute the Database Schema
1. In the Supabase Dashboard, click on **SQL Editor** in the left sidebar.
2. Click **New query**.
3. Open the file `supabase/schema.sql` from this project.
4. Copy the entire contents and paste them into the Supabase SQL Editor.
5. Click **Run** (or press `Ctrl`+`Enter` / `Cmd`+`Enter`).

This will create:
- `exams`: Assessment definitions, durations, and proctoring security rules.
- `questions`: Polymorphic question bank (MCQ, MSQ, True/False, Fill Blank, Code, Essay).
- `attempts`: Live candidate session state, scores, and deterministic PRNG seeds.
- `answers`: Candidate submitted answer entries with automated grading.
- `violation_logs`: Forensic audit records with violation types, severity, and camera snapshots.
- Row Level Security (RLS) policies allowing candidate taking and instructor management.
- Realtime publication on `attempts` and `violation_logs` for live dashboard telemetry.

### Step 5.3: Retrieve API Credentials
1. Go to **Project Settings** (gear icon) -> **API**.
2. Copy the following keys:
   - **Project URL**: `https://<project-ref>.supabase.co`
   - **anon / public key**: `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...`
   - **service_role key**: `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...` *(Secret: never expose in client)*.

---

## 6. Environment Variables Configuration (.env.example & .env.local)

### File Structure:
- `.env.example`: Committed template showing all required variable keys and documentation.
- `.env.local`: Local file containing your actual credentials. **Never commit this file** (ignored by `.gitignore`).

### Template Reference (`.env.example`):
```bash
# ==============================================================================
# FAIRTEST — ENVIRONMENT VARIABLES CONFIGURATION (.env.example)
# ==============================================================================

# Supabase API Settings (Project Settings -> API in Supabase Dashboard)
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.your-anon-token-here
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.your-service-role-key-here

# WebRTC Public Signaling & NAT Traversal (Google STUN default)
NEXT_PUBLIC_STUN_SERVER_URL=stun:stun.l.google.com:19302

# Application Canonical Host URL
# In local dev: http://localhost:3000
# In production: https://your-app.vercel.app
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### Local Setup:
Copy the example file to `.env.local`:
```bash
cp .env.example .env.local
```
Edit `.env.local` with your preferred editor and insert your Supabase project keys.

---

## 7. Deploying to Vercel (Production Hosting)

Vercel is the native hosting platform for Next.js, providing zero-configuration edge deployments, instant global CDNs, automatic SSL, and preview deployments for every Git branch.

### Option A: Deploy via Vercel Web Dashboard (Recommended)
1. Go to **[vercel.com](https://vercel.com)** and sign in with your GitHub account.
2. Click **Add New...** -> **Project**.
3. Under **Import Git Repository**, find your `fairtest` repository and click **Import**.
4. In the **Configure Project** screen:
   - **Framework Preset**: Next.js (automatically detected).
   - **Root Directory**: `./` (leave default).
   - **Build Command**: `next build` (leave default).
   - **Output Directory**: `.next` (leave default).
5. Expand **Environment Variables** and add the keys from your `.env.local`:
   | Key | Value |
   | :--- | :--- |
   | `NEXT_PUBLIC_SUPABASE_URL` | `https://your-project-id.supabase.co` |
   | `NEXT_PUBLIC_SUPABASE_ANON_KEY` | `eyJhbGciOi...` |
   | `SUPABASE_SERVICE_ROLE_KEY` | `eyJhbGciOi...` |
   | `NEXT_PUBLIC_STUN_SERVER_URL` | `stun:stun.l.google.com:19302` |
   | `NEXT_PUBLIC_APP_URL` | `https://<your-project>.vercel.app` |
6. Click **Deploy**.

Vercel builds your project in under 60 seconds and assigns a live production URL (e.g. `https://fairtest-proctor.vercel.app`). Future `git push` commands to `main` automatically trigger instant production updates!

### Option B: Deploy via Vercel CLI
If you prefer the command line:
```bash
# 1. Install Vercel CLI globally
npm install -g vercel

# 2. Authenticate
vercel login

# 3. Deploy preview
vercel

# 4. Deploy production build
vercel --prod
```

---

## 8. Local Running, Testing & Verification

### Installation:
```bash
# Clone the repository
git clone https://github.com/<your-username>/fairtest.git
cd fairtest

# Install dependencies
npm install
```

### Running Locally:
```bash
# Start local development server with hot reload
npm run dev

# Or build and start optimized production server
npm run build
npm run start
```
Open **[http://localhost:3000](http://localhost:3000)** in your browser.

### Verification Accounts & Demo Credentials:
- **Candidate Verification Portal**:
  - URL: `http://localhost:3000/exam/exam-cs301`
  - Passcode: `CS301-PROCTORED`
  - One-Click Fill: Click **"Auto-Fill Demo Candidate Credentials"** (`Jordan Reed`, `jordan.reed@university.edu`, `STU-8820`).
- **Instructor / Admin Workspace**:
  - URL: `http://localhost:3000/admin/login`
  - Email: `admin@fairtest.io`
  - Password: `fairtest2026`
  - One-Click Fill: Click **"Auto-Fill Demo Credentials"**.

---

## 9. Groundwork Design System & Token Hierarchy

FairTest integrates the Groundwork design system (`gofile.io/d/iCENe08m`) built on variable typography, high-density telemetry, and accessible components:

### Typography:
- **Display**: `Archivo Variable` (`620 weight`, `116% width`, `-0.04em` tracking).
- **Labels & Data**: `Martian Mono Variable` (`450 weight`, `11px`, `+0.04em` uppercase).

### Tokens:
- `--bg`: `#f2f1ec` (light) / `#0c0d0c` (dark)
- `--surface`: `#fbfaf7` (light) / `#151716` (dark)
- `--sunken`: `#e6e4dc` (light) / `#070807` (dark)
- `--ink`: `#131412` (light) / `#ecebe4` (dark)
- `--muted`: `#55574f` (light) / `#a3a59c` (dark)
- `--accent`: `#ff4f17` (Signal Orange default), switchable to Cobalt, Moss, or Teal.
- `--line` & `--line-strong`: Crisp structural dividers and borders.

Explore all tokens, motion curves, and components interactively at **[http://localhost:3000/design-system](http://localhost:3000/design-system)**.

---

## 10. Screenshots Catalog

All screenshots in `/screenshots/` are generated from the latest Groundwork build:

| Filename | Description | Key Components |
| :--- | :--- | :--- |
| `01_landing_portal_light.png` | Public candidate entrance & hero | `.plot` grid, telemetry strip, passcode gate form |
| `02_landing_portal_dark.png` | Public portal in Dark Theme | Deep black `#0c0d0c` background, Signal accents |
| `03_candidate_verification_portal.png` | Candidate check-in screen | Honor code affirmation, ground rules notice |
| `04_pre_exam_gate_step1_display.png` | Security Gate: Display Check | Single display validation, geometry compliance |
| `05_pre_exam_gate_step2_hardware.png` | Security Gate: Media Check | Camera stream mirror, live VU decibel meter |
| `06_active_test_taking_workspace.png` | Candidate Test Taking Engine | Live HUD, Question Matrix, countdown timer |
| `07_active_test_taking_flagged.png` | Test engine flagged question | Question flag state (★), tactile option selection |
| `08_admin_login_console.png` | Admin login page | Token card, autofill button, theme switcher |
| `09_admin_dashboard_workspace.png` | Instructor Workspace | Metric cards, exam list, Linear Mode badges |
| `10_admin_exam_builder.png` | Question authoring suite | Drag-and-drop questions, Google Drive CDN previews |
| `11_proctor_live_cockpit.png` | Live candidate monitoring | Telemetry tiles, candidate streams, flag badges |
| `12_proctor_inspect_candidate_modal.png` | WebRTC inspection modal | Shrunk viewport streams, `Dual/Camera/Screen` toggle |
| `13_design_system_tokens_specimen.png` | Design system explorer | Live Token Tuner, contrast ratios, component library |

---

## 11. Troubleshooting Common Issues

### 1. `next build` fails with type errors:
Run the strict TypeScript verification tool:
```bash
npx tsc --noEmit
```
This pinpoints file and line numbers for any type discrepancies.

### 2. Camera or Microphone not accessible in Chrome:
- Check that the browser URL starts with `http://localhost` or `https://` (Chrome blocks media streams on unencrypted non-localhost domains).
- Ensure no other applications (Zoom, Teams, OBS) have locked the camera device.

### 3. Git push rejected ("Updates were rejected because the remote contains work..."):
If you accidentally initialized GitHub with a README:
```bash
git pull origin main --rebase
git push origin main
```

### 4. Supabase Realtime signals not reaching proctor:
- Ensure you ran `ALTER PUBLICATION supabase_realtime ADD TABLE attempts;` and `ALTER PUBLICATION supabase_realtime ADD TABLE violation_logs;` in the Supabase SQL Editor.
- Verify `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` match your Supabase project in `.env.local` or Vercel Environment Variables.
