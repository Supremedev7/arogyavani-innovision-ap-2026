<div align="center">

# ArogyaVani

### Automated Voice-First Patient Care & Escalation Add-On for Andhra Pradesh's Project Sanjeevani

**No patient apps. No passwords. No typing. Just a friendly Telugu phone call that saves lives.**

Built for **Innovision AP 2026** (*AI for Smarter Governance, Healthcare & Education*) by **Team SwarnaCare** (Srinivasa Institute of Engineering & Technology).

[![Next.js 16](https://img.shields.io/badge/Next.js-16-063f46?style=flat-square&logo=next.js&logoColor=white)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-0b6e72?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Gemini TTS & Triage](https://img.shields.io/badge/Gemini-2.5%20Flash%20%2B%203.8%20TTS-10a39a?style=flat-square)](https://aistudio.google.com/)
[![Twilio Voice](https://img.shields.io/badge/Twilio-Voice%20%26%20SMS-063f46?style=flat-square&logo=twilio&logoColor=white)](https://www.twilio.com/)
[![Live on Vercel](https://img.shields.io/badge/Live-Vercel%20Production-063f46?style=flat-square&logo=vercel&logoColor=white)](https://arogyavani-innovision-ap-2026.vercel.app)
[![Tests](https://img.shields.io/badge/Tests-15%2F15%20Passing-115e38?style=flat-square)](#verification--testing)

**[Live App](https://arogyavani-innovision-ap-2026.vercel.app)** · **[Explainer Video (1080p)](./docs/video/arogyavani-explainer-1080p30.mp4)** · **[Live Twilio Call Test](/live-call)** ([open](https://arogyavani-innovision-ap-2026.vercel.app/live-call)) · [Visual Tour](#-visual-tour) · [How It Works](#-how-the-closed-loop-works) · [AP Data & Graphs](#-andhra-pradesh-context--scale) · [Setup Guide](#-quick-start)

</div>

---

## In Plain Words: What Problem Does This Solve?

When an elderly villager, a post-surgery patient, a chemotherapy patient, or an expectant mother goes home from a hospital, recovery does **not** happen inside the hospital — it happens at home.

Today, follow-up breaks for three simple reasons:

| What happens in real life | Why it puts lives & money at risk | How **ArogyaVani** fixes it |
| :--- | :--- | :--- |
| Elderly and rural patients often use **basic keypad phones** (or **no phone at all**) | Smartphone apps, portals, and OTP logins leave them behind | Calls **any normal 2G keypad phone in Telugu** — press `1`, `2`, or `3`, or simply speak. No phone? Alerts go straight to the **family caretaker & ASHA/ANM worker**. |
| Warning signs appear **between clinic visits** | A missed tablet, wound infection, or post-chemo fever turns into an emergency ICU bill | Runs **scheduled voice check-ins** automatically right after **Sanjeevani CareX** records a discharge. |
| Running AI on every single phone call gets **very expensive** | Large cloud/LLM bills strain public health budgets | Uses **"Rules-First, Cached Voice, Exception-Only AI"**: pre-recorded Telugu prompts handle ~90% of calls at **₹0 AI cost**; Gemini runs only for open-ended speech. |

> **Important Positioning:** ArogyaVani is a **downstream extension** for **Andhra Pradesh's Project Sanjeevani (CareX / Tata DiNC)**. Patient records originate inside CareX — ArogyaVani turns those passive records into proactive Telugu voice outreach and returns every outcome to the care desk.

---

## Explainer Video (1080p · English · Flat Editorial Motion Graphics)

Watch the full **119-second, zero-AI-slop product explainer film** (`1920×1080`, `30fps`, `9.4 MB`, H.264 + AAC English voiceover via `edge-tts` `en-US-AndrewNeural`) built with **Remotion 4 + Three.js** inside [`arogyavani-explainer/`](./arogyavani-explainer/) — covering the home-recovery gap, real Visakhapatnam Agency survey data, Project Sanjeevani (`G.O. No. 185`), our actual UI assembled in 3D, a matte 3D 2G keypad handset, 2-step safety escalation, and side-by-side AP Budget vs illustrative simulation graphs.

- **[▶ Watch / Download `arogyavani-explainer-1080p30.mp4`](./docs/video/arogyavani-explainer-1080p30.mp4)** (`9.4 MB` · with English narration & synced captions)
- **v2 Modular 3D Reel (`ArogyaVaniReelV2`):** Full-frame kinetic behind-text typography, 7-piece live 3D website stitching, and procedural studio SFX (`sfx_whoosh`, `sfx_snap`, `sfx_tick`, `sfx_dtmf_1`, `sfx_dtmf_3`, `sfx_alert`, `sfx_chime`) inside `arogyavani-explainer/src/v2/`.

---

## Visual Tour

Every screen below is a live route inside this repository, captured at `1440×900` (zero console errors, zero broken images).

### 1. Overview & Sanjeevani CareX Hero (`/`)
Fluid clinical design with circular portrait collage of rural elders, an ANM nurse, an expectant mother, and an ASHA worker around animated orbital rings, paired with the animated stethoscope & Telugu voice-wave strip, closed-loop diagram, care tiers, and interactive Telugu track preview.

![ArogyaVani Overview — Closed-loop care for Sanjeevani CareX](./docs/screenshots/01-overview.png)

### 2. Project Sanjeevani Hub & Scheme Eligibility Finder (`/sanjeevani`)
Disambiguates the three "Sanjeevani" initiatives active in Andhra Pradesh (`Project Sanjeevani`, `eSanjeevani`, `Bala Sanjeevani`), presents all **12 power-up add-ons** with category filtering, provides a deterministic **zero-AI AP scheme eligibility finder**, and lists official toll-free helplines.

![Project Sanjeevani Add-On Hub & Disambiguation Table](./docs/screenshots/02-sanjeevani-hub.png)

### 3. Sanjeevani CareX Intake Demo (`/hospital`)
Simulates a discharge or treatment record uploaded from CareX. Includes custom intake fields, dynamic medicines & timings, `HAS_PHONE` / `NO_PHONE` routing toggle, **3 one-click sample discharge cases**, and a live **Matching AP Schemes** preview panel computed from age, card category, and track.

![CareX Discharge Intake Demo & Matching AP Schemes](./docs/screenshots/03-carex-intake.png)

### 4. Elder 2G Voice Line Simulator (`/keypad`)
Interactive keypad handset simulator that rings on incoming automated calls, plays the **real pre-generated Gemini Telugu `.wav` prompts**, responds to `1` / `2` / `3` DTMF keys, and accepts spoken or typed Telugu/English symptoms for negation-aware triage.

![Elder 2G Keypad Handset & Spoken Telugu Triage](./docs/screenshots/04-voice-line.png)

### 5. Care Operations Desk (`/central`)
Live dashboard polling every `1.5s` with summary KPIs, enrolled patient roster (`Call again` button), color-coded **Caretaker & ASHA updates** (including 1-tap `Confirm patient OK` / `Report issue` for `NO_PHONE` handoffs), check-in event log, and the sticky **104 / 108 Escalation Desk**.

![Care Operations Desk & 104/108 Escalation Panel](./docs/screenshots/05-operations-desk.png)

### 6. Live Real-Phone Twilio Call Test (`/live-call`)
Dedicated production test console (`https://arogyavani-innovision-ap-2026.vercel.app/live-call`) displaying environment readiness (Twilio Voice, HTTPS callback URL, 9 Telugu WAV prompts, and **Vercel Blob** persistent state), audio preview buttons, an E.164 dial form for verified phones, exact Twilio SID / error code feedback, and a `1.4s` live keypad callback timeline while keeping `/keypad` untouched.

---

## How the Closed Loop Works

### End-to-End CareX → Voice → Rescue Architecture

```mermaid
flowchart LR
    A["Sanjeevani CareX<br/>(Hospital / PHC Discharge)"] --> B["ArogyaVani Engine<br/>(Rules-First Dispatcher)"]
    B -->|"HAS_PHONE"| C["Automated Telugu Voice Call<br/>(Pre-recorded WAV + Twilio Play)"]
    B -->|"NO_PHONE"| D["Caretaker & ASHA/ANM<br/>(1-Tap OK / ISSUE Handoff)"]
    C -->|"Key 1 · Taken / Fine"| E["Green Update<br/>Logged in Care Desk"]
    C -->|"Key 2 · Missed / Mild"| F["Yellow Alert<br/>Family Follow-Up"]
    C -->|"Key 3 or Critical Speech"| G["2-Step Telugu Safety Check"]
    G -->|"Key 2 · Cancel"| E
    G -->|"Key 1 · Confirmed"| H["Live Warm Transfer<br/>104 / 108 Escalation Desk"]
    D --> E
    F --> E
    H --> E
```

### Safe 2-Step Emergency Escalation (Prevents False Alarms)

```mermaid
sequenceDiagram
    participant P as Patient (2G Keypad)
    participant A as ArogyaVani (/api/handle-key)
    participant AI as Rules + Gemini 2.5 Flash
    participant D as Care Desk & 104/108

    A->>P: Play Telugu track prompt (local WAV via Play)
    P->>A: Press 3 or speak "చలి జ్వరం" / "chest pain"
    A->>AI: Negation-aware check ("no fever" != CRITICAL)
    AI-->>A: Triage = CRITICAL (saved in pending_symptom)
    A->>P: Ask 2-step Telugu confirmation (?step=confirm)
    alt False alarm (caller presses 2)
        P->>A: Digits = 2
        A->>P: Play cancel_false_alarm.wav
        A->>D: Log FALSE_ALARM_CANCELLED (no helpline transfer)
    else Confirmed emergency (caller presses 1)
        P->>A: Digits = 1
        A->>P: Play helpline_bridge.wav & Dial HELPLINE_PHONE
        A->>D: Create ACTIVE_TRANSFER with diagnosis & medicines
        A->>D: Send urgent RED caretaker alert
    end
```

### Why Costs Stay Ultra-Low: The 3-Layer Cost Funnel

```mermaid
flowchart LR
    T["Incoming Check-In Traffic"] --> L1["Layer 1: Deterministic Engine<br/>(Keypad 1/2/3, negation rules, eligibility)<br/>Cost: ₹0 per call"]
    L1 -->|"~90% routine replies"| W["Cached Telugu Audio Files<br/>(9 WAV clips generated once)<br/>Cost: ₹0 TTS per call"]
    L1 -->|"~5-10% free-form speech"| L2["Layer 2: Gemini 2.5 Flash<br/>(Structured JSON triage only when needed)"]
    L2 -->|"Confirmed critical"| L3["Layer 3: Human Escalation<br/>(155337 / 104 / 108 / 14416)"]
```

---

## Andhra Pradesh Context & Scale

All state figures below reflect the **December 17, 2026** public healthcare briefings compiled for this project (never invented projections).

### FY 2026–27 AP Medical, Health & Family Welfare Budget (`₹19,306 cr` Gross)

```mermaid
xychart-beta
    title "AP FY 2026-27 Health Department Budget Split (₹ Crore)"
    x-axis ["Medical Edu", "Health & FW", "Public Health", "Secondary Health", "AYUSH"]
    y-axis "₹ Crore" 0 --> 10000
    bar [9381, 5352, 2583, 1549, 385]
```

### Project Sanjeevani 5-Year Core Funding Expansion (G.O. No. 185, Dec 2026)

```mermaid
xychart-beta
    title "Project Sanjeevani 5-Year Sanctioned Funding (₹ Crore)"
    x-axis ["Original PHC-Only", "Revised Core (State+NHM)", "Revised Core State Share", "Secondary HMIS Add-On", "Total Explicit Sanction"]
    y-axis "₹ Crore" 0 --> 460
    bar [371, 415.36, 325.71, 17.99, 433.35]
```

> **Note:** G.O. No. 185 explicitly excludes variable future costs for AI agents, LLMs, APIs, and cloud compute — which is **exact reason #1** ArogyaVani uses cached Telugu audio and deterministic rules first instead of running an LLM on every call.

### Key Verified Andhra Pradesh Scale Numbers

| Metric | Figure (Dec 2026) | Why It Matters to ArogyaVani |
| :--- | :--- | :--- |
| **PHCs & UPHCs in Sanjeevani trial** | `1,800` across `28` districts | Launch point for automated post-visit voice outreach |
| **Ayushman Arogya Mandirs / VHCs** | `11,873` (`10,032+` VHCs) | Local ASHA/ANM network for `NO_PHONE` fallback visits |
| **Free village blood tests** | `41` tests (104 vans + PHCs) | Feeds early CKD/CKDu, anaemia, and liver risk tracking |
| **Apps unified inside CareX** | `60` (`29` state + `31` central) | Single upstream source of truth for follow-up |
| **Target ABHA-linked EHR residents** | `~5 crore` (`5.10 cr` ABHA IDs) | Reachable without forcing seniors onto smartphones |
| **NCD 4.0 screened adults** | `2.86 crore` (`12.23L` new HTN, `11.58L` new DM) | Huge chronic cohort needing low-cost follow-up |
| **Dr. NTR Vaidya Seva budget (FY 26–27)** | `₹4,000 crore` (`3,257` procedures) | Huge leverage for 48-hour anti-fraud/OOP voice checks |
| **NTR Vaidya Seva disclosed arrears (Apr 26)** | `₹3,746.68 crore` | Verified patient calls speed honest hospital payouts |

---

## Complete Feature Matrix: Live Today vs Planned Add-Ons

### Live & Verified in This Repository Right Now

- **CareX Discharge Intake (`/hospital`)** — Custom form, dynamic medicine schedule, `HAS_PHONE` / `NO_PHONE` routing, 3 one-click sample cases (`Daily Medicine`, `Post-Discharge No-Phone`, `Post-Chemo Cancer`), and live deterministic **Matching AP Schemes** preview.
- **Automated Telugu Voice Calls & 2G Simulator (`/keypad`)** — Rings automatically on intake, plays **9 pre-generated Gemini Telugu `.wav` prompts** (zero runtime TTS cost), DTMF `1` / `2` / `3` handling, spoken Telugu mic/text triage, and replay button.
- **Negation-Aware Clinical Triage (`src/lib/gemini.ts`)** — Clause-scoped rules ensure `"no fever"` / `"జ్వరం లేదు"` do **not** falsely escalate, `"not ok"` / `"వేసుకోలేదు"` do **not** match `NORMAL`, while persistent phrases like `"వాంతులు ఆగడం లేదు"` stay `CRITICAL`. Untrusted speech is delimited inside `<patient_utterance>` tags before Gemini 2.5 Flash calls.
- **2-Step Safe Helpline Escalation (`/api/handle-key`)** — Uses `?step=confirm` callback so `3 → 2` cleanly cancels false alarms (`FALSE_ALARM_CANCELLED`) while `3 → 1` preserves `pending_symptom` and warm-transfers via Twilio `<Dial>`. Includes Twilio webhook signature verification (`twilio.validateRequest`) and XML escaping.
- **No-Phone Caretaker & ASHA/ANM Fallback** — Skips patient dialing when marked `NO_PHONE` and sends handoff alerts with 1-tap `Confirm patient OK` / `Report issue` actions in `/central`.
- **Care Operations Desk (`/central`)** — Real-time `1.5s` sync, KPI summary strip, patient roster with `Call again`, caretaker/ASHA feed, check-in log, and sticky `104 / 108` Escalation Desk.
- **Project Sanjeevani Add-On Hub (`/sanjeevani`)** — Disambiguation table, filterable showcase of all 12 power-up add-ons, interactive deterministic **Scheme Eligibility Finder**, and verified AP helpline directory.
- **Live Real-Phone Test Page (`/live-call`)** — E.164 dial form with Twilio readiness cards, real error code reporting, Telugu `.wav` preview, and live `1.4s` DTMF feedback timeline alongside the untouched `/keypad` simulator.
- **Persistent Serverless Store (`src/lib/store.ts`)** — Uses **Private Vercel Blob** (`arogyavani/state.json`, `useCache: false`, `allowOverwrite: true`) when `BLOB_READ_WRITE_TOKEN` is present so outbound calls and Twilio callbacks share state across serverless instances; falls back cleanly to Firebase Firestore or atomic local `/tmp` JSON with array caps (`100` logs/alerts, `200` patients/transfers).

### Planned Sanjeevani Power-Up Add-Ons (Roadmap — Displayed in `/sanjeevani`)

1. **15-second spoken Telugu DPDP consent receipt** (with one-call revocation via `155337`)
2. **41-test deterministic risk interceptor** (`eGFR` / `ACR` for CKD & Uddanam CKDu, `FIB-4` liver score, youth 18–39 NCD tracks, repeat `Hb` for anaemia)
3. **7-day cancer biopsy SLA clock + HPV school/PHC reminders**
4. **Mandal outbreak, heat-stress & TB household contact radar**
5. **Zero-leak AP scheme benefit stacker** (automated desk checklist for Vay Vandana 70+, Aarogya Aasara, Nikshay Poshan, NTR Bharosa)
6. **Generic-first medicine shield** (`e-Aushadhi` → `316` Jan Aushadhi Kendras → `18` GMC AMRIT pharmacies)
7. **48-hour post-discharge proof-of-care & OOP anti-fraud call**
8. **90-day earned refill packs** for controlled chronic patients
9. **Offline-first tribal Agency pack** across 7 ITDAs & 111 Birth Waiting Homes (Koya/Savara/Lambadi prompts)
10. **Top-10 daily ASHA action list + PHQ-2 → Tele-MANAS `14416` mental health handoff**

---

## Pre-Generated Telugu Voice Prompts (`public/audio/`)

Generated once using **Gemini 3.8 Flash TTS** (`gemini-3.8-flash-tts`, `npm run audio:generate`) — `4.4 MB` total, played locally in `/keypad` and `/`, and served via Twilio `<Play>` on HTTPS deployments:

| File | Size | Purpose |
| :--- | ---: | :--- |
| `daily_medicine.wav` | `769 KB` | Morning & night pill adherence check-in |
| `post_discharge.wav` | `932 KB` | Post-surgery recovery & side-effect check-in |
| `long_term_cancer.wav` | `923 KB` | Post-chemotherapy fever, chills & vomiting watch |
| `confirm_critical.wav` | `362 KB` | 2-step safety confirmation (`1` = connect, `2` = cancel) |
| `helpline_bridge.wav` | `354 KB` | Warm-transfer message before `<Dial>` to `104 / 108` |
| `cancel_false_alarm.wav` | `224 KB` | Polite cancellation confirmation after pressing `2` |
| `normal_ok.wav` | `326 KB` | Reassurance message when patient presses `1` |
| `mild_issue.wav` | `345 KB` | Caretaker follow-up notice when patient presses `2` |
| `no_answer.wav` | `156 KB` | Retry notice when no keypad or speech reply arrives |

---

## Tech Stack

- **Framework:** Next.js 16 (App Router, Turbopack), React 19, TypeScript 5
- **Styling & Typography:** Tailwind CSS v4, `STIX Two Text` + `Noto Sans Telugu` (`next/font/google`), Lucide Icons, custom animated inline SVGs
- **Validation:** Zod 4 on every API route
- **AI & Voice:** `@google/genai` — Gemini 2.5 Flash (structured JSON symptom triage) & Gemini 3.8 Flash TTS (`scripts/generate-telugu-audio.mjs`), plus optional Sarvam AI (`bulbul:v2`) and Web Speech API fallbacks
- **Telephony:** Twilio SDK (`<Play>`, `<Gather>`, `<Dial>`, signature validation) + built-in `/keypad` simulator
- **Database:** Private **Vercel Blob** (`@vercel/blob`) in production, with Firebase Firestore and atomic local `/tmp` JSON fallbacks
- **Testing:** Node built-in test runner (`node:test`) with `jiti`

---

## Project Structure

```text
Hackathon/
├── ArogyaVani_Innovision_AP_2026.pptx    # Pitch deck
├── docs/screenshots/                      # Fresh 1440×900 README screenshots
├── README.md
└── patient-care-automation/
    ├── scripts/
    │   └── generate-telugu-audio.mjs      # Generates 9 Telugu WAV files via Gemini TTS
    ├── public/
    │   ├── audio/                         # 9 pre-generated Telugu WAV prompts (4.4 MB)
    │   └── images/                        # 7 documentary Andhra Pradesh editorial images
    ├── src/
    │   ├── app/
    │   │   ├── page.tsx                   # Overview, bubble collage, CareX loop & care tiers
    │   │   ├── sanjeevani/page.tsx        # Sanjeevani hub, disambiguation & scheme finder
    │   │   ├── hospital/page.tsx          # CareX discharge intake demo
    │   │   ├── keypad/page.tsx            # 2G keypad handset simulator
    │   │   ├── live-call/page.tsx         # Real-phone Twilio test & live callback monitor
    │   │   ├── central/page.tsx           # Care operations desk & 104/108 panel
    │   │   └── api/
    │   │       ├── hospital-entry/route.ts
    │   │       ├── trigger-checkin/route.ts
    │   │       ├── live-call/route.ts
    │   │       ├── handle-key/route.ts
    │   │       └── state/route.ts
    │   ├── components/                    # CareBubbleCollage, CheckInPreview, MedicalSvgs, etc.
    │   ├── data/
    │   │   ├── protocols.json             # Telugu prompts, days & critical keywords
    │   │   └── sanjeevani.ts              # 12 add-ons, AP schemes, disambiguation & helplines
    │   └── lib/
    │       ├── audio.ts                   # Prompt-to-local WAV resolution
    │       ├── gemini.ts                  # Negation-aware rules + Gemini 2.5 Flash triage
    │       ├── store.ts                   # Vercel Blob + Firestore + atomic local JSON store
    │       ├── telecom.ts                 # Twilio Play/Gather/Dial, XML escape & sig check
    │       └── types.ts
    └── tests/
        └── patient-care.test.mjs          # 15 unit & end-to-end API route tests
```

---

## Quick Start

```bash
cd patient-care-automation
cp .env.example .env.local
npm install
npm run dev
```

Open **`http://localhost:3000`** — works out of the box in simulator mode with real pre-generated Telugu `.wav` playback (no Twilio keys required to demo on a laptop).

### Environment Variables (`.env.local`)

| Variable | Required? | Purpose |
| :--- | :--- | :--- |
| `GEMINI_API_KEY` | Recommended | Live spoken Telugu triage (`gemini-2.5-flash`) & regenerating audio (`npm run audio:generate`) |
| `TWILIO_ACCOUNT_SID` | For real phone calls | Twilio Account SID |
| `TWILIO_AUTH_TOKEN` | For real phone calls | Twilio Auth Token (also enables webhook signature verification) |
| `TWILIO_PHONE_NUMBER` | For real phone calls | Your Twilio sender number (E.164 format, e.g., `+1XXXXXXXXXX`) |
| `HELPLINE_PHONE` | For live warm transfer | **Verified teammate test phone** (never use real `104`/`108` during testing) |
| `BLOB_READ_WRITE_TOKEN` | Auto-injected on Vercel | Private Vercel Blob store (`arogyavani-state`) for shared serverless persistence across `/api/live-call` and Twilio `/api/handle-key` |
| `NEXT_PUBLIC_APP_URL` | Optional on Vercel | Public HTTPS URL for local tunnels (`cloudflared`/`ngrok`); on Vercel, auto-falls back to `VERCEL_PROJECT_PRODUCTION_URL` |
| `NEXT_PUBLIC_FIREBASE_CONFIG` | Optional fallback | Single-line Firebase config JSON if using Firestore instead of Vercel Blob |
| `SARVAM_API_KEY` | Optional (skip) | Only needed if you want dynamic TTS instead of local `.wav` files |

### Regenerating Telugu Audio Prompts

```bash
npm run audio:generate -- --dry-run   # preview files & model without calling API
npm run audio:generate                # generate all 9 WAV files using GEMINI_API_KEY
```

---

## Verification & Testing

```bash
cd patient-care-automation
npm test              # 15/15 unit & API integration tests (triage, negation, Twilio Play/Dial, sig check, caps)
npm run lint          # ESLint (0 errors, 0 warnings)
npx tsc --noEmit      # TypeScript strict check (0 errors)
npm run build         # Next.js 16 production build across all 6 pages & 5 API routes
```

---

## Key Andhra Pradesh Public Helplines (Reference)

| Number | Service | Notes |
| :--- | :--- | :--- |
| **`155337`** | Project Sanjeevani (Tata DiNC) | Mon–Sat, 9 AM–4 PM · `hmfw.ap.gov.in` |
| **`108`** | Emergency Ambulance (ALS / BLS) | 24×7 toll-free |
| **`104`** | Health Info & Dr. NTR Vaidya Seva | 24×7 toll-free · `drntrvaidyaseva.ap.gov.in` |
| **`102`** | Thalli Bidda Express | Free post-delivery mother & newborn drop-back |
| **`14416`** | Tele-MANAS Mental Health | 24×7 toll-free · `telemanas.mohfw.gov.in` |
| **`14555`** | Ayushman Bharat PM-JAY & Vay Vandana (70+) | `beneficiary.nha.gov.in` |
| **`1800-11-6666`** | TB Sampark (NTEP / Ni-kshay) | `nikshay.in` |

> **Safety & Privacy Note:** This repository is a **hackathon demonstration prototype** using fictional patient data. Before any real-patient deployment, add staff authentication, strict Firestore security rules (with `firebase-admin`), DLT-compliant Indian telephony (e.g., Exotel/Ozonetel/Knowlarity), paid zero-training AI tiers, and formal DPDP consent handling.

---

## Pitch Deck

- [ArogyaVani_Innovision_AP_2026.pptx](./ArogyaVani_Innovision_AP_2026.pptx)
