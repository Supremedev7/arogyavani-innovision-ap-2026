import Image from "next/image";
import Link from "next/link";
import {
  Activity,
  Baby,
  HeartPulse,
  Pill,
  PhoneForwarded,
  ShieldCheck,
} from "lucide-react";
import { CareBubbleCollage } from "@/components/CareBubbleCollage";
import { CheckInPreview } from "@/components/CheckInPreview";
import { CareXClosedLoopSvg } from "@/components/MedicalSvgs";
import { Reveal } from "@/components/Reveal";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";

const CARE_TIERS = [
  {
    icon: HeartPulse,
    title: "Chronic diseases and post-surgery recovery",
    detail:
      "After CareX logs a hospital release or chronic treatment, automated calls track wound recovery, fever, breathlessness, and early warning signs without requiring clinic visits.",
    cadence: "Days 1, 3, 7, 14, 30",
    tone: "bg-white",
  },
  {
    icon: Activity,
    title: "Medication side-effect screening",
    detail:
      "Short Telugu voice prompts ask whether prescribed medicines are causing nausea, dizziness, rashes, or persistent vomiting, escalating serious reactions immediately.",
    cadence: "Live Telugu triage",
    tone: "bg-[#eaf4f1]",
  },
  {
    icon: Pill,
    title: "Elderly daily pill adherence",
    detail:
      "Calls basic 2G keypad phones to verify morning and night doses. Missed replies or no-phone elders route straight to family caretakers and local ASHA workers.",
    cadence: "Morning & night loop",
    tone: "bg-[#eaf4f1]",
  },
  {
    icon: Baby,
    title: "Maternal and pregnancy check-ins",
    detail:
      "Planned tier checking how expectant mothers feel week to week, flagging headaches, swelling, bleeding, or anything unusual so doctors and 102 Thalli Bidda act early.",
    cadence: "Planned CareX tier",
    tone: "bg-white",
  },
];

const SANJEEVANI_HIGHLIGHTS = [
  {
    title: "Zero-portal Telugu voice loop",
    status: "Live in demo",
    detail:
      "Works on any basic phone with 1 / 2 / 3 presses, natural Telugu speech, and automatic caretaker and ASHA routing when a resident has no phone.",
  },
  {
    title: "41-test deterministic risk radar",
    status: "Planned add-on",
    detail:
      "Reads Sanjeevani CareX lab trends (eGFR, urine ACR, FIB-4 liver score, Hb anaemia) to catch kidney decline and silent NCDs years earlier at zero extra AI cost.",
  },
  {
    title: "DPDP voice consent and 48h audit",
    status: "Planned add-on",
    detail:
      "Fifteen-second spoken Telugu consent receipt plus post-discharge proof-of-care verification checking free medicines and preventing illegal cash charges.",
  },
];

