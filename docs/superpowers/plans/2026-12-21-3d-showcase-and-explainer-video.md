# ArogyaVani 3D Showcase & Animated Explainer Video Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Design and build two non-destructive, award-grade visual experiences for Innovision AP 2026 without altering the verified live production workflow: (1) a smooth, glassmorphic 3D interactive showcase route (`/showcase`) inside `patient-care-automation`, and (2) a standalone 90–105s 1080p **Remotion** explainer video combining animated SVG diagrams, 3D scenes/conversations, and ArogyaVani's real Telugu `.wav` prompts.

**Architecture:** The live Vercel app (`arogyavani-innovision-ap-2026`) remains completely intact on existing routes (`/`, `/hospital`, `/live-call`, `/keypad`, `/central`, `/sanjeevani`). The 3D web experience lives inside an isolated, dynamically imported (`ssr: false`) `/showcase` route using React Three Fiber v9 + Motion so zero WebGL bundle weight leaks into the core operational routes. The explainer video lives in a sibling directory (`arogyavani-explainer/`) built with Remotion 4 + `@remotion/three` + SVG motion primitives, exporting a clean 1080p MP4 while reusing the existing 9 Telugu `.wav` clips from `patient-care-automation/public/audio/`.

**Tech Stack:**
- **Web 3D Route:** Next.js 16, React 19.3, TypeScript 5, `three`, `@react-three/fiber@9`, `@react-three/drei@10`, `motion` (Framer Motion v12), Tailwind CSS v4
- **Explainer Video:** Remotion 4 (`remotion`, `@remotion/cli`, `@remotion/three`, `@remotion/transitions`, `@remotion/shapes`), React Three Fiber, SVG morph/stroke-draw choreography, existing 24kHz Telugu `.wav` audio assets

## Global Constraints
- **Zero regression on live routes:** Do not modify `/hospital`, `/live-call`, `/keypad`, `/central`, `/sanjeevani`, or any `/api/*` route. All existing 15 unit/API tests must stay passing.
- **Clinical design tokens only:** Keep palette grounded in existing CSS variables (`#f3f7f6` paper ground, `#073b42` deep teal ink, `#0b6e72` clinical teal accent, `#10a39a` soft teal, `#063f46` dark glass field, `#9e1b32` critical escalation). No neon/purple/sci-fi AI slop.
- **Glassmorphism & spatial depth discipline:**
  - Light glass panel: `bg-white/75 backdrop-blur-xl border border-[#073b42]/12 shadow-[0_24px_64px_-24px_rgba(6,63,70,0.22)]`
  - Dark glass overlay: `bg-[#063f46]/80 backdrop-blur-xl border border-white/14`
  - Specular highlight edge: subtle top `inset 0 1px 0 rgba(255,255,255,0.65)`
- **60fps animation rules:** Animate `transform`, `opacity`, and `clip-path` only; use strong ease-out `cubic-bezier(0.23, 1, 0.32, 1)` and damped springs (`stiffness: 100, damping: 18`); never use `scale(0)` entrances; ship `prefers-reduced-motion` fallbacks and WebGL error boundaries on every canvas.
- **React 19 compatibility:** Use `@react-three/fiber@^9` and `@react-three/drei@^10` (do NOT install R3F v8 with React 19).
- **Audio reuse (zero extra TTS cost):** Reuse `patient-care-automation/public/audio/*.wav` (`daily_medicine.wav`, `post_discharge.wav`, `long_term_cancer.wav`, `confirm_critical.wav`, `helpline_bridge.wav`, `cancel_false_alarm.wav`, `normal_ok.wav`, `mild_issue.wav`).
- **Scope split:** Subsystem A (Next.js `/showcase` 3D site) and Subsystem B (`arogyavani-explainer/` Remotion video) are independent and can be built and verified separately.

---

## Visual Direction & Aesthetic System

| Element | Treatment |
| :--- | :--- |
| **Material language** | Frosted optical glass + satin ceramic teal + brushed dark anodized handset shell (soft studio HDR lighting via `<Environment preset="city" />`, zero harsh neon bloom) |
| **Typography** | Existing `STIX Two Text` + `Noto Sans Telugu` for clean editorial contrast against 3D forms |
| **SVG ↔ 3D Bridge** | Crisp 2D SVG telemetry callouts (ECG pulse, signal arcs, key labels) anchored smoothly over 3D objects using subtle hairline leader lines |
| **Motion signature** | Weighted camera drift, spring-depressing keypad keys, staggered `45ms` glass card morphs (`layoutId`), stroke-drawn SVG loops |
| **Graceful fallback** | If WebGL context is unavailable or `prefers-reduced-motion: reduce` is active, render the high-craft 2D SVG + frosted glass equivalent automatically |

