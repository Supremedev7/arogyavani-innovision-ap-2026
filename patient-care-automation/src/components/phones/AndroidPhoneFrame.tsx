"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  BatteryFull,
  Camera,
  Delete,
  Grid3X3,
  HeartPulse,
  Maximize2,
  MessageSquare,
  Mic,
  MicOff,
  Minimize2,
  Phone,
  PhoneCall,
  PhoneOff,
  Pill,
  Send,
  Settings,
  SignalHigh,
  Square,
  Volume2,
  Wifi,
} from "lucide-react";
import { LANGUAGE_BCP47 } from "@/lib/audio";
import type {
  ExtractedMedication,
  SupportedLanguage,
  TriageLevel,
  VoiceDemoTurn,
  VoiceIntakeRecord,
  VoiceIntakeScenario,
} from "@/lib/types";

export type AndroidScreen = "home" | "dialer" | "incoming" | "ongoing";

export interface AndroidPhoneConfig {
  scenario: VoiceIntakeScenario;
  deviceLabel: string;
  initialScreen: AndroidScreen;
  callerName: string;
  callerSubtitle: string;
  callerNumber: string;
  patientName: string;
  age: number;
  villageArea: string;
  diagnosis?: string;
  prescribedMeds?: string;
  openingLines: Record<SupportedLanguage, string>;
  sampleUtterances: Record<SupportedLanguage, string[]>;
  suggestedDialNumbers?: Array<{ number: string; label: string }>;
}

interface AndroidPhoneFrameProps {
  config: AndroidPhoneConfig;
  defaultLanguage?: SupportedLanguage;
  onResult?: (data: {
    transcript: string;
    agentReply: string;
    symptoms: string[];
    medications: ExtractedMedication[];
    triage: TriageLevel;
    summary: string;
    recommendedAction: string;
    usedAi: boolean;
    savedRecord?: VoiceIntakeRecord | null;
  }) => void;
}

const DIAL_KEYS: Array<{ d: string; sub: string; freq: number }> = [
  { d: "1", sub: "∞", freq: 697 },
  { d: "2", sub: "ABC", freq: 735 },
  { d: "3", sub: "DEF", freq: 770 },
  { d: "4", sub: "GHI", freq: 805 },
  { d: "5", sub: "JKL", freq: 840 },
  { d: "6", sub: "MNO", freq: 875 },
  { d: "7", sub: "PQRS", freq: 910 },
  { d: "8", sub: "TUV", freq: 941 },
  { d: "9", sub: "WXYZ", freq: 980 },
  { d: "*", sub: "", freq: 640 },
  { d: "0", sub: "+", freq: 620 },
  { d: "#", sub: "", freq: 1020 },
];

function playTone(freq: number, duration = 0.09, volume = 0.06) {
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
    gain.gain.setValueAtTime(volume, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + duration);
    setTimeout(() => ctx.close().catch(() => {}), (duration + 0.15) * 1000);
  } catch {
    // Audio playback blocked before user gesture
  }
}

function speakBrowserText(
  text: string,
  lang: SupportedLanguage,
  muted: boolean
) {
  if (typeof window === "undefined" || muted || !("speechSynthesis" in window)) {
    return;
  }
  try {
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = LANGUAGE_BCP47[lang];
    utter.rate = 0.96;
    window.speechSynthesis.speak(utter);
  } catch {
    // Speech synthesis unavailable
  }
}

function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const res = typeof reader.result === "string" ? reader.result : "";
      const comma = res.indexOf(",");
      resolve(comma >= 0 ? res.slice(comma + 1) : res);
    };
    reader.onerror = () => reject(new Error("Could not encode audio clip"));
    reader.readAsDataURL(blob);
  });
}

