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
  { d: "1", sub: "TE · OK" },
  { d: "2", sub: "HI · Mild" },
  { d: "3", sub: "EN · Urgent" },
  { d: "4", sub: "GHI" },
  { d: "5", sub: "JKL" },
  { d: "6", sub: "MNO" },
  { d: "7", sub: "PQRS" },
  { d: "8", sub: "TUV" },
  { d: "9", sub: "WXYZ" },
  { d: "*", sub: "+" },
  { d: "0", sub: "OPER" },
  { d: "#", sub: "MUTE" },
];

function playBeep(freq = 720, duration = 0.09) {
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
    gain.gain.setValueAtTime(0.06, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + duration);
    setTimeout(() => ctx.close().catch(() => {}), (duration + 0.15) * 1000);
  } catch {
    // Audio blocked before gesture
  }
}

export function ElderKeypadPhone({
  onOutcome,
}: {
  onOutcome?: (info: { lang: SupportedLanguage; outcome: string }) => void;
}) {
  const [step, setStep] = useState<ElderCallStep>("IDLE");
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
    playBeep(460, 0.25);
    const t = setInterval(() => playBeep(460, 0.25), 2200);
    return () => clearInterval(t);
  }, [step]);

  useEffect(() => () => stopAudio(), []);

  function answer() {
    playBeep(880, 0.1);
    setStep("LANG_MENU");
    playClip(getAudioPath("lang_menu"));
  }

  function hangup() {
    playBeep(390, 0.12);
    stopAudio();
    setStep("IDLE");
  }

  function press(digit: string) {
    playBeep(680 + (Number(digit) || 0) * 35, 0.08);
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
        onOutcome?.({ lang, outcome: "Confirmed Urgent -> 104 / 108 Transfer" });
      } else if (digit === "2") {
        setStep("CANCELLED");
        playClip(getAudioPath("cancel_false_alarm", lang));
        onOutcome?.({ lang, outcome: "False Alarm Cancelled" });
      }
    }
  }

  const displayText =
    step === "IDLE"
      ? "ArogyaVani 2G\nTap Call to ring"
      : step === "RINGING"
        ? "Incoming Call...\nArogyaVani Care\n+1-555-CARE"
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
    <div className="w-full max-w-[320px] bg-[#1a2b2e] text-[#edf2f0] p-5 rounded-[34px] border-[6px] border-[#0c1719] shadow-[0_28px_60px_-24px_rgba(4,34,38,0.6)] space-y-4">
      <div className="flex flex-col items-center gap-1.5">
        <div className="h-1.5 w-16 rounded-full bg-[#0d191b]" />
        <span className="text-[0.65rem] uppercase tracking-[0.2em] text-[#9bb3b7]">
          ArogyaVani 2G
        </span>
      </div>

      {/* Backlit LCD screen */}
      <div
        className={`rounded-2xl p-3.5 min-h-[195px] flex flex-col justify-between border-2 border-[#0c1719] ${
          step === "ESCALATED"
            ? "bg-[#9e1b32] text-white"
            : step === "RINGING"
              ? "bg-[#e5f5ec] text-[#073b42]"
              : "bg-[#c8ded6] text-[#082c31]"
        }`}
      >
        <div className="flex items-center justify-between text-[0.7rem] font-semibold opacity-80">
          <span>{step === "IDLE" ? "2G · Ready" : `Call · ${lang.toUpperCase()}`}</span>
          {step !== "IDLE" && step !== "RINGING" && (
            <button
              type="button"
              onClick={() => {
                if (step === "LANG_MENU") playClip(getAudioPath("lang_menu"));
                else if (step === "PROMPT") playClip(getAudioPath("daily_medicine", lang));
                else if (step === "CONFIRM_CRITICAL") playClip(getAudioPath("confirm_critical", lang));
              }}
              className="inline-flex items-center gap-1 bg-black/15 px-2 py-0.5 rounded-md cursor-pointer"
            >
              <Volume2 className="h-3 w-3" />
              Replay
            </button>
          )}
        </div>

        <p className="text-[0.875rem] leading-[1.45] whitespace-pre-line font-medium my-2 max-h-[118px] overflow-y-auto">
          {displayText}
        </p>

        <div className="flex items-center justify-between text-[0.7rem] font-semibold pt-1 border-t border-black/10">
          {step === "LANG_MENU" ? (
            <>
              <span>1 TE</span>
              <span>2 HI</span>
              <span>3 EN</span>
            </>
          ) : step === "CONFIRM_CRITICAL" ? (
            <>
              <span>1 Connect 104</span>
              <span>2 Cancel</span>
            </>
          ) : step === "PROMPT" ? (
            <>
              <span>1 Taken</span>
              <span>2 Later</span>
              <span>3 Urgent</span>
            </>
          ) : step === "IDLE" ? (
            <span>Press green to ring</span>
          ) : (
            <span>Press red to end</span>
          )}
        </div>
      </div>

      {/* Answer / OK / End */}
      <div className="grid grid-cols-3 gap-2.5">
        <button
          type="button"
          onClick={() => (step === "IDLE" ? setStep("RINGING") : answer())}
          aria-label="Ring or answer elder phone"
          className="h-11 rounded-xl bg-[#166534] hover:bg-[#15803d] text-white flex items-center justify-center cursor-pointer"
        >
          <Phone className="h-5 w-5" />
        </button>
        <button
          type="button"
          onClick={() => (step === "IDLE" ? setStep("RINGING") : press("1"))}
          className="h-11 rounded-xl bg-[#2a4044] text-[#d5e2db] text-[0.8rem] font-semibold cursor-pointer"
        >
          OK
        </button>
        <button
          type="button"
          onClick={hangup}
          aria-label="End elder phone call"
          className="h-11 rounded-xl bg-[#8f1d2c] hover:bg-[#a62234] text-white flex items-center justify-center cursor-pointer"
        >
          <PhoneOff className="h-5 w-5" />
        </button>
      </div>

      {/* Tactile keypad buttons */}
      <div className="grid grid-cols-3 gap-2">
        {KEYPAD_KEYS.map((k) => (
          <button
            key={k.d}
            type="button"
            onClick={() => press(k.d)}
            className="rounded-xl py-2.5 bg-[#263a3e] hover:bg-[#334d52] active:scale-95 flex flex-col items-center cursor-pointer transition-transform"
          >
            <span className="text-[1.05rem] font-semibold leading-none tabular-nums">
              {k.d}
            </span>
            <span className="text-[0.6rem] text-[#bdd1d4] mt-0.5">{k.sub}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
