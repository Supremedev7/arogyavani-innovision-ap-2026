"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  BatteryCharging,
  Mic,
  Phone,
  PhoneCall,
  PhoneOff,
  Radio,
  Send,
  Signal,
  Volume2,
} from "lucide-react";
import type { ActiveCallSession, CentralState } from "@/lib/types";

const KEYPAD_BUTTONS = [
  { digit: "1", sub: "అవును/OK" },
  { digit: "2", sub: "తర్వాత/Mild" },
  { digit: "3", sub: "సమస్య/Help" },
  { digit: "4", sub: "GHI" },
  { digit: "5", sub: "JKL" },
  { digit: "6", sub: "MNO" },
  { digit: "7", sub: "PQRS" },
  { digit: "8", sub: "TUV" },
  { digit: "9", sub: "WXYZ" },
  { digit: "*", sub: "+" },
  { digit: "0", sub: "OPER" },
  { digit: "#", sub: "MUTE" },
];

const SPOKEN_SAMPLES = [
  "చలి జ్వరం (Chills & High Fever)",
  "chest pain",
  "కుట్ల దగ్గర చీము (Wound Pus)",
  "నాకు వాంతులు ఆగడం లేదు (Unstoppable Vomiting)",
];

async function speakTelugu(text: string): Promise<void> {
  if (typeof window === "undefined") return;
  try {
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    const res = await fetch("/api/state", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "TTS", text }),
    });
    if (res.ok) {
      const data = (await res.json()) as {
        provider: "sarvam" | "web_speech_fallback";
        audioBase64?: string;
        mimeType?: string;
      };
      if (data.provider === "sarvam" && data.audioBase64) {
        const audio = new Audio(
          `data:${data.mimeType || "audio/wav"};base64,${data.audioBase64}`
        );
        await audio.play();
        return;
      }
    }
  } catch {
    // Fall back to Web Speech API
  }

  if ("speechSynthesis" in window) {
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = "te-IN";
    utter.rate = 0.92;
    const teVoice = window.speechSynthesis
      .getVoices()
      .find((v) => v.lang.toLowerCase().startsWith("te"));
    if (teVoice) utter.voice = teVoice;
    window.speechSynthesis.speak(utter);
  }
}

function playBeep(freq = 750, duration = 0.14): void {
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
    gain.gain.value = 0.08;
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + duration);
    setTimeout(() => ctx.close().catch(() => {}), 300);
  } catch {
    // Ignore autoplay errors
  }
}

