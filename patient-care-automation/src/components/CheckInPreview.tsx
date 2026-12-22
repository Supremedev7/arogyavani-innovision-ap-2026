"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Volume2 } from "lucide-react";
import { VoiceWaveSvg } from "@/components/MedicalSvgs";
import {
  getAudioPath,
  getLocalizedPromptText,
  LANGUAGE_BCP47,
  LANGUAGE_LABELS,
  type PromptAudioKey,
} from "@/lib/audio";
import type { SupportedLanguage } from "@/lib/types";

type PreviewTrackKey =
  | "daily_medicine"
  | "post_discharge"
  | "long_term_cancer"
  | "routine_45day";

const PREVIEW_TRACKS: Array<{
  key: PreviewTrackKey;
  tab: string;
  title: string;
  schedule: string;
  description: string;
  options: Array<{ label: string; detail: string; tone: string }>;
}> = [
  {
    key: "daily_medicine",
    tab: "Daily medicine",
    title: "Daily Medicine Check-In",
    schedule: "Morning & night",
    description:
      "Simple keypad call for elders verifying whether morning and night tablets were taken on time.",
    options: [
      {
        label: "Key 1",
        detail: "Medicines taken on time",
        tone: "bg-[var(--ok-bg)] text-[var(--ok-ink)]",
      },
      {
        label: "Key 2",
        detail: "Will take later / remind in 2h",
        tone: "bg-[var(--warn-bg)] text-[var(--warn-ink)]",
      },
      {
        label: "Key 3 → 1/2",
        detail: "Feeling unwell (confirmed escalation)",
        tone: "bg-[var(--crit-bg)] text-[var(--crit-ink)]",
      },
    ],
  },
  {
    key: "post_discharge",
    tab: "Post-surgery",
    title: "Post-Discharge Recovery Watch",
    schedule: "Days 1, 3, 7, 14, 30",
    description:
      "Checks wound comfort, fever, and medication side effects after returning home from the hospital.",
    options: [
      {
        label: "Key 1",
        detail: "Recovering well, no fever or pain",
        tone: "bg-[var(--ok-bg)] text-[var(--ok-ink)]",
      },
      {
        label: "Key 2",
        detail: "Mild discomfort — nurse follow-up",
        tone: "bg-[var(--warn-bg)] text-[var(--warn-ink)]",
      },
      {
        label: "Key 3 → 1/2",
        detail: "Severe pain or high fever",
        tone: "bg-[var(--crit-bg)] text-[var(--crit-ink)]",
      },
    ],
  },
  {
    key: "long_term_cancer",
    tab: "Post-chemo",
    title: "Post-Chemotherapy Side-Effect Check",
    schedule: "High-risk cycle days",
    description:
      "Monitors for febrile neutropenia warning signs including chills, high fever, persistent vomiting, and weakness.",
    options: [
      {
        label: "Key 1",
        detail: "No chills, fever, or vomiting",
        tone: "bg-[var(--ok-bg)] text-[var(--ok-ink)]",
      },
      {
        label: "Key 2",
        detail: "Mild fatigue — notify caretaker",
        tone: "bg-[var(--warn-bg)] text-[var(--warn-ink)]",
      },
      {
        label: "Key 3 → 1/2",
        detail: "High fever or urgent chills",
        tone: "bg-[var(--crit-bg)] text-[var(--crit-ink)]",
      },
    ],
  },
  {
    key: "routine_45day",
    tab: "45-Day healthy",
    title: "45-Day Routine Wellness Check-In",
    schedule: "Every 45 days",
    description:
      "Warm check-in for healthy citizens with no hospital visit — asking about energy, sleep, and small seasonal concerns.",
    options: [
      {
        label: "Healthy",
        detail: "Good sleep & energy, no issues",
        tone: "bg-[var(--ok-bg)] text-[var(--ok-ink)]",
      },
      {
        label: "Mild issue",
        detail: "Light cold, cough, or headache",
        tone: "bg-[var(--warn-bg)] text-[var(--warn-ink)]",
      },
      {
        label: "Flagged",
        detail: "Needs clinic or nurse check",
        tone: "bg-[var(--crit-bg)] text-[var(--crit-ink)]",
      },
    ],
  },
];

