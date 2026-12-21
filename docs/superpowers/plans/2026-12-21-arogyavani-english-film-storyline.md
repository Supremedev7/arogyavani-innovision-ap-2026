# ArogyaVani — English Explainer Film Storyline & Visual Spec

**Format:** `1920 × 1080` · `60fps` (or fast `30fps` export) · **Length:** `96 seconds` (`8` crisp chapters) · **Language:** **100% English** (voiceover + clean editorial captions)
**Engine:** Remotion 4 + `@remotion/three` (optional `sculta-3d` `.glb` precision handset mesh if installed, otherwise parametric beveled Three.js geometry)
**Style Rule:** **Swiss / Braun / Apple clinical clarity.** Flat architectural surfaces, crisp hairlines, generous whitespace, real UI frames, honest data graphs. **ZERO glows, ZERO neon, ZERO full-screen gradients, ZERO floating blur blobs, ZERO emoji.**

---

## Locked Color Palette (Flat, High-Contrast, Zero Gradients)

| Role | Name | Hex | Where It Appears |
| :--- | :--- | :--- | :--- |
| **Canvas (Light)** | Warm Paper | `#F7F6F2` | Primary video canvas for story, surveys, graphs, UI assembly |
| **Canvas (Surface)** | Pure Chalk | `#FFFFFF` | Cards, chart plots, UI frame mounts |
| **Canvas (Dark Beat)** | Slate Charcoal | `#111819` | Only 2 high-impact beats (The 2G Handset Call & Finale URL) — solid flat fill, no gradient |
| **Primary Ink** | Deep Ink | `#0D1F22` | Headlines, hero numbers, axis labels |
| **Secondary Ink** | Slate Muted | `#4A5F62` | Subheads, captions, citations, subtle tick labels |
| **Hairline / Grid** | Stone Rule | `#D9DDD9` | Table rules, chart gridlines, card borders (`1px`) |
| **Single Brand Accent** | Clinical Teal | `#0B6E72` | Active bars, primary buttons, live loop strokes, caption underline |
| **Safe / Resolved** | Forest Green | `#1A6B45` | `Key 1` (Normal), confirmed follow-up gain, `₹0` rule-handled slice |
| **Caution / Follow-Up** | Burnt Ochre | `#9A5B13` | `Key 2` (Mild / Missed Dose), `G.O. 185` unbudgeted AI compute note |
| **Emergency Only** | Surgical Crimson | `#9E1B32` | Strictly `Key 3 → 1` confirmed emergency bridge to `104 / 108` |

> **Typography:** `STIX Two Text` (editorial headlines & thesis statements) + `Inter` (UI labels, graphs, axis ticks, captions, `tabular-nums` counters). Tight tracking (`-0.03em` display, `0` body), sharp left-aligned Swiss grids (`120px` outer safe margins).

---

## Complete Beat-by-Beat Storyline (96 Seconds · 100% English)

### Beat 1 — The Quiet Gap (`0:00 – 0:12`)
- **Canvas:** Flat `#F7F6F2` (Warm Paper). Single `1px` top hairline rule draws left → right.
- **Visual:** Editorial typography builds line by line (masked baseline rise, `ease-out`). Minimalist flat **SVG pulse line** runs straight, then fractures into a dashed gap labeled `Hospital Discharge` ── `?` ── `Home Recovery`.
- **On-Screen Title:**
  - `0:01` — *"Care doesn't end at discharge."*
  - `0:06` — *"For millions, follow-up does."*
- **English Voiceover / Caption:**
  > *"When a patient leaves the hospital, recovery begins at home. Yet between discharge and the next clinic visit, most follow-up simply disappears."*

---

### Beat 2 — Real Field Data & The Access Gap (`0:12 – 0:25`)
- **Canvas:** Flat `#F7F6F2`. Clean 2-column Swiss layout with **thin `1px` borders** (zero shadows, zero glow).
- **Source Tag (top-right, `14px` muted):** `SOURCE: AP Public Health Briefings (Dec 2026)`
- **Visual:**
  - Left column: Single hero counter rolls cleanly to **`80 Lakh`** (*"Andhra Pradesh residents estimated with severe chronic illness"*), with a quiet sub-row: **`2.86 Cr`** adults screened under NCD 4.0 across **`11,873`** Ayushman Arogya Mandirs.
  - Right column: Clean horizontal **SVG Survey Bar Chart** — *Visakhapatnam Tribal Agency Field Study (2024–26, n = 150)*:
    - Empanelled hospitals in Agency mandals: **`0 of 72`** (crimson tick `0%`)
    - Active linked scheme card: **`34%`** (slate bar)
    - Paid partial / full out-of-pocket: **`61%`** (ochre bar)
  - Clean kicker rule appears below: *"Smartphone apps miss basic 2G keypad phones — and patients with no phone at all."*