---

## File Structure

### Subsystem A — Interactive 3D Showcase Route (`patient-care-automation/`)
```text
patient-care-automation/
├── src/
│   ├── app/
│   │   └── showcase/
│   │       └── page.tsx                    # 4-chapter scroll-choreographed 3D showcase page
│   └── components/
│       └── showcase/
│           ├── ShowcaseCanvas.tsx          # Dynamic client WebGL stage, camera rig, error boundary
│           ├── CareXOrbitScene.tsx         # 3D frosted CareX hub + orbiting nodes + glass rings
│           ├── Handset3D.tsx               # Interactive 3D 2G keypad phone with pressable 1/2/3 keys
│           ├── WaveformRibbon3D.tsx        # Real-time Telugu audio voice-wave ribbon in 3D space
│           ├── MorphStoryOverlay.tsx       # Glassmorphic chapter cards, layoutId tabs & SVG leaders
│           └── ShowcaseFallback2D.tsx      # Crisp SVG/CSS fallback when WebGL or motion disabled
```

### Subsystem B — Remotion Full Explainer Video (`arogyavani-explainer/`)
```text
arogyavani-explainer/
├── package.json                            # Remotion 4 + @remotion/three + React 19
├── remotion.config.ts                      # 1920x1080, 60fps, H.264 MP4 output config
├── public/audio/                           # Symlink/copy of the 9 real Telugu .wav prompts
└── src/
    ├── Root.tsx                            # Registers ArogyaVaniExplainer (1920x1080, 60fps, 5700 frames / 95s)
    ├── ExplainerComposition.tsx            # TransitionSeries stitching 6 chapters smoothly
    ├── components/
    │   ├── GlassCaption.tsx                # Frosted lower-third Telugu + English caption bar
    │   ├── AnimatedEcgSvg.tsx              # Frame-driven SVG stroke-draw ECG & flow arrows
    │   └── StageBackdrop.tsx               # Soft radial teal atmosphere + subtle dot grid
    └── scenes/
        ├── Scene1ProblemHook.tsx           # 0:00–0:14 — Rural 2G reality + 3D drifting phone silhouette
        ├── Scene2CareXOrbit.tsx            # 0:14–0:30 — 3D CareX hub pulling 60 apps into 1 loop
        ├── Scene3TeluguConversation.tsx    # 0:30–0:50 — 3D handset + real Telugu .wav + animated wave
        ├── Scene4TwoStepSafety.tsx         # 0:50–1:08 — Split 3D/SVG: 3→2 cancel vs 3→1 helpline dial
        ├── Scene5ApScaleAndCost.tsx        # 1:08–1:24 — Animated SVG budget & G.O. 185 cost funnel bars
        └── Scene6FinaleCta.tsx             # 1:24–1:35 — Live Vercel URL, QR/repo & Team SwarnaCare lockup
```

---

## Video Storyboard Blueprint (95 Seconds · 1920×1080 · 60fps)

| Chapter | Time | Frames | Visuals (3D + SVG) | Audio / Dialogue |
| :--- | :--- | ---: | :--- | :--- |
| **1. The Gap** | `0:00–0:14` | `0–840` | Frosted card split + slowly tumbling 3D dark-teal 2G handset emerging from mist; SVG signal arcs draw outward | Soft ambient pulse + subtle keypad chime |
| **2. CareX → Closed Loop** | `0:14–0:30` | `840–1800` | 3D orbital CareX sphere absorbing 60 tiny glass nodes into 1 unified glowing teal ring; SVG callout labels (`1,800 PHCs`, `41 Free Tests`, `155337`) | Clean kinetic riser + subtle tick transitions |
| **3. Live 3D Telugu Call** | `0:30–0:50` | `1800–3000` | Close-up 3D handset ringing → flips to front → plays `daily_medicine.wav` with synchronized 3D voice ribbon & Telugu/English glass captions; finger/key pulse presses `1` (`normal_ok.wav`) | Real `daily_medicine.wav` → DTMF beep → `normal_ok.wav` |
| **4. Safe 2-Step Rescue** | `0:50–1:08` | `3000–4080` | Split morph transition: Top branch shows `3 → 2` false alarm cancelled (`cancel_false_alarm.wav`); bottom branch shows `"చలి జ్వరం"` → `confirm_critical.wav` → `1` → red-tinted 3D pulse bridge to `104 / 108` (`helpline_bridge.wav`) | Real `confirm_critical.wav`, `cancel_false_alarm.wav`, `helpline_bridge.wav` |
| **5. AP Scale & Cost Control** | `1:08–1:24` | `4080–5040` | Crisp animated SVG bar charts morphing in: **AP FY 2026–27 Health Budget (`₹19,306 cr`)**, **Sanjeevani G.O. 185 (`₹415.36 cr` + `₹17.99 cr`)**, and the **3-layer ₹0 routine AI funnel** | Subtle whoosh + data-tick foley |
| **6. Finale & Live Demo** | `1:24–1:35` | `5040–5700` | Orbital CareX hub zooms out smoothly into `arogyavani` brand mark + live Vercel URL (`arogyavani-innovision-ap-2026.vercel.app/live-call`) + Innovision AP 2026 lockup | Warm resolving chord |

