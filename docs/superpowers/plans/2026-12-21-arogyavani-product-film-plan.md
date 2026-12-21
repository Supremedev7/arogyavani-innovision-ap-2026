# ArogyaVani Product Launch & Explainer Film Plan (`arogyavani-explainer/`)

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Produce a sleek, Apple/Linear-grade **110-second 1080p 60fps** animated product explainer film that (1) opens with the real Andhra Pradesh healthcare gap, surveys, and Project Sanjeevani context, (2) assembles our **exact real ArogyaVani UI screenshots in 3D space** with exploded glass layers, (3) demonstrates a live **real-audio Telugu phone conversation** with synchronized audio-reactive SVG waveforms, (4) visualizes **sourced AP health/budget graphs + clearly labeled simulated impact modeling**, and (5) closes with top-YouTuber kinetic typography, smooth transitions, and the live Vercel demo URL.

**Architecture:** Isolated sibling project `arogyavani-explainer/` built with **Remotion 4.0.536 + `@remotion/three` + `@remotion/media-utils` + `@remotion/transitions`** so zero video tooling enters the live Next.js Vercel app (`patient-care-automation/`). Reuses all **5 real 1440×900 UI screenshots** (`docs/screenshots/01–05*.png`), all **7 documentary AP portraits/scenes** (`public/images/*`), and all **9 real Telugu `.wav` prompts** (`public/audio/*`). Interactive Remotion Studio preview opens before any MP4 export.

**Tech Stack:** Remotion 4 (`remotion`, `@remotion/cli`, `@remotion/media`, `@remotion/media-utils`, `@remotion/three`, `@remotion/transitions`, `@remotion/shapes`, `@remotion/google-fonts`), React 19, Three.js + React Three Fiber (strictly driven by `useCurrentFrame()`, zero `useFrame()`), TypeScript 5.

## Global Constraints
- **Zero live-app regression:** Never modify `patient-care-automation/` while building `arogyavani-explainer/`.
- **Strict Remotion determinism:** Drive 100% of animations with `useCurrentFrame()` and `interpolate()` / `Easing.spring()` / `Easing.bezier(0.16, 1, 0.3, 1)`. Zero CSS `transition`/`animation`, zero Tailwind `animate-*`, zero R3F `useFrame()`.
- **Strict data honesty:** Every chart clearly displays a subtle source pill:
  - **`AP Public Data (Dec 2026)`** for verified state figures, budget allocations, and field surveys.
  - **`Illustrative Simulation`** for modeled pilot impact projections (never presented as audited clinical claims).
- **Design language:** Clean clinical light paper (`#f3f7f6`), deep teal ink (`#073b42`), clinical teal (`#0b6e72`), mint accent (`#10a39a`), dark glass stage (`#063f46`), surgical crimson (`#9e1b32` exclusively for confirmed emergencies). Optical frosted glass (`backdrop-filter: blur(22px)`, thin specular edges, soft ambient shadows). Zero neon/purple AI slop.
- **Typography & top-YouTuber captions:** `STIX Two Text` + `Noto Sans Telugu` (via `@remotion/google-fonts`) with clean sans fallback `Inter` for numeric chart ticks (`tabular-nums`). Word-by-word spring-masked captions with active-word subtle teal highlight pill (`#0b6e72`/14% or crisp `#10a39a` underline) — never cheesy karaoke bounce.
- **Studio-first rule:** Launch `npx remotion studio --no-open` immediately after scaffolding; export final MP4 only after user reviews every scene visually.

---

## Visual Style & Reference Moodboard

| Reference DNA | Exact Technique Borrowed for ArogyaVani Film |
| :--- | :--- |
| **Apple Keynote Product Reveals** | Exploded 3D UI layers separating along the Z-axis (base shell → real `03-carex-intake.png` → floating medicine card → scheme preview → snapping back cleanly into one sleek display frame) |
| **Linear / Stripe Launch Films** | Crisp dot-grid depth, restrained light-mode-to-deep-teal scene shifts, magnetic camera drift, hairline SVG callout connectors (`strokeDashoffset` reveal) |
| **Vox / Ali Abdaal Data Storytelling** | Clean horizontal/vertical SVG bar charts drawing sequentially, animated counter roll-ups, single-metric spotlight moments with dimmed context bars |
| **Top YouTuber Captioning** | Short 3–5 word rhythmic lines, active word lift/pill (`opacity: 0.48 → 1`, subtle `scale: 0.96 → 1`), crisp bilingual Telugu + English transcript card during the live phone call |