function formatTimer(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export function AndroidPhoneFrame({
  config,
  defaultLanguage = "en",
  onResult,
}: AndroidPhoneFrameProps) {
  const [screen, setScreen] = useState<AndroidScreen>(config.initialScreen);
  const [fullscreen, setFullscreen] = useState(false);
  const [lang, setLang] = useState<SupportedLanguage>(defaultLanguage);
  const [dialValue, setDialValue] = useState(
    config.suggestedDialNumbers?.[0]?.number ?? "155337"
  );
  const [muted, setMuted] = useState(false);
  const [speaker, setSpeaker] = useState(true);
  const [showInCallPad, setShowInCallPad] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [turns, setTurns] = useState<VoiceDemoTurn[]>([]);
  const [typedText, setTypedText] = useState("");
  const [recording, setRecording] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [statusNote, setStatusNote] = useState<string | null>(null);
  const [clockText, setClockText] = useState("10:24");
  const [dateText, setDateText] = useState("Mon, Dec 21");
  const [activeDialTarget, setActiveDialTarget] = useState(config.callerNumber);
  const [summarySaved, setSummarySaved] = useState(false);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const streamRef = useRef<MediaStream | null>(null);
  const chatScrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      setClockText(
        now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
      );
      setDateText(
        now.toLocaleDateString([], {
          weekday: "short",
          month: "short",
          day: "numeric",
        })
      );
    };
    updateClock();
    const t = setInterval(updateClock, 30000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    if (screen !== "ongoing") return;
    const t = setInterval(() => setElapsedSec((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, [screen]);

  useEffect(() => {
    if (screen !== "incoming") return;
    playTone(520, 0.24, 0.05);
    const t = setInterval(() => playTone(520, 0.24, 0.05), 2400);
    return () => clearInterval(t);
  }, [screen]);

  useEffect(() => {
    if (chatScrollRef.current) {
      chatScrollRef.current.scrollTop = chatScrollRef.current.scrollHeight;
    }
  }, [turns, processing]);

  useEffect(() => {
    return () => {
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((tr) => tr.stop());
      }
    };
  }, []);

  const stopMicStream = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((tr) => tr.stop());
      streamRef.current = null;
    }
  }, []);

  const startCall = useCallback(
    (targetNumber?: string) => {
      playTone(660, 0.12, 0.07);
      const opening = config.openingLines[lang];
      setActiveDialTarget(targetNumber || config.callerNumber);
      setElapsedSec(0);
      setShowInCallPad(false);
      setSummarySaved(false);
      setStatusNote(null);
      setTurns([
        {
          role: "agent",
          text: opening,
          timestamp: new Date().toISOString(),
        },
      ]);
      setScreen("ongoing");
      if (speaker) {
        speakBrowserText(opening, lang, false);
      }
    },
    [config.callerNumber, config.openingLines, lang, speaker]
  );

  const sendToGemini = useCallback(
    async (payload: {
      transcript?: string;
      audioBase64?: string;
      audioMimeType?: string;
      finalize?: boolean;
    }) => {
      setProcessing(true);
      setStatusNote(null);
      try {
        const res = await fetch("/api/voice-demo", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            mode:
              config.scenario === "AI_HELPLINE_AGENT" ? "turn" : "extract",
            scenario: config.scenario,
            language: lang,
            patient_name: config.patientName,
            age: config.age,
            village_area: config.villageArea,
            diagnosis: config.diagnosis,
            prescribed_meds: config.prescribedMeds,
            dialed_number: activeDialTarget,
            history: turns.slice(-8),
            transcript: payload.transcript,
            audioBase64: payload.audioBase64,
            audioMimeType: payload.audioMimeType,
            finalize: payload.finalize,
          }),
        });
        const data = (await res.json()) as {
          ok?: boolean;
          error?: string;
          transcript: string;
          agentReply: string;
          symptoms: string[];
          medications: ExtractedMedication[];
          triage: TriageLevel;
          summary: string;
          recommendedAction: string;
          usedAi: boolean;
          turns: VoiceDemoTurn[];
          savedRecord?: VoiceIntakeRecord | null;
        };
        if (!res.ok) {
          throw new Error(data.error || "Voice processing failed.");
        }
        setTurns(data.turns);
        if (data.savedRecord) {
          setSummarySaved(true);
        }
        onResult?.({
          transcript: data.transcript,
          agentReply: data.agentReply,
          symptoms: data.symptoms,
          medications: data.medications,
          triage: data.triage,
          summary: data.summary,
          recommendedAction: data.recommendedAction,
          usedAi: data.usedAi,
          savedRecord: data.savedRecord,
        });
        if (speaker && !muted) {
          speakBrowserText(data.agentReply, lang, false);
        }
      } catch (err) {
        setStatusNote(
          err instanceof Error ? err.message : "Could not reach Gemini voice API."
        );
      } finally {
        setProcessing(false);
      }
    },
    [activeDialTarget, config, lang, muted, onResult, speaker, turns]
  );

  async function toggleRecording() {
    if (recording) {
      mediaRecorderRef.current?.stop();
      setRecording(false);
      return;
    }
    if (
      typeof navigator === "undefined" ||
      !navigator.mediaDevices?.getUserMedia ||
      typeof MediaRecorder === "undefined"
    ) {
      setStatusNote("Mic recording unavailable — tap a sample phrase or type below.");
      return;
    }
    try {
      setStatusNote(null);
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      chunksRef.current = [];
      const mimeType = MediaRecorder.isTypeSupported("audio/webm;codecs=opus")
        ? "audio/webm;codecs=opus"
        : MediaRecorder.isTypeSupported("audio/webm")
          ? "audio/webm"
          : "";
      const recorder = mimeType
        ? new MediaRecorder(stream, { mimeType })
        : new MediaRecorder(stream);
      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) chunksRef.current.push(ev.data);
      };
      recorder.onstop = () => {
        const type = recorder.mimeType || "audio/webm";
        const blob = new Blob(chunksRef.current, { type });
        stopMicStream();
        if (blob.size < 256) {
          setStatusNote("Recording too short — speak for at least 1 second.");
          return;
        }
        void blobToBase64(blob).then((b64) =>
          sendToGemini({ audioBase64: b64, audioMimeType: type })
        );
      };
      recorder.start();
      setRecording(true);
      playTone(880, 0.08, 0.05);
    } catch {
      setStatusNote("Microphone permission denied — use a sample phrase or type.");
    }
  }

  async function endAndSyncCall() {
    if (recording) {
      mediaRecorderRef.current?.stop();
      setRecording(false);
    }
    stopMicStream();
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    const lastPatientTurn = [...turns]
      .reverse()
      .find((t) => t.role === "patient")?.text;
    if (lastPatientTurn && !summarySaved) {
      await sendToGemini({
        transcript: lastPatientTurn,
        finalize: true,
      });
    }
    playTone(380, 0.14, 0.06);
    setScreen(config.initialScreen === "dialer" ? "dialer" : "home");
  }

  function submitTyped(textOverride?: string) {
    const clean = (textOverride ?? typedText).trim();
    if (!clean || processing) return;
    setTypedText("");
    void sendToGemini({ transcript: clean });
  }

  const phoneBody = (
    <div
      className={`relative flex flex-col overflow-hidden bg-[#0c1518] text-white select-none shadow-[0_32px_70px_-24px_rgba(4,34,38,0.65)] border-[8px] border-[#1d2c30] ${
        fullscreen
          ? "w-full max-w-[430px] h-[min(92vh,840px)] rounded-[48px]"
          : "w-full max-w-[356px] h-[690px] rounded-[44px]"
      }`}
    >
      {/* Hardware side accent buttons */}
      <span className="sr-only">{config.deviceLabel}</span>

      {/* Top Android Status Bar + Punch-hole Camera */}
      <div className="relative z-20 flex items-center justify-between px-6 pt-3 pb-2 text-[0.72rem] font-semibold tracking-tight text-white/90 shrink-0">
        <span className="tabular-nums">{clockText}</span>
        <span
          aria-hidden="true"
          className="h-3.5 w-3.5 rounded-full bg-black border border-white/15 shadow-inner"
        />
        <span className="inline-flex items-center gap-1.5">
          <SignalHigh className="h-3.5 w-3.5" aria-hidden="true" />
          <span className="text-[0.65rem]">5G</span>
          <Wifi className="h-3.5 w-3.5" aria-hidden="true" />
          <BatteryFull className="h-3.5 w-3.5" aria-hidden="true" />
        </span>
      </div>

      {/* Expand / Collapse fullscreen button */}
      <button
        type="button"
        onClick={() => setFullscreen((f) => !f)}
        title={fullscreen ? "Exit full screen" : "Full screen phone view"}
        aria-label={fullscreen ? "Exit full screen" : "Full screen phone view"}
        className="absolute top-11 right-4 z-30 h-7 w-7 rounded-full bg-white/12 hover:bg-white/25 flex items-center justify-center text-white/90 transition-colors cursor-pointer"
      >
        {fullscreen ? (
          <Minimize2 className="h-3.5 w-3.5" />
        ) : (
          <Maximize2 className="h-3.5 w-3.5" />
        )}
      </button>

      {/* ==================== SCREEN 1: ANDROID HOME SCREEN ==================== */}
      {screen === "home" && (
        <div
          className="flex-1 flex flex-col justify-between px-5 pt-6 pb-4"
          style={{
            background:
              "radial-gradient(90% 65% at 20% 10%, rgba(16,163,154,0.45) 0%, transparent 60%), radial-gradient(80% 55% at 85% 90%, rgba(11,110,114,0.55) 0%, transparent 65%), linear-gradient(175deg, #0b262a 0%, #07191c 100%)",
          }}
        >
          <div className="space-y-4">
            {/* At-a-glance widget */}
            <div className="pt-2 px-1">
              <div className="text-[3.1rem] leading-none font-light tracking-[-0.04em] tabular-nums">
                {clockText}
              </div>
              <div className="text-[0.875rem] text-teal-100/85 mt-1">
                {dateText} · Andhra Pradesh · 29°C
              </div>
            </div>

            {/* Active Health Card */}
            <div className="rounded-3xl bg-white/12 backdrop-blur-md border border-white/15 p-4 space-y-2.5">
              <div className="flex items-center justify-between text-[0.75rem] font-semibold text-teal-100">
                <span className="inline-flex items-center gap-1.5">
                  <HeartPulse className="h-4 w-4 text-teal-300" />
                  ArogyaVani Connected
                </span>
                <span className="rounded-full bg-emerald-400/20 text-emerald-200 px-2 py-0.5 text-[0.65rem]">
                  Live
                </span>
              </div>
              <p className="text-[0.8rem] text-white/85 leading-[1.4]">
                {config.patientName} ({config.age}y) · {config.villageArea}
              </p>
              <div className="flex gap-2 pt-0.5">
                <button
                  type="button"
                  onClick={() => setScreen("incoming")}
                  className="flex-1 rounded-full bg-teal-500 hover:bg-teal-400 text-[#05292d] font-semibold text-[0.75rem] py-2 cursor-pointer transition-colors"
                >
                  Simulate Ring
                </button>
                <button
                  type="button"
                  onClick={() => setScreen("dialer")}
                  className="flex-1 rounded-full bg-white/15 hover:bg-white/25 text-white font-semibold text-[0.75rem] py-2 cursor-pointer transition-colors"
                >
                  Open Dialer
                </button>
              </div>
            </div>

            {/* App Grid */}
            <div className="grid grid-cols-4 gap-3 pt-4 text-center">
              {[
                {
                  label: "Phone",
                  icon: Phone,
                  bg: "bg-emerald-500",
                  onClick: () => setScreen("dialer"),
                },
                {
                  label: "Arogya",
                  icon: HeartPulse,
                  bg: "bg-teal-600",
                  onClick: () => setScreen("incoming"),
                },
                {
                  label: "Meds",
                  icon: Pill,
                  bg: "bg-cyan-600",
                  onClick: () => setScreen("incoming"),
                },
                {
                  label: "Messages",
                  icon: MessageSquare,
                  bg: "bg-sky-600",
                  onClick: () =>
                    setStatusNote("SMS reminders active for caretaker."),
                },
                {
                  label: "Camera",
                  icon: Camera,
                  bg: "bg-slate-600",
                  onClick: () =>
                    setStatusNote("Scan prescription from CareX Intake."),
                },
                {
                  label: "Settings",
                  icon: Settings,
                  bg: "bg-zinc-600",
                  onClick: () => setScreen("dialer"),
                },
              ].map((app) => {
                const Icon = app.icon;
                return (
                  <button
                    key={app.label}
                    type="button"
                    onClick={app.onClick}
                    className="flex flex-col items-center gap-1.5 group cursor-pointer"
                  >
                    <span
                      className={`h-12 w-12 rounded-2xl ${app.bg} flex items-center justify-center shadow-lg group-hover:scale-105 transition-transform`}
                    >
                      <Icon className="h-5 w-5 text-white" />
                    </span>
                    <span className="text-[0.68rem] text-white/85">
                      {app.label}
                    </span>
                  </button>
                );
              })}
            </div>

            {statusNote && (
              <p className="text-center text-[0.72rem] text-teal-200/90 bg-black/25 rounded-xl px-3 py-1.5">
                {statusNote}
              </p>
            )}
          </div>

          {/* Bottom Dock */}
          <div className="space-y-3">
            <div className="rounded-3xl bg-white/12 backdrop-blur-md px-5 py-3 flex items-center justify-between">
              <button
                type="button"
                onClick={() => setScreen("dialer")}
                aria-label="Open Phone Dialer"
                className="h-11 w-11 rounded-2xl bg-emerald-500 flex items-center justify-center cursor-pointer hover:scale-105 transition-transform"
              >
                <Phone className="h-5 w-5 text-white" />
              </button>
              <button
                type="button"
                onClick={() => setScreen("incoming")}
                aria-label="Simulate Incoming Call"
                className="h-11 w-11 rounded-2xl bg-teal-500 flex items-center justify-center cursor-pointer hover:scale-105 transition-transform"
              >
                <PhoneCall className="h-5 w-5 text-white" />
              </button>
              <button
                type="button"
                onClick={() => setScreen("home")}
                aria-label="Messages"
                className="h-11 w-11 rounded-2xl bg-sky-500 flex items-center justify-center cursor-pointer"
              >
                <MessageSquare className="h-5 w-5 text-white" />
              </button>
              <button
                type="button"
                onClick={() => setScreen("dialer")}
                aria-label="Camera"
                className="h-11 w-11 rounded-2xl bg-slate-600 flex items-center justify-center cursor-pointer"
              >
                <Camera className="h-5 w-5 text-white" />
              </button>
            </div>
            <div className="mx-auto h-1 w-28 rounded-full bg-white/40" />
          </div>
        </div>
      )}

      {/* ==================== SCREEN 2: REAL PHONE / DIALER APP ==================== */}
      {screen === "dialer" && (
        <div className="flex-1 flex flex-col justify-between bg-[#f7faf9] text-[#073b42] px-5 pt-3 pb-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <button
                type="button"
                onClick={() => setScreen("home")}
                className="text-[0.75rem] font-semibold text-[#0b6e72] hover:underline cursor-pointer"
              >
                ← Home
              </button>
              <span className="text-[0.78rem] font-semibold text-[#39666d]">
                Phone Dialer
              </span>
              <span className="inline-flex rounded-full overflow-hidden border border-[#073b42]/15 text-[0.65rem] font-semibold">
                {(["te", "hi", "en"] as SupportedLanguage[]).map((code) => (
                  <button
                    key={code}
                    type="button"
                    onClick={() => setLang(code)}
                    className={`px-1.5 py-0.5 uppercase cursor-pointer ${
                      lang === code ? "bg-[#0b6e72] text-white" : "bg-white text-[#073b42]"
                    }`}
                  >
                    {code}
                  </button>
                ))}
              </span>
            </div>

            {/* Suggested contacts */}
            {config.suggestedDialNumbers &&
              config.suggestedDialNumbers.length > 0 && (
                <div className="flex flex-wrap gap-1.5 justify-center">
                  {config.suggestedDialNumbers.map((s) => (
                    <button
                      key={s.number}
                      type="button"
                      onClick={() => {
                        playTone(760, 0.06, 0.04);
                        setDialValue(s.number);
                      }}
                      className="rounded-full bg-[#e8f1ee] hover:bg-[#d7e6e2] px-2.5 py-1 text-[0.7rem] font-semibold text-[#073b42] cursor-pointer"
                    >
                      {s.number} · {s.label}
                    </button>
                  ))}
                </div>
              )}

            {/* Typed number display */}
            <div className="h-16 flex items-center justify-center gap-2 border-b border-[#073b42]/10">
              <span className="text-[2rem] font-semibold tracking-wider tabular-nums min-h-[2.4rem]">
                {dialValue || "Enter number"}
              </span>
              {dialValue.length > 0 && (
                <button
                  type="button"
                  onClick={() => setDialValue((v) => v.slice(0, -1))}
                  aria-label="Backspace"
                  className="p-2 text-[#39666d] hover:text-[#073b42] cursor-pointer"
                >
                  <Delete className="h-5 w-5" />
                </button>
              )}
            </div>
          </div>

          {/* Real working numpad */}
          <div className="space-y-4">
            <div className="grid grid-cols-3 gap-y-2.5 gap-x-4 px-2">
              {DIAL_KEYS.map((k) => (
                <button
                  key={k.d}
                  type="button"
                  onClick={() => {
                    playTone(k.freq, 0.08, 0.06);
                    setDialValue((v) => (v.length < 15 ? v + k.d : v));
                  }}
                  className="h-16 w-16 mx-auto rounded-full bg-[#e8f1ee] hover:bg-[#d4e7e2] active:scale-95 flex flex-col items-center justify-center transition-transform cursor-pointer"
                >
                  <span className="text-[1.45rem] font-semibold leading-none tabular-nums">
                    {k.d}
                  </span>
                  {k.sub && (
                    <span className="text-[0.58rem] tracking-widest text-[#39666d] mt-0.5">
                      {k.sub}
                    </span>
                  )}
                </button>
              ))}
            </div>

            <div className="flex justify-center pt-1">
              <button
                type="button"
                disabled={!dialValue.trim()}
                onClick={() => startCall(dialValue.trim())}
                aria-label="Place call"
                className="h-16 w-16 rounded-full bg-[#16a34a] hover:bg-[#15803d] active:scale-95 text-white flex items-center justify-center shadow-lg disabled:opacity-40 cursor-pointer transition-transform"
              >
                <Phone className="h-7 w-7" />
              </button>
            </div>
            <div className="mx-auto h-1 w-28 rounded-full bg-[#073b42]/25" />
          </div>
        </div>
      )}

      {/* ==================== SCREEN 3: INCOMING CALL SCREEN ==================== */}
      {screen === "incoming" && (
        <div
          className="flex-1 flex flex-col items-center justify-between px-6 pt-10 pb-8 text-center"
          style={{
            background:
              "radial-gradient(65% 55% at 50% 30%, rgba(16,163,154,0.42) 0%, transparent 70%), linear-gradient(180deg, #07383e 0%, #04171a 100%)",
          }}
        >
          <div className="space-y-3">
            <span className="inline-block rounded-full bg-white/12 px-3 py-1 text-[0.7rem] font-semibold uppercase tracking-wider text-teal-100">
              Incoming Voice Call
            </span>
            <h3 className="text-[1.6rem] font-semibold tracking-[-0.02em]">
              {config.callerName}
            </h3>
            <p className="text-[0.875rem] text-teal-100/80">
              {config.callerSubtitle}
            </p>
            <p className="text-[0.8rem] text-white/60 tabular-nums">
              {config.callerNumber}
            </p>
          </div>

          <div className="relative flex items-center justify-center my-6">
            <span className="absolute h-40 w-40 rounded-full bg-teal-400/15 animate-ping" />
            <span className="absolute h-32 w-32 rounded-full bg-teal-400/20" />
            <div className="relative h-24 w-24 rounded-full bg-teal-500 flex items-center justify-center shadow-xl">
              <HeartPulse className="h-11 w-11 text-white" />
            </div>
          </div>

          <div className="w-full space-y-5">
            <div className="flex justify-center gap-1.5">
              {(["te", "hi", "en"] as SupportedLanguage[]).map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => setLang(code)}
                  className={`rounded-full px-3 py-1 text-[0.72rem] font-semibold cursor-pointer transition-colors ${
                    lang === code
                      ? "bg-white text-[#073b42]"
                      : "bg-white/12 text-white/85"
                  }`}
                >
                  {code === "te" ? "తెలుగు" : code === "hi" ? "हिंदी" : "English"}
                </button>
              ))}
            </div>

            <div className="flex items-center justify-around px-4">
              <div className="flex flex-col items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    playTone(360, 0.14, 0.06);
                    setScreen("home");
                  }}
                  aria-label="Decline call"
                  className="h-16 w-16 rounded-full bg-[#dc2626] hover:bg-[#b91c1c] text-white flex items-center justify-center shadow-lg cursor-pointer"
                >
                  <PhoneOff className="h-7 w-7" />
                </button>
                <span className="text-[0.72rem] text-white/80">Decline</span>
              </div>

              <div className="flex flex-col items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => startCall(config.callerNumber)}
                  aria-label="Answer call"
                  className="h-16 w-16 rounded-full bg-[#16a34a] hover:bg-[#15803d] text-white flex items-center justify-center shadow-lg animate-bounce cursor-pointer"
                >
                  <Phone className="h-7 w-7" />
                </button>
                <span className="text-[0.72rem] text-white/80">Answer</span>
              </div>
            </div>
            <div className="mx-auto h-1 w-28 rounded-full bg-white/35" />
          </div>
        </div>
      )}

      {/* ==================== SCREEN 4: ONGOING VOICE CALL SCREEN ==================== */}
      {screen === "ongoing" && (
        <div
          className="flex-1 flex flex-col justify-between px-4 pt-3 pb-4 overflow-hidden"
          style={{
            background:
              "radial-gradient(60% 45% at 50% 10%, rgba(16,163,154,0.34) 0%, transparent 70%), linear-gradient(180deg, #073137 0%, #051619 100%)",
          }}
        >
          {/* Caller header */}
          <div className="text-center space-y-0.5 shrink-0 pt-1">
            <div className="text-[0.68rem] uppercase tracking-wider text-teal-200/90 font-semibold">
              {config.scenario === "AI_HELPLINE_AGENT"
                ? "Live Gemini Health Agent"
                : config.scenario === "ROUTINE_45DAY"
                  ? "45-Day Preventive Check"
                  : "Chronic / Surgery Voice Check"}
            </div>
            <div className="text-[1.15rem] font-semibold leading-tight">
              {activeDialTarget}
            </div>
            <div className="text-[0.78rem] text-teal-100/80 tabular-nums">
              {recording
                ? "Listening to your voice..."
                : processing
                  ? "Gemini extracting symptoms & meds..."
                  : `Connected · ${formatTimer(elapsedSec)}`}
            </div>
          </div>

          {/* Live conversation bubbles */}
          <div
            ref={chatScrollRef}
            className="flex-1 my-2.5 overflow-y-auto space-y-2 pr-1 min-h-0"
          >
            {turns.map((t, idx) => (
              <div
                key={`${t.timestamp}-${idx}`}
                className={`rounded-2xl px-3 py-2 text-[0.78rem] leading-[1.45] ${
                  t.role === "agent"
                    ? "bg-white/12 text-white mr-5"
                    : "bg-teal-500/90 text-[#05292d] font-medium ml-5"
                }`}
              >
                <div className="text-[0.62rem] uppercase tracking-wider opacity-75 mb-0.5">
                  {t.role === "agent" ? "ArogyaVani AI" : "You (Voice)"}
                </div>
                {t.text}
              </div>
            ))}
            {processing && (
              <div className="rounded-2xl px-3 py-2 text-[0.75rem] bg-white/10 text-teal-100 mr-8 animate-pulse">
                Analyzing voice with Gemini 2.5 Flash...
              </div>
            )}
          </div>

          {/* Voice Input Area */}
          <div className="space-y-2 shrink-0">
            {/* Quick sample utterances */}
            <div className="flex gap-1.5 overflow-x-auto pb-1">
              {config.sampleUtterances[lang].map((phrase) => (
                <button
                  key={phrase}
                  type="button"
                  disabled={processing}
                  onClick={() => submitTyped(phrase)}
                  className="shrink-0 rounded-full bg-white/12 hover:bg-white/22 px-2.5 py-1 text-[0.66rem] text-teal-50 whitespace-nowrap cursor-pointer disabled:opacity-40"
                >
                  {phrase}
                </button>
              ))}
            </div>

            {statusNote && (
              <p className="text-[0.68rem] text-amber-200 text-center">
                {statusNote}
              </p>
            )}

            {/* Text/transcript input + Mic button */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                submitTyped();
              }}
              className="flex items-center gap-1.5"
            >
              <button
                type="button"
                disabled={processing}
                onClick={() => void toggleRecording()}
                aria-label={recording ? "Stop & send audio" : "Record voice audio"}
                className={`h-10 w-10 rounded-full shrink-0 flex items-center justify-center cursor-pointer transition-colors ${
                  recording
                    ? "bg-red-500 text-white animate-pulse"
                    : "bg-teal-500 hover:bg-teal-400 text-[#05292d]"
                }`}
              >
                {recording ? (
                  <Square className="h-4 w-4" />
                ) : (
                  <Mic className="h-4 w-4" />
                )}
              </button>
              <input
                value={typedText}
                onChange={(e) => setTypedText(e.target.value)}
                placeholder="Or type spoken symptoms..."
                className="flex-1 min-w-0 rounded-full bg-white/12 border border-white/15 px-3 py-2 text-[0.76rem] text-white placeholder:text-white/50 focus:outline-none focus:border-teal-300"
              />
              <button
                type="submit"
                disabled={processing || !typedText.trim()}
                aria-label="Send spoken text"
                className="h-9 w-9 rounded-full shrink-0 bg-white/18 hover:bg-white/28 flex items-center justify-center disabled:opacity-40 cursor-pointer"
              >
                <Send className="h-3.5 w-3.5" />
              </button>
            </form>

            {/* Optional tiny in-call numpad */}
            {showInCallPad && (
              <div className="grid grid-cols-3 gap-1 pt-1">
                {["1", "2", "3", "4", "5", "6", "7", "8", "9", "*", "0", "#"].map(
                  (d) => (
                    <button
                      key={d}
                      type="button"
                      onClick={() => playTone(760, 0.07, 0.05)}
                      className="rounded-xl bg-white/10 hover:bg-white/20 py-1.5 text-[0.8rem] font-semibold cursor-pointer"
                    >
                      {d}
                    </button>
                  )
                )}
              </div>
            )}

            {/* Android Call Controls */}
            <div className="flex items-center justify-around pt-1">
              <button
                type="button"
                onClick={() => setMuted((m) => !m)}
                aria-label={muted ? "Unmute" : "Mute"}
                className={`h-10 w-10 rounded-full flex items-center justify-center cursor-pointer ${
                  muted ? "bg-white text-[#073b42]" : "bg-white/12 text-white"
                }`}
              >
                {muted ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
              </button>
              <button
                type="button"
                onClick={() => setShowInCallPad((p) => !p)}
                aria-label="Toggle keypad"
                className={`h-10 w-10 rounded-full flex items-center justify-center cursor-pointer ${
                  showInCallPad
                    ? "bg-white text-[#073b42]"
                    : "bg-white/12 text-white"
                }`}
              >
                <Grid3X3 className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setSpeaker((s) => !s)}
                aria-label="Toggle speaker"
                className={`h-10 w-10 rounded-full flex items-center justify-center cursor-pointer ${
                  speaker ? "bg-white text-[#073b42]" : "bg-white/12 text-white"
                }`}
              >
                <Volume2 className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => void endAndSyncCall()}
                aria-label="End and sync call"
                className="h-11 px-4 rounded-full bg-[#dc2626] hover:bg-[#b91c1c] text-white inline-flex items-center gap-1.5 text-[0.72rem] font-semibold cursor-pointer"
              >
                <PhoneOff className="h-4 w-4" />
                End &amp; Sync
              </button>
            </div>
            <div className="mx-auto h-1 w-28 rounded-full bg-white/35" />
          </div>
        </div>
      )}
    </div>
  );

  if (fullscreen) {
    return (
      <div
        role="dialog"
        aria-modal="true"
        className="fixed inset-0 z-50 bg-[#04171a]/80 backdrop-blur-md flex items-center justify-center p-4"
      >
        {phoneBody}
      </div>
    );
  }

  return phoneBody;
}
