"use client";

import { useEffect, useState } from "react";
import {
  Activity,
  Bot,
  Clock,
  Cpu,
  Database,
  IndianRupee,
  Layers,
  Leaf,
  Pause,
  PhoneCall,
  Play,
  ShieldCheck,
  Users,
  Zap,
} from "lucide-react";
import { Reveal } from "@/components/Reveal";
import { SANJEEVANI_KEY_FIGURES } from "@/data/sanjeevani";

interface ArchPhase {
  id: number;
  short: string;
  title: string;
  route: string;
  summary: string;
  happens: string[];
  costTag: string;
  guardTag: string;
  accent: string;
}

const ARCH_PHASES: ArchPhase[] = [
  {
    id: 0,
    short: "Intake",
    title: "Phase 1 · Discharge / Intake Trigger",
    route: "POST /api/hospital-entry",
    summary:
      "A prefilled elder or chronic discharge record enters the pipeline with diagnosis, medicines, village, and phone status.",
    happens: [
      "Validates payload with Zod schema before persistence",
      "Saves PatientRecord & initial schedule days (e.g., 1, 3, 7, 14, 30)",
      "Checks phone_status: HAS_PHONE starts call; NO_PHONE routes straight to caretaker & ASHA",
    ],
    costTag: "₹0 AI cost",
    guardTag: "Strict Zod schema",
    accent: "#0b6e72",
  },
  {
    id: 1,
    short: "Dial & Menu",
    title: "Phase 2 · Outbound Call & Trilingual Opener",
    route: "POST /api/twiml/checkin",
    summary:
      "Twilio calls the verified handset and fetches TwiML dynamically via webhook, playing the shared opening language menu.",
    happens: [
      "Uses webhook url: (compatible with Twilio trial & paid accounts)",
      "Verifies HMAC_SHA1 / HMAC_SHA256 signature or active AccountSid + CallSid",
      "Plays static lang_menu.wav: 1 Telugu · 2 Hindi · 3 English",
    ],
    costTag: "Static CDN WAV",
    guardTag: "403 on forged sig",
    accent: "#0284c7",
  },
  {
    id: 2,
    short: "Input",
    title: "Phase 3 · Keypad DTMF or Voice Audio",
    route: "/api/handle-key · /api/voice-demo",
    summary:
      "Elders respond with simple 1 / 2 / 3 presses on basic 2G phones; smartphone users record natural speech via mic.",
    happens: [
      "Keypad tracks play clean 24 kHz mono RIFF/WAVE clips (C2PA stripped)",
      "Smartphone calls record real audio with MediaRecorder (webm/opus)",
      "Zero app download or portal login required for patients",
    ],
    costTag: "28 cached WAVs",
    guardTag: "2G + Touch support",
    accent: "#0d9488",
  },
  {
    id: 3,
    short: "Triage / AI",
    title: "Phase 4 · Deterministic Rules + Gemini 2.5 Flash",
    route: "src/lib/gemini.ts",
    summary:
      "Rules-first triage handles keypad tones instantly at zero AI cost; voice clips run through Gemini 2.5 Flash for structured extraction.",
    happens: [
      "Extracts transcript, symptoms[], medications[] (TAKEN/MISSED/SIDE_EFFECT), and triage",
      "Negation-aware fallback across TE, HI, and EN if AI times out (>12s)",
      "Key 3 triggers a 2-step confirmation (3 → 1 urgent, 3 → 2 cancel false alarm)",
    ],
    costTag: "~₹0.02–0.15/voice*",
    guardTag: "12s timeout fallback",
    accent: "#7c3aed",
  },
  {
    id: 4,
    short: "Sync & 104",
    title: "Phase 5 · Operations Sync & Escalation",
    route: "/api/state → /central",
    summary:
      "Every event persists to Vercel Blob (or Firestore/local fallback) and streams live to the Care Operations Desk every 1.5s.",
    happens: [
      "Updates enrolled roster, caretaker/ASHA alerts, and voice-extracted cards",
      "Active 3 → 1 urgent confirmation logs & rings the 104 / 108 Escalation Desk",
      "Redacts internal call SIDs from public /api/state payloads",
    ],
    costTag: "Shared Blob store",
    guardTag: "SID redaction",
    accent: "#dc2626",
  },
];