---

## Verified Data & Survey Table (Used in Video Graphs)

### A. Real Andhra Pradesh Public Data & Field Surveys (`AP Public Data · Dec 2026`)
| Metric | Exact Figure | Scene | Visual Treatment |
| :--- | :--- | :--- | :--- |
| Residents living with severe chronic illness (CM statement) | `~80 lakh` | Scene 1 | Bold kinetic counter callout |
| Visakhapatnam tribal Agency field survey (2024–26, n=150) | `0 / 72` empanelled hospitals in Agency mandals; **`34%`** active card; **`61%`** paid OOP | Scene 1 | 3-bar SVG survey card with honest citation |
| AP FY 2026–27 Medical & Health budget (gross) | **`₹19,306 cr`** (`5.81%` of state budget) — Med Edu `₹9,381`, Health & FW `₹5,352`, Public Health `₹2,583`, Secondary `₹1,549`, AYUSH `₹385` | Scene 2 & 6 | Animated horizontal SVG breakdown chart |
| Project Sanjeevani 5-yr funding (`G.O. No. 185`, Dec 2026) | **`₹371 cr` → `₹415.36 cr`** core (`+12%`) + **`₹17.99 cr`** HMIS = **`₹433.35 cr`** *(excludes variable AI/LLM/API compute)* | Scene 2 | Morphing stacked comparison bar + callout warning |
| Project Sanjeevani trial scale (Dec 2026) | `1,800` PHCs/UPHCs · `28` districts · `60` unified portals (`29` state + `31` central) · `41` free village blood tests · `5.10 cr` ABHA IDs | Scene 2 | 3D orbital CareX hub with orbiting node chips |
| NCD 4.0 screened adults | `2.86 crore` screened (`11,873` operational AAMs) | Scene 1 | Context strip behind problem hook |
| Internal pilot follow-up gain (self-review, *awaiting independent audit*) | Diabetes follow-up `44.9% → 60.53%` (`+15.63 pp`) — *labeled clearly as internal state review* | Scene 6 | Clean before/after slope line chart |
| Dr. NTR Vaidya Seva budget / arrears (Apr 2026) | `₹4,000 cr` FY26–27 budget · `₹3,746.68 cr` disclosed arrears | Scene 6 | Compact context chip supporting 48h anti-fraud vision |
| Disambiguation (3 "Sanjeevani" programmes) | `Project Sanjeevani` (EHR/CareX) vs `eSanjeevani` (`3.17 cr+` teleconsults) vs `Bala Sanjeevani` (`55,607` AWCs) | Scene 2 | Clean 3-column translucent glass strip |

### B. Clearly Labeled Illustrative Model (`Illustrative Simulation · 10,000 Discharged Patients / Month`)
*Every frame displaying these explicitly renders a small badge: `Illustrative simulation — not audited clinical data`.*
| Modeled Comparison | Baseline (LLM on every call) | ArogyaVani (Rules + Cached WAV) | Graphic |
| :--- | ---: | ---: | :--- |
| Routine calls handled with `₹0` LLM/TTS tokens | `0%` | **`~90%`** (keypad `1/2/3` + 9 cached WAVs) | 3-layer animated SVG funnel |
| Simulated relative AI token/TTS cost | `100%` | **`~10%`** (exception-only free-form speech) | Shrinking morph bar (`-90%` *simulated*) |
| False emergency transfers prevented | Unconfirmed `Key 3` dials straight through | **2-step `3 → 2` cancel guard** | Split flow comparison graph |
| Unreachable no-phone seniors covered | Dropped silently | **100% routed to Caretaker + ASHA/ANM** | Coverage progress ring |

---

## Complete 110-Second Storyboard (1920×1080 · 60fps · `6,600` Frames)