export function CheckInPreview() {
  const [selected, setSelected] = useState<PreviewTrackKey>("daily_medicine");
  const [lang, setLang] = useState<SupportedLanguage>("te");
  const [speaking, setSpeaking] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const track =
    PREVIEW_TRACKS.find((t) => t.key === selected) ?? PREVIEW_TRACKS[0];
  const promptText = getLocalizedPromptText(selected as PromptAudioKey, lang);

  function stopAudio() {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      audioRef.current = null;
    }
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    setSpeaking(false);
  }

  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  function playPrompt() {
    if (typeof window === "undefined") return;
    stopAudio();
    const audioPath = getAudioPath(selected as PromptAudioKey, lang);
    const audio = new Audio(audioPath);
    audioRef.current = audio;
    setSpeaking(true);
    audio.onended = () => setSpeaking(false);
    audio.onerror = () => {
      audioRef.current = null;
      if ("speechSynthesis" in window) {
        const utter = new SpeechSynthesisUtterance(promptText);
        utter.lang = LANGUAGE_BCP47[lang];
        utter.rate = 0.9;
        utter.pitch = 0.9;
        utter.onend = () => setSpeaking(false);
        utter.onerror = () => setSpeaking(false);
        window.speechSynthesis.speak(utter);
      } else {
        setSpeaking(false);
      }
    };
    void audio.play().catch(() => {
      setSpeaking(false);
    });
  }

  return (
    <section
      aria-labelledby="track-preview-heading"
      className="max-w-[1280px] mx-auto px-6 sm:px-10 lg:px-12 py-12"
    >
      <div className="fluid-panel p-7 sm:p-10 lg:p-12 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-1">
            <p className="text-[0.78rem] font-semibold uppercase tracking-wider text-[var(--accent)]">
              Studio Audio Library
            </p>
            <h2 className="text-[clamp(1.65rem,2.6vw,2.2rem)] leading-[1.1] tracking-[-0.025em] font-semibold">
              Hear the real voice prompts
            </h2>
          </div>

          <div className="inline-flex gap-1 bg-[var(--bg)] border border-[var(--hairline)] p-1 rounded-full self-start sm:self-auto">
            {(["te", "hi", "en"] as SupportedLanguage[]).map((code) => (
              <button
                key={code}
                type="button"
                onClick={() => {
                  stopAudio();
                  setLang(code);
                }}
                className={`px-3 py-1 rounded-full text-[0.8rem] font-semibold cursor-pointer transition-colors ${
                  lang === code
                    ? "bg-[var(--accent)] text-white"
                    : "text-[var(--muted)] hover:text-[var(--ink)]"
                }`}
              >
                {LANGUAGE_LABELS[code]}
              </button>
            ))}
          </div>
        </div>

        <div
          role="tablist"
          aria-label="Follow-up tracks"
          className="inline-flex flex-wrap gap-1.5 bg-[var(--surface-tint)] p-1.5 rounded-full"
        >
          {PREVIEW_TRACKS.map((tab) => {
            const active = selected === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  stopAudio();
                  setSelected(tab.key);
                }}
                className={`px-4 py-2 rounded-full text-[0.88rem] cursor-pointer transition-colors duration-200 ${
                  active
                    ? "bg-[var(--ink)] text-white font-semibold shadow-sm"
                    : "text-[var(--muted)] font-medium hover:text-[var(--ink)]"
                }`}
              >
                {tab.tab}
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-5 clinical-dark-aura text-[var(--field-1-ink)] rounded-3xl p-6 sm:p-7 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <span className="text-[0.8rem] text-teal-100/80 font-medium">
                {LANGUAGE_LABELS[lang]} · {track.schedule}
              </span>
              <VoiceWaveSvg
                className="h-5 w-14 shrink-0"
                color={speaking ? "#5eead4" : "#99f6e4"}
              />
            </div>
            <p
              key={`${selected}-${lang}`}
              className="tab-swap text-[1rem] leading-[1.6] text-white/95"
              lang={lang}
            >
              {promptText}
            </p>
            <button
              type="button"
              onClick={playPrompt}
              className="inline-flex items-center gap-2 rounded-full bg-white/14 hover:bg-white/22 px-4 py-2 text-[0.85rem] font-semibold text-white cursor-pointer transition-colors"
            >
              <Volume2 className="h-4 w-4" aria-hidden="true" />
              {speaking ? "Playing voice..." : "Play audio clip"}
            </button>
          </div>

          <div key={selected} className="lg:col-span-7 tab-swap space-y-5">
            <h3
              id="track-preview-heading"
              className="text-[clamp(1.5rem,2.2vw,2rem)] leading-[1.14] tracking-[-0.02em] font-semibold text-[var(--ink)]"
            >
              {track.title}
            </h3>
            <p className="text-[0.98rem] leading-[1.58] text-[var(--muted)] max-w-[54ch]">
              {track.description}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {track.options.map((opt) => (
                <div
                  key={opt.label}
                  className={`rounded-2xl p-4 ${opt.tone}`}
                >
                  <div className="text-[0.82rem] font-semibold">{opt.label}</div>
                  <div className="text-[0.84rem] mt-1">{opt.detail}</div>
                </div>
              ))}
            </div>
            <div className="flex flex-wrap gap-3 pt-1">
              <Link href="/demos" className="ui-btn ui-btn-primary">
                Open Calls Demo
              </Link>
              <Link href="/live-call" className="ui-btn ui-btn-subtle">
                Test Live Call
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