const TECH_STACK = [
  {
    group: "Frontend & UI",
    icon: Layers,
    items: [
      { name: "Next.js 16.5.1", note: "App Router · Turbopack · Route handlers" },
      { name: "React 19.3.1 & TypeScript 5", note: "Typed UI, zero lint warnings" },
      { name: "Tailwind CSS 4.3.3", note: "Design tokens & GPU-only motion" },
      { name: "Lucide React 1.89.0", note: "Crisp geometric UI iconography" },
    ],
  },
  {
    group: "Voice & Telephony",
    icon: PhoneCall,
    items: [
      { name: "Twilio Voice 6.4.0", note: "Outbound PSTN + TwiML webhooks" },
      { name: "28 Clean RIFF/WAVE Clips", note: "24 kHz mono PCM · TE, HI, EN + menu" },
      { name: "Webhook Security Layer", note: "HMAC_SHA256 + active CallSid check" },
      { name: "Browser MediaRecorder", note: "Real mic capture on touch demos" },
    ],
  },
  {
    group: "AI & Validation",
    icon: Bot,
    items: [
      { name: "@google/genai 2.32.0", note: "Gemini 2.5 Flash structured extraction" },
      { name: "Parallel TTS Script", note: "scripts/generate-audio.mjs (multi-key)" },
      { name: "Zod 4.6.7", note: "Strict runtime request validation" },
      { name: "Negation Rule Engine", note: "Zero-AI fallback for TE / HI / EN" },
    ],
  },
  {
    group: "Storage & Testing",
    icon: Database,
    items: [
      { name: "@vercel/blob 2.9.0", note: "Persistent shared cloud JSON state" },
      { name: "Firebase 13.4.0", note: "Optional Firestore adapter built in" },
      { name: "os.tmpdir() Fallback", note: "Offline local demo state store" },
      { name: "node:test (22/22 Pass)", note: "E2E API, audio & security suite" },
    ],
  },
];

const BENEFITS = [
  {
    icon: Clock,
    title: "Time Saved",
    metric: "Parallel calls",
    detail:
      "Automated scheduling replaces repetitive manual dialing, hold times, and follow-up spreadsheets — nurses review structured outcomes instead of calling every stable patient.",
  },
  {
    icon: Users,
    title: "Human Resources Focused",
    metric: "Exception-only",
    detail:
      "Stable replies (Key 1) close automatically. ASHA, ANM, and 104/108 doctor time is reserved for MILD_ISSUE, CRITICAL (3 → 1), and NO_PHONE households.",
  },
  {
    icon: Leaf,
    title: "Energy & Travel Reduced",
    metric: "Zero-trip check",
    detail:
      "Remote voice follow-up reduces unnecessary PHC visits, fuel spend, lost daily wages for rural patients, and paper-based check-in registers.",
  },
  {
    icon: ShieldCheck,
    title: "Safety & Accessibility",
    metric: "2G + 3 Languages",
    detail:
      "Works on basic keypad phones without internet or portals. Two-step confirmation (3 → 1) filters accidental button presses before triggering 104/108.",
  },
];

