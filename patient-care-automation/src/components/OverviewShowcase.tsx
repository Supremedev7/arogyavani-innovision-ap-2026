"use client";

import Link from "next/link";
import { useState } from "react";
import {
  ArrowRight,
  CalendarCheck,
  HeartHandshake,
  Phone,
  ShieldCheck,
  Sparkles,
  Stethoscope,
  Users,
} from "lucide-react";
import { Reveal } from "@/components/Reveal";
import { SANJEEVANI_KEY_FIGURES } from "@/data/sanjeevani";

const JOURNEY_STEPS = [
  {
    step: "01",
    label: "Enroll & Route",
    title: "Patient record enters from CareX or prefilled intake",
    description:
      "Add diagnosis, medicines, village, and phone status once. Households with a phone enter automated outreach; households without a phone route directly to their caretaker and ASHA worker.",
    highlights: [
      "Prefilled workflows for Elder Keypad & Chronic Recovery",
      "NO_PHONE safety net routes to family & ASHA immediately",
      "Zero app downloads or patient passwords",
    ],
    ctaLabel: "Try prefilled intake",
    ctaHref: "/demos",
  },
  {
    step: "02",
    label: "Call in 3 Languages",
    title: "Natural Telugu, Hindi, and English voice prompts",
    description:
      "Every outbound call opens with a clear trilingual menu (1 Telugu, 2 Hindi, 3 English). Pre-recorded studio WAV clips deliver crisp, calm guidance at zero runtime AI cost.",
    highlights: [
      "34 clean studio WAV clips (menu, 3 languages, wellness & AI)",
      "Works on basic 2G feature phones and modern smartphones",
      "Live Twilio outbound calls to verified phone numbers",
    ],
    ctaLabel: "Place a live call",
    ctaHref: "/live-call",
  },
  {
    step: "03",
    label: "Understand Replies",
    title: "Rules-first keypad handling + smooth live voice AI",
    description:
      "Simple 1 / 2 / 3 button replies resolve instantly with deterministic rules. On the AI Agent call, natural spoken audio is understood by Gemini 3.5 Flash Lite and answered in a calm human voice.",
    highlights: [
      "Negation-aware checks ensure 'no fever' never triggers panic",
      "Extracts structured symptoms[] and medication status",
      "Hands-free live talk-and-reply mode on Tab 4",
    ],
    ctaLabel: "Talk to AI Agent",
    ctaHref: "/demos",
  },
  {
    step: "04",
    label: "Act & Escalate",
    title: "Live Operations Desk with 2-step 104 / 108 transfer",
    description:
      "Routine updates close silently so clinical staff focus strictly on exceptions. Serious alerts require a second confirmation (3 → 1) before bridging to 104 / 108, filtering accidental presses.",
    highlights: [
      "Real-time roster, caretaker alerts & extracted summaries",
      "3 → 2 politely cancels false alarms",
      "3 → 1 logs diagnosis & medicines for urgent escalation",
    ],
    ctaLabel: "Open Operations",
    ctaHref: "/central",
  },
];

const AUDIENCES = [
  {
    icon: Phone,
    tag: "Basic 2G Keypad",
    title: "Elderly Daily Care",
    summary:
      "Seniors who cannot navigate smartphone portals simply answer a familiar phone call and press 1 (taken), 2 (later), or 3 (unwell) in Telugu, Hindi, or English.",
    points: [
      "No internet, apps, or typing needed",
      "Morning & night pill adherence check",
      "Automatic family/ASHA fallback if no phone",
    ],
    tone: "bg-white",
  },
  {
    icon: Stethoscope,
    tag: "Post-Discharge & Chronic",
    title: "Recovery & Side-Effect Watch",
    summary:
      "After hospital discharge or chemotherapy, calls screen for fever, wound pain, chills, vomiting, and missed prescriptions — flagging issues early before ICU visits.",
    points: [
      "Symptoms & medicine status synced to Operations",
      "Tracks taken, missed, delayed & side effects",
      "2-step verified 104 / 108 emergency transfer",
    ],
    tone: "bg-[#eaf4f1]",
  },
  {
    icon: CalendarCheck,
    tag: "Healthy Citizens",
    title: "45-Day Wellness Check-In",
    summary:
      "A gentle check-in for citizens who haven't needed a hospital visit — asking about overall energy, sleep, and small seasonal concerns like mild headaches or colds.",
    points: [
      "Warm, non-hospital wellness conversation",
      "Catches minor issues before they escalate",
      "Keeps preventive health records fresh",
    ],
    tone: "bg-white",
  },
];

