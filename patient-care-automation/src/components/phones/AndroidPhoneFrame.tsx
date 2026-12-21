"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  AlarmClock,
  BatteryFull,
  BellOff,
  Bluetooth,
  Calculator,
  Camera,
  Clock,
  Delete,
  Flashlight,
  Grid3X3,
  Maximize2,
  Mic,
  MicOff,
  Minimize2,
  Moon,
  Pause,
  Phone,
  PhoneOff,
  Plane,
  Play,
  RotateCw,
  Search,
  Send,
  Signal,
  SkipBack,
  SkipForward,
  Square,
  Star,
  Sun,
  Timer,
  User,
  UserPlus,
  Users,
  Video,
  Voicemail,
  Volume2,
  Wifi,
} from "lucide-react";
import { getAudioPath, LANGUAGE_BCP47, type PromptAudioKey } from "@/lib/audio";
import type {
  ExtractedMedication,
  SupportedLanguage,
  TriageLevel,
  VoiceDemoTurn,
  VoiceIntakeRecord,
  VoiceIntakeScenario,
} from "@/lib/types";

export type AndroidScreen =
  | "lock"
  | "control"
  | "home1"
  | "home2"
  | "dialer"
  | "incoming"
  | "ongoing";

export interface AndroidPhoneConfig {
  scenario: VoiceIntakeScenario;
  deviceLabel: string;
  initialScreen: AndroidScreen;
  showOsScreens?: boolean;
  allowMicRecording?: boolean;
  openingAudioKey?: PromptAudioKey;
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
  { d: "1", sub: "", freq: 697 },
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

function formatPhoneDisplay(raw: string): string {
  const digits = raw.replace(/\s+/g, "");
  if (!digits) return "\u00A0";
  if (digits.length <= 2) return digits;
  if (digits.length <= 4) return `${digits.slice(0, 2)} ${digits.slice(2)}`;
  if (digits.length <= 8) {
    return `${digits.slice(0, 2)} ${digits.slice(2, 4)} ${digits.slice(4)}`;
  }
  return `${digits.slice(0, 3)} ${digits.slice(3, 6)} ${digits.slice(6)}`;
}

function playTone(freq: number, duration = 0.08, volume = 0.05) {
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
    setTimeout(() => ctx.close().catch(() => {}), (duration + 0.12) * 1000);
  } catch {
    // Audio playback blocked before user gesture
  }
}

function pickSmoothBrowserVoice(
  lang: SupportedLanguage
): SpeechSynthesisVoice | null {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) {
    return null;
  }
  const voices = window.speechSynthesis.getVoices();
  const targetPrefix = LANGUAGE_BCP47[lang].toLowerCase();
  const langShort = lang.toLowerCase();
  const matching = voices.filter(
    (v) =>
      v.lang.toLowerCase().startsWith(targetPrefix) ||
      v.lang.toLowerCase().startsWith(langShort)
  );
  const pool = matching.length > 0 ? matching : voices;
  const preferred = pool.find((v) =>
    /natural|neural|online|enhanced|samantha|rishi|veena|lekha|neerja|swara|shruti|mohan|prabhat/i.test(
      v.name
    )
  );
  return preferred ?? matching[0] ?? null;
}

