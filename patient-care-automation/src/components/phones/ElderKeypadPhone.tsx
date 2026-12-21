"use client";

import { useEffect, useRef, useState } from "react";
import { Phone, PhoneOff, Volume2 } from "lucide-react";
import {
  getAudioPath,
  getLocalizedPromptText,
  LANG_MENU_TEXT,
} from "@/lib/audio";
import type { SupportedLanguage } from "@/lib/types";

type ElderCallStep =
  | "IDLE"
  | "RINGING"
  | "LANG_MENU"
  | "PROMPT"
  | "CONFIRM_CRITICAL"
  | "NORMAL"
  | "MILD_ISSUE"
  | "ESCALATED"
  | "CANCELLED";

const KEYPAD_KEYS = [
  { d: "1", sub: "" },
  { d: "2", sub: "ABC" },
  { d: "3", sub: "DEF" },
  { d: "4", sub: "GHI" },
  { d: "5", sub: "JKL" },
  { d: "6", sub: "MNO" },
  { d: "7", sub: "PQRS" },
  { d: "8", sub: "TUV" },
  { d: "9", sub: "WXYZ" },
  { d: "*", sub: "" },
  { d: "0", sub: "+" },
  { d: "#", sub: "" },
];

function playBeep(freq = 720, duration = 0.08) {
  if (typeof window === "undefined") return;
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.055, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + duration);
    setTimeout(() => ctx.close().catch(() => {}), (duration + 0.12) * 1000);
  } catch {
    // Audio blocked before gesture
  }
}

