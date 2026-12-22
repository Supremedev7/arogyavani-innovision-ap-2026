"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  CheckCircle2,
  Loader2,
  PhoneCall,
  Square,
  Volume2,
} from "lucide-react";
import { VoiceWaveSvg } from "@/components/MedicalSvgs";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import {
  getAudioPath,
  getAudioPathForTrack,
  LANGUAGE_LABELS,
} from "@/lib/audio";
import type {
  CentralState,
  ConditionTrack,
  SupportedLanguage,
} from "@/lib/types";

interface CallResult {
  ok: boolean;
  callSid?: string;
  callError?: string;
  callErrorCode?: string | number;
  patientId?: string;
  error?: string;
}

const TRACK_OPTIONS: Array<{
  key: ConditionTrack;
  title: string;
  note: string;
}> = [
  {
    key: "DAILY_MEDICINE",
    title: "Daily medicine",
    note: "Morning & night pill reminder",
  },
  {
    key: "POST_DISCHARGE",
    title: "Post-discharge",
    note: "Recovery, fever & wound-pain check",
  },
  {
    key: "LONG_TERM_CANCER",
    title: "Post-chemo",
    note: "Chills, fever & side-effect watch",
  },
];

const TERMINAL_STATUSES = new Set([
  "NORMAL",
  "MILD_ISSUE",
  "HELPLINE_FORWARDED",
  "NO_PHONE_ROUTED",
]);

function normalizePhoneInput(raw: string): string {
  const cleaned = raw.replace(/[^\d+]/g, "");
  if (cleaned.startsWith("+")) return cleaned;
  if (cleaned.length === 10) return `+91${cleaned}`;
  return cleaned ? `+${cleaned}` : "+91";
}

function statusLabel(status: string): string {
  if (status === "HELPLINE_FORWARDED") return "Transferred to 104 / 108";
  if (status === "MILD_ISSUE") return "Follow-up requested";
  if (status === "NORMAL") return "Completed — stable";
  if (status === "SCHEDULED") return "Call in progress";
  return status;
}

function humanStepLabel(eventType: string, digit?: string): string {
  if (eventType === "CHECKIN_TRIGGERED") return "Outbound call placed";
  if (eventType === "LANGUAGE_SELECTED") return `Language selected (${digit ?? ""})`;
  if (eventType === "NORMAL") return digit ? `Pressed ${digit} · Stable` : "Stable";
  if (eventType === "MILD_ISSUE")
    return digit ? `Pressed ${digit} · Follow-up` : "Follow-up requested";
  if (eventType === "CONFIRM_CRITICAL") return "Pressed 3 · Safety confirmation";
  if (eventType === "FALSE_ALARM_CANCELLED") return "Pressed 2 · Cancelled";
  if (eventType === "HELPLINE_FORWARDED") return "Confirmed · Escalated";
  return digit ? `Key ${digit}` : "Update";
}

