"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { Mic, Phone, PhoneOff, Send, Volume2 } from "lucide-react";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import {
  getAudioPath,
  LANGUAGE_BCP47,
  resolveLocalAudioPath,
} from "@/lib/audio";
import type {
  ActiveCallSession,
  CentralState,
  SupportedLanguage,
} from "@/lib/types";

const KEYPAD_BUTTONS = [
  { digit: "1", sub: "అవును · OK" },
  { digit: "2", sub: "తర్వాత · Mild" },
  { digit: "3", sub: "సమస్య · Urgent" },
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

const KEY_FREQS: Record<string, number> = {
  "1": 697,
  "2": 735,
  "3": 770,
  "4": 805,
  "5": 840,
  "6": 875,
  "7": 910,
  "8": 941,
  "9": 980,
  "*": 640,
  "0": 620,
  "#": 1020,
};

function formatCallStep(step?: ActiveCallSession["step"] | null): string {
  if (step === "RINGING") return "Incoming call";
  if (step === "IN_CALL") return "Connected";
  if (step === "CONFIRM_CRITICAL") return "Confirming urgent alert";
  if (step === "FORWARDED_TO_HELPLINE") return "Forwarded to 104 / 108";
  if (step === "COMPLETED") return "Call completed";
  return "Standing by";
}

let currentAudioEl: HTMLAudioElement | null = null;

function stopSpeaking(): void {
  if (currentAudioEl) {
    currentAudioEl.pause();
    currentAudioEl.currentTime = 0;
    currentAudioEl = null;
  }
  if (typeof window !== "undefined" && "speechSynthesis" in window) {
    window.speechSynthesis.cancel();
  }
}

async function speakPrompt(
  text: string,
  lang: SupportedLanguage = "te",
  directPath?: string
): Promise<void> {
  if (typeof window === "undefined") return;
  stopSpeaking();

  // 1. Prefer pre-generated Gemini WAV files in /public/audio/ (zero runtime cost)
  const localPath = directPath ?? resolveLocalAudioPath(text, lang);
  if (localPath) {
    const audio = new Audio(localPath);
    currentAudioEl = audio;
    try {
      await audio.play();
      return;
    } catch {
      currentAudioEl = null;
    }
  }

  // 2. Optional Sarvam TTS API fallback (Telugu)
  if (lang === "te") {
    try {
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
          currentAudioEl = audio;
          try {
            await audio.play();
            return;
          } catch {
            currentAudioEl = null;
          }
        }
      }
    } catch {
      // Fall back to Web Speech API
    }
  }

  // 3. Browser Web Speech API fallback
  if ("speechSynthesis" in window) {
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = LANGUAGE_BCP47[lang];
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
  const [selectedLangCallId, setSelectedLangCallId] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [spokenText, setSpokenText] = useState("");
  const [listening, setListening] = useState(false);
  const [infoNote, setInfoNote] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const lastSpokenRef = useRef<string>("");
  const activeCallId = activeCall?.call_id ?? null;
  const activeCallStep = activeCall?.step ?? null;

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
    if (!activeCallId || activeCallStep !== "RINGING") return;
    playBeep(460, 0.35);
    const t = setInterval(() => playBeep(460, 0.35), 2400);
    return () => clearInterval(t);
  }, [activeCallId, activeCallStep]);

  useEffect(() => {
    return () => {
      stopSpeaking();
    };
  }, []);

  useEffect(() => {
    if (!activeCall) {
      lastSpokenRef.current = "";
      return;
    }
    const awaitingLang =
      activeCall.step === "IN_CALL" &&
      selectedLangCallId !== activeCall.call_id;
    const callLang: SupportedLanguage = activeCall.language ?? "te";
    const key = `${activeCall.call_id}:${activeCall.step}:${awaitingLang ? "lang" : callLang}`;
    if (key === lastSpokenRef.current) return;

    if (awaitingLang) {
      lastSpokenRef.current = key;
      void speakPrompt(
        "తెలుగు కోసం 1 నొక్కండి. हिंदी के लिए 2 दबाएँ। For English, press 3.",
        "te",
        getAudioPath("lang_menu")
      );
    } else if (activeCall.step === "IN_CALL") {
      lastSpokenRef.current = key;
      void speakPrompt(activeCall.telugu_prompt, callLang);
    } else if (
      activeCall.step === "CONFIRM_CRITICAL" &&
      activeCall.confirm_prompt
    ) {
      lastSpokenRef.current = key;
      void speakPrompt(activeCall.confirm_prompt, callLang);
    } else if (
      (activeCall.step === "COMPLETED" ||
        activeCall.step === "FORWARDED_TO_HELPLINE") &&
      activeCall.last_response_telugu
    ) {
      lastSpokenRef.current = key;
      void speakPrompt(activeCall.last_response_telugu, callLang);
    }
  }, [activeCall, selectedLangCallId]);

  async function answerCall() {
    if (!activeCall || activeCall.step !== "RINGING") return;
    playBeep(880, 0.12);
    setBusy(true);
    setErrorMsg(null);
    try {
      const res = await fetch("/api/state", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "ANSWER_CALL" }),
      });
      if (!res.ok) {
        const data = (await res.json().catch(() => null)) as {
          error?: string;
        } | null;
        throw new Error(data?.error || "Could not answer the call.");
      }
      await pollState();
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Could not answer the call."
      );
    } finally {
      setBusy(false);
    }
  }

  async function dismissCall() {
    playBeep(400, 0.14);
    stopSpeaking();
    setBusy(true);
    setErrorMsg(null);
    try {
      const res = await fetch("/api/state", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "DISMISS_CALL" }),
      });
      if (!res.ok) {
        const data = (await res.json().catch(() => null)) as {
          error?: string;
        } | null;
        throw new Error(data?.error || "Could not end the call.");
      }
      lastSpokenRef.current = "";
      setSelectedLangCallId(null);
      setInfoNote("Call cleared from the handset.");
      await pollState();
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Could not end the call."
      );
    } finally {
      setBusy(false);
    }
  }

  async function pressKey(digit: string) {
    playBeep(KEY_FREQS[digit] ?? 750, 0.12);
    if (!activeCall) {
      setInfoNote("Start a patient check-in from Intake first to ring this phone.");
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
      setInfoNote("Call ended. Press the red end button to clear the screen.");
      return;
    }
    if (!["1", "2", "3"].includes(digit)) {
      setInfoNote("Press 1 for fine, 2 for mild or later, or 3 for urgent symptom.");
      return;
    }
    if (activeCall.step === "CONFIRM_CRITICAL" && digit === "3") {
      setInfoNote("Press 1 to connect 104 / 108, or 2 to cancel the alert.");
      return;
    }

    if (
      activeCall.step === "IN_CALL" &&
      selectedLangCallId !== activeCall.call_id
    ) {
      if (!["1", "2", "3"].includes(digit)) {
        setInfoNote("Choose language: 1 Telugu · 2 Hindi · 3 English.");
        return;
      }
      setBusy(true);
      setInfoNote(null);
      setErrorMsg(null);
      try {
        const res = await fetch("/api/handle-key", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            patientId: activeCall.patient_id,
            step: "lang",
            digit,
          }),
        });
        if (!res.ok) {
          const data = (await res.json().catch(() => null)) as {
            error?: string;
          } | null;
          throw new Error(data?.error || "Could not set call language.");
        }
        setSelectedLangCallId(activeCall.call_id);
        await pollState();
      } catch (err) {
        setErrorMsg(
          err instanceof Error ? err.message : "Could not set call language."
        );
      } finally {
        setBusy(false);
      }
      return;
    }

    setBusy(true);
    setInfoNote(null);
    setErrorMsg(null);
    try {
      const res = await fetch("/api/handle-key", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          patientId: activeCall.patient_id,
          digit,
          lang: activeCall.language ?? "te",
        }),
      });
      if (!res.ok) {
        const data = (await res.json().catch(() => null)) as {
          error?: string;
        } | null;
        throw new Error(data?.error || "Could not process keypad input.");
      }
      await pollState();
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Could not process keypad input."
      );
    } finally {
      setBusy(false);
    }
  }

  async function submitSpokenReply(overrideText?: string) {
    const reply = (overrideText ?? spokenText).trim();
    if (!reply || !activeCall) return;
    if (activeCall.step === "RINGING") {
      setInfoNote("Answer the ringing call first before speaking a reply.");
      return;
    }
    const callLang: SupportedLanguage = activeCall.language ?? "te";
    setBusy(true);
    setInfoNote(null);
    setErrorMsg(null);
    try {
      const res = await fetch("/api/handle-key", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          patientId: activeCall.patient_id,
          spokenText: reply,
          lang: callLang,
        }),
      });
      if (!res.ok) {
        const data = (await res.json().catch(() => null)) as {
          error?: string;
        } | null;
        throw new Error(data?.error || "Could not send spoken response.");
      }
      setSpokenText("");
      await pollState();
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Could not send spoken response."
      );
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
      setInfoNote("Browser microphone unavailable. Select a sample phrase or type below.");
      return;
    }

    const rec = new SpeechRec();
    rec.lang = LANGUAGE_BCP47[activeCall?.language ?? "te"];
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
    try {
      rec.start();
    } catch {
      setListening(false);
      setInfoNote("Could not start microphone. Select a sample phrase or type below.");
    }
  }

  const isRinging = activeCall?.step === "RINGING";
  const isConfirm = activeCall?.step === "CONFIRM_CRITICAL";
  const isForwarded = activeCall?.step === "FORWARDED_TO_HELPLINE";

  return (
    <div className="min-h-[100svh] clinical-aura text-[var(--ink)] flex flex-col">
      <SiteHeader active="keypad" />

      <main className="flex-1 w-full max-w-[1320px] mx-auto px-6 sm:px-10 lg:px-12 pt-10 pb-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 items-start">
          {/* Left asymmetric column: Tactile 2G handset stage */}
          <div className="lg:col-span-5 fluid-panel p-8 sm:p-10 flex justify-center">
            <div
              data-ui
              className="w-full max-w-[332px] bg-[#1b2d30] text-[#edf2f0] p-5 rounded-[30px] border-2 border-[#0e1c1f] space-y-4"
            >
              <div className="flex flex-col items-center gap-1.5">
                <div className="w-16 h-1.5 rounded-full bg-[#314a4e]" />
                <div className="text-[0.8125rem] font-semibold tracking-[0.04em] text-[#a7c1c5]">
                  2G Keypad Handset
                </div>
              </div>

              <div
                className={`p-3.5 min-h-[252px] flex flex-col justify-between rounded-[10px] transition-colors duration-200 ${
                  isForwarded
                    ? "bg-[#7f1d2d] text-[#fdf2f4]"
                    : isConfirm
                      ? "bg-[#78350f] text-[#fffbeb]"
                      : isRinging
                        ? "bg-[#06525c] text-[#f7f9f8]"
                        : "bg-[#d5e2db] text-[#063940]"
                }`}
              >
                <div className="flex items-center justify-between text-[0.8125rem] font-semibold pb-1.5 bg-black/5 -mx-3.5 -mt-3.5 px-3.5 pt-2.5">
                  <span>2G Signal</span>
                  <span>94%</span>
                </div>

                {!activeCall ? (
                  <div className="flex-1 flex flex-col items-center justify-center text-center py-6 space-y-2">
                    <div className="text-[1.25rem] font-semibold">
                      Standing by
                    </div>
                    <p className="text-[0.875rem] leading-[1.45] opacity-85 max-w-[22ch]">
                      Log a patient in Intake to ring this handset.
                    </p>
                  </div>
                ) : isRinging ? (
                  <div className="flex-1 flex flex-col items-center justify-center text-center py-5 space-y-2">
                    <div className="text-[0.875rem] opacity-90">
                      Incoming automated call
                    </div>
                    <div className="text-[1.125rem] font-semibold">
                      ArogyaVani Health Desk (104)
                    </div>
                    <div className="text-[0.9rem] opacity-90">
                      {activeCall.patient_name} · {activeCall.village_area}
                    </div>
                    <div className="text-[0.8125rem] font-semibold pt-2">
                      Press the green call key to answer
                    </div>
                  </div>
                ) : (
                  <div className="flex-1 flex flex-col justify-between py-2.5 gap-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[0.8125rem] font-semibold">
                        {formatCallStep(activeCall.step)}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          const awaitingLang =
                            activeCall.step === "IN_CALL" &&
                            selectedLangCallId !== activeCall.call_id;
                          if (awaitingLang) {
                            void speakPrompt(
                              "తెలుగు కోసం 1 నొక్కండి. हिंदी के लिए 2 दबाएँ। For English, press 3.",
                              "te",
                              getAudioPath("lang_menu")
                            );
                            return;
                          }
                          void speakPrompt(
                            activeCall.step === "CONFIRM_CRITICAL"
                              ? activeCall.confirm_prompt ||
                                  activeCall.telugu_prompt
                              : activeCall.last_response_telugu ||
                                  activeCall.telugu_prompt,
                            activeCall.language ?? "te"
                          );
                        }}
                        className="inline-flex items-center gap-1 px-2 py-1 text-[0.8125rem] font-semibold bg-black/15 cursor-pointer"
                      >
                        <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                        Hear
                      </button>
                    </div>

                    <p
                      className="text-[0.9375rem] font-medium leading-[1.55] max-h-[132px] overflow-y-auto pr-1"
                      lang={activeCall.language ?? "te"}
                    >
                      {activeCall.step === "IN_CALL" &&
                      selectedLangCallId !== activeCall.call_id
                        ? "తెలుగు కోసం 1 నొక్కండి. हिंदी के लिए 2 दबाएँ। For English, press 3."
                        : activeCall.step === "CONFIRM_CRITICAL"
                          ? activeCall.confirm_prompt
                          : activeCall.last_response_telugu ||
                            activeCall.telugu_prompt}
                    </p>

                    <div className="text-[0.8125rem] font-semibold pt-2 flex justify-between gap-2">
                      {activeCall.step === "IN_CALL" &&
                      selectedLangCallId !== activeCall.call_id ? (
                        <>
                          <span>1 Telugu</span>
                          <span>2 Hindi</span>
                          <span>3 English</span>
                        </>
                      ) : activeCall.step === "CONFIRM_CRITICAL" ? (
                        <>
                          <span>1 Connect 104</span>
                          <span>2 Cancel</span>
                        </>
                      ) : (
                        <>
                          <span>1 Fine</span>
                          <span>2 Mild</span>
                          <span>3 Urgent</span>
                        </>
                      )}
                    </div>
                  </div>
                )}

                <div className="flex items-center justify-between text-[0.8125rem] pt-1.5 pb-0.5 opacity-85">
                  <span>{isRinging ? "Answer" : "Call"}</span>
                  <span>End</span>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2.5 items-center">
                <button
                  type="button"
                  onClick={() => void answerCall()}
                  disabled={busy || !isRinging}
                  aria-label="Answer Call"
                  className="h-11 rounded-[8px] bg-[#166534] hover:bg-[#15803d] text-white flex items-center justify-center cursor-pointer disabled:opacity-40 transition-colors duration-150"
                >
                  <Phone className="h-5 w-5" aria-hidden="true" />
                </button>
                <div className="h-11 rounded-[8px] bg-[#2a4044] text-[#d5e2db] flex items-center justify-center text-[0.875rem] font-semibold">
                  OK
                </div>
                <button
                  type="button"
                  onClick={() => void dismissCall()}
                  disabled={busy}
                  aria-label="End Call"
                  className="h-11 rounded-[8px] bg-[#8f1d2c] hover:bg-[#a62234] text-white flex items-center justify-center cursor-pointer disabled:opacity-40 transition-colors duration-150"
                >
                  <PhoneOff className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>

              <div className="grid grid-cols-3 gap-2">
                {KEYPAD_BUTTONS.map((k) => (
                  <button
                    key={k.digit}
                    type="button"
                    onClick={() => void pressKey(k.digit)}
                    disabled={busy}
                    className="rounded-[8px] py-2.5 px-1 flex flex-col items-center justify-center bg-[#263a3e] hover:bg-[#334d52] active:scale-[0.96] text-[#f4f7f6] transition-transform duration-150 cursor-pointer disabled:opacity-50"
                  >
                    <span className="text-[1.0625rem] font-semibold leading-none tabular-nums">
                      {k.digit}
                    </span>
                    <span className="text-[0.7rem] text-[#bdd1d4] mt-1 leading-tight">
                      {k.sub}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Right asymmetric column: Explanation, key guide, and spoken Telugu input */}
          <div className="lg:col-span-7 space-y-10">
            <div className="space-y-3 max-w-[54ch]">
              <h1 className="text-[clamp(2.1rem,3.6vw,3.15rem)] leading-[1.05] tracking-[-0.03em] font-semibold">
                Elder voice line
              </h1>
              <p className="text-[1.0625rem] leading-[1.55] text-[var(--muted)]">
                Current call state:{" "}
                <span className="text-[var(--ink)] font-semibold">
                  {formatCallStep(activeCall?.step)}
                </span>
                . Patients answer on any regular keypad phone without internet,
                typing, or installing an app.
              </p>
              {!activeCall && (
                <div className="pt-1">
                  <Link href="/hospital" className="ui-btn ui-btn-primary">
                    Open patient intake
                  </Link>
                </div>
              )}
            </div>

            {errorMsg && (
              <div
                role="alert"
                className="rounded-2xl bg-[var(--crit-bg)] text-[var(--crit-ink)] px-5 py-3.5 text-[0.9375rem] font-semibold"
              >
                {errorMsg}
              </div>
            )}

            {infoNote && (
              <div className="rounded-2xl bg-white/80 border border-[var(--hairline)] text-[var(--ink)] px-5 py-3.5 text-[0.9375rem]">
                {infoNote}
              </div>
            )}

            <section className="space-y-4">
              <h2 className="text-[1.35rem] font-semibold tracking-[-0.015em]">
                How patients respond
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-[0.9375rem] leading-[1.5]">
                <div className="rounded-2xl bg-[var(--ok-bg)] text-[var(--ok-ink)] p-5 space-y-1.5">
                  <div className="font-semibold">Key 1 · Stable</div>
                  <p>
                    Confirms doses taken or fine recovery and sends a reassurance
                    update to the caretaker.
                  </p>
                </div>
                <div className="rounded-2xl bg-[var(--warn-bg)] text-[var(--warn-ink)] p-5 space-y-1.5">
                  <div className="font-semibold">Key 2 · Follow-up</div>
                  <p>
                    Logs a missed dose or mild discomfort and notifies the
                    family caretaker to check in.
                  </p>
                </div>
                <div className="rounded-2xl bg-[var(--crit-bg)] text-[var(--crit-ink)] p-5 space-y-1.5">
                  <div className="font-semibold">Key 3 · Urgent</div>
                  <p>
                    Asks a second confirmation (press 1 again, or 2 to cancel)
                    before transferring live to 104 / 108.
                  </p>
                </div>
              </div>
            </section>

            <section className="fluid-panel p-6 sm:p-8 space-y-5">
              <div className="space-y-1">
                <h2 className="text-[1.35rem] font-semibold tracking-[-0.015em]">
                  Speak or type a Telugu symptom reply
                </h2>
                <p className="text-[0.9375rem] text-[var(--muted)]">
                  During an active call, replies pass through negation-aware
                  rules and Gemini triage to separate routine answers from
                  emergencies.
                </p>
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  void submitSpokenReply();
                }}
                className="flex flex-col sm:flex-row gap-2.5"
              >
                <button
                  type="button"
                  onClick={startMic}
                  disabled={busy || !activeCall || isRinging}
                  className={`ui-btn shrink-0 ${
                    listening ? "bg-[var(--crit-solid)] text-white" : "ui-btn-subtle"
                  }`}
                >
                  <Mic className="h-4 w-4" aria-hidden="true" />
                  {listening ? "Listening" : "Speak"}
                </button>
                <input
                  value={spokenText}
                  onChange={(e) => setSpokenText(e.target.value)}
                  disabled={!activeCall || isRinging}
                  maxLength={500}
                  aria-label="Spoken Telugu or English reply"
                  placeholder="Enter a spoken Telugu or English reply"
                  className="ui-field flex-1"
                />
                <button
                  type="submit"
                  disabled={busy || !activeCall || isRinging || !spokenText.trim()}
                  className="ui-btn ui-btn-primary shrink-0"
                >
                  <Send className="h-4 w-4" aria-hidden="true" />
                  Send
                </button>
              </form>

              <div className="space-y-2">
                <p className="text-[0.875rem] text-[var(--muted)]">
                  Sample critical phrases to test escalation:
                </p>
                <div className="flex flex-wrap gap-2">
                  {SPOKEN_SAMPLES.map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => void submitSpokenReply(s)}
                      disabled={busy || !activeCall || isRinging}
                      className="rounded-full bg-[var(--surface-tint)] hover:bg-[var(--crit-bg)] hover:text-[var(--crit-ink)] text-[var(--ink)] px-4 py-2 text-[0.875rem] font-medium transition-colors duration-150 cursor-pointer disabled:opacity-45"
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            </section>
          </div>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