| # | Scene Component | Time | Frames | Core Visuals (Exact UI in 3D + SVGs + Graphs) | Audio / Sound |
| :--- | :--- | :--- | ---: | :--- | :--- |
| **1** | `Scene1ProblemAndSurvey` | `0:00–0:18` | `0–1080` | **Hook:** Dark-to-light aperture opening on `hero-sanjeevani.jpg` framed inside a frosted pill. Kinetic headline: *"Recovery happens at home — not in the hospital."* Slides into **3 real AP problem cards**: `80 lakh` chronic residents, **Visakhapatnam Agency Survey** (`34%` active card / `61%` OOP / `0 of 72` Agency hospitals), and the 2G keypad gap (`no app, no smartphone`). | Soft heartbeat sub-pulse + subtle tick on survey bars |
| **2** | `Scene2SanjeevaniContext` | `0:18–0:36` | `1080–2160` | **Why Sanjeevani Matters:** Clean **3-card disambiguation** (`Project Sanjeevani` spotlighted, `eSanjeevani` & `Bala Sanjeevani` subtle). Transitions into a **3D `<ThreeCanvas>` CareX Orbit Hub** pulling `60` glass nodes (`29 state + 31 central`) into `1` ring (`1,800 PHCs`, `41 tests`, `155337`). Ends on animated SVG **`G.O. No. 185` (`₹433.35 cr`)** highlighting *"AI/LLM/cloud compute excluded — that's why cost control wins."* | Subtle digital chime + airy swoosh |
| **3** | `Scene3UiAssembly3D` | `0:36–0:54` | `2160–3240` | **Exact UI Assembled in 3D (Keynote Moment!):** Tilted perspective 3D stage where our **actual screenshots** (`01-overview.png`, `03-carex-intake.png`, `04-voice-line.png`, `05-operations-desk.png`) fly in as separated frosted-glass planes along `Z`, linked by crisp SVG leader lines (*CareX Intake → 2G Handset → Live Desk*), then **snap neatly into one cohesive product system** with glass cursor click highlight! | Crisp magnetic click foley + rhythmic riser |
| **4** | `Scene4LiveTeluguConversation` | `0:54–1:14` | `3240–4440` | **Live 3D Phone Call:** Close-up **3D anodized dark-teal 2G handset** floating beside a real-time **SVG waveform (`visualizeAudioWaveform` + `createSmoothSvgPath`)** powered directly by our **real `daily_medicine.wav`**. Word-by-word Telugu + English frosted caption pill syncs cleanly. Key `1` physically depresses in 3D → plays **`normal_ok.wav`** → floating `GREEN` caretaker card slides onto `05-operations-desk.png` preview! | Real **`daily_medicine.wav`** → DTMF tone → real **`normal_ok.wav`** |
| **5** | `Scene5TwoStepSafetyFlow` | `1:14–1:30` | `4440–5400` | **Safe 2-Step Rescue + Negation Guard:** Dynamic split-screen SVG/3D flow. Left card shows negation safety (`"జ్వరం లేదు"` ≠ CRITICAL, `"చలి జ్వరం"` = CRITICAL). Right side splits cleanly: **Top branch `3 → 2`** cancels false alarm (`cancel_false_alarm.wav`); **Bottom branch `3 → 1`** shifts handset & ring to crimson `#9e1b32` (`confirm_critical.wav` → `helpline_bridge.wav`) bridging live to **`104 / 108` Escalation Desk**! | Real **`confirm_critical.wav`** + brief **`cancel_false_alarm.wav`** / **`helpline_bridge.wav`** excerpts |
| **6** | `Scene6GraphsAndSimulation` | `1:30–1:42` | `5400–6120` | **Real Data + Simulated Impact:** Sleek 2-panel animated SVG dashboard: (Left) **`AP Public Data`**: FY 2026–27 Health Budget (`₹19,306 cr`) + internal Kuppam/pilot diabetes follow-up (`44.9% → 60.53%`, marked *self-review*). (Right) **`Illustrative Simulation`**: 3-layer cost funnel showing `~90%` routine calls handled by rules + cached `.wav` (`~10%` exception-only AI) + 100% no-phone caretaker/ASHA routing! | Data-reveal tick pulses + warm pad |
| **7** | `Scene7FinaleLockup` | `1:42–1:50` | `6120–6600` | **Clean Finale:** Camera pulls back out of the `05-operations-desk.png` card → morphs into the crisp **`arogyavani`** pulse logo mark, live Vercel link (**`arogyavani-innovision-ap-2026.vercel.app/live-call`**), `Innovision AP 2026 · Team SwarnaCare`, and clean disclaimer footer (*hackathon prototype; fictional patient records*). | Warm resolving chord |