- **English Voiceover / Caption:**
  > *"In Andhra Pradesh, roughly eighty lakh residents manage severe chronic conditions. A Visakhapatnam tribal Agency survey found zero of seventy-two empanelled hospitals inside Agency mandals — and sixty-one percent of patients still paying out of pocket. Apps and portals can't close that gap when households use basic keypad phones."*

---

### Beat 3 — Enter Project Sanjeevani (`0:25 – 0:38`)
- **Canvas:** Flat `#FFFFFF` crisp architectural sheet separated by `#D9DDD9` hairlines.
- **Visual:**
  - **First 5 seconds — 3-Column Disambiguation Strip:** Highlights **`Project Sanjeevani (CareX)`** in solid `#0B6E72` ink underline while `eSanjeevani` (*national telemedicine*) and `Bala Sanjeevani` (*Anganwadi nutrition*) sit calmly muted at `45%` opacity.
  - **Next 8 seconds — Clean SVG → 3D Scale Grid + `G.O. No. 185` Chart:**
    - Top strip of 4 crisp hairline KPI cells: **`1,800` PHCs & UPHCs** · **`28` Districts** · **`60` Unified Portals** · **`41` Free Village Tests**.
    - Bottom flat vertical bar chart: **Project Sanjeevani 5-Year Outlay (`G.O. No. 185`, Dec 2026)** — `₹371 Cr` (original PHC-only) → `₹415.36 Cr` (core statewide) → `₹433.35 Cr` (with `₹17.99 Cr` secondary HMIS). An ochre annotation rule points cleanly beside the bar: **`Excludes variable AI / LLM / cloud compute`**.
- **English Voiceover / Caption:**
  > *"Project Sanjeevani is unifying sixty health portals and forty-one free village tests across eighteen hundred clinics in twenty-eight districts. But its 433-crore budget excludes ongoing AI and cloud compute — which means any follow-up layer has to stay radically efficient."*

---

### Beat 4 — ArogyaVani: Assembling Our Exact UI in 3D (`0:38 – 0:51`)
- **Canvas:** Flat `#F7F6F2` with crisp isometric `1px` architectural grid (faded to `30%` opacity).
- **Visual (Hero 3D Keynote Moment):**
  - Inside `<ThreeCanvas>` (studio matte lighting, zero bloom/glow), our **exact real UI screenshots** mount on ultra-thin matte white aluminum frames (`docs/screenshots/03-carex-intake.png`, `04-voice-line.png`, `05-operations-desk.png`, `02-sanjeevani-hub.png`).
  - Frames float in exploded Z-depth, rotate smoothly `14° → 0°` into crisp isometric alignment, connected by straight `1.5px` SVG leader lines:
    1. **`CareX Intake`** (*Discharge record enters downstream — no extra portal*)
    2. **`Voice Call Engine`** (*Automatic scheduled check-ins*)
    3. **`Operations Desk`** (*Live status, caretaker handoffs & 104/108 transfer*)
  - Snaps cleanly together on the final second with one crisp horizontal lock-in line.
- **English Voiceover / Caption:**
  > *"ArogyaVani plugs directly downstream of Sanjeevani CareX. No new patient apps. No passwords. Every discharge automatically triggers a scheduled voice check-in, a caretaker handoff, and a live operations feed."*

---

### Beat 5 — Inside One Automated Check-In Call (`0:51 – 1:05`)
- **Canvas:** Switches sharply (clean horizontal wipe, `0.35s`) to flat **`#111819` (Slate Charcoal)**.
- **Visual:**
  - Left side: Precision **3D matte anodized 2G keypad handset** (generated via `sculta-3d` `.glb` or beveled Three.js mesh — zero neon glow, soft key rim light). Screen shows flat chalk display: `Incoming Call · Health Desk`.
  - Right side: Clean crisp typographic call script in English:
    - Prompt card: *"Have you taken your morning and night medicines on time?"*
    - **`Key 1`** — *Taken / Feeling fine* → Forest Green `#1A6B45` confirmation rule (`Caretaker notified: Stable`)
    - **`Key 2`** — *Missed dose / Mild issue* → Burnt Ochre `#9A5B13` confirmation rule (`Follow-up scheduled + family alert`)
    - **`No Phone?`** — Clean hairline detour arrow → **`Caretaker & ASHA/ANM 1-Tap Check`**
  - On screen, physical `Key 1` depresses cleanly `1.5mm` in 3D → green card slides straight into miniature `05-operations-desk.png` preview.
- **English Voiceover / Caption:**
  > *"Patients answer on any ordinary keypad phone in their own language. Press one for okay. Press two for a missed dose or mild issue. And if a household has no phone at all, the alert routes straight to their caretaker and local ASHA worker."*

---

