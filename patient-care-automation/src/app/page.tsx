import Link from "next/link";
import {
  Activity,
  Bot,
  CalendarCheck,
  Phone,
  PhoneCall,
} from "lucide-react";
import { CheckInPreview } from "@/components/CheckInPreview";
import { IntroVideoShowcase } from "@/components/IntroVideoShowcase";
import {
  HeroSignalArchitectureSvg,
  VoicePipelineDiagramSvg,
} from "@/components/MedicalSvgs";
import {
  OverviewAudienceGrid,
  OverviewJourneyStepper,
  OverviewSanjeevaniBand,
} from "@/components/OverviewShowcase";
import { Reveal } from "@/components/Reveal";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";

const CAPABILITIES = [
  {
    icon: Phone,
    title: "2G Elder Keypad Check-Ins",
    detail:
      "Calls basic keypad phones with a trilingual opener (1 Telugu · 2 Hindi · 3 English), daily pill verification (1 Taken · 2 Later · 3 Urgent), and 2-step 104 / 108 confirmation.",
    tag: "Elder Demo",
    href: "/demos",
  },
  {
    icon: Activity,
    title: "Chronic & Surgery Recovery",
    detail:
      "Prefilled discharge intake feeds realistic smartphone calls that gather recovery updates, extract structured symptoms & medication status, and route urgent alerts to Operations.",
    tag: "Recovery Demo",
    href: "/demos",
  },
  {
    icon: CalendarCheck,
    title: "45-Day Healthy Wellness Check",
    detail:
      "Gentle check-in for citizens with no hospital visit — asking how their energy and sleep feel and catching mild seasonal issues early before a clinic trip is needed.",
    tag: "Wellness Audio",
    href: "/demos",
  },
  {
    icon: Bot,
    title: "Direct AI Agent & Live Calls",
    detail:
      "Full smartphone experience dialing into a smooth, natural-voice Gemini AI health agent with hands-free talk-and-reply, plus real outbound Twilio calls to verified phones.",
    tag: "Live Voice",
    href: "/live-call",
  },
];