> **Audio timing note:** During Task 1 implementation, we measure exact `.wav` durations (`ffprobe` — already available on host!) so Scenes 4 & 5 never cut off a Telugu sentence mid-word, adjusting scene frame lengths precisely to `fps * seconds`!

---

## File Structure (`arogyavani-explainer/`)

```text
arogyavani-explainer/
├── package.json
├── remotion.config.ts
├── tsconfig.json
├── public/
│   ├── audio/                           # Copied 9 Telugu .wav files from patient-care-automation/public/audio/
│   ├── images/                          # Copied 7 documentary AP photos
│   └── screenshots/                     # Copied 5 real 1440x900 UI screenshots (docs/screenshots/*.png)
└── src/
    ├── index.ts                         # Remotion registerRoot entrypoint
    ├── Root.tsx                         # Registers ArogyaVaniFilm (1920x1080, 60fps, 6600f) + individual scene comps
    ├── ExplainerFilm.tsx                # Track / TransitionSeries assembling all 7 scenes
    ├── data/
    │   └── filmData.ts                  # Verified AP figures + clearly tagged simulation model + captions
    ├── components/
    │   ├── StageBackdrop.tsx            # Light clinical dot-grid & dark teal morphing gradient stage
    │   ├── GlassCard.tsx                # Reusable optical frosted-glass card (specular rim + soft depth)
    │   ├── KineticCaption.tsx           # Top-YouTuber word-by-word masked caption pill (EN + TE)
    │   ├── SourceBadge.tsx              # Clear "AP Public Data" vs "Illustrative Simulation" pill
    │   ├── AudioWaveSvg.tsx             # Real visualizeAudioWaveform() + createSmoothSvgPath() SVG wave
    │   ├── UiPlane3D.tsx                # Textured 3D floating glass plane wrapping real UI screenshots
    │   └── Handset3D.tsx                # Frame-driven 3D dark-teal keypad phone (NO useFrame!)
    └── scenes/
        ├── Scene1ProblemAndSurvey.tsx
        ├── Scene2SanjeevaniContext.tsx
        ├── Scene3UiAssembly3D.tsx
        ├── Scene4LiveTeluguConversation.tsx
        ├── Scene5TwoStepSafetyFlow.tsx
        ├── Scene6GraphsAndSimulation.tsx
        └── Scene7FinaleLockup.tsx
```

---

## Bite-Sized Implementation Tasks

### Task 1: Measure Exact Telugu Audio Durations & Scaffold `arogyavani-explainer/`
- [ ] Run `ffprobe` across `patient-care-automation/public/audio/*.wav` to lock exact clip durations in seconds/frames.
- [ ] Scaffold `arogyavani-explainer/` via `npx create-video@latest --yes --blank --no-tailwind arogyavani-explainer`.
- [ ] Copy `docs/screenshots/*.png`, `patient-care-automation/public/images/*`, and `patient-care-automation/public/audio/*.wav` into `arogyavani-explainer/public/`.
- [ ] Install Remotion packages with exact version alignment using `npx remotion add @remotion/media @remotion/media-utils @remotion/three @remotion/transitions @remotion/shapes @remotion/google-fonts` plus `three @types/three`.
- [ ] Launch `npx remotion studio --no-open` and verify the preview opens cleanly in browser.

### Task 2: Build Shared Design, Typography, Glass & Audio-Wave Primitives
- [ ] Load `STIX Two Text`, `Noto Sans Telugu`, and `Inter` via `@remotion/google-fonts`.
- [ ] Implement `src/data/filmData.ts` storing every verified AP figure, survey number, Sanjeevani disambiguation row, and clearly separated illustrative simulation dataset.
- [ ] Implement `StageBackdrop.tsx`, `GlassCard.tsx`, `SourceBadge.tsx`, `KineticCaption.tsx`, and `AudioWaveSvg.tsx` using pure `useCurrentFrame()` + `interpolate()` (zero CSS animations/transitions).