function speakBrowserText(
  text: string,
  lang: SupportedLanguage,
  muted: boolean,
  onDone?: () => void
) {
  if (
    typeof window === "undefined" ||
    muted ||
    !("speechSynthesis" in window)
  ) {
    onDone?.();
    return;
  }
  try {
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    const chosen = pickSmoothBrowserVoice(lang);
    if (chosen) utter.voice = chosen;
    utter.lang = LANGUAGE_BCP47[lang];
    utter.rate = 0.9;
    utter.pitch = 0.9;
    utter.onend = () => onDone?.();
    utter.onerror = () => onDone?.();
    window.speechSynthesis.speak(utter);
  } catch {
    onDone?.();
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

/** Exact blue layered wave wallpaper matching reference Image 1 */
function BlueWaveWallpaper({ blurred = false }: { blurred?: boolean }) {
  return (
    <svg
      viewBox="0 0 360 760"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 h-full w-full ${
        blurred ? "scale-110 blur-[14px]" : ""
      }`}
    >
      <defs>
        <linearGradient id="bgSky" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#94ccff" />
          <stop offset="40%" stopColor="#dce8f8" />
          <stop offset="72%" stopColor="#f3e5e2" />
          <stop offset="100%" stopColor="#1b54d8" />
        </linearGradient>
        <linearGradient id="waveMid" x1="0.1" y1="0" x2="0.9" y2="1">
          <stop offset="0%" stopColor="#2c92fb" />
          <stop offset="55%" stopColor="#0f5ed9" />
          <stop offset="100%" stopColor="#0731a6" />
        </linearGradient>
        <linearGradient id="waveDeep" x1="0" y1="0.2" x2="1" y2="1">
          <stop offset="0%" stopColor="#0a60ea" />
          <stop offset="50%" stopColor="#023bb8" />
          <stop offset="100%" stopColor="#001c78" />
        </linearGradient>
        <linearGradient id="waveTopGlow" x1="0" y1="0" x2="1" y2="0.5">
          <stop offset="0%" stopColor="#7cc0ff" stopOpacity="0.9" />
          <stop offset="100%" stopColor="#0055e5" stopOpacity="0.15" />
        </linearGradient>
      </defs>

      <rect width="360" height="760" fill="url(#bgSky)" />
      {/* Soft luminous top-right wash */}
      <path
        d="M190 0 H360 V390 C285 370 215 310 198 205 C182 110 205 42 190 0 Z"
        fill="url(#waveTopGlow)"
      />
      {/* Main sweeping mid cobalt wave */}
      <path
        d="M360 155 C260 190 196 275 180 398 C164 522 108 602 0 650 V760 H360 Z"
        fill="url(#waveMid)"
      />
      {/* Luminous white crest highlight on curve edge */}
      <path
        d="M196 340 C158 430 130 515 55 572 C108 492 128 408 196 340 Z"
        fill="#ffffff"
        fillOpacity="0.5"
      />
      {/* Deep royal blue foreground wave */}
      <path
        d="M360 315 C280 342 208 405 152 505 C106 588 64 645 0 688 V760 H360 Z"
        fill="url(#waveDeep)"
      />
    </svg>
  );
}

/** Crisp app icon tile for Home Page 1 & Home Page 2 matching reference Image 1 */
function AppIcon({
  label,
  bg,
  glyph,
  onClick,
  showLabel = true,
}: {
  label: string;
  bg: string;
  glyph: React.ReactNode;
  onClick?: () => void;
  showLabel?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex flex-col items-center gap-1 group cursor-pointer active:scale-95 transition-transform"
    >
      <span
        className="h-[52px] w-[52px] rounded-[13px] shadow-[0_3px_10px_rgba(0,0,0,0.16)] flex items-center justify-center overflow-hidden relative"
        style={{ background: bg }}
      >
        {glyph}
      </span>
      {showLabel && (
        <span className="text-[10px] leading-none font-medium text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.45)] tracking-[-0.01em] truncate max-w-[60px]">
          {label}
        </span>
      )}
    </button>
  );
}

/** White circular person silhouette avatar matching Image 2 right screen */
function SilhouetteAvatar({ size = 96 }: { size?: number }) {
  return (
    <div
      className="rounded-full bg-white flex items-end justify-center overflow-hidden shadow-[0_8px_28px_rgba(0,0,0,0.35)]"
      style={{ width: size, height: size }}
    >
      <svg
        viewBox="0 0 100 100"
        className="w-full h-full"
        aria-hidden="true"
      >
        <circle cx="50" cy="36" r="18" fill="#b4b7bf" />
        <path
          d="M16 92 C18 66 34 58 50 58 C66 58 82 66 84 92 Z"
          fill="#b4b7bf"
        />
      </svg>
    </div>
  );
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
    config.initialScreen === "dialer"
      ? config.callerNumber
      : ""
  );
  const [muted, setMuted] = useState(false);
  const [speaker, setSpeaker] = useState(true);
  const [showInCallPad, setShowInCallPad] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [isCallingIntro, setIsCallingIntro] = useState(true);
  const [turns, setTurns] = useState<VoiceDemoTurn[]>([]);
  const [typedText, setTypedText] = useState("");
  const [recording, setRecording] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [speakingAi, setSpeakingAi] = useState(false);
  const [liveMode, setLiveMode] = useState(Boolean(config.allowMicRecording));
  const [statusNote, setStatusNote] = useState<string | null>(null);
  const [clockText, setClockText] = useState("13:35");
  const [lockDateText, setLockDateText] = useState("Friday, 28 April");
  const [calDayName, setCalDayName] = useState("FRIDAY");
  const [calDayNum, setCalDayNum] = useState("25");
  const [activeDialTarget, setActiveDialTarget] = useState(config.callerNumber);
  const [summarySaved, setSummarySaved] = useState(false);
  const [activeDialTab, setActiveDialTab] = useState<
    "favorites" | "recents" | "keypad" | "contacts" | "voicemail"
  >("keypad");

  // Control Center interactive states
  const [brightness, setBrightness] = useState(78);
  const [volume, setVolume] = useState(46);
  const [wifiOn, setWifiOn] = useState(true);
  const [btOn, setBtOn] = useState(true);
  const [airplaneOn, setAirplaneOn] = useState(false);
  const [playingMedia, setPlayingMedia] = useState(false);
  const [focusOn, setFocusOn] = useState(true);
  const [torchOn, setTorchOn] = useState(false);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const streamRef = useRef<MediaStream | null>(null);
  const wavAudioRef = useRef<HTMLAudioElement | null>(null);
  const objectUrlRef = useRef<string | null>(null);
  const vadRafRef = useRef<number>(0);
  const vadCtxRef = useRef<AudioContext | null>(null);
  const screenRef = useRef<AndroidScreen>(config.initialScreen);
  const liveModeRef = useRef<boolean>(Boolean(config.allowMicRecording));
  const startVadListeningRef = useRef<(() => Promise<void>) | null>(null);

  useEffect(() => {
    screenRef.current = screen;
  }, [screen]);

  useEffect(() => {
    liveModeRef.current = liveMode;
  }, [liveMode]);

  const stopVadMonitor = useCallback(() => {
    if (vadRafRef.current) {
      cancelAnimationFrame(vadRafRef.current);
      vadRafRef.current = 0;
    }
    if (vadCtxRef.current) {
      void vadCtxRef.current.close().catch(() => {});
      vadCtxRef.current = null;
    }
  }, []);

  const stopWavAudio = useCallback(() => {
    if (wavAudioRef.current) {
      wavAudioRef.current.onended = null;
      wavAudioRef.current.onerror = null;
      wavAudioRef.current.pause();
      wavAudioRef.current.currentTime = 0;
      wavAudioRef.current = null;
    }
    if (objectUrlRef.current) {
      URL.revokeObjectURL(objectUrlRef.current);
      objectUrlRef.current = null;
    }
    setSpeakingAi(false);
  }, []);

  const maybeAutoListen = useCallback(() => {
    if (
      config.allowMicRecording &&
      liveModeRef.current &&
      screenRef.current === "ongoing"
    ) {
      setTimeout(() => {
        if (
          liveModeRef.current &&
          screenRef.current === "ongoing" &&
          !mediaRecorderRef.current
        ) {
          void startVadListeningRef.current?.();
        }
      }, 280);
    }
  }, [config.allowMicRecording]);

  const playOpeningWav = useCallback(
    (targetLang: SupportedLanguage, fallbackText: string, autoAfter = false) => {
      stopWavAudio();
      const finish = () => {
        setSpeakingAi(false);
        if (autoAfter) maybeAutoListen();
      };
      if (config.openingAudioKey && typeof window !== "undefined") {
        const el = new Audio(getAudioPath(config.openingAudioKey, targetLang));
        wavAudioRef.current = el;
        setSpeakingAi(true);
        el.onended = finish;
        el.onerror = () => {
          wavAudioRef.current = null;
          speakBrowserText(fallbackText, targetLang, false, finish);
        };
        void el.play().catch(() => {
          speakBrowserText(fallbackText, targetLang, false, finish);
        });
      } else {
        setSpeakingAi(true);
        speakBrowserText(fallbackText, targetLang, false, finish);
      }
    },
    [config.openingAudioKey, maybeAutoListen, stopWavAudio]
  );

  const speakSmoothReply = useCallback(
    async (text: string, targetLang: SupportedLanguage, autoAfter = false) => {
      stopWavAudio();
      const finish = () => {
        setSpeakingAi(false);
        if (autoAfter) maybeAutoListen();
      };
      setSpeakingAi(true);
      try {
        const res = await fetch("/api/tts", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ text, language: targetLang }),
        });
        if (!res.ok) throw new Error("TTS fallback");
        const blob = await res.blob();
        if (screenRef.current !== "ongoing") {
          setSpeakingAi(false);
          return;
        }
        const url = URL.createObjectURL(blob);
        objectUrlRef.current = url;
        const el = new Audio(url);
        wavAudioRef.current = el;
        el.onended = () => {
          stopWavAudio();
          if (autoAfter) maybeAutoListen();
        };
        el.onerror = () => {
          stopWavAudio();
          speakBrowserText(text, targetLang, false, finish);
        };
        await el.play();
      } catch {
        speakBrowserText(text, targetLang, false, finish);
      }
    },
    [maybeAutoListen, stopWavAudio]
  );

  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      setClockText(
        now.toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
          hour12: false,
        })
      );
      setLockDateText(
        now.toLocaleDateString("en-GB", {
          weekday: "long",
          day: "numeric",
          month: "long",
        })
      );
      setCalDayName(
        now
          .toLocaleDateString("en-GB", { weekday: "long" })
          .toUpperCase()
      );
      setCalDayNum(String(now.getDate()));
    };
    updateClock();
    const t = setInterval(updateClock, 30000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    if (screen !== "ongoing") return;
    const intro = setTimeout(() => setIsCallingIntro(false), 1200);
    const t = setInterval(() => setElapsedSec((s) => s + 1), 1000);
    return () => {
      clearTimeout(intro);
      clearInterval(t);
    };
  }, [screen]);

  useEffect(() => {
    if (screen !== "incoming") return;
    playTone(520, 0.22, 0.045);
    const t = setInterval(() => playTone(520, 0.22, 0.045), 2400);
    return () => clearInterval(t);
  }, [screen]);

  useEffect(() => {
    return () => {
      stopVadMonitor();
      stopWavAudio();
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((tr) => tr.stop());
      }
    };
  }, [stopVadMonitor, stopWavAudio]);

  const stopMicStream = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((tr) => tr.stop());
      streamRef.current = null;
    }
  }, []);

  const startCall = useCallback(
    (targetNumber?: string) => {
      playTone(660, 0.1, 0.06);
      const opening = config.openingLines[lang];
      setActiveDialTarget(targetNumber || config.callerNumber);
      setElapsedSec(0);
      setIsCallingIntro(true);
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
        playOpeningWav(lang, opening, Boolean(config.allowMicRecording));
      } else if (config.allowMicRecording && liveModeRef.current) {
        setTimeout(() => void startVadListeningRef.current?.(), 400);
      }
    },
    [config.allowMicRecording, config.callerNumber, config.openingLines, lang, playOpeningWav, speaker]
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
          void speakSmoothReply(
            data.agentReply,
            lang,
            Boolean(config.allowMicRecording)
          );
        } else {
          maybeAutoListen();
        }
      } catch (err) {
        setStatusNote(
          err instanceof Error
            ? err.message
            : "Could not reach Gemini voice API."
        );
      } finally {
        setProcessing(false);
      }
    },
    [activeDialTarget, config, lang, maybeAutoListen, muted, onResult, speakSmoothReply, speaker, turns]
  );

  const startRecordingWithVad = useCallback(async () => {
    if (
      typeof navigator === "undefined" ||
      !navigator.mediaDevices?.getUserMedia ||
      typeof MediaRecorder === "undefined"
    ) {
      setStatusNote("Mic unavailable — use a sample phrase below.");
      return;
    }
    try {
      stopWavAudio();
      stopVadMonitor();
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
        stopVadMonitor();
        const type = recorder.mimeType || "audio/webm";
        const blob = new Blob(chunksRef.current, { type });
        mediaRecorderRef.current = null;
        stopMicStream();
        setRecording(false);
        if (blob.size < 256) {
          setStatusNote("Recording too short — speak at least 1 second.");
          return;
        }
        void blobToBase64(blob).then((b64) =>
          sendToGemini({ audioBase64: b64, audioMimeType: type })
        );
      };

      recorder.start();
      setRecording(true);
      playTone(880, 0.06, 0.035);

      // Lightweight silence detection for natural live turn-taking
      if (liveModeRef.current && typeof window !== "undefined") {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext })
            .webkitAudioContext;
        if (AudioCtx) {
          const ctx = new AudioCtx();
          vadCtxRef.current = ctx;
          const src = ctx.createMediaStreamSource(stream);
          const analyser = ctx.createAnalyser();
          analyser.fftSize = 512;
          src.connect(analyser);
          const samples = new Uint8Array(analyser.frequencyBinCount);
          let spoke = false;
          let lastVoiceAt = Date.now();
          const startedAt = Date.now();

          const check = () => {
            if (!mediaRecorderRef.current || mediaRecorderRef.current.state !== "recording") {
              return;
            }
            analyser.getByteTimeDomainData(samples);
            let sum = 0;
            for (let i = 0; i < samples.length; i++) {
              const v = (samples[i] - 128) / 128;
              sum += v * v;
            }
            const rms = Math.sqrt(sum / samples.length);
            const now = Date.now();
            if (rms > 0.028) {
              spoke = true;
              lastVoiceAt = now;
            }
            if (
              (spoke && now - lastVoiceAt > 1450) ||
              now - startedAt > 16000
            ) {
              mediaRecorderRef.current.stop();
              return;
            }
            vadRafRef.current = requestAnimationFrame(check);
          };
          vadRafRef.current = requestAnimationFrame(check);
        }
      }
    } catch {
      setStatusNote("Mic permission denied — use a sample phrase below.");
    }
  }, [sendToGemini, stopMicStream, stopVadMonitor, stopWavAudio]);

  useEffect(() => {
    startVadListeningRef.current = startRecordingWithVad;
  }, [startRecordingWithVad]);

  async function toggleRecording() {
    if (recording && mediaRecorderRef.current) {
      mediaRecorderRef.current.stop();
      setRecording(false);
      return;
    }
    await startRecordingWithVad();
  }

  async function endAndSyncCall() {
    stopVadMonitor();
    if (recording && mediaRecorderRef.current) {
      mediaRecorderRef.current.onstop = null;
      mediaRecorderRef.current.stop();
      mediaRecorderRef.current = null;
      setRecording(false);
    }
    stopMicStream();
    stopWavAudio();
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
    playTone(380, 0.12, 0.05);
    setScreen(config.showOsScreens ? "home1" : "dialer");
  }

  function submitTyped(textOverride?: string) {
    const clean = (textOverride ?? typedText).trim();
    if (!clean || processing) return;
    setTypedText("");
    void sendToGemini({ transcript: clean });
  }

  const isOsScreen =
    screen === "lock" ||
    screen === "control" ||
    screen === "home1" ||
    screen === "home2";

  const showOsTabs = Boolean(config.showOsScreens);

  /* ==================== IMAGE 1 HARDWARE & SCREENS ==================== */
  const osPhoneFrame = (
    <div
      className={`relative select-none ${
        fullscreen ? "w-[372px] h-[760px]" : "w-[318px] h-[650px]"
      }`}
    >
      {/* Crisp white/silver outer edge + pure black bezel */}
      <div className="relative h-full w-full rounded-[48px] bg-gradient-to-b from-[#f8fafc] via-[#d8dde3] to-[#f1f5f9] p-[3.5px] shadow-[0_32px_68px_-22px_rgba(0,28,90,0.42)]">
        {/* Side hardware buttons */}
        <span aria-hidden="true" className="absolute -left-[2.5px] top-[116px] h-7 w-[3px] rounded-l bg-[#cbd5e1]" />
        <span aria-hidden="true" className="absolute -left-[2.5px] top-[160px] h-11 w-[3px] rounded-l bg-[#cbd5e1]" />
        <span aria-hidden="true" className="absolute -left-[2.5px] top-[214px] h-11 w-[3px] rounded-l bg-[#cbd5e1]" />
        <span aria-hidden="true" className="absolute -right-[2.5px] top-[174px] h-14 w-[3px] rounded-r bg-[#cbd5e1]" />

        <div className="relative h-full w-full rounded-[44px] bg-[#08090c] p-[7px]">
          <div className="relative h-full w-full overflow-hidden rounded-[38px] text-white">
            <BlueWaveWallpaper blurred={screen === "control"} />

            {/* Top Notch */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 z-30 h-[22px] w-[44%] rounded-b-[15px] bg-[#08090c] flex items-center justify-center gap-2"
            >
              <span className="h-[4px] w-11 rounded-full bg-[#1f2329]" />
              <span className="h-[6px] w-[6px] rounded-full bg-[#142038] ring-1 ring-[#2a3b5c]" />
            </div>

            {/* LOCK SCREEN (Image 1 Phone 1) */}
            {screen === "lock" && (
              <div
                onClick={() => setScreen("home1")}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") setScreen("home1");
                }}
                aria-label="Tap to unlock phone"
                className="relative z-10 h-full w-full flex flex-col justify-between px-6 pt-3 pb-3 cursor-pointer"
              >
                <div className="flex items-center justify-between text-[10px] font-semibold">
                  <span className="opacity-0">.</span>
                  <div className="flex items-center gap-1 pr-0.5">
                    <Signal className="h-3 w-3" />
                    <Wifi className="h-3 w-3" />
                    <BatteryFull className="h-3.5 w-3.5" />
                  </div>
                </div>

                <div className="text-center mb-auto pt-12 space-y-1">
                  <p className="text-[14px] font-medium tracking-[-0.01em] text-white/95 drop-shadow-sm">
                    {lockDateText}
                  </p>
                  <p className="text-[64px] leading-none font-bold tracking-[-0.04em] tabular-nums drop-shadow-sm">
                    {clockText}
                  </p>
                </div>

                <div className="space-y-4">
                  <div className="flex items-center justify-between px-1">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setTorchOn((v) => !v);
                      }}
                      aria-label="Toggle flashlight"
                      className={`h-11 w-11 rounded-full backdrop-blur-md flex items-center justify-center cursor-pointer transition-colors ${
                        torchOn
                          ? "bg-white text-[#0d3b9e]"
                          : "bg-black/35 text-white"
                      }`}
                    >
                      <Flashlight className="h-5 w-5" />
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setScreen("control");
                      }}
                      aria-label="Open camera or control center"
                      className="h-11 w-11 rounded-full bg-black/35 backdrop-blur-md text-white flex items-center justify-center cursor-pointer"
                    >
                      <Camera className="h-5 w-5" />
                    </button>
                  </div>
                  <div className="mx-auto h-[4px] w-28 rounded-full bg-white/90" />
                </div>
              </div>
            )}

            {/* CONTROL CENTER (Image 1 Phone 2) */}
            {screen === "control" && (
              <div className="relative z-10 h-full w-full flex flex-col justify-between px-4 pt-9 pb-3 bg-[#0a2f7a]/35 backdrop-blur-md">
                <div className="flex items-center justify-between text-[10px] font-semibold px-1.5 pb-2">
                  <span className="opacity-90">No SIM</span>
                  <div className="flex items-center gap-1.5">
                    <Wifi className="h-3 w-3" />
                    <span className="tabular-nums">86%</span>
                    <BatteryFull className="h-3.5 w-3.5" />
                  </div>
                </div>

                <div className="space-y-2.5 flex-1">
                  {/* Top row: Connectivity quad + Media tile */}
                  <div className="grid grid-cols-2 gap-2.5">
                    <div className="rounded-[20px] bg-black/30 backdrop-blur-xl p-2.5 grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setAirplaneOn((v) => !v)}
                        aria-label="Airplane mode"
                        className={`h-10 w-10 mx-auto rounded-full flex items-center justify-center cursor-pointer ${
                          airplaneOn ? "bg-amber-500" : "bg-white/20"
                        }`}
                      >
                        <Plane className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        aria-label="Cellular"
                        className="h-10 w-10 mx-auto rounded-full bg-[#34c759] flex items-center justify-center cursor-pointer"
                      >
                        <Signal className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setWifiOn((v) => !v)}
                        aria-label="Wi-Fi"
                        className={`h-10 w-10 mx-auto rounded-full flex items-center justify-center cursor-pointer ${
                          wifiOn ? "bg-[#0a84ff]" : "bg-white/20"
                        }`}
                      >
                        <Wifi className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setBtOn((v) => !v)}
                        aria-label="Bluetooth"
                        className={`h-10 w-10 mx-auto rounded-full flex items-center justify-center cursor-pointer ${
                          btOn ? "bg-[#0a84ff]" : "bg-white/20"
                        }`}
                      >
                        <Bluetooth className="h-4 w-4" />
                      </button>
                    </div>

                    <div className="rounded-[20px] bg-black/30 backdrop-blur-xl p-3 flex flex-col justify-between text-center">
                      <p className="text-[11px] font-semibold text-white/90 pt-3">
                        {playingMedia ? "Arogya Audio" : "Not Playing"}
                      </p>
                      <div className="flex items-center justify-around pb-1">
                        <SkipBack className="h-4 w-4 opacity-70" />
                        <button
                          type="button"
                          onClick={() => setPlayingMedia((p) => !p)}
                          aria-label="Play pause media"
                          className="cursor-pointer"
                        >
                          {playingMedia ? (
                            <Pause className="h-5 w-5" />
                          ) : (
                            <Play className="h-5 w-5 fill-white" />
                          )}
                        </button>
                        <SkipForward className="h-4 w-4 opacity-70" />
                      </div>
                    </div>
                  </div>

                  {/* Middle row: Toggles + Focus pill | Vertical Brightness & Volume */}
                  <div className="grid grid-cols-2 gap-2.5">
                    <div className="space-y-2.5">
                      <div className="grid grid-cols-2 gap-2.5">
                        <button
                          type="button"
                          aria-label="Rotation lock"
                          className="h-[52px] rounded-[16px] bg-black/30 backdrop-blur-xl flex items-center justify-center cursor-pointer"
                        >
                          <RotateCw className="h-5 w-5" />
                        </button>
                        <button
                          type="button"
                          aria-label="Silent mode"
                          className="h-[52px] rounded-[16px] bg-black/30 backdrop-blur-xl flex items-center justify-center cursor-pointer"
                        >
                          <BellOff className="h-5 w-5" />
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() => setFocusOn((v) => !v)}
                        className={`w-full h-[52px] rounded-[16px] backdrop-blur-xl px-3 flex items-center gap-2.5 text-[11px] font-semibold cursor-pointer ${
                          focusOn ? "bg-white text-[#1e293b]" : "bg-black/30 text-white"
                        }`}
                      >
                        <span
                          className={`h-7 w-7 rounded-full flex items-center justify-center ${
                            focusOn ? "bg-[#5856d6] text-white" : "bg-white/20"
                          }`}
                        >
                          <Moon className="h-3.5 w-3.5" />
                        </span>
                        <span>Focus</span>
                      </button>
                    </div>

                    <div className="grid grid-cols-2 gap-2.5">
                      {/* Brightness slider */}
                      <button
                        type="button"
                        onClick={() =>
                          setBrightness((b) => (b >= 95 ? 35 : b + 20))
                        }
                        aria-label="Adjust brightness"
                        className="relative h-[114px] rounded-[18px] bg-black/30 backdrop-blur-xl overflow-hidden flex items-end justify-center pb-3 cursor-pointer"
                      >
                        <span
                          className="absolute bottom-0 inset-x-0 bg-white/95 transition-all"
                          style={{ height: `${brightness}%` }}
                        />
                        <Sun className="relative z-10 h-5 w-5 text-[#64748b]" />
                      </button>

                      {/* Volume slider */}
                      <button
                        type="button"
                        onClick={() =>
                          setVolume((v) => (v >= 95 ? 25 : v + 20))
                        }
                        aria-label="Adjust volume"
                        className="relative h-[114px] rounded-[18px] bg-black/30 backdrop-blur-xl overflow-hidden flex items-end justify-center pb-3 cursor-pointer"
                      >
                        <span
                          className="absolute bottom-0 inset-x-0 bg-white/95 transition-all"
                          style={{ height: `${volume}%` }}
                        />
                        <Volume2 className="relative z-10 h-5 w-5 text-[#64748b]" />
                      </button>
                    </div>
                  </div>

                  {/* Quick circular toggles grid */}
                  <div className="grid grid-cols-4 gap-2.5 pt-1">
                    {[
                      { icon: Flashlight, active: torchOn, fn: () => setTorchOn((v) => !v), label: "Flashlight" },
                      { icon: Timer, active: false, fn: () => {}, label: "Timer" },
                      { icon: Calculator, active: false, fn: () => {}, label: "Calculator" },
                      { icon: Camera, active: false, fn: () => {}, label: "Camera" },
                      { icon: Phone, active: true, fn: () => setScreen("dialer"), label: "Open Dialer" },
                      { icon: Clock, active: false, fn: () => setScreen("home1"), label: "Home" },
                    ].map((btn) => {
                      const I = btn.icon;
                      return (
                        <button
                          key={btn.label}
                          type="button"
                          onClick={btn.fn}
                          aria-label={btn.label}
                          className={`h-[52px] w-full rounded-[16px] backdrop-blur-xl flex items-center justify-center cursor-pointer transition-colors ${
                            btn.active
                              ? "bg-white text-[#0d3b9e]"
                              : "bg-black/30 text-white"
                          }`}
                        >
                          <I className="h-5 w-5" />
                        </button>
                      );
                    })}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setScreen("home1")}
                  aria-label="Close control center"
                  className="mx-auto mt-2 py-1 px-6 cursor-pointer"
                >
                  <span className="block h-[4px] w-28 rounded-full bg-white/85" />
                </button>
              </div>
            )}

            {/* HOME SCREEN PAGE 1 (Image 1 Phone 3) */}
            {screen === "home1" && (
              <div className="relative z-10 h-full w-full flex flex-col justify-between px-4 pt-2.5 pb-2.5">
                {/* Status Bar */}
                <div className="flex items-center justify-between text-[11px] font-semibold px-2">
                  <span className="tabular-nums">{clockText}</span>
                  <button
                    type="button"
                    onClick={() => setScreen("control")}
                    aria-label="Open Control Center"
                    className="flex items-center gap-1 cursor-pointer"
                  >
                    <Signal className="h-3 w-3" />
                    <Wifi className="h-3 w-3" />
                    <BatteryFull className="h-3.5 w-3.5" />
                  </button>
                </div>

                <div className="flex-1 flex flex-col justify-between py-2.5">
                  {/* Top 2x2 Widgets: Weather + Calendar */}
                  <div className="grid grid-cols-2 gap-3 px-0.5">
                    <div
                      className="rounded-[20px] p-3 h-[118px] flex flex-col justify-between shadow-[0_6px_18px_rgba(0,0,0,0.16)]"
                      style={{
                        background:
                          "linear-gradient(165deg, #2575e6 0%, #0d4ba8 100%)",
                      }}
                    >
                      <div>
                        <p className="text-[11px] font-semibold text-white/95">
                          Vijayawada
                        </p>
                        <p className="text-[28px] leading-none font-light tracking-[-0.03em] tabular-nums mt-0.5">
                          22°
                        </p>
                      </div>
                      <div className="text-[9.5px] text-white/85 leading-[1.3]">
                        <p className="font-semibold">Mostly Sunny</p>
                        <p>H:28° L:19°</p>
                      </div>
                    </div>

                    <div className="rounded-[20px] bg-white text-[#111827] p-3 h-[118px] flex flex-col justify-between shadow-[0_6px_18px_rgba(0,0,0,0.14)]">
                      <div>
                        <p className="text-[9.5px] font-bold tracking-wide text-[#ef4444]">
                          {calDayName}
                        </p>
                        <p className="text-[28px] leading-none font-normal tracking-[-0.02em] tabular-nums">
                          {calDayNum}
                        </p>
                      </div>
                      <p className="text-[10px] text-[#6b7280]">
                        No events today
                      </p>
                    </div>
                  </div>

                  {/* 4x4 App Icon Grid matching Image 1 Phone 3 */}
                  <div className="grid grid-cols-4 gap-x-2 gap-y-2.5 px-0.5">
                    <AppIcon
                      label="FaceTime"
                      bg="linear-gradient(180deg,#5ce06b,#22b14c)"
                      glyph={<Video className="h-6 w-6 text-white fill-white" />}
                      onClick={() => setScreen("dialer")}
                    />
                    <AppIcon
                      label="Calendar"
                      bg="#ffffff"
                      glyph={
                        <div className="text-center leading-none">
                          <div className="text-[7px] font-bold text-[#ef4444] uppercase">
                            {calDayName.slice(0, 3)}
                          </div>
                          <div className="text-[20px] font-light text-[#111827]">
                            {calDayNum}
                          </div>
                        </div>
                      }
                    />
                    <AppIcon
                      label="Photos"
                      bg="#ffffff"
                      glyph={
                        <svg viewBox="0 0 36 36" className="h-9 w-9">
                          <ellipse cx="18" cy="11" rx="4.5" ry="7.5" fill="#fb923c" opacity="0.88" />
                          <ellipse cx="25" cy="18" rx="7.5" ry="4.5" fill="#facc15" opacity="0.88" />
                          <ellipse cx="18" cy="25" rx="4.5" ry="7.5" fill="#4ade80" opacity="0.88" />
                          <ellipse cx="11" cy="18" rx="7.5" ry="4.5" fill="#38bdf8" opacity="0.88" />
                          <ellipse cx="23" cy="13" rx="4" ry="7" transform="rotate(45 23 13)" fill="#ef4444" opacity="0.72" />
                          <ellipse cx="23" cy="23" rx="4" ry="7" transform="rotate(-45 23 23)" fill="#a855f7" opacity="0.72" />
                          <ellipse cx="13" cy="23" rx="4" ry="7" transform="rotate(45 13 23)" fill="#14b8a6" opacity="0.72" />
                          <ellipse cx="13" cy="13" rx="4" ry="7" transform="rotate(-45 13 13)" fill="#ec4899" opacity="0.72" />
                        </svg>
                      }
                    />
                    <AppIcon
                      label="Camera"
                      bg="linear-gradient(180deg,#d1d5db,#9ca3af)"
                      glyph={<Camera className="h-6 w-6 text-[#1f2937] fill-[#1f2937]" />}
                    />
                    <AppIcon
                      label="Mail"
                      bg="linear-gradient(180deg,#60a5fa,#1d4ed8)"
                      glyph={
                        <svg viewBox="0 0 36 36" className="h-7 w-7">
                          <rect x="4" y="9" width="28" height="18" rx="3" fill="#ffffff" />
                          <path d="M5 10 L18 20 L31 10" stroke="#2563eb" strokeWidth="2.2" fill="none" />
                        </svg>
                      }
                    />
                    <AppIcon
                      label="Notes"
                      bg="linear-gradient(180deg,#facc15 0 28%,#fef9c3 28%,#ffffff 34%)"
                      glyph={
                        <div className="w-7 pt-2 space-y-1.5">
                          <div className="h-[1.5px] bg-[#d1d5db]" />
                          <div className="h-[1.5px] bg-[#d1d5db]" />
                          <div className="h-[1.5px] bg-[#d1d5db]" />
                        </div>
                      }
                    />
                    <AppIcon
                      label="Reminders"
                      bg="#ffffff"
                      glyph={
                        <div className="space-y-1.5 w-7">
                          <div className="flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-[#3b82f6]" /><span className="h-[2px] flex-1 bg-[#d1d5db]" /></div>
                          <div className="flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-[#ef4444]" /><span className="h-[2px] flex-1 bg-[#d1d5db]" /></div>
                          <div className="flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-[#f59e0b]" /><span className="h-[2px] flex-1 bg-[#d1d5db]" /></div>
                        </div>
                      }
                    />
                    <AppIcon
                      label="Clock"
                      bg="#111827"
                      glyph={
                        <div className="h-10 w-10 rounded-full bg-white flex items-center justify-center relative">
                          <span className="absolute h-3 w-[1.5px] bg-[#111827] origin-bottom bottom-1/2 rotate-45 rounded" />
                          <span className="absolute h-3.5 w-[1.5px] bg-[#111827] origin-bottom bottom-1/2 -rotate-12 rounded" />
                          <span className="h-1.5 w-1.5 rounded-full bg-[#ef4444] z-10" />
                        </div>
                      }
                    />
                    <AppIcon
                      label="TV"
                      bg="#0f172a"
                      glyph={<span className="text-[13px] font-bold tracking-tight">tv</span>}
                    />
                    <AppIcon
                      label="Podcasts"
                      bg="linear-gradient(180deg,#c084fc,#7e22ce)"
                      glyph={<Mic className="h-6 w-6 text-white" />}
                    />
                    <AppIcon
                      label="App Store"
                      bg="linear-gradient(180deg,#38bdf8,#1d4ed8)"
                      glyph={<span className="text-[22px] font-bold leading-none">A</span>}
                    />
                    <AppIcon
                      label="Maps"
                      bg="linear-gradient(135deg,#bbf7d0 0 40%,#93c5fd 40% 70%,#fde68a 70%)"
                      glyph={<span className="h-4 w-4 rounded-full bg-[#ef4444] ring-2 ring-white shadow" />}
                    />
                    <AppIcon
                      label="Health"
                      bg="#ffffff"
                      glyph={
                        <svg viewBox="0 0 24 24" className="h-6 w-6 absolute top-2 right-2">
                          <path
                            d="M12 21s-7-4.5-9-9a5.2 5.2 0 0 1 9-5 5.2 5.2 0 0 1 9 5c-2 4.5-9 9-9 9z"
                            fill="#ff2d55"
                          />
                        </svg>
                      }
                    />
                    <AppIcon
                      label="Wallet"
                      bg="#111827"
                      glyph={
                        <div className="w-8 h-6 rounded-md bg-[#e2e8f0] overflow-hidden flex flex-col">
                          <span className="h-1.5 bg-[#38bdf8]" />
                          <span className="h-1.5 bg-[#facc15]" />
                          <span className="h-1.5 bg-[#4ade80]" />
                        </div>
                      }
                    />
                    <AppIcon
                      label="Settings"
                      bg="linear-gradient(180deg,#94a3b8,#475569)"
                      glyph={<span className="text-[20px]">⚙</span>}
                    />
                    <AppIcon
                      label="Control"
                      bg="linear-gradient(180deg,#334155,#0f172a)"
                      glyph={<Grid3X3 className="h-5 w-5 text-white" />}
                      onClick={() => setScreen("control")}
                    />
                  </div>
                </div>

                {/* Search pill + Dock */}
                <div className="space-y-2.5">
                  <div className="flex justify-center">
                    <button
                      type="button"
                      onClick={() => setScreen("home2")}
                      className="inline-flex items-center gap-1 rounded-full bg-white/22 backdrop-blur-md px-3 py-1 text-[10px] font-medium cursor-pointer"
                    >
                      <Search className="h-2.5 w-2.5" />
                      <span>Search</span>
                    </button>
                  </div>

                  {/* Page dots */}
                  <div className="flex justify-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setScreen("home1")}
                      aria-label="Home page 1"
                      className="h-1.5 w-1.5 rounded-full bg-white cursor-pointer"
                    />
                    <button
                      type="button"
                      onClick={() => setScreen("home2")}
                      aria-label="Home page 2"
                      className="h-1.5 w-1.5 rounded-full bg-white/40 cursor-pointer"
                    />
                  </div>

                  {/* Bottom 4-icon Frosted Dock */}
                  <div className="rounded-[24px] bg-white/22 backdrop-blur-xl px-3 py-2.5 flex items-center justify-between">
                    <AppIcon
                      showLabel={false}
                      label="Phone"
                      bg="linear-gradient(180deg,#62e873,#28cd41)"
                      glyph={<Phone className="h-6 w-6 text-white fill-white" />}
                      onClick={() => setScreen("dialer")}
                    />
                    <AppIcon
                      showLabel={false}
                      label="Browser"
                      bg="#ffffff"
                      glyph={
                        <div className="h-10 w-10 rounded-full bg-gradient-to-b from-[#38bdf8] to-[#0284c7] flex items-center justify-center">
                          <span className="block h-5 w-1 bg-white rotate-45 rounded-full" />
                        </div>
                      }
                    />
                    <AppIcon
                      showLabel={false}
                      label="Messages"
                      bg="linear-gradient(180deg,#62e873,#28cd41)"
                      glyph={
                        <span className="h-6 w-7 rounded-full bg-white flex items-center justify-center" />
                      }
                    />
                    <AppIcon
                      showLabel={false}
                      label="Music"
                      bg="linear-gradient(180deg,#fb7185,#e11d48)"
                      glyph={<span className="text-[20px] font-bold">♪</span>}
                    />
                  </div>
                </div>
              </div>
            )}

            {/* HOME SCREEN PAGE 2 (Image 1 Phone 4) */}
            {screen === "home2" && (
              <div className="relative z-10 h-full w-full flex flex-col justify-between px-4 pt-2.5 pb-2.5">
                <div className="flex items-center justify-between text-[11px] font-semibold px-2">
                  <span className="tabular-nums">{clockText}</span>
                  <button
                    type="button"
                    onClick={() => setScreen("control")}
                    aria-label="Open Control Center"
                    className="flex items-center gap-1 cursor-pointer"
                  >
                    <Signal className="h-3 w-3" />
                    <Wifi className="h-3 w-3" />
                    <BatteryFull className="h-3.5 w-3.5" />
                  </button>
                </div>

                <div className="grid grid-cols-4 gap-x-2 gap-y-3 px-0.5 py-2 my-auto">
                  {[
                    { l: "Weather", bg: "linear-gradient(180deg,#60a5fa,#1d4ed8)", g: "☀" },
                    { l: "Stocks", bg: "#111827", g: "📈" },
                    { l: "Find My", bg: "#16a34a", g: "◉" },
                    { l: "Home", bg: "#ffffff", g: "🏠" },
                    { l: "Books", bg: "linear-gradient(180deg,#fb923c,#ea580c)", g: "▤" },
                    { l: "iTunes", bg: "linear-gradient(180deg,#e879f9,#c026d3)", g: "★" },
                    { l: "Fitness", bg: "#0f172a", g: "◎" },
                    { l: "Watch", bg: "#111827", g: "⌚" },
                    { l: "Contacts", bg: "#e2e8f0", g: "👤" },
                    { l: "Files", bg: "#ffffff", g: "📁" },
                    { l: "Translate", bg: "#1e293b", g: "文" },
                    { l: "Utilities", bg: "#cbd5e1", g: "⊞" },
                    { l: "Shortcuts", bg: "linear-gradient(135deg,#0ea5e9,#ec4899)", g: "◇" },
                    { l: "Tips", bg: "linear-gradient(180deg,#fde047,#eab308)", g: "✦" },
                    { l: "Store", bg: "#0284c7", g: "🛍" },
                    { l: "Keynote", bg: "linear-gradient(180deg,#38bdf8,#0284c7)", g: "▣" },
                    { l: "Numbers", bg: "linear-gradient(180deg,#4ade80,#16a34a)", g: "▮" },
                    { l: "Pages", bg: "linear-gradient(180deg,#fb923c,#ea580c)", g: "✎" },
                    { l: "Phone", bg: "linear-gradient(180deg,#62e873,#28cd41)", g: "☎", fn: () => setScreen("dialer") },
                    { l: "Lock", bg: "#334155", g: "🔒", fn: () => setScreen("lock") },
                  ].map((app) => (
                    <AppIcon
                      key={app.l}
                      label={app.l}
                      bg={app.bg}
                      onClick={app.fn}
                      glyph={<span className="text-[19px] leading-none">{app.g}</span>}
                    />
                  ))}
                </div>

                <div className="space-y-2.5">
                  <div className="flex justify-center">
                    <button
                      type="button"
                      onClick={() => setScreen("home1")}
                      className="inline-flex items-center gap-1 rounded-full bg-white/22 backdrop-blur-md px-3 py-1 text-[10px] font-medium cursor-pointer"
                    >
                      <Search className="h-2.5 w-2.5" />
                      <span>Search</span>
                    </button>
                  </div>

                  <div className="flex justify-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setScreen("home1")}
                      aria-label="Home page 1"
                      className="h-1.5 w-1.5 rounded-full bg-white/40 cursor-pointer"
                    />
                    <button
                      type="button"
                      onClick={() => setScreen("home2")}
                      aria-label="Home page 2"
                      className="h-1.5 w-1.5 rounded-full bg-white cursor-pointer"
                    />
                  </div>

                  <div className="rounded-[24px] bg-white/22 backdrop-blur-xl px-3 py-2.5 flex items-center justify-between">
                    <AppIcon
                      showLabel={false}
                      label="Phone"
                      bg="linear-gradient(180deg,#62e873,#28cd41)"
                      glyph={<Phone className="h-6 w-6 text-white fill-white" />}
                      onClick={() => setScreen("dialer")}
                    />
                    <AppIcon
                      showLabel={false}
                      label="Browser"
                      bg="#ffffff"
                      glyph={
                        <div className="h-10 w-10 rounded-full bg-gradient-to-b from-[#38bdf8] to-[#0284c7] flex items-center justify-center">
                          <span className="block h-5 w-1 bg-white rotate-45 rounded-full" />
                        </div>
                      }
                    />
                    <AppIcon
                      showLabel={false}
                      label="Messages"
                      bg="linear-gradient(180deg,#62e873,#28cd41)"
                      glyph={
                        <span className="h-6 w-7 rounded-full bg-white flex items-center justify-center" />
                      }
                    />
                    <AppIcon
                      showLabel={false}
                      label="Music"
                      bg="linear-gradient(180deg,#fb7185,#e11d48)"
                      glyph={<span className="text-[20px] font-bold">♪</span>}
                    />
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );

  /* ==================== IMAGE 2 HARDWARE & SCREENS (EXACT DARK DIALER / CALLING) ==================== */
  const callPhoneFrame = (
    <div
      className={`relative select-none ${
        fullscreen ? "w-[372px] h-[760px]" : "w-[318px] h-[650px]"
      }`}
    >
      {/* Brushed metallic silver outer rim matching Image 2 */}
      <div className="relative h-full w-full rounded-[46px] bg-gradient-to-b from-[#e4e6e9] via-[#b0b4ba] to-[#d6d8dc] p-[4px] shadow-[0_32px_68px_-22px_rgba(0,0,0,0.45)]">
        {/* Side buttons */}
        <span aria-hidden="true" className="absolute -left-[2.5px] top-[112px] h-7 w-[3px] rounded-l bg-[#a8acb2]" />
        <span aria-hidden="true" className="absolute -left-[2.5px] top-[156px] h-11 w-[3px] rounded-l bg-[#a8acb2]" />
        <span aria-hidden="true" className="absolute -left-[2.5px] top-[210px] h-11 w-[3px] rounded-l bg-[#a8acb2]" />
        <span aria-hidden="true" className="absolute -right-[2.5px] top-[168px] h-14 w-[3px] rounded-r bg-[#a8acb2]" />

        {/* Thin black inner bezel */}
        <div className="relative h-full w-full rounded-[42px] bg-[#0e0e10] p-[6px]">
          <div
            className="relative h-full w-full rounded-[36px] text-white flex flex-col overflow-hidden"
            style={{
              background:
                "linear-gradient(180deg, #1f1f21 0%, #19191b 55%, #151517 100%)",
            }}
          >
            {/* ==================== DIALER / KEYPAD (EXACT IMAGE 2 LEFT — ZERO EXTRAS) ==================== */}
            {screen === "dialer" && (
              <div className="flex-1 flex flex-col justify-between px-5 pt-14 pb-7">
                {/* Centered crisp white typed number */}
                <div className="text-center px-2">
                  <div className="text-[28px] font-normal tracking-[0.04em] tabular-nums text-white min-h-[40px] flex items-center justify-center">
                    {formatPhoneDisplay(dialValue)}
                  </div>
                </div>

                {/* Exact 5-tab icon strip directly below the number */}
                <div className="grid grid-cols-5 gap-1 pt-2 pb-4">
                  {[
                    { id: "favorites" as const, label: "Favorites", Icon: Star },
                    { id: "recents" as const, label: "Recents", Icon: Clock },
                    { id: "keypad" as const, label: "Keypad", Icon: Grid3X3 },
                    { id: "contacts" as const, label: "Contacts", Icon: User },
                    { id: "voicemail" as const, label: "Voice mail", Icon: Voicemail },
                  ].map(({ id, label, Icon }) => {
                    const active = activeDialTab === id;
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => setActiveDialTab(id)}
                        className={`flex flex-col items-center gap-1 cursor-pointer transition-colors ${
                          active ? "text-[#34c759]" : "text-white/85"
                        }`}
                      >
                        <Icon className="h-4 w-4" strokeWidth={1.65} />
                        <span className="text-[9.5px] leading-none tracking-[-0.01em] whitespace-nowrap">
                          {label}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Exact 3x4 circular gray keypad buttons */}
                <div className="grid grid-cols-3 gap-x-5 gap-y-3.5 px-3 my-auto">
                  {DIAL_KEYS.map((k) => (
                    <button
                      key={k.d}
                      type="button"
                      onClick={() => {
                        playTone(k.freq, 0.08, 0.05);
                        setDialValue((v) => (v.length < 14 ? v + k.d : v));
                      }}
                      className="h-[68px] w-[68px] mx-auto rounded-full bg-[#7c7c80] hover:bg-[#919196] active:scale-95 text-white flex flex-col items-center justify-center transition-all cursor-pointer"
                    >
                      <span className="text-[28px] leading-none font-normal tabular-nums">
                        {k.d}
                      </span>
                      {k.sub && (
                        <span className="text-[8.5px] tracking-[0.14em] text-white/95 font-medium mt-0.5">
                          {k.sub}
                        </span>
                      )}
                    </button>
                  ))}
                </div>

                {/* Exact Bottom Row: Add Contact | Green Call | Backspace */}
                <div className="grid grid-cols-3 items-center px-3 pt-4">
                  <div className="flex justify-center">
                    <button
                      type="button"
                      onClick={() => setDialValue(config.callerNumber)}
                      aria-label="Fill helpline number"
                      className="h-12 w-12 rounded-full text-white/90 hover:text-white flex items-center justify-center cursor-pointer"
                    >
                      <UserPlus className="h-6 w-6" strokeWidth={1.5} />
                    </button>
                  </div>

                  <div className="flex justify-center">
                    <button
                      type="button"
                      onClick={() =>
                        startCall(dialValue.trim() || config.callerNumber)
                      }
                      aria-label="Call number"
                      className="h-[68px] w-[68px] rounded-full bg-[#24d348] hover:bg-[#1fbf40] active:scale-95 text-white flex items-center justify-center shadow-[0_6px_20px_rgba(36,211,72,0.35)] transition-all cursor-pointer"
                    >
                      <Phone className="h-7 w-7 fill-white" />
                    </button>
                  </div>

                  <div className="flex justify-center">
                    <button
                      type="button"
                      onClick={() => setDialValue((v) => v.slice(0, -1))}
                      aria-label="Delete digit"
                      className="h-12 w-12 rounded-full text-white/90 hover:text-white flex items-center justify-center cursor-pointer"
                    >
                      <Delete className="h-6 w-6" strokeWidth={1.5} />
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* ==================== INCOMING CALL (IMAGE 2 DARK STYLE) ==================== */}
            {screen === "incoming" && (
              <div className="flex-1 flex flex-col items-center justify-between px-6 pt-14 pb-10 text-center">
                <div className="space-y-1">
                  <p className="text-[24px] font-normal tracking-[0.04em] tabular-nums">
                    {formatPhoneDisplay(config.callerNumber)}
                  </p>
                  <p className="text-[13px] text-[#2e8bff] font-medium">
                    Incoming call...
                  </p>
                </div>

                <div className="space-y-5 my-auto">
                  <div className="flex justify-center">
                    <SilhouetteAvatar size={108} />
                  </div>
                  <div className="space-y-1">
                    <h3 className="text-[26px] font-normal tracking-[-0.01em] text-white">
                      {config.callerName}
                    </h3>
                    <p className="text-[12px] text-white/60">
                      {config.callerSubtitle}
                    </p>
                  </div>
                </div>

                <div className="w-full flex items-center justify-around px-4">
                  <div className="flex flex-col items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        playTone(360, 0.12, 0.05);
                        setScreen(config.showOsScreens ? "home1" : "dialer");
                      }}
                      aria-label="Decline call"
                      className="h-[68px] w-[68px] rounded-full bg-[#ef342f] hover:bg-[#dc2626] active:scale-95 text-white flex items-center justify-center transition-all cursor-pointer"
                    >
                      <PhoneOff className="h-7 w-7 fill-white" />
                    </button>
                    <span className="text-[11px] text-white/80">Decline</span>
                  </div>

                  <div className="flex flex-col items-center gap-2">
                    <button
                      type="button"
                      onClick={() => startCall(config.callerNumber)}
                      aria-label="Answer call"
                      className="h-[68px] w-[68px] rounded-full bg-[#24d348] hover:bg-[#1fbf40] active:scale-95 text-white flex items-center justify-center shadow-[0_6px_22px_rgba(36,211,72,0.4)] transition-all cursor-pointer"
                    >
                      <Phone className="h-7 w-7 fill-white" />
                    </button>
                    <span className="text-[11px] text-white/80">Answer</span>
                  </div>
                </div>
              </div>
            )}

            {/* ==================== CALLING / ONGOING CALL (EXACT IMAGE 2 RIGHT) ==================== */}
            {screen === "ongoing" && (
              <div className="flex-1 flex flex-col justify-between px-6 pt-12 pb-8 text-center">
                {/* Top number + blue status */}
                <div className="space-y-1">
                  <div className="text-[24px] font-normal tracking-[0.04em] tabular-nums text-white">
                    {formatPhoneDisplay(activeDialTarget)}
                  </div>
                  <div className="text-[13px] text-[#2e8bff] font-medium tabular-nums">
                    {recording
                      ? "Listening..."
                      : processing
                        ? "Thinking..."
                        : speakingAi
                          ? "Speaking..."
                          : isCallingIntro
                            ? "Calling..."
                            : formatTimer(elapsedSec)}
                  </div>
                </div>

                {/* White circular silhouette avatar + Caller Name */}
                <div className="space-y-4 my-auto py-2">
                  <div className="flex justify-center">
                    <SilhouetteAvatar size={102} />
                  </div>
                  <h3 className="text-[26px] font-normal tracking-[-0.01em] text-white leading-tight">
                    {config.callerName}
                  </h3>
                </div>

                {/* Optional in-call keypad overlay OR exact 3x2 action grid */}
                {showInCallPad ? (
                  <div className="grid grid-cols-3 gap-2.5 px-3 py-2">
                    {["1", "2", "3", "4", "5", "6", "7", "8", "9", "*", "0", "#"].map(
                      (d) => (
                        <button
                          key={d}
                          type="button"
                          onClick={() => playTone(760, 0.07, 0.04)}
                          className="h-11 rounded-full bg-white/14 hover:bg-white/24 text-[18px] tabular-nums cursor-pointer"
                        >
                          {d}
                        </button>
                      )
                    )}
                  </div>
                ) : (
                  <div className="grid grid-cols-3 gap-y-6 gap-x-2 px-1 py-2">
                    {[
                      {
                        label: "Mute",
                        Icon: muted ? Mic : MicOff,
                        active: muted,
                        onClick: () => setMuted((m) => !m),
                      },
                      {
                        label: "Keypad",
                        Icon: Grid3X3,
                        active: showInCallPad,
                        onClick: () => setShowInCallPad((v) => !v),
                      },
                      {
                        label: "Reminder",
                        Icon: AlarmClock,
                        active: false,
                        onClick: () =>
                          setStatusNote("Daily reminder scheduled for caretaker."),
                      },
                      {
                        label: "Video call",
                        Icon: Video,
                        active: false,
                        onClick: () => {},
                      },
                      {
                        label: "Add call",
                        Icon: Users,
                        active: false,
                        onClick: () => {},
                      },
                      {
                        label: "Contacts",
                        Icon: User,
                        active: false,
                        onClick: () => {},
                      },
                    ].map(({ label, Icon, active, onClick }) => (
                      <button
                        key={label}
                        type="button"
                        onClick={onClick}
                        className={`flex flex-col items-center gap-2 cursor-pointer transition-opacity ${
                          active ? "text-[#34c759]" : "text-white/95 hover:opacity-80"
                        }`}
                      >
                        <Icon className="h-[26px] w-[26px]" strokeWidth={1.35} />
                        <span className="text-[11px] font-normal tracking-[-0.01em]">
                          {label}
                        </span>
                      </button>
                    ))}
                  </div>
                )}

                {/* Exact Bottom Row: Record (direct AI tab only) / Replay (demo WAV tabs) | Red End | Speaker */}
                <div className="grid grid-cols-3 items-center px-1 pt-5">
                  {config.allowMicRecording ? (
                    <button
                      type="button"
                      disabled={processing}
                      onClick={() => void toggleRecording()}
                      aria-label={
                        recording
                          ? "Stop recording and send to Gemini"
                          : "Record voice audio"
                      }
                      className="flex flex-col items-center gap-2 cursor-pointer disabled:opacity-45"
                    >
                      <span
                        className={`h-[44px] w-[44px] rounded-full flex items-center justify-center transition-all ${
                          recording
                            ? "border-2 border-[#ff453a] bg-[#ff453a]/25 animate-pulse"
                            : "border border-white/85"
                        }`}
                      >
                        {recording && (
                          <Square className="h-3.5 w-3.5 fill-[#ff453a] text-[#ff453a]" />
                        )}
                      </span>
                      <span className="text-[11px] font-normal text-white/95">
                        {recording ? "Stop" : "Record"}
                      </span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() =>
                        playOpeningWav(lang, config.openingLines[lang])
                      }
                      aria-label="Replay voice prompt"
                      className="flex flex-col items-center gap-2 cursor-pointer"
                    >
                      <span className="h-[44px] w-[44px] rounded-full border border-white/85 flex items-center justify-center">
                        <RotateCw className="h-4 w-4 text-white" strokeWidth={1.6} />
                      </span>
                      <span className="text-[11px] font-normal text-white/95">
                        Replay
                      </span>
                    </button>
                  )}

                  <div className="flex justify-center">
                    <button
                      type="button"
                      onClick={() => void endAndSyncCall()}
                      aria-label="End and sync call"
                      className="h-[68px] w-[68px] rounded-full bg-[#ef342f] hover:bg-[#dc2626] active:scale-95 text-white flex items-center justify-center shadow-[0_6px_20px_rgba(239,52,47,0.4)] transition-all cursor-pointer"
                    >
                      <PhoneOff className="h-7 w-7 fill-white" />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => setSpeaker((s) => !s)}
                    aria-label="Toggle speaker"
                    className={`flex flex-col items-center gap-2 cursor-pointer ${
                      speaker ? "text-white" : "text-white/55"
                    }`}
                  >
                    <Volume2 className="h-[28px] w-[28px]" strokeWidth={1.35} />
                    <span className="text-[11px] font-normal">Speaker</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );

  const phoneBody = (
    <div className="flex flex-col items-center gap-3 w-full">
      <div className="relative">
        {isOsScreen ? osPhoneFrame : callPhoneFrame}
      </div>

      {/* Minimal external controls — keeps the phone screens themselves 100% pure */}
      <div className="flex flex-wrap items-center justify-center gap-1.5">
        {showOsTabs &&
          (
            [
              { id: "lock", label: "Lock" },
              { id: "control", label: "Control" },
              { id: "home1", label: "Home 1" },
              { id: "home2", label: "Home 2" },
              { id: "dialer", label: "Dialer" },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setScreen(item.id)}
              className={`rounded-full px-2.5 py-1 text-[0.72rem] font-semibold cursor-pointer transition-colors ${
                screen === item.id
                  ? "bg-[var(--ink)] text-white"
                  : "bg-[var(--surface-tint)] text-[var(--muted)] hover:text-[var(--ink)]"
              }`}
            >
              {item.label}
            </button>
          ))}

        {!showOsTabs && (
          <button
            type="button"
            onClick={() =>
              setScreen((s) => (s === "dialer" ? "incoming" : "dialer"))
            }
            className="rounded-full px-2.5 py-1 text-[0.72rem] font-semibold bg-[var(--surface-tint)] text-[var(--ink)] cursor-pointer"
          >
            {screen === "dialer" ? "Show Incoming" : "Open Dialer"}
          </button>
        )}

        <button
          type="button"
          onClick={() => setFullscreen((f) => !f)}
          aria-label={fullscreen ? "Exit full screen" : "Full screen phone modal"}
          className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[0.72rem] font-semibold bg-[var(--surface-tint)] text-[var(--ink)] hover:bg-[var(--surface-deep)] cursor-pointer"
        >
          {fullscreen ? (
            <Minimize2 className="h-3 w-3" />
          ) : (
            <Maximize2 className="h-3 w-3" />
          )}
          {fullscreen ? "Exit" : "Expand"}
        </button>
      </div>

      {/* External live response helper when call is active */}
      {screen === "ongoing" && (
        <div className="w-full max-w-[340px] rounded-2xl bg-white border border-[var(--hairline)] p-3.5 space-y-2.5 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-[0.72rem] font-semibold text-[var(--ink)]">
              {config.allowMicRecording
                ? "Direct Gemini AI · Smooth voice"
                : "Gather reply → Gemini AI"}
            </span>
            <div className="flex items-center gap-1.5">
              {config.allowMicRecording && (
                <button
                  type="button"
                  onClick={() => setLiveMode((v) => !v)}
                  className={`rounded-full px-2 py-0.5 text-[0.65rem] font-semibold cursor-pointer transition-colors ${
                    liveMode
                      ? "bg-[#16a34a] text-white"
                      : "bg-[var(--surface-tint)] text-[var(--muted)]"
                  }`}
                >
                  {liveMode ? "Live: ON" : "Live: OFF"}
                </button>
              )}
              <div className="inline-flex rounded-full overflow-hidden border border-[var(--hairline)] text-[0.65rem] font-semibold">
                {(["te", "hi", "en"] as SupportedLanguage[]).map((code) => (
                  <button
                    key={code}
                    type="button"
                    onClick={() => {
                      setLang(code);
                      if (config.openingAudioKey && speaker) {
                        playOpeningWav(code, config.openingLines[code]);
                      }
                    }}
                    className={`px-2 py-0.5 uppercase cursor-pointer ${
                      lang === code
                        ? "bg-[var(--ink)] text-white"
                        : "bg-white text-[var(--muted)]"
                    }`}
                  >
                    {code}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {config.sampleUtterances[lang].map((phrase) => (
              <button
                key={phrase}
                type="button"
                disabled={processing}
                onClick={() => submitTyped(phrase)}
                className="rounded-full bg-[var(--surface-tint)] hover:bg-[var(--surface-deep)] px-2.5 py-1 text-[0.7rem] font-medium text-[var(--ink)] cursor-pointer disabled:opacity-40 text-left"
              >
                {phrase}
              </button>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              submitTyped();
            }}
            className="flex items-center gap-1.5"
          >
            <input
              value={typedText}
              onChange={(e) => setTypedText(e.target.value)}
              placeholder="Or type what you spoke..."
              className="flex-1 min-w-0 rounded-full bg-[var(--bg)] border border-[var(--hairline)] px-3 py-1.5 text-[0.78rem] text-[var(--ink)] placeholder:text-[var(--muted)] focus:outline-none focus:border-[var(--accent)]"
            />
            <button
              type="submit"
              disabled={processing || !typedText.trim()}
              aria-label="Send phrase"
              className="h-8 w-8 rounded-full bg-[var(--accent)] text-white flex items-center justify-center shrink-0 disabled:opacity-40 cursor-pointer"
            >
              <Send className="h-3.5 w-3.5" />
            </button>
          </form>

          {statusNote && (
            <p className="text-[0.7rem] text-[var(--warn-ink)]">{statusNote}</p>
          )}
        </div>
      )}
    </div>
  );

  if (fullscreen) {
    return (
      <div
        role="dialog"
        aria-modal="true"
        className="fixed inset-0 z-50 bg-[#04171a]/85 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto"
      >
        <div className="bg-[#f3f7f6] rounded-[32px] p-6 shadow-2xl">
          {phoneBody}
        </div>
      </div>
    );
  }

  return phoneBody;
}