> **Narration option:** Because the real Telugu `.wav` prompts anchor Scenes 3 & 4, English voiceover (optional) can be recorded by the team or generated once via `npm run audio:generate` style Gemini TTS script into `arogyavani-explainer/public/audio/vo_*.wav`.

---

## Subsystem A Tasks (Interactive 3D Website `/showcase`)

### Task 1: Install React 19-Compatible 3D & Motion Dependencies
**Files:**
- Modify: `patient-care-automation/package.json`

- [ ] **Step 1: Install exact React 19-compatible packages**
```bash
cd patient-care-automation && npm install three @types/three @react-three/fiber@^9 @react-three/drei@^10 motion
```
- [ ] **Step 2: Verify zero peer-dependency conflicts and existing tests pass**
```bash
npm --prefix patient-care-automation test
```
Expected: `15/15` passing, no React peer errors.
- [ ] **Step 3: Commit**
```bash
git add patient-care-automation/package.json patient-care-automation/package-lock.json
git commit -m "chore: install React 19-compatible R3F v9, drei v10, three, and motion"
```

---

### Task 2: Build WebGL-Safe Stage, Error Boundary, and 2D Fallback
**Files:**
- Create: `patient-care-automation/src/components/showcase/ShowcaseFallback2D.tsx`
- Create: `patient-care-automation/src/components/showcase/ShowcaseCanvas.tsx`

**Interfaces:**
- Produces: `ShowcaseCanvas({ chapter, activeDigit, playingAudio, onKeyPress }: ShowcaseCanvasProps)` where `chapter: 0 | 1 | 2 | 3` and `onKeyPress: (digit: "1" | "2" | "3") => void`.

- [ ] **Step 1: Implement `ShowcaseFallback2D.tsx`** — renders frosted clinical-glass SVG orbital hub + interactive `1`/`2`/`3` buttons when WebGL is unavailable or `prefers-reduced-motion: reduce`.
- [ ] **Step 2: Implement `ShowcaseCanvas.tsx`** — wraps `<Canvas dpr={[1, 2]} shadows camera={{ position: [0, 0.4, 6.2], fov: 38 }} gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}>` inside a React ErrorBoundary + `webglcontextlost` listener + `useReducedMotion()` check. Adds damped camera rig interpolating smoothly toward each chapter's target pose:
  - Chapter `0` (Overview): `[0, 0.3, 6.4]` looking at `[0, 0, 0]`
  - Chapter `1` (CareX Orbit): `[1.6, 1.3, 5.2]` looking at `[0, 0, 0]`
  - Chapter `2` (3D Handset Call): `[-0.35, 0.15, 4.1]` looking at `[0, 0, 0]`
  - Chapter `3` (2-Step Escalation): `[0, 0.4, 5.6]` looking at `[0, -0.1, 0]`
- [ ] **Step 3: Run typecheck**
```bash
npx --prefix patient-care-automation tsc --noEmit -p patient-care-automation/tsconfig.json
```
- [ ] **Step 4: Commit**

---

### Task 3: Create the Three Hero 3D Components
**Files:**
- Create: `patient-care-automation/src/components/showcase/CareXOrbitScene.tsx`
- Create: `patient-care-automation/src/components/showcase/Handset3D.tsx`
- Create: `patient-care-automation/src/components/showcase/WaveformRibbon3D.tsx`