export function OverviewJourneyStepper() {
  const [active, setActive] = useState(0);
  const current = JOURNEY_STEPS[active];

  return (
    <section className="max-w-[1280px] mx-auto px-6 sm:px-10 lg:px-12 py-12 lg:py-16">
      <Reveal className="space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-1.5">
            <p className="text-[0.78rem] font-semibold uppercase tracking-wider text-[var(--accent)]">
              End-to-End Workflow
            </p>
            <h2 className="text-[clamp(1.85rem,3vw,2.6rem)] leading-[1.06] tracking-[-0.025em] font-semibold">
              From discharge to safe recovery
            </h2>
          </div>
          <p className="text-[0.95rem] text-[var(--muted)] max-w-[44ch]">
            Select each step to see how ArogyaVani turns a single phone call
            into verified clinical action.
          </p>
        </div>

        {/* 4-Step Selector Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 bg-white/80 p-1.5 rounded-3xl border border-[var(--hairline)]">
          {JOURNEY_STEPS.map((item, idx) => {
            const isSelected = idx === active;
            return (
              <button
                key={item.step}
                type="button"
                onClick={() => setActive(idx)}
                className={`text-left rounded-2xl px-4 py-3.5 transition-all cursor-pointer ${
                  isSelected
                    ? "bg-[var(--ink)] text-white shadow-sm"
                    : "text-[var(--ink)] hover:bg-[var(--surface-tint)]"
                }`}
              >
                <span
                  className={`text-[0.72rem] font-bold tabular-nums ${
                    isSelected ? "text-teal-300" : "text-[var(--accent)]"
                  }`}
                >
                  {item.step}
                </span>
                <p className="font-semibold text-[0.92rem] leading-tight mt-1">
                  {item.label}
                </p>
              </button>
            );
          })}
        </div>

        {/* Active Step Detail Card */}
        <div
          key={current.step}
          className="tab-swap fluid-panel p-7 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center"
        >
          <div className="lg:col-span-6 space-y-4">
            <span className="inline-flex items-center gap-2 text-[0.78rem] font-semibold text-[var(--accent)] tabular-nums">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              Step {current.step} of 04
            </span>
            <h3 className="text-[clamp(1.45rem,2.2vw,1.95rem)] leading-[1.15] tracking-[-0.02em] font-semibold">
              {current.title}
            </h3>
            <p className="text-[0.98rem] leading-[1.6] text-[var(--muted)]">
              {current.description}
            </p>
            <div className="pt-1">
              <Link href={current.ctaHref} className="ui-btn ui-btn-primary">
                {current.ctaLabel}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6 space-y-3">
            {current.highlights.map((pt, i) => (
              <div
                key={pt}
                className="flex items-start gap-3.5 rounded-2xl bg-white border border-[var(--hairline)] p-4 text-[0.94rem]"
              >
                <span className="h-6 w-6 rounded-full bg-[var(--surface-tint)] text-[var(--accent)] text-[0.74rem] font-bold flex items-center justify-center shrink-0 mt-0.5 tabular-nums">
                  {i + 1}
                </span>
                <span className="leading-[1.5]">{pt}</span>
              </div>
            ))}
          </div>
        </div>
      </Reveal>
    </section>
  );
}

