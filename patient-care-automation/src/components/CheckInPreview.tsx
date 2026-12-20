"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Volume2 } from "lucide-react";
import { VoiceWaveSvg } from "@/components/MedicalSvgs";
import protocolsJson from "@/data/protocols.json";
import { getAudioPathForTrack } from "@/lib/audio";
import type { ConditionTrack, ProtocolDefinition } from "@/lib/types";

const PROTOCOLS = protocolsJson as Record<ConditionTrack, ProtocolDefinition>;

const TRACK_TABS: Array<{ key: ConditionTrack; label: string }> = [
  { key: "DAILY_MEDICINE", label: "Elderly pills" },
  { key: "POST_DISCHARGE", label: "Post-surgery" },
  { key: "LONG_TERM_CANCER", label: "Chronic / Chemo" },
];

export function CheckInPreview() {
  const [selected, setSelected] = useState<ConditionTrack>("DAILY_MEDICINE");
  const [speaking, setSpeaking] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const protocol = PROTOCOLS[selected];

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
    const audioPath = getAudioPathForTrack(selected);
    const audio = new Audio(audioPath);
    audioRef.current = audio;
    setSpeaking(true);
    audio.onended = () => setSpeaking(false);
    audio.onerror = () => {
      audioRef.current = null;
      if ("speechSynthesis" in window) {
        const utter = new SpeechSynthesisUtterance(protocol.telugu_voice_prompt);
        utter.lang = "te-IN";
        utter.rate = 0.92;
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
      className="max-w-[1320px] mx-auto px-6 sm:px-10 lg:px-12 py-12"
    >
      <div className="fluid-panel overflow-hidden grid grid-cols-1 lg:grid-cols-12">
        <div className="lg:col-span-5 p-6 sm:p-8 flex flex-col justify-between gap-6 bg-[var(--surface-tint)]">
          <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl">
            <Image
              src="/images/phc-desk.jpg"
              alt="Primary Health Centre consultation table with stethoscope and medicines"
              width={900}
              height={900}
              className="w-full h-full object-cover photo-drift"
            />
          </div>

          <div className="clinical-dark-aura text-[var(--field-1-ink)] rounded-2xl p-5 sm:p-6 space-y-3">
            <div className="flex items-center justify-between gap-3">
              <span className="text-[0.8125rem] text-teal-100/85">
                {protocol.schedule_label}
              </span>
              <VoiceWaveSvg
                className="h-5 w-14 shrink-0"
                color={speaking ? "#5eead4" : "#99f6e4"}
              />
            </div>
            <p
              key={selected}
              className="tab-swap text-[0.96875rem] leading-[1.6] text-white/95"
              lang="te"
            >
              {protocol.telugu_voice_prompt}
            </p>
          </div>
        </div>

        <div className="lg:col-span-7 p-7 sm:p-10 lg:p-12 flex flex-col justify-between gap-10">
          <div className="space-y-7">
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
                    className={`px-4 py-2 rounded-full text-[0.9rem] cursor-pointer transition-colors duration-200 ${
                      active
                        ? "bg-[var(--accent)] text-white font-semibold shadow-sm"
                        : "text-[var(--muted)] font-medium hover:text-[var(--ink)]"
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            <div key={selected} className="tab-swap space-y-5 max-w-[46ch]">
              <h2
                id="track-preview-heading"
                className="text-[clamp(1.7rem,2.4vw,2.35rem)] leading-[1.12] tracking-[-0.025em] font-semibold text-[var(--ink)]"
              >
                {protocol.label}
              </h2>

              <p className="text-[1.03125rem] leading-[1.58] text-[var(--muted)]">
                Triggered automatically from Sanjeevani CareX discharge records
                on days{" "}
                <span className="text-[var(--ink)] font-semibold tabular-nums">
                  {protocol.checkin_days.join(", ")}
                </span>
                . Patients reply by pressing one keypad number or speaking
                naturally in Telugu.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
                <div className="rounded-2xl bg-[var(--ok-bg)] text-[var(--ok-ink)] p-4">
                  <div className="text-[0.875rem] font-semibold">Key 1</div>
                  <div className="text-[0.875rem] mt-1">
                    {protocol.key_options["1"]}
                  </div>
                </div>
                <div className="rounded-2xl bg-[var(--warn-bg)] text-[var(--warn-ink)] p-4">
                  <div className="text-[0.875rem] font-semibold">Key 2</div>
                  <div className="text-[0.875rem] mt-1">
                    {protocol.key_options["2"]}
                  </div>
                </div>
                <div className="rounded-2xl bg-[var(--crit-bg)] text-[var(--crit-ink)] p-4">
                  <div className="text-[0.875rem] font-semibold">Key 3</div>
                  <div className="text-[0.875rem] mt-1">
                    {protocol.key_options["3"]}
                  </div>
                </div>
              </div>

              <div className="pt-1">
                <button
                  type="button"
                  onClick={playPrompt}
                  className="inline-flex items-center gap-2 text-[0.9375rem] font-semibold text-[var(--accent)] nav-link cursor-pointer"
                  style={{ textDecorationColor: "currentColor" }}
                >
                  <Volume2 className="h-4 w-4" aria-hidden="true" />
                  {speaking ? "Playing Telugu prompt" : "Hear Telugu voice prompt"}
                </button>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <Link href="/hospital" className="ui-btn ui-btn-primary">
              Launch this intake demo
            </Link>
            <Link href="/keypad" className="ui-btn ui-btn-subtle">
              Try 2G voice line
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