export default function HomePage() {
  return (
    <div className="min-h-[100svh] clinical-aura text-[var(--ink)] overflow-x-clip">
      <SiteHeader active="home" />

      {/* Subtle layered organic atmosphere shapes */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
      >
        <div className="subtle-dot-grid absolute inset-0 opacity-75" />
        <div className="aura-blob absolute -top-24 -left-24 w-[420px] h-[420px] rounded-full bg-teal-300/20 blur-3xl" />
        <div className="aura-blob-slow absolute top-[28vh] -right-28 w-[460px] h-[460px] rounded-full bg-emerald-200/25 blur-3xl" />
      </div>

      {/* Hero: Asymmetric editorial lead left + layered animated stethoscope & portrait right */}
      <section className="max-w-[1320px] mx-auto px-6 sm:px-10 lg:px-12 pt-10 pb-20 lg:pt-14 lg:pb-28">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center">
          <div className="lg:col-span-6 space-y-7">
            <h1 className="text-[clamp(2.6rem,5.2vw,4.55rem)] leading-[0.98] tracking-[-0.035em] font-semibold text-[var(--ink)]">
              <span className="mask-line">
                <span className="hero-line" style={{ ["--i" as string]: 0 }}>
                  Closed-loop care
                </span>
              </span>
              <span className="mask-line">
                <span className="hero-line" style={{ ["--i" as string]: 1 }}>
                  for Sanjeevani CareX.
                </span>
              </span>
            </h1>

            <p
              className="hero-rise text-[clamp(1.0625rem,1.35vw,1.25rem)] leading-[1.58] text-[var(--muted)] max-w-[46ch]"
              style={{ ["--i" as string]: 1 }}
            >
              ArogyaVani is an extension for Andhra Pradesh&apos;s Project
              Sanjeevani. Using discharge and treatment data uploaded from
              Sanjeevani CareX, it runs automatic Telugu voice check-ins across
              chronic recovery, elderly medications, side effects, and maternal
              watch, demonstrated live here for Innovision AP 2026.
            </p>

            <div
              className="hero-rise flex flex-wrap items-center gap-3.5 pt-1"
              style={{ ["--i" as string]: 2 }}
            >
              <Link href="/hospital" className="ui-btn ui-btn-primary">
                Run live CareX demo
              </Link>
              <Link href="/sanjeevani" className="ui-btn ui-btn-subtle">
                Explore Sanjeevani add-on
              </Link>
            </div>

            <div
              className="hero-rise flex flex-wrap items-center gap-x-8 gap-y-3 pt-4 text-[0.9rem] text-[var(--muted)] tabular-nums"
              style={{ ["--i" as string]: 3 }}
            >
              <div>
                <span className="font-semibold text-[var(--ink)]">1,800</span>{" "}
                PHCs &amp; UPHCs in trial
              </div>
              <div>
                <span className="font-semibold text-[var(--ink)]">41</span> free
                village blood tests
              </div>
              <div>
                <span className="font-semibold text-[var(--ink)]">155337</span>{" "}
                CareX DiNC line
              </div>
            </div>
          </div>

          {/* Right fluid round collage bubbles: elders, ANM nurse, expectant mother, ASHA worker */}
          <div className="lg:col-span-6 relative">
            <CareBubbleCollage />
          </div>
        </div>
      </section>

      {/* Section 2: Animated Sanjeevani CareX Closed-Loop Diagram */}
      <section className="max-w-[1320px] mx-auto px-6 sm:px-10 lg:px-12 py-12 lg:py-16">
        <Reveal className="fluid-panel p-6 sm:p-10 lg:p-12 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-5 space-y-5">
            <h2 className="text-[clamp(1.9rem,3vw,2.75rem)] leading-[1.08] tracking-[-0.025em] font-semibold text-[var(--ink)]">
              One downstream loop powered by CareX
            </h2>
            <p className="text-[1.03125rem] leading-[1.58] text-[var(--muted)]">
              We do not ask patients to adopt another app or portal. Data
              originates solely inside Sanjeevani CareX when a clinic records a
              visit or discharge; ArogyaVani automates outreach, catches risk
              early, and returns every outcome to the care desk.
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              <Link href="/central" className="ui-btn ui-btn-primary">
                Open operations desk
              </Link>
              <Link href="/keypad" className="ui-btn ui-btn-subtle">
                Preview handset
              </Link>
            </div>
          </div>

          <div className="lg:col-span-7">
            <CareXClosedLoopSvg className="w-full h-auto" />
          </div>
        </Reveal>
      </section>

      {/* Section 3: Asymmetric 4 Care Tiers Grid (Chronic, Side Effects, Elderly Pills, Maternal Watch) */}
      <section className="max-w-[1320px] mx-auto px-6 sm:px-10 lg:px-12 py-16 lg:py-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <Reveal className="lg:col-span-4 lg:sticky lg:top-24 space-y-4">
            <h2 className="text-[clamp(1.95rem,3.2vw,2.9rem)] leading-[1.06] tracking-[-0.025em] font-semibold text-[var(--ink)]">
              Who this loop watches over
            </h2>
            <p className="text-[1.03125rem] leading-[1.58] text-[var(--muted)]">
              Tailored Telugu call tracks focus human doctor and ASHA time only
              where symptoms, missed doses, or recovery risks emerge.
            </p>
            <div className="pt-2 flex items-center gap-3 text-[0.9rem] font-semibold text-[var(--ink)]">
              <PhoneForwarded className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
              Live transfer to 104 / 108 on urgent replies
            </div>
            <div className="flex items-center gap-3 text-[0.9rem] font-semibold text-[var(--ink)]">
              <ShieldCheck className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
              No-phone fallback via caretaker &amp; ASHA
            </div>
          </Reveal>

          <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-5">
            {CARE_TIERS.map((tier, idx) => {
              const Icon = tier.icon;
              return (
                <Reveal
                  key={tier.title}
                  delayMs={idx * 70}
                  className={idx % 2 === 1 ? "sm:translate-y-8" : ""}
                >
                  <article
                    className={`fluid-card fluid-card-hover h-full p-7 space-y-4 ${tier.tone}`}
                  >
                    <div className="h-11 w-11 rounded-2xl bg-[var(--surface-tint)] text-[var(--accent)] flex items-center justify-center">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <h3 className="text-[1.25rem] leading-[1.22] tracking-[-0.015em] font-semibold text-[var(--ink)]">
                      {tier.title}
                    </h3>
                    <p className="text-[0.95rem] leading-[1.58] text-[var(--muted)]">
                      {tier.detail}
                    </p>
                    <p className="text-[0.875rem] font-semibold text-[var(--accent)] pt-1">
                      {tier.cadence}
                    </p>
                  </article>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* Section 4: Interactive Telugu Track Preview */}
      <CheckInPreview />

      {/* Section 5: Prominent Project Sanjeevani Add-On Showcase */}
      <section className="max-w-[1320px] mx-auto px-6 sm:px-10 lg:px-12 pt-16 lg:pt-24">
        <Reveal className="clinical-dark-aura text-[var(--field-1-ink)] rounded-[2.25rem] p-8 sm:p-12 lg:p-16 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center overflow-hidden">
          <div className="lg:col-span-5 space-y-6">
            <h2 className="text-[clamp(2rem,3.4vw,3.1rem)] leading-[1.04] tracking-[-0.03em] font-semibold">
              Built as a Sanjeevani scheme add-on
            </h2>
            <p className="text-[1rem] leading-[1.6] text-teal-50/85">
              Project Sanjeevani already links 1,800 PHCs/UPHCs, 60 portals, and
              41 free village tests. Our extension turns passive records into
              proactive prevention, spoken DPDP consent, and zero-leak scheme
              navigation across Andhra Pradesh.
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              <Link href="/sanjeevani" className="ui-btn ui-btn-inverse">
                Open Sanjeevani hub
              </Link>
              <Link
                href="/sanjeevani#benefit-stacker"
                className="ui-btn bg-white/10 text-white hover:bg-white/18 border border-white/15"
              >
                Scheme finder
              </Link>
            </div>
          </div>

          <div className="lg:col-span-7 space-y-4">
            {SANJEEVANI_HIGHLIGHTS.map((item) => (
              <div
                key={item.title}
                className="bg-white/8 border border-white/12 rounded-2xl p-6 space-y-2"
              >
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="text-[1.15rem] font-semibold text-white">
                    {item.title}
                  </h3>
                  <span className="text-[0.8125rem] text-teal-200 font-medium">
                    {item.status}
                  </span>
                </div>
                <p className="text-[0.9375rem] leading-[1.55] text-teal-50/82">
                  {item.detail}
                </p>
              </div>
            ))}
          </div>
        </Reveal>
      </section>

      {/* Section 6: Andhra Pradesh Context Band */}
      <section className="max-w-[1320px] mx-auto px-6 sm:px-10 lg:px-12 pt-16 lg:pt-24">
        <Reveal className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <div className="lg:col-span-7 rounded-[2rem] overflow-hidden relative min-h-[280px] shadow-[0_24px_54px_-28px_rgba(6,63,70,0.28)]">
            <Image
              src="/images/delta-landscape.jpg"
              alt="Morning mist over green paddy fields in the Godavari delta, Andhra Pradesh"
              width={1400}
              height={875}
              className="w-full h-full object-cover"
            />
          </div>

          <div className="lg:col-span-5 grid grid-cols-2 gap-4">
            <div className="fluid-card p-6 flex flex-col justify-between">
              <p className="text-[clamp(2rem,3vw,2.75rem)] font-semibold leading-none tabular-nums">
                28
              </p>
              <p className="text-[0.9rem] text-[var(--muted)] mt-4">
                Districts covered in AP&apos;s December 2026 Sanjeevani rollout.
              </p>
            </div>
            <div className="fluid-card p-6 flex flex-col justify-between">
              <p className="text-[clamp(2rem,3vw,2.75rem)] font-semibold leading-none tabular-nums">
                60
              </p>
              <p className="text-[0.9rem] text-[var(--muted)] mt-4">
                State and central portals unified inside CareX.
              </p>
            </div>
            <div className="col-span-2 fluid-card p-6 flex items-center justify-between gap-4">
              <div>
                <p className="text-[1.1rem] font-semibold">
                  Interactive judge demonstration
                </p>
                <p className="text-[0.875rem] text-[var(--muted)] mt-1">
                  Test intake, Telugu voice call, caretaker fallback, and
                  helpline escalation end to end.
                </p>
              </div>
              <Link
                href="/hospital"
                className="ui-btn ui-btn-primary shrink-0"
              >
                Open demo
              </Link>
            </div>
          </div>
        </Reveal>
      </section>

      <SiteFooter />
    </div>
  );
}