- [ ] **Step 1: `CareXOrbitScene.tsx`** — central `meshPhysicalMaterial` frosted glass sphere (`transmission: 0.72, roughness: 0.16, thickness: 0.9, ior: 1.45, color: "#9ee5de"`), 2 counter-rotating torus orbital rings (`#0b6e72`, `#10a39a`), and 4 glass node capsules representing CareX, 2G Voice Call, Caretaker/ASHA, and 104/108 (node turns deep crimson `#9e1b32` during Chapter 3).
- [ ] **Step 2: `Handset3D.tsx`** — rounded-box anodized dark-teal handset (`#1b2d30`), recessed luminous screen using a `<canvas>` texture updating live with call step + Telugu prompt preview, and 12 physical keys where `1` (green rim), `2` (amber rim), and `3` (crimson rim) depress smoothly along `-Z` via spring damping when hovered/clicked and trigger `onKeyPress("1" | "2" | "3")`.
- [ ] **Step 3: `WaveformRibbon3D.tsx`** — 24 sleek instanced rounded bars orbiting/flowing smoothly beneath the handset, scaling along `Y` with smooth sine-wave envelopes when Telugu `.wav` audio is playing (switching to calm resting pulse otherwise).
- [ ] **Step 4: Typecheck + lint**
```bash
npm --prefix patient-care-automation run lint && npx --prefix patient-care-automation tsc --noEmit -p patient-care-automation/tsconfig.json
```
- [ ] **Step 5: Commit**

---

### Task 4: Build Glassmorphic Chapter Overlay & `/showcase` Page
**Files:**
- Create: `patient-care-automation/src/components/showcase/MorphStoryOverlay.tsx`
- Create: `patient-care-automation/src/app/showcase/page.tsx`
- Modify: `patient-care-automation/src/components/SiteHeader.tsx` (optional single `3D Tour` link, after user approval)

- [ ] **Step 1: `MorphStoryOverlay.tsx`** — floating frosted glass panels using `motion.div` with `layoutId="showcase-chapter-pill"` morphing tabs, `cubic-bezier(0.23, 1, 0.32, 1)` transitions, subtle SVG connector hairlines, and buttons that actually play the real `/audio/daily_medicine.wav`, `/audio/normal_ok.wav`, `/audio/mild_issue.wav`, `/audio/confirm_critical.wav`, `/audio/cancel_false_alarm.wav`, and `/audio/helpline_bridge.wav` clips (reusing single audio ref with cleanup so zero overlap!).
- [ ] **Step 2: `src/app/showcase/page.tsx`** — imports `ShowcaseCanvas` via `next/dynamic(..., { ssr: false, loading: () => <ShowcaseFallback2D /> })`. Wires scroll/chapter selector + interactive `1`/`2`/`3` keypad simulation (`3` opens 2-step confirmation; `2` cancels false alarm; `1` triggers crimson helpline bridge animation!).
- [ ] **Step 3: Verify tests, lint, typecheck, build, and visual screenshot at `1440×900` + `390×844`**
```bash
npm --prefix patient-care-automation test && npm --prefix patient-care-automation run lint && npx --prefix patient-care-automation tsc --noEmit -p patient-care-automation/tsconfig.json && npm --prefix patient-care-automation run build
```
- [ ] **Step 4: Commit & deploy to Vercel preview first (verify FPS & glass rendering before linking from primary nav)**

---

## Subsystem B Tasks (Remotion Explainer Video `arogyavani-explainer/`)

### Task 5: Scaffold Isolated Remotion 4 Project & Reuse Telugu Audio
**Files:**
- Create: `arogyavani-explainer/package.json`
- Create: `arogyavani-explainer/remotion.config.ts`
- Create: `arogyavani-explainer/src/Root.tsx`
- Copy: `patient-care-automation/public/audio/*.wav` → `arogyavani-explainer/public/audio/`