### Task 3: Build Frame-Driven 3D Assets (`UiPlane3D.tsx`, `Handset3D.tsx`)
- [ ] Wrap all 3D scenes in `<ThreeCanvas width={width} height={height}>` with soft studio lighting (`ambientLight` + key/rim `directionalLight`).
- [ ] Implement `UiPlane3D.tsx`: beveled glass backing + `<meshBasicMaterial map={texture} />` loading our real `01–05*.png` screenshots for the Apple-style exploded assembly.
- [ ] Implement `Handset3D.tsx`: rounded dark-teal body, glowing screen canvas texture, pressable `1` / `2` / `3` keys driven strictly by `useCurrentFrame()` props.
- [ ] Register standalone preview compositions in `Root.tsx` so Studio lets us inspect each scene individually!

### Task 4: Author Scenes 1–3 (*Problem & Surveys*, *Sanjeevani Context*, *3D UI Assembly*)
- [ ] Author `Scene1ProblemAndSurvey.tsx` with `hero-sanjeevani.jpg`, `80 lakh` counter, and animated Visakhapatnam Agency survey SVG bar chart.
- [ ] Author `Scene2SanjeevaniContext.tsx` with 3-programme disambiguation, `<ThreeCanvas>` CareX 60-node orbit ring, and animated `G.O. No. 185` funding bar highlighting unbudgeted AI compute.
- [ ] Author `Scene3UiAssembly3D.tsx` assembling all real screenshots in exploded 3D depth with SVG leader lines and smooth camera snap.

### Task 5: Author Scenes 4–7 (*3D Telugu Call*, *2-Step Safety*, *Graphs & Simulation*, *Finale*)
- [ ] Author `Scene4LiveTeluguConversation.tsx` syncing `<Audio src={staticFile("audio/daily_medicine.wav")} />` + `AudioWaveSvg` + `KineticCaption` + `Key 1` press + `normal_ok.wav`.
- [ ] Author `Scene5TwoStepSafetyFlow.tsx` showing negation rule card + split `3 → 2` cancel vs `3 → 1` crimson helpline bridge (`confirm_critical.wav`, `cancel_false_alarm.wav`, `helpline_bridge.wav`).
- [ ] Author `Scene6GraphsAndSimulation.tsx` animating `AP FY 2026–27 Budget` (`₹19,306 cr`), pilot follow-up slope (`44.9% → 60.53%`, labeled *internal state review*), and the `Illustrative Simulation` 3-layer cost funnel.
- [ ] Author `Scene7FinaleLockup.tsx` pulling out into the `arogyavani` pulse mark + live Vercel URL + disclaimer.

### Task 6: Stitch Timeline, Verify Visually in Studio, & Optional MP4 Export
- [ ] Stitch all 7 scenes inside `ExplainerFilm.tsx` using `<TransitionSeries>` (`fade` / `slide` transitions, `24` frames each).
- [ ] Visually inspect key frames inside Remotion Studio (and/or render 7 still PNGs via `npx remotion still` to check Telugu font shaping, chart readability, overlap, and contrast).
- [ ] **Only when explicitly requested by user**, export final `out/arogyavani-product-film-1080p60.mp4` (`--gl=angle` or `--gl=swangle` if running headless Linux without GPU).

---

## Optional Companion Track: Live `/showcase` 3D Page on the Website
If you also want an interactive 3D version inside the browser website itself (separate from the video), see [2026-12-21-3d-showcase-and-explainer-video.md](./2026-12-21-3d-showcase-and-explainer-video.md) — Subsystem A adds a lazy-loaded `/showcase` route with WebGL fallback without touching any existing production route.

---

## Risk Notes
- **Exact `.wav` pacing:** Some Telugu prompts (`post_discharge.wav` 932 KB, `daily_medicine.wav` 769 KB) are ~16–20 seconds long; measuring exact durations via `ffprobe` in Task 1 ensures clean audio breathing room without cutting off speech.
- **Headless 3D MP4 rendering:** On Linux containers without hardware GPU, rendering `@remotion/three` MP4 requires `--gl=swangle` (or `--gl=angle`) and may take a few minutes for 6,600 frames at 60fps — we can also offer a crisp `30fps` export option for fast hackathon turnaround.
- **Optional English narrator VO:** Scenes 1, 2, 3, 5, 6 can either stay clean music + crisp kinetic captions (great on loud hackathon floors!) OR get optional warm English narration generated via Gemini TTS (`vo_scene1.wav` .. `vo_scene6.wav`) right next to the real Telugu prompts.