export default function HomePage() {
  return (
    <div className="min-h-[100svh] clinical-aura text-[var(--ink)] overflow-x-clip">
      <SiteHeader active="home" />

      {/* Subtle architectural atmosphere */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
      >
        <div className="subtle-dot-grid absolute inset-0 opacity-60" />
        <div className="aura-blob absolute -top-24 -left-24 w-[420px] h-[420px] rounded-full bg-teal-300/18 blur-3xl" />
        <div className="aura-blob-slow absolute top-[26vh] -right-28 w-[440px] h-[440px] rounded-full bg-emerald-200/20 blur-3xl" />
      </div>

      {/* 1. Hero */}
      <section className="max-w-[1280px] mx-auto px-6 sm:px-10 lg:px-12 pt-10 pb-14 lg:pt-14 lg:pb-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
          <div className="lg:col-span-6 space-y-6">
            <h1 className="text-[clamp(2.55rem,5vw,4.35rem)] leading-[0.98] tracking-[-0.035em] font-semibold text-[var(--ink)]">
              <span className="mask-line">
                <span className="hero-line" style={{ ["--i" as string]: 0 }}>
                  Voice-first patient
                </span>
              </span>
              <span className="mask-line">
                <span className="hero-line" style={{ ["--i" as string]: 1 }}>
                  follow-up, live.
                </span>
              </span>
            </h1>

            <p
              className="hero-rise text-[clamp(1.02rem,1.25vw,1.16rem)] leading-[1.6] text-[var(--muted)] max-w-[46ch]"
              style={{ ["--i" as string]: 1 }}
            >
              ArogyaVani automates post-discharge, daily medicine, and 45-day
              wellness check-ins in Telugu, Hindi, and English — from basic 2G
              keypad phones to smooth live AI voice calls.
            </p>

            <div
              className="hero-rise flex flex-wrap items-center gap-3 pt-1"
              style={{ ["--i" as string]: 2 }}
            >
              <Link href="/demos" className="ui-btn ui-btn-primary">
                Open Calls Demo
              </Link>
              <Link href="/live-call" className="ui-btn ui-btn-subtle">
                <PhoneCall className="h-4 w-4" aria-hidden="true" />
                Place Live Call
              </Link>
            </div>

            <div
              className="hero-rise grid grid-cols-3 gap-4 max-w-[420px] pt-4 border-t border-[var(--hairline)] text-[0.84rem] text-[var(--muted)] tabular-nums"
              style={{ ["--i" as string]: 3 }}
            >
              <div>
                <div className="text-[1.3rem] font-semibold text-[var(--ink)]">
                  3
                </div>
                <div>Languages</div>
              </div>
              <div>
                <div className="text-[1.3rem] font-semibold text-[var(--ink)]">
                  34
                </div>
                <div>Voice Prompts</div>
              </div>
              <div>
                <div className="text-[1.3rem] font-semibold text-[var(--ink)]">
                  4
                </div>
                <div>Call Flows</div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="fluid-panel p-4 sm:p-5">
              <HeroSignalArchitectureSvg className="w-full h-auto" />
            </div>
          </div>
        </div>
      </section>

      {/* 2. Antigravity-style near-full-bleed scroll-scaled intro video */}
      <IntroVideoShowcase />

      {/* 3. Interactive 4-step end-to-end journey */}
      <OverviewJourneyStepper />

      {/* 4. Core Capabilities */}
      <section className="max-w-[1280px] mx-auto px-6 sm:px-10 lg:px-12 py-10 lg:py-14 space-y-8">
        <Reveal className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-1.5">
            <p className="text-[0.78rem] font-semibold uppercase tracking-wider text-[var(--accent)]">
              Core Platform
            </p>
            <h2 className="text-[clamp(1.85rem,3vw,2.6rem)] leading-[1.06] tracking-[-0.025em] font-semibold">
              Everything ArogyaVani does
            </h2>
            <p className="text-[1rem] text-[var(--muted)] max-w-[54ch]">
              Every module below is interactive across Calls Demo, Live Call,
              and Operations.
            </p>
          </div>
          <Link href="/central" className="ui-btn ui-btn-subtle shrink-0">
            Open Operations
          </Link>
        </Reveal>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {CAPABILITIES.map((cap, idx) => {
            const Icon = cap.icon;
            return (
              <Reveal key={cap.title} delayMs={idx * 60}>
                <Link
                  href={cap.href}
                  className="fluid-card fluid-card-hover block h-full p-7 space-y-3.5"
                >
                  <div className="flex items-center justify-between gap-3">
                    <span className="h-10 w-10 rounded-xl bg-[var(--surface-tint)] text-[var(--accent)] flex items-center justify-center">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <span className="text-[0.75rem] font-semibold text-[var(--accent)]">
                      {cap.tag}
                    </span>
                  </div>
                  <h3 className="text-[1.22rem] leading-[1.22] tracking-[-0.015em] font-semibold">
                    {cap.title}
                  </h3>
                  <p className="text-[0.94rem] leading-[1.58] text-[var(--muted)]">
                    {cap.detail}
                  </p>
                </Link>
              </Reveal>
            );
          })}
        </div>
      </section>

      {/* 5. Animated Conduit Pipeline Diagram */}
      <section className="max-w-[1280px] mx-auto px-6 sm:px-10 lg:px-12 py-8 lg:py-12">
        <Reveal className="fluid-panel p-6 sm:p-8 lg:p-10 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div className="space-y-1">
              <p className="text-[0.78rem] font-semibold uppercase tracking-wider text-[var(--accent)]">
                Signal Flow
              </p>
              <h2 className="text-[clamp(1.5rem,2.4vw,2rem)] leading-[1.12] tracking-[-0.025em] font-semibold">
                How every call flows
              </h2>
              <p className="text-[0.95rem] text-[var(--muted)]">
                Keypad tones, recorded speech, and real Twilio calls converge
                into one operations desk.
              </p>
            </div>
            <span className="text-[0.8rem] font-semibold text-[var(--accent)] tabular-nums">
              104 / 108 · 2-step transfer
            </span>
          </div>
          <VoicePipelineDiagramSvg className="w-full h-auto" />
        </Reveal>
      </section>

      {/* 6. Audience Comparison Cards */}
      <OverviewAudienceGrid />

      {/* 7. Trilingual Studio Audio Library (including 45-Day Healthy) */}
      <CheckInPreview />

      {/* 8. Project Sanjeevani Scale & Safety Band */}
      <OverviewSanjeevaniBand />

      {/* 9. Clean Final CTA Strip */}
      <section className="max-w-[1280px] mx-auto px-6 sm:px-10 lg:px-12 pt-4 pb-6">
        <Reveal className="fluid-card p-8 sm:p-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-1.5 max-w-[56ch]">
            <h2 className="text-[clamp(1.5rem,2.4vw,2.1rem)] font-semibold tracking-[-0.02em]">
              Ready to try the full experience?
            </h2>
            <p className="text-[0.96rem] text-[var(--muted)]">
              Explore all four mobile simulators, dial a real phone number, or
              review system architecture and costs.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Link href="/demos" className="ui-btn ui-btn-primary">
              Calls Demo
            </Link>
            <Link href="/live-call" className="ui-btn ui-btn-subtle">
              Live Call
            </Link>
            <Link href="/central" className="ui-btn ui-btn-subtle">
              Operations
            </Link>
          </div>
        </Reveal>
      </section>

      <SiteFooter />
    </div>
  );
}