- [ ] **Step 1: Initialize sibling Remotion project** (keeps Vercel Next.js bundle completely slim!)
```bash
mkdir -p arogyavani-explainer/public/audio && cp patient-care-automation/public/audio/*.wav arogyavani-explainer/public/audio/
```
Install `remotion`, `@remotion/cli`, `@remotion/three`, `@remotion/transitions`, `three`, `@types/three`, `@react-three/fiber@^9`, `@react-three/drei@^10`, `react@19`, `react-dom@19`.
- [ ] **Step 2: Configure `remotion.config.ts`** — `1920×1080`, `60fps`, `codec: "h264"`, `pixelFormat: "yuv420p"`, `concurrency: 4`.
- [ ] **Step 3: Register `ArogyaVaniExplainer` composition** (`durationInFrames: 5700`, `fps: 60`, `width: 1920`, `height: 1080`) in `src/Root.tsx`.
- [ ] **Step 4: Launch Remotion Studio (`npx remotion studio --no-open`)** and verify preview opens cleanly.

---

### Task 6: Build Shared Glassmorphism & SVG Animation Primitives
**Files:**
- Create: `arogyavani-explainer/src/components/StageBackdrop.tsx`
- Create: `arogyavani-explainer/src/components/GlassCaption.tsx`
- Create: `arogyavani-explainer/src/components/AnimatedEcgSvg.tsx`

- [ ] **Step 1:** `StageBackdrop.tsx` — smooth radial teal paper gradient drifting slowly via `interpolate(frame, ...)`.
- [ ] **Step 2:** `GlassCaption.tsx` — frosted bottom-third caption bar displaying crisp English + Telugu (`Noto Sans Telugu`) synced to exact frame ranges with `spring({ fps, frame, config: { damping: 20, stiffness: 110 } })`.
- [ ] **Step 3:** `AnimatedEcgSvg.tsx` — deterministic frame-driven `strokeDashoffset` ECG trace and curved flow connectors (no CSS infinite keyframes, 100% deterministic for Remotion frame rendering!).

---

### Task 7: Author the 6 Storyboard Scenes & Render Preview
**Files:**
- Create: `arogyavani-explainer/src/scenes/Scene1ProblemHook.tsx`
- Create: `arogyavani-explainer/src/scenes/Scene2CareXOrbit.tsx`
- Create: `arogyavani-explainer/src/scenes/Scene3TeluguConversation.tsx`
- Create: `arogyavani-explainer/src/scenes/Scene4TwoStepSafety.tsx`
- Create: `arogyavani-explainer/src/scenes/Scene5ApScaleAndCost.tsx`
- Create: `arogyavani-explainer/src/scenes/Scene6FinaleCta.tsx`
- Create: `arogyavani-explainer/src/ExplainerComposition.tsx`

- [ ] **Step 1:** Wire all 6 scenes with `<TransitionSeries>` using smooth `fade()` and `slide()` transitions (`24` frames each, zero jarring hard cuts).
- [ ] **Step 2:** Sync `<Audio src={staticFile("audio/...")} />` clips into Scenes 3 & 4 at exact timestamps (`daily_medicine.wav` → `normal_ok.wav`; `confirm_critical.wav` → `cancel_false_alarm.wav` / `helpline_bridge.wav`).
- [ ] **Step 3:** Inspect every chapter inside Remotion Studio interactively first; confirm Telugu glyph shaping, chart labels, and audio sync look crisp.
- [ ] **Step 4:** Only when explicitly approved, render final MP4:
```bash
cd arogyavani-explainer && npx remotion render ArogyaVaniExplainer out/arogyavani-explainer-1080p60.mp4
```

---

## Performance & Safety Guardrails Checklist
- `dpr={[1, 2]}` cap + `frameloop="always"` only while tab is visible (pause on hidden tab / off-screen intersection)
- Keep geometry low-poly and shared (`<RoundedBox>`, instanced bars — target **< 40 draw calls**, **< 35k triangles**)
- Dynamic import `ssr: false` keeps `/showcase` JS completely isolated from `/`, `/hospital`, `/live-call`, `/keypad`, `/central`, and `/sanjeevani`
- Zero runtime LLM/TTS API cost in both `/showcase` and the explainer video (reuses existing `.wav` files)
- `prefers-reduced-motion: reduce` + WebGL fallback guarantees 100% usability even on low-end jury laptops

---

## Risk Notes
- **React 19 + R3F compatibility:** Verify `@react-three/fiber@9` peer deps cleanly on install before writing scene code.
- **Node version:** Local shell runs Node `v20.20.2`; Remotion 4 and Next.js 16 run cleanly on Node 20, while Vercel builds on Node 26.x.
- **Headless WebGL rendering for Remotion MP4:** When rendering `@remotion/three` on Linux without GPU, pass `--gl=angle` (or `--gl=swangle` software fallback) if needed during final MP4 export.
