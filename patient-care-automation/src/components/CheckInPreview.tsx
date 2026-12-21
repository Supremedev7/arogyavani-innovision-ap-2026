"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Volume2 } from "lucide-react";
import { VoiceWaveSvg } from "@/components/MedicalSvgs";
import protocolsJson from "@/data/protocols.json";
import {
  getAudioPathForTrack,
  getLocalizedPromptText,
  LANGUAGE_BCP47,
  LANGUAGE_LABELS,
  type PromptAudioKey,
} from "@/lib/audio";
import type {
  ConditionTrack,
  ProtocolDefinition,
  SupportedLanguage,
} from "@/lib/types";

const PROTOCOLS = protocolsJson as Record<ConditionTrack, ProtocolDefinition>;

const TRACK_TO_AUDIO_KEY: Record<ConditionTrack, PromptAudioKey> = {
  DAILY_MEDICINE: "daily_medicine",
  POST_DISCHARGE: "post_discharge",
  LONG_TERM_CANCER: "long_term_cancer",
};

const TRACK_TABS: Array<{ key: ConditionTrack; label: string }> = [
  { key: "DAILY_MEDICINE", label: "Daily medicine" },
  { key: "POST_DISCHARGE", label: "Post-surgery" },
  { key: "LONG_TERM_CANCER", label: "Post-chemo" },
];

export function CheckInPreview() {
  const [selected, setSelected] = useState<ConditionTrack>("DAILY_MEDICINE");
  const [lang, setLang] = useState<SupportedLanguage>("te");
  const [speaking, setSpeaking] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const protocol = PROTOCOLS[selected];
  const promptText = getLocalizedPromptText(TRACK_TO_AUDIO_KEY[selected], lang);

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
    const audioPath = getAudioPathForTrack(selected, lang);
    const audio = new Audio(audioPath);
    audioRef.current = audio;
    setSpeaking(true);
    audio.onended = () => setSpeaking(false);
    audio.onerror = () => {
      audioRef.current = null;
      if ("speechSynthesis" in window) {
        const utter = new SpeechSynthesisUtterance(promptText);
        utter.lang = LANGUAGE_BCP47[lang];
        utter.rate = 0.94;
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
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div
            role="tablist"
            aria-label="Follow-up tracks"
            className="inline-flex flex-wrap gap-1.5 bg-[var(--surface-tint)] p-1.5 rounded-full"
          >
            {TRACK_TABS.map((tab) => {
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
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className="inline-flex gap-1 bg-[var(--bg)] border border-[var(--hairline)] p-1 rounded-full">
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

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-5 clinical-dark-aura text-[var(--field-1-ink)] rounded-3xl p-6 sm:p-7 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <span className="text-[0.8rem] text-teal-100/80 font-medium">
                {LANGUAGE_LABELS[lang]} · {protocol.schedule_label}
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
              {speaking ? "Playing audio..." : "Play real WAV clip"}
            </button>
          </div>

          <div
            key={selected}
            className="lg:col-span-7 tab-swap space-y-5"
          >
            <h2
              id="track-preview-heading"
              className="text-[clamp(1.6rem,2.4vw,2.2rem)] leading-[1.12] tracking-[-0.025em] font-semibold text-[var(--ink)]"
            >
              {protocol.label}
            </h2>
            <p className="text-[0.98rem] leading-[1.58] text-[var(--muted)] max-w-[54ch]">
              Pre-generated studio audio plays instantly on both real Twilio
              phone calls and the interactive 2G keypad simulator.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="rounded-2xl bg-[var(--ok-bg)] text-[var(--ok-ink)] p-4">
                <div className="text-[0.82rem] font-semibold">Key 1</div>
                <div className="text-[0.84rem] mt-1">
                  {protocol.key_options["1"]}
                </div>
              </div>
              <div className="rounded-2xl bg-[var(--warn-bg)] text-[var(--warn-ink)] p-4">
                <div className="text-[0.82rem] font-semibold">Key 2</div>
                <div className="text-[0.84rem] mt-1">
                  {protocol.key_options["2"]}
                </div>
              </div>
              <div className="rounded-2xl bg-[var(--crit-bg)] text-[var(--crit-ink)] p-4">
                <div className="text-[0.82rem] font-semibold">Key 3 → 1/2</div>
                <div className="text-[0.84rem] mt-1">
                  {protocol.key_options["3"]}
                </div>
              </div>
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
