<div align="center">

# ArogyaVani

### Trilingual Voice-First Patient Follow-Up & Escalation Prototype for Andhra Pradesh's Project Sanjeevani

**No patient apps. No passwords. No typing. Just a Telugu, Hindi, or English phone call — from basic 2G keypads to live Gemini voice AI.**

Built for **Innovision AP 2026** (*AI for Smarter Governance, Healthcare & Education*) by **Team SwarnaCare**.

[![Next.js 16.5.1](https://img.shields.io/badge/Next.js-16.5.1-063f46?style=flat-square&logo=next.js&logoColor=white)](https://nextjs.org/)
[![React 19.3.1](https://img.shields.io/badge/React-19.3.1-0b6e72?style=flat-square&logo=react&logoColor=white)](https://react.dev/)
[![TypeScript 5](https://img.shields.io/badge/TypeScript-5-0b6e72?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Gemini 2.5 Flash](https://img.shields.io/badge/Gemini-2.5%20Flash%20%2B%20TTS-10a39a?style=flat-square)](https://aistudio.google.com/)
[![Twilio Voice 6.4.0](https://img.shields.io/badge/Twilio-Voice%206.4.0-063f46?style=flat-square&logo=twilio&logoColor=white)](https://www.twilio.com/)
[![Live on Vercel](https://img.shields.io/badge/Live-Vercel%20Production-063f46?style=flat-square&logo=vercel&logoColor=white)](https://arogyavani-innovision-ap-2026.vercel.app)
[![Tests](https://img.shields.io/badge/Tests-22%2F22%20Passing-115e38?style=flat-square)](#verification--testing)

**[Live App](https://arogyavani-innovision-ap-2026.vercel.app)** · **[Calls Demo](/demos)** · **[Live Twilio Call Test](/live-call)** · **[Operations & Blueprint](/central)** · [Explainer Video (1080p)](./docs/video/arogyavani-explainer-1080p30.mp4) · [Setup Guide](#-quick-start)

</div>

---

## Navigation & Core Pages

The main navbar exposes **exactly 4 streamlined destinations** (additional legacy routes remain live directly for reference without cluttering navigation):

| Navbar Item | Route | What It Does |
| :--- | :--- | :--- |
| **Overview** | `/` | Focused product overview showing **only what is live**, Linear/Stripe/Vercel-style animated signal pipeline SVGs, and a live **Telugu / Hindi / English** WAV clip previewer. |
| **Calls Demo** | `/demos` | Four interactive mobile simulations: **Elder Keypad** (2G, prefilled intake form), **Chronic / Surgery** (Touch phone + Gemini extraction, prefilled intake form), **45-Day Check** (Touch phone + Gemini extraction), and **Call AI Agent** (Lock / Control Center / Home 1 & 2 → Dialer → Live Gemini Health Agent). |
| **Live Call** | `/live-call` | Production Twilio test console showing readiness cards (`Twilio Voice`, `HTTPS Webhook`, `28 WAV prompts`, `State storage`), trilingual audio previews, E.164 verified-phone dialer, live Twilio debugger error polling, and `1.4s` keypad feedback timeline. |
| **Operations** | `/central` | Live operations desk polling every `1.5s` (patient roster, caretaker/ASHA updates, voice-extracted symptoms & medications, sticky `104 / 108` escalation desk) **plus** the interactive animated **5-phase Architecture Blueprint**, **grounded financials**, **exact tech stack**, **Project Sanjeevani alignment**, and **time/energy/HR savings**. |

*Secondary routes still accessible directly (unlinked from the main navbar):* `/hospital`, `/keypad`, and `/sanjeevani`.

---

## What Problem Does This Solve?

Recovery happens at home — not inside the hospital. Follow-up breaks down because elderly and rural patients rely on basic keypad phones (or share no personal phone at all), warning signs appear between visits, and running an LLM on every routine call is too expensive for public health budgets.

| Challenge | How **ArogyaVani** Solves It |
| :--- | :--- |
| Seniors use **basic 2G keypad phones** or have **no phone** | Calls in **Telugu (`1`), Hindi (`2`), or English (`3`)** with simple `1 / 2 / 3` keypad replies. `NO_PHONE` records route directly to family caretakers and ASHA/ANM workers. |
| Warning signs appear **between clinic visits** | Automated scheduled checks track daily medicines, post-surgery recovery, post-chemo side effects, and 45-day preventive wellness. |
| **High AI cost** if LLMs run on every call | **Rules-First, Cached Voice, Exception-Only AI**: `28` pre-generated RIFF/WAVE prompts handle routine keypad calls at **₹0 runtime AI cost**; **Gemini 2.5 Flash** runs only on open-ended voice extraction. |

> **Positioning:** ArogyaVani is a **downstream extension** for **Andhra Pradesh's Project Sanjeevani (CareX / Tata DiNC)**. Patient discharge records originate inside CareX; ArogyaVani turns passive records into automated voice outreach and syncs every outcome back to Operations.

---

## High-Level Architecture (5 Animated Phases)

Visualized interactively inside **`/central`** (`SystemArchitectureBlueprint.tsx`) with click-to-inspect nodes and auto-play progression:

```mermaid
flowchart LR
    P1["1. Intake Trigger<br/>POST /api/hospital-entry<br/>(Zod + NO_PHONE check)"]
    P2["2. Outbound Call<br/>POST /api/twiml/checkin<br/>(lang_menu.wav · 1 TE / 2 HI / 3 EN)"]
    P3["3. Patient Input<br/>2G DTMF (1/2/3)<br/>or Touch Mic (MediaRecorder)"]
    P4["4. Triage & AI<br/>Rules (₹0 AI) or<br/>Gemini 2.5 Flash JSON"]
    P5["5. Sync & Escalate<br/>Vercel Blob → /central<br/>2-Step 104/108 Transfer"]

    P1 --> P2 --> P3 --> P4 --> P5
```

### Safe 2-Step Emergency Escalation (`3 → 1` / `3 → 2`)

```mermaid
sequenceDiagram
    participant P as Patient Handset
    participant T as Twilio Webhook (/api/handle-key)
    participant AI as Rules + Gemini 2.5 Flash
    participant D as Operations Desk & 104/108

    T->>P: Play lang_menu.wav (1 TE · 2 HI · 3 EN)
    P->>T: Press 1, 2, or 3 (language)
    T->>P: Play localized track prompt WAV
    P->>T: Press 3 or report critical symptom
    T->>AI: Negation-aware check ("no fever" ≠ CRITICAL)
    AI-->>T: CRITICAL (stores pending_symptom)
    T->>P: Play confirm_critical.wav (?step=confirm)
    alt False alarm (press 2)
        P->>T: Digits = 2
        T->>P: Play cancel_false_alarm.wav
        T->>D: Log FALSE_ALARM_CANCELLED
    else Confirmed urgent (press 1)
        P->>T: Digits = 1
        T->>P: Play helpline_bridge.wav + optional <Dial>
        T->>D: Create ACTIVE_TRANSFER + RED alert
    end
```

### Twilio Webhook & Trial-Account Hardening

Live real-phone calls were validated end to end on Vercel production with the following safeguards:
- Uses **`url:` webhook** (`POST /api/twiml/checkin`) instead of inline `twiml:` (required for Twilio trial accounts).
- Supports **`X-Twilio-Webhooks-Signature-Settings`** (`HMAC_SHA1` and `HMAC_SHA256` via `twilio@6.4.0`).
- Verifies unsigned Twilio Voice outbound webhooks strictly when **`X-Twilio-Signature` is absent** by matching `AccountSid === TWILIO_ACCOUNT_SID` plus the active 128-bit `twilio_call_sid` (forged signatures **always** return `403`; `twilio_call_sid` is redacted from public `/api/state` payloads).
- Serves **28 clean RIFF/WAVE files** (`fmt ` + `data` chunks only, trailing `C2PA` metadata stripped) with explicit `Content-Type: audio/wav` headers in `next.config.ts`.

---

## Mobile Simulations (`/demos`)

Built for maximum realism with clean separation between device glass and external demo controls:

- **2G Elder Keypad (`ElderKeypadPhone.tsx`):** Clean graphite keypad phone with backlit LCD, DTMF tones, real trilingual WAV playback (`1 TE · 2 HI · 3 EN`), and a **prefilled editable intake form** right beside the handset (`Enroll & Ring Handset` dispatches straight to `/api/hospital-entry`).
- **Touch OS & Call Screens (`AndroidPhoneFrame.tsx`):**
  - **OS Screens:** Lock Screen (live date/time, flashlight/camera buttons), frosted Control Center (connectivity quad, media tile, Focus pill, interactive Brightness/Volume sliders), Home Screen Page 1 (Weather + Calendar widgets, 4×4 app grid, `Search` pill, 4-icon dock), and Home Screen Page 2 (full 4×5 app grid).
  - **Dialer Screen:** Brushed metallic silver rim, dark charcoal UI (`#1a1a1c`), centered formatted number (`12 34 5678` spacing), 5-tab bar (`Favorites`, `Recents`, active green `Keypad`, `Contacts`, `Voice mail`), 3×4 circular gray keypad, bottom Add Contact / green Call / Backspace row — **zero extra chips on the dialer glass**.
  - **Calling / Ongoing Call Screen:** Blue `Calling...` → live `MM:SS` timer, white circular silhouette avatar, caller name, 3×2 outline grid (`Mute`, `Keypad`, `Reminder`, `Video call`, `Add call`, `Contacts`), bottom row with circular **`Record`** (`MediaRecorder` mic → Gemini 2.5 Flash), red **End** (syncs to Operations), and **`Speaker`**.
- **Prefilled Intake Scope:** Prefilled intake forms appear **only** on **Elder Keypad** and **Chronic / Surgery**. **45-Day Check** and **Call AI Agent** open directly into their call/OS experiences.

---

## Trilingual Pre-Generated Audio (`public/audio/` — 28 Clean WAVs)

All audio clips are 24 kHz mono 16-bit PCM RIFF/WAVE (`fmt ` + `data` only, `C2PA`-stripped) generated via `scripts/generate-audio.mjs` (supports parallel multi-key workers with auto-failover and `gemini-3.1-flash-tts-preview` fallback):

- **Shared Opening Menu (1 file):** `public/audio/lang_menu.wav` (`1` Telugu · `2` Hindi · `3` English)
- **Telugu (9 files):** `public/audio/*.wav`
- **Hindi (9 files):** `public/audio/hi/*.wav`
- **English (9 files):** `public/audio/en/*.wav`

Tracks per language: `daily_medicine`, `post_discharge`, `long_term_cancer`, `confirm_critical`, `helpline_bridge`, `cancel_false_alarm`, `normal_ok`, `mild_issue`, `no_answer`.

---

## Financials & Unit Economics (Grounded)

Displayed live on **`/central`**, clearly separating verified repo architecture from indicative public developer rates:

| Layer | Cost Basis | Notes |
| :--- | :--- | :--- |
| **Keypad Audio AI** | **₹0 / call** | All `28` TE/HI/EN WAV clips are pre-generated static assets served from CDN. |
| **Gemini 2.5 Flash** *(indicative paid tier)* | `\$0.30` / 1M input · `\$2.50` / 1M output tokens | Used **only** for touch-phone voice extraction (`~₹0.02–0.15/call` est.); Free Tier covers demos. |
| **Twilio Outbound Voice** *(demo PSTN, indicative)* | `~\$0.0496/min` (India mobile) + `~\$1.15–\$3.50/mo` sender number | Demo uses international Twilio route to India; **state-scale lever** is domestic SIP/PRI inside Tata DiNC (`155337`), contract rate TBD. |
| **Hosting & Storage** | Minimal fixed overhead | Vercel serverless hosting + private **Vercel Blob** (`arogyavani/state.json`); optional Firestore or local temp JSON fallback. |

---

## Project Sanjeevani Alignment & Operational Benefits

All Andhra Pradesh figures reflect the **December 2026** public briefings stored inside `src/data/sanjeevani.ts`:
- **`1,800`** PHCs & UPHCs in the Dec 10, 2026 statewide trial across **`28`** districts (formal launch scheduled Jan 23, 2027 in Kakinada)
- **`41`** free village blood tests connected into screening workflows
- **`60`** state and central health portals unified inside CareX
- **`5 cr`** target ABHA-linked longitudinal EHR residents

**Time, Energy & Human Resource Savings:**
- **Time:** Automated parallel calls replace repetitive manual dialing, hold times, and spreadsheet entry; structured `symptoms[]` and `medications[]` land directly on `/central`.
- **Human Resources:** Routine `Key 1` replies close automatically — nurse, ANM, ASHA, and `104/108` doctor time focuses strictly on `MILD_ISSUE`, `CRITICAL` (`3 → 1`), and `NO_PHONE` cases.
- **Energy & Travel:** Remote voice follow-up reduces unnecessary PHC trips, fuel spend, lost daily wages, and paper registers.
- **Patient Safety:** Zero app/login barrier for elders, trilingual spoken access, and 2-step confirmation before escalating to `104/108`.

**Live in Prototype vs. Planned Sanjeevani Extensions:**
- **Live today:** Trilingual 2G voice loop, Twilio real-phone webhook pipeline, Android AI voice symptom/medication extraction, no-phone caretaker & ASHA queue, 2-step `104/108` transfer desk.
- **Planned (not yet coded):** 41-test deterministic risk radar (`eGFR`, `ACR`, `FIB-4`, `Hb`), 15s spoken Telugu DPDP consent receipt, 48-hour post-discharge proof-of-care check, 90-day earned refill packs, offline tribal ITDA sync, and PHQ-2 → Tele-MANAS (`14416`) handoff.

---

## Exact Tech Stack (from `package.json`)

- **Framework & UI:** `Next.js 16.5.1` (App Router, Turbopack), `React 19.3.1`, `TypeScript 5`, `Tailwind CSS 4.3.3`, `Lucide React 1.89.0`
- **Voice & Telephony:** `twilio ^6.4.0` (TwiML webhooks, `HMAC_SHA1`/`HMAC_SHA256` validation), `28` clean RIFF/WAVE prompts, browser `MediaRecorder`
- **AI & Validation:** `@google/genai ^2.32.0` (`gemini-2.5-flash` extraction + parallel multi-key TTS generator), `zod ^4.6.7`, deterministic negation-aware rules (`TE / HI / EN`)
- **Storage:** `@vercel/blob ^2.9.0` (private shared cloud state), `firebase ^13.4.0` (optional Firestore adapter), `os.tmpdir()` local JSON fallback
- **Testing & Quality:** `node:test` (`22/22` passing) + `jiti`, `eslint ^10`, `eslint-config-next 16.5.1`

---

## Project Structure

```text
arogyavani/
├── README.md
├── docs/                                   # Screenshots, video & planning docs
└── patient-care-automation/
    ├── scripts/
    │   ├── generate-audio.mjs              # Parallel multi-key TE/HI/EN WAV generator
    │   └── generate-telugu-audio.mjs       # Legacy single-language Telugu generator
    ├── public/
    │   ├── audio/                          # 28 clean RIFF/WAVE files (menu + te/ + hi/ + en/)
    │   └── images/                         # Editorial Andhra Pradesh photography
    ├── src/
    │   ├── app/
    │   │   ├── page.tsx                    # Overview (only live features + modern SVG beams)
    │   │   ├── demos/page.tsx              # 4 mobile demos + prefilled Elder & Chronic intakes
    │   │   ├── live-call/page.tsx          # Real Twilio call test & debugger console
    │   │   ├── central/page.tsx            # Operations Desk + SystemArchitectureBlueprint
    │   │   ├── hospital/page.tsx           # Legacy CareX intake route (unlinked from nav)
    │   │   ├── keypad/page.tsx             # Legacy 2G simulator route (unlinked from nav)
    │   │   ├── sanjeevani/page.tsx         # Legacy Sanjeevani hub (unlinked from nav)
    │   │   └── api/
    │   │       ├── hospital-entry/route.ts
    │   │       ├── trigger-checkin/route.ts
    │   │       ├── live-call/route.ts      # GET readiness/diagnostics, POST outbound call
    │   │       ├── twiml/checkin/route.ts  # Twilio webhook serving trilingual <Gather>
    │   │       ├── handle-key/route.ts     # DTMF/speech triage & 2-step 104/108 transfer
    │   │       ├── voice-demo/route.ts     # MediaRecorder audio / transcript → Gemini 2.5 Flash
    │   │       └── state/route.ts          # Public redacted state polling & actions
    │   ├── components/
    │   │   ├── SiteHeader.tsx              # Strictly 4 nav items
    │   │   ├── SiteFooter.tsx
    │   │   ├── MedicalSvgs.tsx             # Brand bars, HeroSignalArchitecture & VoicePipeline SVGs
    │   │   ├── CheckInPreview.tsx          # Trilingual real WAV audio previewer
    │   │   ├── SystemArchitectureBlueprint.tsx  # Animated 5-phase diagram, financials, stack & impact
    │   │   └── phones/
    │   │       ├── AndroidPhoneFrame.tsx   # Exact Lock/Control/Home + Dark Dialer/Calling UI
    │   │       └── ElderKeypadPhone.tsx    # Clean 2G keypad handset simulator
    │   ├── data/
    │   │   ├── protocols.json              # Track prompts, schedules & keywords
    │   │   └── sanjeevani.ts               # Verified AP briefings, schemes & helplines
    │   └── lib/
    │       ├── audio.ts                    # Localized WAV paths & prompts (TE/HI/EN)
    │       ├── gemini.ts                   # Negation-aware rules + Gemini 2.5 Flash calls
    │       ├── store.ts                    # Vercel Blob + Firestore + os.tmpdir() JSON
    │       ├── telecom.ts                  # Twilio outbound, TwiML XML, webhook verification
    │       └── types.ts
    └── tests/
        └── patient-care.test.mjs           # 22 unit & E2E API integration tests
```

---

## Quick Start

```bash
cd patient-care-automation
cp .env.example .env.local
npm install
npm run dev
```

Open **`http://localhost:3000`** — works locally out of the box with all `28` pre-generated `.wav` clips and deterministic fallback (no Twilio keys needed to demo the mobile simulations).

### Environment Variables (`.env.local`)

| Variable | Required? | Purpose |
| :--- | :--- | :--- |
| `GEMINI_API_KEY` | Recommended | Live voice extraction (`gemini-2.5-flash`) & audio generation |
| `GEMINI_API_KEY_2` / `GEMINI_API_KEY_3` | Optional | Extra keys for parallel audio generation failover (`npm run audio:generate:all`) |
| `TWILIO_ACCOUNT_SID` | For real calls | Twilio Account SID |
| `TWILIO_AUTH_TOKEN` | For real calls | Twilio Auth Token (enables signature validation) |
| `TWILIO_PHONE_NUMBER` | For real calls | Verified Twilio sender number (E.164) |
| `HELPLINE_PHONE` | Optional | Verified test number for `3 → 1` `<Dial>` transfer (never use real `104`/`108` in tests) |
| `BLOB_READ_WRITE_TOKEN` | Auto on Vercel | Private Vercel Blob store for shared serverless persistence |
| `NEXT_PUBLIC_APP_URL` | Optional on Vercel | Public HTTPS base URL for local tunnels; auto-uses `VERCEL_PROJECT_PRODUCTION_URL` on Vercel |
| `NEXT_PUBLIC_FIREBASE_CONFIG` | Optional | Single-line Firebase config JSON for Firestore fallback |
| `SARVAM_API_KEY` | Optional | Optional dynamic Telugu TTS (`bulbul:v2`) |

### Regenerating Missing Audio Prompts

```bash
cd patient-care-automation
npm run audio:generate:all
```

---

## Verification & Testing

```bash
cd patient-care-automation
npx tsc --noEmit   # 0 errors
npm run lint       # 0 errors, 0 warnings
npm test           # 22/22 unit & end-to-end API tests passing
npm run build      # Next.js 16.5.1 production build (7 pages + 7 API routes)
```

---

## Andhra Pradesh Public Helplines (Reference)

| Number | Service | Notes |
| :--- | :--- | :--- |
| **`155337`** | Project Sanjeevani (Tata DiNC) | Mon–Sat, 9 AM–4 PM · `hmfw.ap.gov.in` |
| **`108`** | Emergency Ambulance (ALS / BLS) | 24×7 toll-free |
| **`104`** | Health Advice & Dr. NTR Vaidya Seva | 24×7 toll-free · `drntrvaidyaseva.ap.gov.in` |
| **`102`** | Thalli Bidda Express | Free post-delivery mother & newborn drop-back |
| **`14416`** | Tele-MANAS Mental Health | 24×7 toll-free · `telemanas.mohfw.gov.in` |

> **Safety & Privacy Note:** This repository is a **hackathon demonstration prototype** using fictional patient data. Production deployment requires staff authentication, DLT-compliant Indian domestic telephony, paid zero-training AI tiers, `firebase-admin`/secure DB rules, and formal DPDP consent records.
