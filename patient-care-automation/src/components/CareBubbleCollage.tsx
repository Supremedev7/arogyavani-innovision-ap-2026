"use client";

import Image from "next/image";
import { StethoscopeHeroSvg, VoiceWaveSvg } from "@/components/MedicalSvgs";

export function CareBubbleCollage() {
  return (
    <div className="w-full max-w-[600px] mx-auto space-y-6">
      {/* Spacious, uncluttered circular portrait constellation */}
      <div className="relative w-full aspect-[1/0.92]">
        {/* Subtle animated concentric SVG orbital paths */}
        <svg
          viewBox="0 0 600 552"
          fill="none"
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 w-full h-full"
        >
          <circle
            cx="300"
            cy="276"
            r="242"
            stroke="#0b6e72"
            strokeOpacity="0.16"
            strokeWidth="1.5"
            strokeDasharray="6 11"
            className="loop-dash"
          />
          <circle
            cx="300"
            cy="276"
            r="172"
            stroke="#10a39a"
            strokeOpacity="0.2"
            strokeWidth="1.5"
          />
          <circle cx="300" cy="276" r="64" fill="#10a39a" fillOpacity="0.06" />

          {/* Gentle pulsing heartbeat dot floating in the open center */}
          <circle
            cx="308"
            cy="266"
            r="24"
            fill="#10a39a"
            fillOpacity="0.16"
            className="pulse-ring"
          />
          <circle
            cx="308"
            cy="266"
            r="22"
            fill="#ffffff"
            stroke="#0b6e72"
            strokeOpacity="0.22"
            strokeWidth="1.5"
          />
          <path
            d="M294 266h7l3.5-8 5 15 4-9 2.5 2h6"
            stroke="#0b6e72"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="ecg-trace"
          />

          {/* Tiny playful accent dots orbiting softly */}
          <circle cx="88" cy="240" r="6" fill="#56bfae" fillOpacity="0.65" className="float-gentle" />
          <circle
            cx="526"
            cy="242"
            r="5"
            fill="#0b6e72"
            fillOpacity="0.45"
            className="float-gentle"
            style={{ animationDelay: "1.2s" }}
          />
          <circle
            cx="288"
            cy="34"
            r="5.5"
            fill="#10a39a"
            fillOpacity="0.5"
            className="float-gentle"
            style={{ animationDelay: "2.1s" }}
          />
          <circle
            cx="502"
            cy="468"
            r="7"
            fill="#56bfae"
            fillOpacity="0.48"
            className="float-gentle"
            style={{ animationDelay: "0.7s" }}
          />
        </svg>

        {/* Primary bubble — Elderly woman on keypad phone (top-left, completely unobstructed) */}
        <div
          className="hero-rise absolute left-[2%] top-[3%] w-[44%] aspect-square rounded-full overflow-hidden ring-[6px] ring-white shadow-[0_24px_54px_-22px_rgba(6,63,70,0.32)] bg-[var(--surface-tint)] transition-transform duration-500 ease-out hover:scale-[1.04]"
          style={{ ["--i" as string]: 0 }}
        >
          <Image
            src="/images/hero-sanjeevani.jpg"
            alt="Elderly Andhra Pradesh woman listening calmly on a basic keypad phone"
            width={640}
            height={640}
            priority
            className="w-full h-full object-cover object-top"
          />
        </div>

        {/* Medium bubble — ANM Nurse (top-right, clear separation) */}
        <div
          className="hero-rise float-gentle absolute right-[4%] top-[6%] w-[32%] aspect-square rounded-full overflow-hidden ring-[5px] ring-white shadow-[0_20px_44px_-18px_rgba(6,63,70,0.28)] bg-[var(--surface-tint)] transition-transform duration-500 ease-out hover:scale-[1.05]"
          style={{ ["--i" as string]: 1, animationDelay: "0.6s" }}
        >
          <Image
            src="/images/anm-nurse.jpg"
            alt="ANM community nurse in Andhra Pradesh wearing a stethoscope"
            width={480}
            height={480}
            priority
            className="w-full h-full object-cover object-top"
          />
        </div>

        {/* Medium-large bubble — Elderly grandfather (bottom-right) */}
        <div
          className="hero-rise float-gentle absolute right-[6%] bottom-[6%] w-[36%] aspect-square rounded-full overflow-hidden ring-[6px] ring-white shadow-[0_24px_50px_-20px_rgba(6,63,70,0.3)] bg-[var(--surface-tint)] transition-transform duration-500 ease-out hover:scale-[1.04]"
          style={{ ["--i" as string]: 2, animationDelay: "1.8s" }}
        >
          <Image
            src="/images/elder-grandfather.jpg"
            alt="Smiling elderly grandfather from rural Andhra Pradesh"
            width={520}
            height={520}
            className="w-full h-full object-cover object-top"
          />
        </div>

        {/* Smaller bubble — Expectant mother (bottom-left) */}
        <div
          className="hero-rise float-gentle absolute left-[5%] bottom-[11%] w-[26%] aspect-square rounded-full overflow-hidden ring-[5px] ring-white shadow-[0_18px_40px_-16px_rgba(6,63,70,0.26)] bg-[var(--surface-tint)] transition-transform duration-500 ease-out hover:scale-[1.06]"
          style={{ ["--i" as string]: 3, animationDelay: "2.9s" }}
        >
          <Image
            src="/images/maternal-mother.jpg"
            alt="Calm expectant mother enrolled in maternal follow-up check-ins"
            width={380}
            height={380}
            className="w-full h-full object-cover object-top"
          />
        </div>

        {/* Small accent bubble — ASHA worker outreach (bottom-center) */}
        <div
          className="hero-rise absolute left-[35%] bottom-[3%] w-[19%] aspect-square rounded-full overflow-hidden ring-[4px] ring-white shadow-[0_16px_34px_-14px_rgba(6,63,70,0.26)] bg-[var(--surface-tint)] transition-transform duration-500 ease-out hover:scale-[1.08]"
          style={{ ["--i" as string]: 4 }}
        >
          <Image
            src="/images/asha-outreach.jpg"
            alt="ASHA health worker on village home visit"
            width={280}
            height={280}
            className="w-full h-full object-cover object-top"
          />
        </div>
      </div>

      {/* Dedicated airy stethoscope & Telugu voice bar placed cleanly below the collage */}
      <div className="fluid-panel rounded-full px-5 py-3 flex items-center justify-between gap-4 max-w-[460px] mx-auto">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-16 h-11 shrink-0">
            <StethoscopeHeroSvg className="w-full h-full" />
          </div>
          <div className="min-w-0">
            <p className="text-[0.875rem] font-semibold text-[var(--ink)] leading-tight truncate">
              Automated Telugu voice loop
            </p>
            <p className="text-[0.75rem] text-[var(--muted)] leading-tight truncate">
              Downstream from Sanjeevani CareX
            </p>
          </div>
        </div>
        <VoiceWaveSvg className="h-6 w-16 shrink-0" color="#0b6e72" />
      </div>
    </div>
  );
}