export function SystemArchitectureBlueprint() {
  const [activePhase, setActivePhase] = useState(0);
  const [playing, setPlaying] = useState(true);

  useEffect(() => {
    if (!playing) return;
    const timer = setInterval(() => {
      setActivePhase((p) => (p + 1) % ARCH_PHASES.length);
    }, 3400);
    return () => clearInterval(timer);
  }, [playing]);

  const current = ARCH_PHASES[activePhase];
  const progressPct = (activePhase / (ARCH_PHASES.length - 1)) * 100;

  return (
    <div className="space-y-12 pt-6 border-t border-[var(--hairline)]">
      {/* 1. HIGH-LEVEL ANIMATED ARCHITECTURE (PHASE BY PHASE) */}
      <Reveal>
        <section className="fluid-panel p-6 sm:p-9 lg:p-10 space-y-7">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-1.5">
              <p className="text-[0.78rem] font-semibold uppercase tracking-wider text-[var(--accent)]">
                High-Level Architecture
              </p>
              <h2 className="text-[clamp(1.6rem,2.6vw,2.2rem)] leading-[1.1] tracking-[-0.025em] font-semibold">
                What happens at each phase
              </h2>
              <p className="text-[0.95rem] text-[var(--muted)] max-w-[60ch]">
                Click any node (or let it cycle) to inspect how a patient record
                moves from intake to voice check-in, Gemini extraction, and
                104/108 escalation.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setPlaying((v) => !v)}
              className="ui-btn ui-btn-subtle shrink-0 min-h-[2.35rem] px-4 text-[0.84rem]"
            >
              {playing ? (
                <>
                  <Pause className="h-3.5 w-3.5" />
                  Pause cycle
                </>
              ) : (
                <>
                  <Play className="h-3.5 w-3.5" />
                  Auto-play
                </>
              )}
            </button>
          </div>

          {/* Animated SVG Conduit Track + 5 Interactive Phase Nodes */}
          <div className="relative pt-2">
            <svg
              viewBox="0 0 1000 32"
              fill="none"
              aria-hidden="true"
              className="hidden md:block absolute top-[24px] left-[8%] w-[84%] h-8 pointer-events-none"
            >
              <line
                x1="0"
                y1="16"
                x2="1000"
                y2="16"
                stroke="#cbdcd9"
                strokeWidth="3"
                strokeLinecap="round"
              />
              <line
                x1="0"
                y1="16"
                x2={progressPct * 10}
                y2="16"
                stroke={current.accent}
                strokeWidth="3.5"
                strokeLinecap="round"
                style={{ transition: "all 600ms cubic-bezier(0.16, 1, 0.3, 1)" }}
              />
              <circle
                cx={progressPct * 10}
                cy="16"
                r="6"
                fill={current.accent}
                style={{ transition: "all 600ms cubic-bezier(0.16, 1, 0.3, 1)" }}
              />
            </svg>

            <div className="relative z-10 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
              {ARCH_PHASES.map((phase) => {
                const isActive = phase.id === activePhase;
                const isPast = phase.id < activePhase;
                return (
                  <button
                    key={phase.id}
                    type="button"
                    onClick={() => {
                      setActivePhase(phase.id);
                      setPlaying(false);
                    }}
                    className={`rounded-2xl p-3.5 text-left transition-all cursor-pointer border ${
                      isActive
                        ? "bg-[var(--ink)] text-white border-[var(--ink)] shadow-md -translate-y-0.5"
                        : isPast
                          ? "bg-[var(--surface-tint)] text-[var(--ink)] border-[var(--accent)]/25"
                          : "bg-white text-[var(--ink)] border-[var(--hairline)] hover:bg-[var(--bg)]"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`h-6 w-6 rounded-full text-[0.75rem] font-bold flex items-center justify-center tabular-nums ${
                          isActive
                            ? "bg-teal-400 text-[#05292d]"
                            : isPast
                              ? "bg-[var(--accent)] text-white"
                              : "bg-[var(--bg)] text-[var(--muted)]"
                        }`}
                      >
                        {phase.id + 1}
                      </span>
                      <span
                        className={`h-2 w-2 rounded-full ${
                          isActive ? "bg-teal-300 animate-pulse" : "bg-transparent"
                        }`}
                      />
                    </div>
                    <p className="font-semibold text-[0.9rem] mt-2.5 leading-tight">
                      {phase.short}
                    </p>
                    <p
                      className={`text-[0.72rem] mt-0.5 truncate ${
                        isActive ? "text-teal-100/80" : "text-[var(--muted)]"
                      }`}
                    >
                      {phase.costTag}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Active Phase Detail Panel */}
          <div
            key={current.id}
            className="tab-swap grid grid-cols-1 lg:grid-cols-12 gap-6 rounded-3xl bg-white border border-[var(--hairline)] p-6 sm:p-7"
          >
            <div className="lg:col-span-5 space-y-3">
              <div className="flex flex-wrap items-center gap-2 text-[0.74rem] font-semibold">
                <span className="rounded-full bg-[var(--surface-tint)] text-[var(--ink)] px-2.5 py-0.5 font-mono">
                  {current.route}
                </span>
                <span className="rounded-full bg-[var(--ok-bg)] text-[var(--ok-ink)] px-2.5 py-0.5">
                  {current.guardTag}
                </span>
              </div>
              <h3 className="text-[1.25rem] font-semibold tracking-[-0.015em]">
                {current.title}
              </h3>
              <p className="text-[0.93rem] leading-[1.58] text-[var(--muted)]">
                {current.summary}
              </p>
            </div>

            <div className="lg:col-span-7 space-y-2.5">
              <p className="text-[0.78rem] font-semibold uppercase tracking-wider text-[var(--muted)]">
                Step-by-step execution
              </p>
              <ul className="space-y-2.5">
                {current.happens.map((line, i) => (
                  <li
                    key={line}
                    className="flex items-start gap-3 rounded-xl bg-[var(--bg)] px-4 py-3 text-[0.9rem]"
                  >
                    <span className="h-5 w-5 rounded-full bg-[var(--accent)] text-white text-[0.7rem] font-bold flex items-center justify-center shrink-0 mt-0.5 tabular-nums">
                      {i + 1}
                    </span>
                    <span>{line}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>
      </Reveal>

      {/* 2. FINANCIAL & UNIT ECONOMICS */}
      <Reveal>
        <section className="space-y-5">
          <div className="space-y-1.5">
            <p className="text-[0.78rem] font-semibold uppercase tracking-wider text-[var(--accent)]">
              Financials &amp; Unit Economics
            </p>
            <h2 className="text-[clamp(1.6rem,2.6vw,2.2rem)] leading-[1.1] tracking-[-0.025em] font-semibold">
              Grounded cost breakdown
            </h2>
            <p className="text-[0.95rem] text-[var(--muted)] max-w-[66ch]">
              Separating verified zero-AI runtime assets in this repo from
              indicative public cloud/telephony rates (Dec 2026).
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="fluid-card p-6 space-y-2.5">
              <div className="inline-flex items-center gap-1.5 text-[0.8rem] font-semibold text-[var(--ok-ink)]">
                <Zap className="h-4 w-4" />
                Keypad Audio AI
              </div>
              <p className="text-[1.75rem] font-semibold tabular-nums leading-none">
                ₹0
              </p>
              <p className="text-[0.84rem] text-[var(--muted)] leading-[1.5]">
                Runtime AI cost per elder keypad call. All 28 Telugu, Hindi &amp;
                English WAV clips are pre-generated static files.
              </p>
            </div>

            <div className="fluid-card p-6 space-y-2.5">
              <div className="inline-flex items-center gap-1.5 text-[0.8rem] font-semibold text-[var(--accent)]">
                <Cpu className="h-4 w-4" />
                Gemini 2.5 Flash*
              </div>
              <p className="text-[1.45rem] font-semibold tabular-nums leading-tight">
                $0.30 / $2.50
              </p>
              <p className="text-[0.84rem] text-[var(--muted)] leading-[1.5]">
                Per 1M input / output tokens (indicative paid tier). Used only on
                touch-phone voice extraction (~₹0.02–0.15/call est.).
              </p>
            </div>

            <div className="fluid-card p-6 space-y-2.5">
              <div className="inline-flex items-center gap-1.5 text-[0.8rem] font-semibold text-[var(--accent)]">
                <PhoneCall className="h-4 w-4" />
                Twilio Voice (Demo)*
              </div>
              <p className="text-[1.45rem] font-semibold tabular-nums leading-tight">
                ~$0.0496/min
              </p>
              <p className="text-[0.84rem] text-[var(--muted)] leading-[1.5]">
                Indicative outbound route to India mobile + ~$1.15–$3.50/mo
                international sender number. Domestic SIP/PRI lowers state cost.
              </p>
            </div>

            <div className="fluid-card p-6 space-y-2.5">
              <div className="inline-flex items-center gap-1.5 text-[0.8rem] font-semibold text-[var(--ink)]">
                <IndianRupee className="h-4 w-4" />
                State Scale Lever
              </div>
              <p className="text-[1.45rem] font-semibold tabular-nums leading-tight">
                Domestic SIP
              </p>
              <p className="text-[0.84rem] text-[var(--muted)] leading-[1.5]">
                Routing through domestic telecom inside Tata DiNC (155337) avoids
                international Twilio transit; final contract rates are state-TBD.
              </p>
            </div>
          </div>

          <p className="text-[0.78rem] text-[var(--muted)]">
            *Indicative public developer pricing as of 2025/2026; prototype runs
            on Vercel hosting, Vercel Blob storage, Gemini Free Tier / API keys,
            and Twilio Voice. No fabricated state-budget savings claimed.
          </p>
        </section>
      </Reveal>

      {/* 3. VERIFIED TECH STACK */}
      <Reveal>
        <section className="space-y-5">
          <div className="space-y-1.5">
            <p className="text-[0.78rem] font-semibold uppercase tracking-wider text-[var(--accent)]">
              Tech Stack
            </p>
            <h2 className="text-[clamp(1.6rem,2.6vw,2.2rem)] leading-[1.1] tracking-[-0.025em] font-semibold">
              Exact stack powering this build
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {TECH_STACK.map((col) => {
              const Icon = col.icon;
              return (
                <div key={col.group} className="fluid-card p-5 space-y-3.5">
                  <div className="inline-flex items-center gap-2 font-semibold text-[0.95rem]">
                    <Icon className="h-4 w-4 text-[var(--accent)]" />
                    {col.group}
                  </div>
                  <ul className="space-y-2.5 text-[0.84rem]">
                    {col.items.map((item) => (
                      <li key={item.name} className="border-t border-[var(--hairline)] pt-2 first:border-0 first:pt-0">
                        <p className="font-semibold text-[var(--ink)]">
                          {item.name}
                        </p>
                        <p className="text-[0.78rem] text-[var(--muted)] mt-0.5">
                          {item.note}
                        </p>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
        </section>
      </Reveal>

      {/* 4. HOW IT HELPS UPCOMING PROJECT SANJEEVANI + GROUNDED NUMBERS */}
      <Reveal>
        <section className="clinical-dark-aura text-[var(--field-1-ink)] rounded-[2rem] p-7 sm:p-10 space-y-7">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-5 space-y-3">
              <p className="text-[0.78rem] font-semibold uppercase tracking-wider text-teal-200">
                Upcoming Project Sanjeevani (CareX / DiNC)
              </p>
              <h2 className="text-[clamp(1.6rem,2.6vw,2.2rem)] leading-[1.1] tracking-[-0.025em] font-semibold">
                Built as a downstream extension
              </h2>
              <p className="text-[0.93rem] leading-[1.6] text-teal-50/82">
                Project Sanjeevani&apos;s statewide trial began Dec 10, 2026
                (formal launch scheduled Jan 23, 2027 in Kakinada). ArogyaVani
                plugs directly after CareX records a visit or discharge — turning
                stored records into automated follow-up without forcing patients
                onto another portal.
              </p>
            </div>

            <div className="lg:col-span-7 grid grid-cols-2 gap-3.5">
              {SANJEEVANI_KEY_FIGURES.map((fig) => (
                <div
                  key={fig.value}
                  className="rounded-2xl bg-white/8 border border-white/12 p-4 sm:p-5 space-y-1.5"
                >
                  <p className="text-[clamp(1.7rem,2.6vw,2.25rem)] font-semibold leading-none tabular-nums text-white">
                    {fig.value}
                  </p>
                  <p className="text-[0.8rem] leading-[1.45] text-teal-50/78">
                    {fig.label}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-white/12">
            <div className="rounded-2xl bg-white/8 p-5 space-y-2">
              <div className="inline-flex items-center gap-2 text-[0.82rem] font-semibold text-emerald-300">
                <Activity className="h-4 w-4" />
                Live in this prototype
              </div>
              <ul className="space-y-1.5 text-[0.86rem] text-teal-50/86 list-disc pl-4">
                <li>Trilingual 2G keypad voice loop (TE / HI / EN)</li>
                <li>Gemini 2.5 Flash symptom &amp; medication extraction from mic</li>
                <li>No-phone caretaker &amp; ASHA fallback queue</li>
                <li>2-step confirmed 104 / 108 helpline transfer desk</li>
              </ul>
            </div>

            <div className="rounded-2xl bg-white/6 p-5 space-y-2">
              <div className="inline-flex items-center gap-2 text-[0.82rem] font-semibold text-teal-200">
                <Layers className="h-4 w-4" />
                Planned Sanjeevani add-ons (not yet coded)
              </div>
              <ul className="space-y-1.5 text-[0.86rem] text-teal-50/78 list-disc pl-4">
                <li>41-test deterministic risk radar (eGFR, urine ACR, FIB-4, Hb)</li>
                <li>15-second spoken Telugu DPDP consent receipt</li>
                <li>48-hour post-discharge proof-of-care &amp; billing check</li>
                <li>90-day earned refill packs for controlled chronic patients</li>
              </ul>
            </div>
          </div>
        </section>
      </Reveal>

      {/* 5. TIME, ENERGY, HUMAN RESOURCES SAVED & BENEFITS */}
      <Reveal>
        <section className="space-y-5">
          <div className="space-y-1.5">
            <p className="text-[0.78rem] font-semibold uppercase tracking-wider text-[var(--accent)]">
              Operational Impact
            </p>
            <h2 className="text-[clamp(1.6rem,2.6vw,2.2rem)] leading-[1.1] tracking-[-0.025em] font-semibold">
              Time, energy, and human resources saved
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {BENEFITS.map((b) => {
              const Icon = b.icon;
              return (
                <article key={b.title} className="fluid-card p-6 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="h-10 w-10 rounded-xl bg-[var(--surface-tint)] text-[var(--accent)] flex items-center justify-center">
                      <Icon className="h-5 w-5" />
                    </span>
                    <span className="text-[0.74rem] font-semibold text-[var(--accent)]">
                      {b.metric}
                    </span>
                  </div>
                  <h3 className="text-[1.08rem] font-semibold">{b.title}</h3>
                  <p className="text-[0.85rem] leading-[1.55] text-[var(--muted)]">
                    {b.detail}
                  </p>
                </article>
              );
            })}
          </div>
        </section>
      </Reveal>
    </div>
  );
}