export function ElderKeypadPhone({
  patientName,
  onOutcome,
  initialRinging = false,
}: {
  patientName?: string;
  onOutcome?: (info: { lang: SupportedLanguage; outcome: string }) => void;
  initialRinging?: boolean;
}) {
  const [step, setStep] = useState<ElderCallStep>(
    initialRinging ? "RINGING" : "IDLE"
  );
  const [lang, setLang] = useState<SupportedLanguage>("te");
  const audioRef = useRef<HTMLAudioElement | null>(null);

  function stopAudio() {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      audioRef.current = null;
    }
  }

  function playClip(src: string) {
    stopAudio();
    const el = new Audio(src);
    audioRef.current = el;
    void el.play().catch(() => {});
  }

  useEffect(() => {
    if (step !== "RINGING") return;
    playBeep(460, 0.24);
    const t = setInterval(() => playBeep(460, 0.24), 2200);
    return () => clearInterval(t);
  }, [step]);

  useEffect(() => () => stopAudio(), []);

  function answer() {
    playBeep(880, 0.09);
    setStep("LANG_MENU");
    playClip(getAudioPath("lang_menu"));
  }

  function hangup() {
    playBeep(390, 0.12);
    stopAudio();
    setStep("IDLE");
  }

  function press(digit: string) {
    playBeep(680 + (Number(digit) || 0) * 35, 0.07);
    if (step === "IDLE") {
      setStep("RINGING");
      return;
    }
    if (step === "RINGING") {
      answer();
      return;
    }
    if (step === "LANG_MENU") {
      const chosen: SupportedLanguage =
        digit === "2" ? "hi" : digit === "3" ? "en" : "te";
      setLang(chosen);
      setStep("PROMPT");
      playClip(getAudioPath("daily_medicine", chosen));
      return;
    }
    if (step === "PROMPT") {
      if (digit === "1") {
        setStep("NORMAL");
        playClip(getAudioPath("normal_ok", lang));
        onOutcome?.({ lang, outcome: "Medicine Taken (NORMAL)" });
      } else if (digit === "2") {
        setStep("MILD_ISSUE");
        playClip(getAudioPath("mild_issue", lang));
        onOutcome?.({ lang, outcome: "Missed / Later Reminder (MILD_ISSUE)" });
      } else if (digit === "3") {
        setStep("CONFIRM_CRITICAL");
        playClip(getAudioPath("confirm_critical", lang));
      }
      return;
    }
    if (step === "CONFIRM_CRITICAL") {
      if (digit === "1") {
        setStep("ESCALATED");
        playClip(getAudioPath("helpline_bridge", lang));
        onOutcome?.({
          lang,
          outcome: "Confirmed Urgent -> 104 / 108 Transfer",
        });
      } else if (digit === "2") {
        setStep("CANCELLED");
        playClip(getAudioPath("cancel_false_alarm", lang));
        onOutcome?.({ lang, outcome: "False Alarm Cancelled" });
      }
    }
  }

  const displayText =
    step === "IDLE"
      ? patientName
        ? `${patientName}\nReady for check-in`
        : "Ready"
      : step === "RINGING"
        ? "Incoming Call\nArogyaVani Care\n155337"
        : step === "LANG_MENU"
          ? LANG_MENU_TEXT
          : step === "PROMPT"
            ? getLocalizedPromptText("daily_medicine", lang)
            : step === "CONFIRM_CRITICAL"
              ? getLocalizedPromptText("confirm_critical", lang)
              : step === "NORMAL"
                ? getLocalizedPromptText("normal_ok", lang)
                : step === "MILD_ISSUE"
                  ? getLocalizedPromptText("mild_issue", lang)
                  : step === "ESCALATED"
                    ? getLocalizedPromptText("helpline_bridge", lang)
                    : getLocalizedPromptText("cancel_false_alarm", lang);

  return (
    <div className="w-full max-w-[292px] bg-gradient-to-b from-[#2f3338] via-[#22252a] to-[#1a1c20] text-[#edf2f0] p-5 rounded-[36px] border-[4px] border-[#111316] shadow-[0_30px_60px_-24px_rgba(0,0,0,0.6)] space-y-4 select-none">
      {/* Speaker slit */}
      <div className="flex flex-col items-center gap-1.5 pt-1">
        <div className="h-1.5 w-16 rounded-full bg-[#0f1114] shadow-inner" />
      </div>

      {/* Clean backlit LCD screen */}
      <div
        className={`rounded-2xl p-3.5 min-h-[188px] flex flex-col justify-between border-2 border-[#0e1013] shadow-inner transition-colors ${
          step === "ESCALATED"
            ? "bg-[#9e1b32] text-white"
            : step === "RINGING"
              ? "bg-[#dff5ea] text-[#073b42]"
              : "bg-[#c6dcd4] text-[#0b2a2e]"
        }`}
      >
        <div className="flex items-center justify-between text-[0.68rem] font-semibold opacity-80">
          <span>{step === "IDLE" ? "2G" : lang.toUpperCase()}</span>
          {step !== "IDLE" && step !== "RINGING" && (
            <button
              type="button"
              onClick={() => {
                if (step === "LANG_MENU") playClip(getAudioPath("lang_menu"));
                else if (step === "PROMPT")
                  playClip(getAudioPath("daily_medicine", lang));
                else if (step === "CONFIRM_CRITICAL")
                  playClip(getAudioPath("confirm_critical", lang));
              }}
              aria-label="Replay audio"
              className="inline-flex items-center gap-1 bg-black/10 px-2 py-0.5 rounded cursor-pointer"
            >
              <Volume2 className="h-3 w-3" />
            </button>
          )}
        </div>

        <p className="text-[0.875rem] leading-[1.45] whitespace-pre-line font-medium my-2 max-h-[112px] overflow-y-auto">
          {displayText}
        </p>

        <div className="flex items-center justify-between text-[0.68rem] font-semibold pt-1.5 border-t border-black/10">
          {step === "LANG_MENU" ? (
            <>
              <span>1 TE</span>
              <span>2 HI</span>
              <span>3 EN</span>
            </>
          ) : step === "CONFIRM_CRITICAL" ? (
            <>
              <span>1 Call 104</span>
              <span>2 Cancel</span>
            </>
          ) : step === "PROMPT" ? (
            <>
              <span>1 Taken</span>
              <span>2 Later</span>
              <span>3 Urgent</span>
            </>
          ) : step === "IDLE" ? (
            <span>Call</span>
          ) : (
            <span>End</span>
          )}
        </div>
      </div>

      {/* Classic Answer / OK / Hangup */}
      <div className="grid grid-cols-3 gap-2.5 pt-1">
        <button
          type="button"
          onClick={() => (step === "IDLE" ? setStep("RINGING") : answer())}
          aria-label="Ring or answer phone"
          className="h-11 rounded-xl bg-[#22c55e] hover:bg-[#16a34a] active:scale-95 text-white flex items-center justify-center shadow cursor-pointer transition-all"
        >
          <Phone className="h-5 w-5 fill-white" />
        </button>
        <button
          type="button"
          onClick={() => (step === "IDLE" ? setStep("RINGING") : press("1"))}
          className="h-11 rounded-xl bg-[#383c42] hover:bg-[#464b52] active:scale-95 text-white text-[0.8rem] font-semibold cursor-pointer transition-all"
        >
          OK
        </button>
        <button
          type="button"
          onClick={hangup}
          aria-label="End call"
          className="h-11 rounded-xl bg-[#ef342f] hover:bg-[#dc2626] active:scale-95 text-white flex items-center justify-center shadow cursor-pointer transition-all"
        >
          <PhoneOff className="h-5 w-5 fill-white" />
        </button>
      </div>

      {/* Clean tactile 3x4 keypad — zero extra junk labels */}
      <div className="grid grid-cols-3 gap-2">
        {KEYPAD_KEYS.map((k) => (
          <button
            key={k.d}
            type="button"
            onClick={() => press(k.d)}
            className="h-12 rounded-xl bg-[#33373d] hover:bg-[#434850] active:scale-95 flex flex-col items-center justify-center cursor-pointer transition-all shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]"
          >
            <span className="text-[1.15rem] font-medium leading-none tabular-nums">
              {k.d}
            </span>
            {k.sub && (
              <span className="text-[0.55rem] tracking-[0.14em] text-[#a5adb8] mt-0.5">
                {k.sub}
              </span>
            )}
          </button>
        ))}
      </div>
    </div>
  );
}