### Beat 6 — Two-Step Emergency Safety (`1:05 – 1:17`)
- **Canvas:** Flat `#F7F6F2` (crisp wipe back to light paper).
- **Visual:** Clean horizontal SVG decision-tree diagram (sharp right-angle architectural connectors, zero clutter):
  - Input: **`Key 3`** or spoken symptom → passes through **Negation Safety Check** box:
    - `"No fever"` ── `×` **Not escalated** (`Muted Slate`)
    - `"Chills & high fever"` ── `→` **2-Step Confirmation** (`Press 1 to confirm · Press 2 to cancel`)
  - Splits into 2 equal flat cards:
    - **Top (`3 → 2`):** `False Alarm Cancelled` (`#1A6B45` green check — helpline never tied up)
    - **Bottom (`3 → 1`):** `Confirmed Emergency` (`#9E1B32` crimson bar — bridges warm transfer with diagnosis & medicine list to **`104 / 108` Escalation Desk**)
- **English Voiceover / Caption:**
  > *"Urgent replies never trigger blind panic. A negation guard filters phrases like 'no fever,' and a two-step check lets callers cancel accidental presses — while confirmed emergencies transfer straight to 104 or 108 with full diagnosis context."*

---

### Beat 7 — Verified Scale & Simulated Cost Efficiency (`1:17 – 1:30`)
- **Canvas:** Flat `#FFFFFF` crisp data-sheet spread (`1px` center divider).
- **Visual:** Two strictly labeled, side-by-side animated SVG graphs:
  - **LEFT — `AP PUBLIC DATA · DEC 2026`**
    - **FY 2026–27 Health Budget (`₹19,306 Cr`)** — clean horizontal bars: Med Edu `₹9,381 Cr`, Health & FW `₹5,352 Cr`, Public Health `₹2,583 Cr`, Secondary `₹1,549 Cr`, AYUSH `₹385 Cr`.
    - Compact slope note below: **Internal Pilot Self-Review** (*awaiting independent audit*): Diabetes follow-up `44.9% → 60.53%` (`+15.63 pp`).
  - **RIGHT — `ILLUSTRATIVE SIMULATION (10,000-PATIENT MODEL)`**
    - **3-Layer Cost Funnel:**
      1. `LLM on Every Call` — Full bar `100%` (muted gray baseline)
      2. `ArogyaVani Rules + Pre-Recorded Voice` — **`~90%` handled with zero LLM/TTS tokens** (`#1A6B45` solid bar)
      3. `Exception-Only AI Triage` — **`~10%` free-form speech calls** (`#0B6E72` accent bar)
    - Single clean takeaway below: **`100%`** *of no-phone patients routed to a human check-in.*
- **English Voiceover / Caption:**
  > *"Running live AI on every call would break public health budgets. By using rules and pre-recorded voice for routine replies, our illustrative model shifts roughly ninety percent of check-ins off live AI — reserving compute only for open-ended symptoms."*

---

### Beat 8 — Clean Finale (`1:30 – 1:36`)
- **Canvas:** Solid flat `#111819` (Slate Charcoal).
- **Visual:** Center-aligned Swiss lockup. Single crisp `arogyavani` ECG hairline mark draws once, followed by:
  - **`arogyavani`**
  - *Closed-loop voice follow-up for Project Sanjeevani*
  - Thin rule + monospace URL: **`arogyavani-innovision-ap-2026.vercel.app/live-call`**
  - Subtle bottom line (`13px`, muted): `Innovision AP 2026 · Team SwarnaCare · Hackathon prototype using fictional patient records`
- **English Voiceover / Caption:**
  > *"ArogyaVani. Live today. Built for every patient Sanjeevani reaches."*

---

## Tooling Decision: `sculta-3d` vs Native Three.js
- **What `sculta-3d` is:** A pure-Rust headless 3D modeling engine that emits watertight `.glb` CAD-style parts for Three.js/R3F. Neither `sculta-3d` nor Sculptra is currently installed in this workspace.
- **Recommended path (zero extra install lag):**
  - Build the **matte anodized 2G handset** and **aluminum UI frames** procedurally using beveled `RoundedBox` geometry + crisp canvas screen textures inside `@remotion/three` (takes minutes, 100% parametric and driven by `useCurrentFrame()`).
  - If you specifically want a CAD-machined `.glb` handset exported via `sculta-3d` (or AI-generated mesh via the **Tripo 3D** Marketplace plugin), we can drop the `.glb` straight into `Handset3D.tsx` without changing any scene or animation timing.

---

## Implementation Plan (When You Approve the Storyline)
1. Scaffold isolated `arogyavani-explainer/` via `npx create-video@latest --yes --blank --no-tailwind arogyavani-explainer`.
2. Copy `docs/screenshots/*.png` (5 real UI frames) + `hero-sanjeevani.jpg` into `arogyavani-explainer/public/`.
3. Generate optional **clean English narrator voiceover** (`vo_beat1.wav` .. `vo_beat8.wav`) via Gemini TTS (`Kore` or `Charon` voice — warm documentary tone) OR ship captions-only first for silent hackathon booths.
4. Implement the 8 scene components with flat Swiss styling, `STIX Two Text` + `Inter`, zero CSS transitions/animations (100% `useCurrentFrame()`), zero glows, zero gradients.
5. Open **Remotion Studio** so you can scrub every frame and steer pacing before exporting MP4.