export default function KeypadPage() {
  const [activeCall, setActiveCall] = useState<ActiveCallSession | null>(null);
  const [busy, setBusy] = useState(false);
  const [spokenText, setSpokenText] = useState("");
  const [listening, setListening] = useState(false);
  const [infoNote, setInfoNote] = useState<string | null>(null);

  const lastSpokenRef = useRef<string>("");

  const pollState = useCallback(async () => {
    try {
      const res = await fetch("/api/state", { cache: "no-store" });
      if (!res.ok) return;
      const data = (await res.json()) as CentralState;
      setActiveCall(data.activeCall);
    } catch {
      // Ignore transient poll errors
    }
  }, []);

  useEffect(() => {
    const initial = setTimeout(() => {
      void pollState();
    }, 0);
    const t = setInterval(() => void pollState(), 1200);
    return () => {
      clearTimeout(initial);
      clearInterval(t);
    };
  }, [pollState]);

  useEffect(() => {
    if (!activeCall || activeCall.step !== "RINGING") return;
    playBeep(460, 0.35);
    const t = setInterval(() => playBeep(460, 0.35), 2400);
    return () => clearInterval(t);
  }, [activeCall]);

  useEffect(() => {
    if (!activeCall) {
      lastSpokenRef.current = "";
      return;
    }
    const key = `${activeCall.call_id}:${activeCall.step}`;
    if (key === lastSpokenRef.current) return;

    if (activeCall.step === "IN_CALL") {
      lastSpokenRef.current = key;
      void speakTelugu(activeCall.telugu_prompt);
    } else if (
      activeCall.step === "CONFIRM_CRITICAL" &&
      activeCall.confirm_prompt
    ) {
      lastSpokenRef.current = key;
      void speakTelugu(activeCall.confirm_prompt);
    } else if (
      (activeCall.step === "COMPLETED" ||
        activeCall.step === "FORWARDED_TO_HELPLINE") &&
      activeCall.last_response_telugu
    ) {
      lastSpokenRef.current = key;
      void speakTelugu(activeCall.last_response_telugu);
    }
  }, [activeCall]);

  async function answerCall() {
    if (!activeCall) return;
    playBeep(880, 0.12);
    setBusy(true);
    try {
      await fetch("/api/state", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "ANSWER_CALL" }),
      });
      await pollState();
    } finally {
      setBusy(false);
    }
  }

  async function dismissCall() {
    playBeep(400, 0.14);
    setBusy(true);
    try {
      await fetch("/api/state", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "DISMISS_CALL" }),
      });
      setInfoNote("Call cleared.");
      await pollState();
    } finally {
      setBusy(false);
    }
  }

  async function pressKey(digit: string) {
    playBeep(697 + Number(digit || 0) * 35, 0.12);
    if (!activeCall) {
      setInfoNote("Trigger a patient check-in from /hospital first.");
      return;
    }
    if (activeCall.step === "RINGING") {
      await answerCall();
      return;
    }
    if (
      activeCall.step === "COMPLETED" ||
      activeCall.step === "FORWARDED_TO_HELPLINE"
    ) {
      setInfoNote("Call ended. Press Red End key to reset phone screen.");
      return;
    }
    if (!["1", "2", "3"].includes(digit)) {
      setInfoNote("Press 1 (OK), 2 (Mild/Later), or 3 (Critical Symptom).");
      return;
    }

    setBusy(true);
    setInfoNote(null);
    try {
      await fetch("/api/handle-key", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          patientId: activeCall.patient_id,
          digit,
        }),
      });
      await pollState();
    } finally {
      setBusy(false);
    }
  }

  async function submitSpokenReply(overrideText?: string) {
    const reply = (overrideText ?? spokenText).trim();
    if (!reply || !activeCall) return;
    setBusy(true);
    setInfoNote(null);
    try {
      await fetch("/api/handle-key", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          patientId: activeCall.patient_id,
          spokenText: reply,
        }),
      });
      setSpokenText("");
      await pollState();
    } finally {
      setBusy(false);
    }
  }

  function startMic() {
    if (typeof window === "undefined") return;
    const SpeechRec =
      (
        window as unknown as {
          SpeechRecognition?: new () => {
            lang: string;
            onresult: (e: {
              results: ArrayLike<ArrayLike<{ transcript: string }>>;
            }) => void;
            onerror: () => void;
            onend: () => void;
            start: () => void;
          };
          webkitSpeechRecognition?: new () => {
            lang: string;
            onresult: (e: {
              results: ArrayLike<ArrayLike<{ transcript: string }>>;
            }) => void;
            onerror: () => void;
            onend: () => void;
            start: () => void;
          };
        }
      ).SpeechRecognition ||
      (
        window as unknown as {
          webkitSpeechRecognition?: new () => {
            lang: string;
            onresult: (e: {
              results: ArrayLike<ArrayLike<{ transcript: string }>>;
            }) => void;
            onerror: () => void;
            onend: () => void;
            start: () => void;
          };
        }
      ).webkitSpeechRecognition;

    if (!SpeechRec) {
      setInfoNote("Browser mic unavailable — use symptom chips or text box.");
      return;
    }

    const rec = new SpeechRec();
    rec.lang = "te-IN";
    setListening(true);
    rec.onresult = (e) => {
      const t = e.results?.[0]?.[0]?.transcript ?? "";
      if (t) {
        setSpokenText(t);
        void submitSpokenReply(t);
      }
    };
    rec.onerror = () => setListening(false);
    rec.onend = () => setListening(false);
    rec.start();
  }

  const isRinging = activeCall?.step === "RINGING";
  const isConfirm = activeCall?.step === "CONFIRM_CRITICAL";
  const isForwarded = activeCall?.step === "FORWARDED_TO_HELPLINE";

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      <header className="border-b border-slate-800 bg-slate-900/80 backdrop-blur-md">
        <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-300 hover:text-white"
          >
            <ArrowLeft className="h-4 w-4" /> Hub
          </Link>
          <div className="text-center">
            <div className="text-sm font-bold text-white">
              Basic Keypad Phone Simulator (/keypad)
            </div>
            <div className="text-[11px] text-sky-400">
              Receives Live Telugu Voice Check-In Calls (No Internet Needed for
              Elder)
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Link
              href="/hospital"
              className="rounded-lg bg-emerald-600/20 border border-emerald-500/40 px-2.5 py-1 text-xs font-semibold text-emerald-300"
            >
              /hospital
            </Link>
            <Link
              href="/central"
              className="rounded-lg bg-rose-600/20 border border-rose-500/40 px-2.5 py-1 text-xs font-semibold text-rose-300"
            >
              /central
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 py-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Authentic Feature Phone Chassis */}
        <div className="lg:col-span-6 flex justify-center">
          <div className="w-[330px] rounded-[42px] bg-gradient-to-b from-zinc-800 via-zinc-900 to-zinc-950 p-5 shadow-2xl border-4 border-zinc-700/80 space-y-4">
            <div className="flex flex-col items-center gap-1">
              <div className="w-16 h-1.5 rounded-full bg-zinc-700" />
              <div className="text-[10px] font-bold tracking-[0.25em] text-zinc-400 uppercase">
                2G FEATURE PHONE
              </div>
            </div>

            <div
              className={`rounded-2xl border-4 border-zinc-950 p-3 min-h-[240px] flex flex-col justify-between transition-colors ${
                isForwarded
                  ? "bg-rose-950 text-rose-50"
                  : isConfirm
                    ? "bg-amber-950 text-amber-50"
                    : isRinging
                      ? "bg-sky-950 text-sky-50"
                      : "bg-[#c7d7c0] text-slate-900"
              }`}
            >
              <div className="flex items-center justify-between text-[10px] font-bold border-b border-current/20 pb-1">
                <span className="inline-flex items-center gap-1">
                  <Signal className="h-3 w-3" /> 2G GSM
                </span>
                <span>CARE LOOP</span>
                <span className="inline-flex items-center gap-1">
                  <BatteryCharging className="h-3.5 w-3.5" /> 94%
                </span>
              </div>

              {!activeCall ? (
                <div className="flex-1 flex flex-col items-center justify-center text-center py-6 space-y-2">
                  <div className="text-lg font-black">Standing By</div>
                  <div className="text-xs opacity-80">
                    Trigger a patient check-in on /hospital to ring this phone.
                  </div>
                </div>
              ) : isRinging ? (
                <div className="flex-1 flex flex-col items-center justify-center text-center py-4 space-y-2">
                  <div className="h-10 w-10 rounded-full bg-emerald-500 text-white flex items-center justify-center animate-bounce">
                    <PhoneCall className="h-5 w-5" />
                  </div>
                  <div className="text-xs font-bold uppercase tracking-wider text-emerald-300">
                    Incoming Automated Call
                  </div>
                  <div className="text-sm font-extrabold text-white">
                    Hospital Care Check-In (104)
                  </div>
                  <div className="text-xs text-sky-200">
                    {activeCall.patient_name} ({activeCall.village_area})
                  </div>
                  <div className="text-[11px] font-semibold text-emerald-300">
                    Press Green Button to Answer
                  </div>
                </div>
              ) : (
                <div className="flex-1 flex flex-col justify-between py-2 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-bold uppercase px-1.5 py-0.5 rounded bg-black/20">
                      {activeCall.step}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        void speakTelugu(
                          activeCall.step === "CONFIRM_CRITICAL"
                            ? activeCall.confirm_prompt ||
                                activeCall.telugu_prompt
                            : activeCall.last_response_telugu ||
                                activeCall.telugu_prompt
                        )
                      }
                      className="inline-flex items-center gap-1 rounded bg-black/20 px-2 py-0.5 text-[10px] font-bold cursor-pointer"
                    >
                      <Volume2 className="h-3 w-3" /> Hear
                    </button>
                  </div>

                  <div className="text-xs font-semibold leading-relaxed max-h-[125px] overflow-y-auto pr-1">
                    {activeCall.step === "CONFIRM_CRITICAL"
                      ? activeCall.confirm_prompt
                      : activeCall.last_response_telugu ||
                        activeCall.telugu_prompt}
                  </div>

                  <div className="text-[10px] font-bold border-t border-current/20 pt-1 flex justify-between">
                    {activeCall.step === "CONFIRM_CRITICAL" ? (
                      <>
                        <span>[1] Connect 104/108</span>
                        <span>[2] Cancel</span>
                      </>
                    ) : (
                      <>
                        <span>[1] Fine</span>
                        <span>[2] Mild/Later</span>
                        <span>[3] Serious</span>
                      </>
                    )}
                  </div>
                </div>
              )}

              <div className="flex items-center justify-between text-[10px] font-bold border-t border-current/20 pt-1">
                <span>{isRinging ? "Answer" : "Options"}</span>
                <span>Speaker</span>
                <span>End</span>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3 items-center">
              <button
                type="button"
                onClick={() => void answerCall()}
                disabled={busy || !activeCall}
                className={`h-11 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white flex items-center justify-center cursor-pointer disabled:opacity-40 ${
                  isRinging ? "animate-pulse ring-2 ring-emerald-300" : ""
                }`}
                aria-label="Answer Call"
              >
                <Phone className="h-5 w-5" />
              </button>
              <div className="h-12 rounded-2xl bg-zinc-700/80 border border-zinc-600 flex items-center justify-center text-[11px] font-bold text-zinc-200">
                OK
              </div>
              <button
                type="button"
                onClick={() => void dismissCall()}
                disabled={busy}
                className="h-11 rounded-2xl bg-rose-600 hover:bg-rose-500 text-white flex items-center justify-center cursor-pointer disabled:opacity-40"
                aria-label="End Call"
              >
                <PhoneOff className="h-5 w-5" />
              </button>
            </div>

            <div className="grid grid-cols-3 gap-2.5">
              {KEYPAD_BUTTONS.map((k) => (
                <button
                  key={k.digit}
                  type="button"
                  onClick={() => void pressKey(k.digit)}
                  disabled={busy}
                  className="rounded-xl py-2 px-1 flex flex-col items-center justify-center border bg-zinc-800 border-zinc-700 text-zinc-100 hover:bg-zinc-700 active:scale-95 transition cursor-pointer disabled:opacity-50"
                >
                  <span className="text-base font-extrabold leading-none">
                    {k.digit}
                  </span>
                  <span className="text-[9px] text-zinc-300 mt-1">
                    {k.sub}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Spoken Telugu Symptom Simulator & Key Guide */}
        <div className="lg:col-span-6 space-y-5">
          <section className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-white flex items-center gap-2">
                <Radio className="h-4 w-4 text-sky-400" />
                Voice &amp; Keypad Response Guide
              </h2>
              <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-slate-800 text-slate-300">
                {activeCall ? activeCall.step : "IDLE"}
              </span>
            </div>

            {infoNote && (
              <div className="rounded-xl border border-sky-500/40 bg-sky-500/10 px-3 py-2 text-xs text-sky-200">
                {infoNote}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3">
                <div className="font-bold text-emerald-300">Key 1 • NORMAL</div>
                <p className="text-slate-300 mt-1">
                  Logs medicine taken / fine recovery &amp; sends green
                  Caretaker update.
                </p>
              </div>
              <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3">
                <div className="font-bold text-amber-300">
                  Key 2 • MILD_ISSUE
                </div>
                <p className="text-slate-300 mt-1">
                  Logs missed dose / mild side effect &amp; alerts Caretaker to
                  assist.
                </p>
              </div>
              <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-3">
                <div className="font-bold text-rose-300">
                  Key 3 • CRITICAL
                </div>
                <p className="text-slate-300 mt-1">
                  Runs 2-step confirmation (press 1 again), then transfers live
                  call to 104/108!
                </p>
              </div>
            </div>
          </section>

          <section className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5 space-y-4">
            <div>
              <h3 className="text-sm font-bold text-white">
                Simulate Spoken Telugu Symptom (Gemini Triage)
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Speak or send a Telugu/English symptom reply during an active
                call to trigger Gemini `NORMAL | MILD_ISSUE | CRITICAL` triage.
              </p>
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={startMic}
                disabled={busy || !activeCall}
                className={`rounded-xl px-3.5 py-2 border text-xs font-bold flex items-center gap-1.5 cursor-pointer disabled:opacity-40 ${
                  listening
                    ? "bg-rose-600 border-rose-500 text-white animate-pulse"
                    : "bg-slate-800 border-slate-700 text-slate-200"
                }`}
              >
                <Mic className="h-4 w-4" />
                {listening ? "Listening" : "Speak"}
              </button>
              <input
                value={spokenText}
                onChange={(e) => setSpokenText(e.target.value)}
                disabled={!activeCall}
                placeholder="Type spoken Telugu/English reply..."
                className="flex-1 rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white disabled:opacity-40"
              />
              <button
                type="button"
                onClick={() => void submitSpokenReply()}
                disabled={busy || !activeCall || !spokenText.trim()}
                className="rounded-xl bg-sky-600 hover:bg-sky-500 px-3.5 py-2 text-xs font-bold text-white inline-flex items-center gap-1 cursor-pointer disabled:opacity-40"
              >
                <Send className="h-3.5 w-3.5" /> Send
              </button>
            </div>

            <div className="flex flex-wrap gap-2">
              {SPOKEN_SAMPLES.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => void submitSpokenReply(s)}
                  disabled={busy || !activeCall}
                  className="rounded-lg border border-rose-500/30 bg-rose-500/10 hover:bg-rose-500/20 px-2.5 py-1.5 text-[11px] font-semibold text-rose-200 cursor-pointer disabled:opacity-40"
                >
                  {s}
                </button>
              ))}
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