export default function LiveCallPage() {
  const [phone, setPhone] = useState("+91");
  const [patientName, setPatientName] = useState("Live Demo Patient");
  const [village, setVillage] = useState("Mummidivaram");
  const [track, setTrack] = useState<ConditionTrack>("DAILY_MEDICINE");
  const [previewLang, setPreviewLang] = useState<SupportedLanguage>("te");
  const [calling, setCalling] = useState(false);
  const [playingKey, setPlayingKey] = useState<string | null>(null);
  const [result, setResult] = useState<CallResult | null>(null);
  const [trackedPatientId, setTrackedPatientId] = useState<string | null>(null);
  const [centralState, setCentralState] = useState<CentralState | null>(null);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const preloadCacheRef = useRef<Map<string, HTMLAudioElement>>(new Map());

  // Preload active language WAV clips for instant zero-latency preview
  useEffect(() => {
    if (typeof window === "undefined") return;
    const urls = [
      getAudioPath("lang_menu"),
      ...TRACK_OPTIONS.map((o) => getAudioPathForTrack(o.key, previewLang)),
    ];
    for (const url of urls) {
      if (!preloadCacheRef.current.has(url)) {
        const el = new Audio();
        el.preload = "auto";
        el.src = url;
        preloadCacheRef.current.set(url, el);
      }
    }
  }, [previewLang]);

  const stopPreview = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      audioRef.current = null;
    }
    setPlayingKey(null);
  }, []);

  useEffect(() => {
    return () => stopPreview();
  }, [stopPreview]);

  function toggleAudioPreview(key: string, audioPath: string) {
    if (playingKey === key) {
      stopPreview();
      return;
    }
    stopPreview();
    const cached = preloadCacheRef.current.get(audioPath);
    const el = cached ?? new Audio(audioPath);
    el.currentTime = 0;
    audioRef.current = el;
    setPlayingKey(key);
    el.onended = () => setPlayingKey(null);
    el.onerror = () => setPlayingKey(null);
    void el.play().catch(() => setPlayingKey(null));
  }

  const fetchTrackedState = useCallback(async () => {
    if (
      typeof document !== "undefined" &&
      document.visibilityState !== "visible"
    ) {
      return;
    }
    try {
      const res = await fetch("/api/state", { cache: "no-store" });
      if (!res.ok) return;
      setCentralState((await res.json()) as CentralState);
    } catch {
      // Ignore transient network hiccups
    }
  }, []);

  const trackedPatient = centralState?.patients.find(
    (p) => p.id === trackedPatientId
  );
  const callFinished = Boolean(
    trackedPatient && TERMINAL_STATUSES.has(trackedPatient.status)
  );

  // Optimized polling: only runs after a call starts and stops once finished
  useEffect(() => {
    if (!trackedPatientId || callFinished) return;
    const t0 = setTimeout(() => void fetchTrackedState(), 0);
    const timer = setInterval(() => void fetchTrackedState(), 1500);
    return () => {
      clearTimeout(t0);
      clearInterval(timer);
    };
  }, [trackedPatientId, callFinished, fetchTrackedState]);

  async function placeLiveCall(e: React.FormEvent) {
    e.preventDefault();
    stopPreview();
    const normalizedPhone = normalizePhoneInput(phone);
    setPhone(normalizedPhone);
    setCalling(true);
    setResult(null);
    try {
      const res = await fetch("/api/live-call", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          phone: normalizedPhone,
          patient_name: patientName.trim() || "Live Demo Patient",
          village_area: village.trim() || "Andhra Pradesh",
          condition_track: track,
        }),
      });
      const data = (await res.json()) as CallResult & {
        patient?: { id: string };
      };
      setResult({
        ok: Boolean(data.ok),
        callSid: data.callSid,
        callError: data.callError,
        callErrorCode: data.callErrorCode,
        patientId: data.patient?.id,
        error: data.error,
      });
      if (data.patient?.id) {
        setTrackedPatientId(data.patient.id);
        await fetchTrackedState();
      }
    } catch (err) {
      setResult({
        ok: false,
        error: err instanceof Error ? err.message : "Could not place call.",
      });
    } finally {
      setCalling(false);
    }
  }

  const trackedLogs = (centralState?.checkInLogs ?? []).filter(
    (log) => log.patient_id === trackedPatientId
  );
  const activeStep =
    centralState?.activeCall?.patient_id === trackedPatientId
      ? centralState.activeCall.step
      : null;

  return (
    <div className="min-h-[100svh] clinical-aura text-[var(--ink)] flex flex-col">
      <SiteHeader active="live-call" />

      <main className="flex-1 w-full max-w-[1280px] mx-auto px-6 sm:px-10 lg:px-12 pt-8 pb-16 space-y-8">
        {/* Clean Minimal Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="max-w-[54ch] space-y-1.5">
            <h1 className="text-[clamp(2rem,3.6vw,3rem)] leading-[1.04] tracking-[-0.03em] font-semibold">
              Live Call
            </h1>
            <p className="text-[1rem] leading-[1.55] text-[var(--muted)]">
              Place a real outbound call in Telugu, Hindi, or English and follow
              keypad responses instantly.
            </p>
          </div>
          <Link href="/demos" className="ui-btn ui-btn-subtle shrink-0">
            Open Calls Demo
          </Link>
        </div>

        {/* Focused 2-Column Console */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left: Fast Outbound Dialer */}
          <section className="lg:col-span-7 fluid-panel p-6 sm:p-9 space-y-6">
            <div className="flex items-center justify-between gap-4">
              <h2 className="text-[1.4rem] font-semibold tracking-[-0.02em]">
                Dial verified phone
              </h2>
              <VoiceWaveSvg
                className="h-6 w-16 shrink-0"
                color={calling || playingKey ? "#0b6e72" : "#7ca8a6"}
              />
            </div>

            <form
              onSubmit={(e) => void placeLiveCall(e)}
              className="space-y-5"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label
                    htmlFor="live-phone"
                    className="block text-[0.88rem] font-semibold mb-1.5"
                  >
                    Phone number
                  </label>
                  <input
                    id="live-phone"
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91XXXXXXXXXX"
                    className="ui-field tabular-nums text-[1.1rem]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="live-name"
                    className="block text-[0.88rem] font-semibold mb-1.5"
                  >
                    Patient name
                  </label>
                  <input
                    id="live-name"
                    value={patientName}
                    onChange={(e) => setPatientName(e.target.value)}
                    className="ui-field"
                  />
                </div>

                <div>
                  <label
                    htmlFor="live-village"
                    className="block text-[0.88rem] font-semibold mb-1.5"
                  >
                    Village / mandal
                  </label>
                  <input
                    id="live-village"
                    value={village}
                    onChange={(e) => setVillage(e.target.value)}
                    className="ui-field"
                  />
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2.5">
                  <span className="text-[0.88rem] font-semibold">
                    Call track &amp; audio preview
                  </span>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {(["te", "hi", "en"] as SupportedLanguage[]).map((code) => (
                      <button
                        key={code}
                        type="button"
                        onClick={() => {
                          stopPreview();
                          setPreviewLang(code);
                        }}
                        className={`rounded-full px-3 py-1 text-[0.78rem] font-semibold cursor-pointer transition-colors ${
                          previewLang === code
                            ? "bg-[var(--ink)] text-white"
                            : "bg-[var(--bg)] border border-[var(--hairline)] text-[var(--muted)] hover:text-[var(--ink)]"
                        }`}
                      >
                        {LANGUAGE_LABELS[code]}
                      </button>
                    ))}
                    <button
                      type="button"
                      onClick={() =>
                        toggleAudioPreview("menu", getAudioPath("lang_menu"))
                      }
                      className="ui-btn ui-btn-subtle min-h-[1.9rem] px-3 text-[0.75rem]"
                    >
                      {playingKey === "menu" ? (
                        <Square className="h-3 w-3 fill-current" />
                      ) : (
                        <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                      )}
                      Menu
                    </button>
                  </div>
                </div>

                <div className="space-y-2">
                  {TRACK_OPTIONS.map((opt) => {
                    const selected = track === opt.key;
                    const isPlaying = playingKey === opt.key;
                    return (
                      <div
                        key={opt.key}
                        className={`rounded-2xl p-4 flex items-center justify-between gap-3 transition-colors ${
                          selected
                            ? "bg-[var(--surface-tint)] border border-[var(--accent)]"
                            : "bg-[var(--bg)] border border-[var(--hairline)]"
                        }`}
                      >
                        <label className="flex items-start gap-3 cursor-pointer flex-1 min-w-0">
                          <input
                            type="radio"
                            name="live-track"
                            checked={selected}
                            onChange={() => setTrack(opt.key)}
                            className="mt-1 accent-[#0b6e72]"
                          />
                          <div className="min-w-0">
                            <div className="font-semibold text-[0.95rem]">
                              {opt.title}
                            </div>
                            <div className="text-[0.8rem] text-[var(--muted)]">
                              {opt.note}
                            </div>
                          </div>
                        </label>
                        <button
                          type="button"
                          onClick={() =>
                            toggleAudioPreview(
                              opt.key,
                              getAudioPathForTrack(opt.key, previewLang)
                            )
                          }
                          className="ui-btn ui-btn-subtle min-h-[2.2rem] px-3.5 text-[0.8rem] shrink-0"
                        >
                          {isPlaying ? (
                            <Square className="h-3 w-3 fill-current" />
                          ) : (
                            <Volume2
                              className="h-3.5 w-3.5"
                              aria-hidden="true"
                            />
                          )}
                          {isPlaying ? "Stop" : "Play"}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="pt-1 flex flex-wrap items-center gap-4">
                <button
                  type="submit"
                  disabled={calling || phone.trim().length < 8}
                  className="ui-btn ui-btn-primary px-7 h-12"
                >
                  {calling ? (
                    <Loader2
                      className="h-4 w-4 animate-spin"
                      aria-hidden="true"
                    />
                  ) : (
                    <PhoneCall className="h-4 w-4" aria-hidden="true" />
                  )}
                  {calling ? "Calling..." : "Call phone now"}
                </button>
                <Link
                  href="/central"
                  className="nav-link text-[0.92rem] font-semibold"
                  style={{ textDecorationColor: "currentColor" }}
                >
                  Open Operations
                </Link>
              </div>
            </form>

            {result && (
              <div
                role="status"
                className={`rounded-2xl px-5 py-4 text-[0.92rem] flex items-start gap-3 ${
                  result.ok
                    ? "bg-[var(--ok-bg)] text-[var(--ok-ink)]"
                    : "bg-[var(--crit-bg)] text-[var(--crit-ink)]"
                }`}
              >
                {result.ok && (
                  <CheckCircle2 className="h-5 w-5 shrink-0 mt-0.5" />
                )}
                <div className="space-y-0.5">
                  <p className="font-semibold">
                    {result.ok
                      ? "Call ringing — answer to select your language."
                      : "Could not place the call."}
                  </p>
                  {!result.ok && (result.callError || result.error) && (
                    <p className="text-[0.84rem] opacity-90">
                      {result.callError || result.error}
                    </p>
                  )}
                </div>
              </div>
            )}
          </section>

          {/* Right: Clean Keypad Response Monitor */}
          <aside className="lg:col-span-5">
            <section className="clinical-dark-aura text-[var(--field-1-ink)] rounded-3xl p-6 sm:p-8 space-y-5">
              <div className="space-y-1">
                <h2 className="text-[1.3rem] font-semibold tracking-[-0.02em]">
                  Caller responses
                </h2>
                <p className="text-[0.86rem] text-teal-50/75">
                  Displays keypad selections from your active call.
                </p>
              </div>

              {!trackedPatient ? (
                <div className="bg-white/8 border border-white/10 rounded-2xl p-5 text-[0.88rem] text-teal-50/85 space-y-2.5">
                  <p className="font-semibold text-white">Keypad guide</p>
                  <ul className="space-y-1.5 opacity-90">
                    <li>Opening: 1 Telugu · 2 Hindi · 3 English</li>
                    <li>1 → Medicines taken / feeling well</li>
                    <li>2 → Remind later / mild discomfort</li>
                    <li>3 → Urgent (press 1 to confirm, 2 to cancel)</li>
                  </ul>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="bg-white text-[var(--ink)] rounded-2xl p-5 space-y-1">
                    <div className="text-[0.8rem] text-[var(--muted)] tabular-nums">
                      {trackedPatient.patient_name} ·{" "}
                      {trackedPatient.patient_phone}
                    </div>
                    <div className="text-[1.1rem] font-semibold">
                      {activeStep === "CONFIRM_CRITICAL"
                        ? "Awaiting confirmation (1 confirm / 2 cancel)"
                        : statusLabel(trackedPatient.status)}
                    </div>
                  </div>

                  {trackedLogs.length > 0 && (
                    <ul className="space-y-2">
                      {trackedLogs.slice(0, 5).map((log) => (
                        <li
                          key={log.id}
                          className="bg-white/10 rounded-2xl p-3.5 text-[0.85rem] leading-[1.45]"
                        >
                          <div className="flex items-center justify-between gap-2 font-semibold">
                            <span>
                              {humanStepLabel(
                                log.event_type,
                                log.digit_pressed
                              )}
                            </span>
                            <span className="text-[0.74rem] opacity-75 tabular-nums">
                              {new Date(log.timestamp).toLocaleTimeString()}
                            </span>
                          </div>
                          <p className="opacity-85 mt-0.5">{log.summary}</p>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}
            </section>
          </aside>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