export function OverviewAudienceGrid() {
  return (
    <section className="max-w-[1280px] mx-auto px-6 sm:px-10 lg:px-12 py-10 lg:py-14 space-y-8">
      <Reveal className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <p className="text-[0.78rem] font-semibold uppercase tracking-wider text-[var(--accent)]">
            Built For Everyone
          </p>
          <h2 className="text-[clamp(1.85rem,3vw,2.6rem)] leading-[1.06] tracking-[-0.025em] font-semibold">
            Three tailored call experiences
          </h2>
        </div>
        <div className="inline-flex items-center gap-2 text-[0.88rem] font-medium text-[var(--muted)]">
          <Users className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
          Plus caretaker &amp; ASHA fallback for no-phone homes
        </div>
      </Reveal>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {AUDIENCES.map((aud, idx) => {
          const Icon = aud.icon;
          return (
            <Reveal key={aud.title} delayMs={idx * 70}>
              <article
                className={`fluid-card fluid-card-hover h-full p-7 flex flex-col justify-between gap-6 ${aud.tone}`}
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="h-11 w-11 rounded-2xl bg-[var(--surface-tint)] text-[var(--accent)] flex items-center justify-center">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <span className="rounded-full bg-[var(--bg)] border border-[var(--hairline)] px-3 py-1 text-[0.74rem] font-semibold text-[var(--ink)]">
                      {aud.tag}
                    </span>
                  </div>
                  <h3 className="text-[1.28rem] font-semibold tracking-[-0.015em]">
                    {aud.title}
                  </h3>
                  <p className="text-[0.94rem] leading-[1.6] text-[var(--muted)]">
                    {aud.summary}
                  </p>
                </div>

                <ul className="space-y-2 border-t border-[var(--hairline)] pt-4 text-[0.86rem] text-[var(--ink)]">
                  {aud.points.map((pt) => (
                    <li key={pt} className="flex items-center gap-2">
                      <span
                        className="h-1.5 w-1.5 rounded-full bg-[var(--accent)] shrink-0"
                        aria-hidden="true"
                      />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </article>
            </Reveal>
          );
        })}
      </div>
    </section>
  );
}

export function OverviewSanjeevaniBand() {
  return (
    <section className="max-w-[1280px] mx-auto px-6 sm:px-10 lg:px-12 py-10 lg:py-14">
      <Reveal className="clinical-dark-aura text-[var(--field-1-ink)] rounded-[2.25rem] p-8 sm:p-12 lg:p-14 space-y-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-5 space-y-4">
            <div className="inline-flex items-center gap-2 text-[0.78rem] font-semibold uppercase tracking-wider text-teal-200">
              <HeartHandshake className="h-4 w-4" aria-hidden="true" />
              Andhra Pradesh Context
            </div>
            <h2 className="text-[clamp(1.85rem,3vw,2.65rem)] leading-[1.06] tracking-[-0.025em] font-semibold">
              Designed to extend Project Sanjeevani
            </h2>
            <p className="text-[0.96rem] leading-[1.62] text-teal-50/82">
              Project Sanjeevani already brings digital health records and 41
              free village tests to primary health centres. ArogyaVani adds the
              automated voice layer after every visit so follow-up never stops
              at the clinic door.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link href="/central" className="ui-btn ui-btn-inverse">
                View architecture &amp; cost
              </Link>
              <Link
                href="/demos"
                className="ui-btn bg-white/10 text-white hover:bg-white/18 border border-white/15"
              >
                Try Calls Demo
              </Link>
            </div>
          </div>

          <div className="lg:col-span-7 grid grid-cols-2 gap-4">
            {SANJEEVANI_KEY_FIGURES.map((fig) => (
              <div
                key={fig.value}
                className="rounded-3xl bg-white/8 border border-white/12 p-5 sm:p-6 space-y-2"
              >
                <p className="text-[clamp(1.85rem,3vw,2.5rem)] font-semibold leading-none tabular-nums text-white">
                  {fig.value}
                </p>
                <p className="text-[0.84rem] leading-[1.45] text-teal-50/78">
                  {fig.label}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="border-t border-white/12 pt-7 grid grid-cols-1 md:grid-cols-3 gap-6 text-[0.9rem]">
          <div className="flex items-start gap-3">
            <ShieldCheck className="h-5 w-5 text-teal-300 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-white">Two-step safety check</p>
              <p className="text-teal-50/75 mt-0.5">
                Key 3 always asks for confirmation before triggering 104 / 108
                escalation, reducing accidental false alarms.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Phone className="h-5 w-5 text-teal-300 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-white">₹0 AI on routine calls</p>
              <p className="text-teal-50/75 mt-0.5">
                Cached Telugu, Hindi, and English audio handles everyday pill
                checks without calling an LLM on every ring.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Users className="h-5 w-5 text-teal-300 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-white">No-phone inclusive</p>
              <p className="text-teal-50/75 mt-0.5">
                Patients without a mobile automatically route updates to their
                registered family caretaker and ASHA worker.
              </p>
            </div>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
