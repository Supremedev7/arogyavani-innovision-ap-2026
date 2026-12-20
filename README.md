# ArogyaVani — Automated Voice-First Patient Care & Escalation System

Built for **Innovision AP 2026** (Theme: *AI for Smarter Governance, Healthcare & Education*) by **Team SwarnaCare** (Srinivasa Institute of Engineering & Technology).

## Overview
ArogyaVani automates post-hospital patient follow-up with **zero patient portals, zero app downloads, and zero typing**:
- **Hospital System Trigger (`/hospital`):** Staff log patient details, medicines, and phone status (`HAS_PHONE` / `NO_PHONE`) — or launch 1-click presets — immediately triggering automated follow-up.
- **Automated Telugu Voice Check-Ins (`/keypad`):** Places automated Telugu voice calls across **Daily Medicine**, **Post-Discharge Recovery**, and **Long-Term Cancer** tracks (`1` = Taken/Fine, `2` = Missed/Mild Discomfort, `3` = Serious Symptom, or spoken Telugu replies).
- **No-Mobile Fallback Routing:** When marked `NO_PHONE`, check-ins route automatically to the registered **Caretaker** and **Local Health Worker (ASHA/ANM)** with 1-tap `OK` / `ISSUE` confirmation.
- **Critical Escalation & Live Helpline Transfer:** Spoken/keypad critical symptoms pass Gemini triage + a 2-step Telugu safety confirmation, then warm-transfer (`<Dial>`) live to **104 / 108** with diagnosis and medicine context.
- **Connected Central Health Database (`/central`):** Real-time patient check-in log, caretaker/ASHA updates feed, and active helpline escalation desk.

## Tech Stack
- **Frontend & API:** Next.js 16 (App Router), TypeScript, Tailwind CSS, Lucide Icons, Zod
- **AI Triage:** Google Gemini 2.5 Flash (`@google/genai`, structured JSON output)
- **Telugu Voice:** Sarvam AI (`bulbul:v2` `te-IN` TTS) with automatic browser Web Speech API fallback
- **Telephony & Alerts:** Twilio SDK (`<Gather>`, `<Dial>`, SMS/WhatsApp) + built-in `/keypad` simulator
- **Database:** Firebase Firestore with automatic local `/api/state` real-time fallback

## Quick Start
```bash
cd patient-care-automation
cp .env.example .env.local
npm install
npm run dev
```
Open `http://localhost:3000` and launch `/hospital`, `/keypad`, and `/central` in side-by-side tabs.

### Verification
```bash
npm test
npm run lint
npm run build
```

## Pitch Deck
- [ArogyaVani_Innovision_AP_2026.pptx](./ArogyaVani_Innovision_AP_2026.pptx)
