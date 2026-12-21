"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  CheckCircle2,
  Loader2,
  PhoneCall,
  TriangleAlert,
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

interface ReadinessInfo {
  twilioReady: boolean;
  hasTwilioCreds: boolean;
  hasFromNumber: boolean;
  helplineConfigured: boolean;
  blobConfigured: boolean;
  firebaseConfigured: boolean;
  geminiConfigured: boolean;
  appUrl: string;
  isHttps: boolean;
  twimlWebhookUrl?: string;
}

interface CallResult {
  ok: boolean;
  callChannel: "TWILIO_VOICE" | "SIMULATED_KEYPAD";
  callMode?: "WEBHOOK_URL" | "INLINE_TWIML";
  callSid?: string;
  callError?: string;
  callErrorCode?: string | number;
  appUrl: string;
  isHttps: boolean;
  patientId?: string;
  error?: string;
}

interface CallDiagnostics {
  ok: boolean;
  status?: string;
  duration?: string | null;
  notifications?: Array<{
    errorCode: string;
    messageText: string;
    dateCreated: string | null;
  }>;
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
    note: "Morning & night pill reminder (buttons 1 / 2 / 3)",
  },
  {
    key: "POST_DISCHARGE",
    title: "Post-discharge",
    note: "Recovery, fever & wound-pain check (1 / 2 / 3 or speech)",
  },
  {
    key: "LONG_TERM_CANCER",
    title: "Post-chemo",
    note: "Chills, high fever & vomiting watch (1 / 2 / 3 or speech)",
  },
];

function statusLabel(status: string): string {
  if (status === "HELPLINE_FORWARDED") return "Urgent alert confirmed (Key 3 → 1)";
  if (status === "MILD_ISSUE") return "Follow-up requested (Key 2)";
  if (status === "NORMAL") return "Stable / cancelled (Key 1 or 3 → 2)";
  if (status === "SCHEDULED") return "Ringing / waiting for keypad reply";
  return status;
}

export default function LiveCallPage() {
  const [readiness, setReadiness] = useState<ReadinessInfo | null>(null);
  const [phone, setPhone] = useState("+91");
  const [patientName, setPatientName] = useState("Live Demo Patient");
  const [village, setVillage] = useState("Mummidivaram");
  const [track, setTrack] = useState<ConditionTrack>("DAILY_MEDICINE");
  const [previewLang, setPreviewLang] = useState<SupportedLanguage>("te");
  const [calling, setCalling] = useState(false);
  const [playingPreview, setPlayingPreview] = useState(false);
  const [result, setResult] = useState<CallResult | null>(null);
  const [trackedPatientId, setTrackedPatientId] = useState<string | null>(null);
  const [centralState, setCentralState] = useState<CentralState | null>(null);
  const [diagnostics, setDiagnostics] = useState<CallDiagnostics | null>(null);
  const [checkingDiag, setCheckingDiag] = useState(false);

  const audioRef = useRef<HTMLAudioElement | null>(null);

  const fetchReadiness = useCallback(async () => {
    try {
      const res = await fetch("/api/live-call", { cache: "no-store" });
      if (!res.ok) return;
      setReadiness((await res.json()) as ReadinessInfo);
    } catch {
      // Ignore transient poll errors
    }
  }, []);

  const fetchState = useCallback(async () => {
    try {
      const res = await fetch("/api/state", { cache: "no-store" });
      if (!res.ok) return;
      setCentralState((await res.json()) as CentralState);
    } catch {
      // Ignore transient poll errors
    }
  }, []);

  useEffect(() => {
    const initial = setTimeout(() => {
      void fetchReadiness();
      void fetchState();
    }, 0);
    const timer = setInterval(() => void fetchState(), 1400);
    return () => {
      clearTimeout(initial);
      clearInterval(timer);
      if (audioRef.current) {
        audioRef.current.pause();
      }
    };
  }, [fetchReadiness, fetchState]);

  function playAudioPath(audioPath: string) {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    const el = new Audio(audioPath);
    audioRef.current = el;
    setPlayingPreview(true);
    el.onended = () => setPlayingPreview(false);
    el.onerror = () => setPlayingPreview(false);
    void el.play().catch(() => setPlayingPreview(false));
  }

  function previewAudio(targetTrack: ConditionTrack) {
    playAudioPath(getAudioPathForTrack(targetTrack, previewLang));
  }

  const checkCallDiagnostics = useCallback(async (callSid: string) => {
    setCheckingDiag(true);
    try {
      const res = await fetch(
        `/api/live-call?callSid=${encodeURIComponent(callSid)}`,
        { cache: "no-store" }
      );
      const data = (await res.json()) as CallDiagnostics;
      setDiagnostics(data);
    } catch {
      // Ignore transient poll errors
    } finally {
      setCheckingDiag(false);
    }
  }, []);

  async function placeLiveCall(e: React.FormEvent) {
    e.preventDefault();
    setCalling(true);
    setResult(null);
    setDiagnostics(null);
    try {
      const res = await fetch("/api/live-call", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          phone: phone.trim(),
          patient_name: patientName.trim() || "Live Demo Patient",
          village_area: village.trim() || "Andhra Pradesh",
          condition_track: track,
        }),
      });
      const data = (await res.json()) as CallResult & {
        patient?: { id: string };
      };
      setResult({
        ...data,
        patientId: data.patient?.id,
      });
      if (data.patient?.id) {
        setTrackedPatientId(data.patient.id);
      }
      if (data.ok && data.callSid) {
        const sid = data.callSid;
        setTimeout(() => void checkCallDiagnostics(sid), 4500);
        setTimeout(() => void checkCallDiagnostics(sid), 12000);
      }
      await fetchState();
    } catch (err) {
      setResult({
        ok: false,
        callChannel: "SIMULATED_KEYPAD",
        appUrl: readiness?.appUrl ?? "",
        isHttps: Boolean(readiness?.isHttps),
        error: err instanceof Error ? err.message : "Network error placing call",
      });
    } finally {
      setCalling(false);
    }
  }

  const trackedPatient = centralState?.patients.find(
    (p) => p.id === trackedPatientId
  );
  const trackedLogs = (centralState?.checkInLogs ?? []).filter(
    (log) => log.patient_id === trackedPatientId
  );
  const trackedAlerts = (centralState?.caretakerAlerts ?? []).filter(
    (alert) => alert.patient_id === trackedPatientId
  );
  const activeStep =
    centralState?.activeCall?.patient_id === trackedPatientId
      ? centralState.activeCall.step
      : null;

  return (
    <div className="min-h-[100svh] clinical-aura text-[var(--ink)] flex flex-col">
      <SiteHeader active="live-call" />

      <main className="flex-1 w-full max-w-[1320px] mx-auto px-6 sm:px-10 lg:px-12 pt-10 pb-16 space-y-10">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-[58ch] space-y-3">
            <h1 className="text-[clamp(2.2rem,4vw,3.5rem)] leading-[1.02] tracking-[-0.03em] font-semibold">
              Live phone call test
            </h1>
            <p className="text-[1.0625rem] leading-[1.58] text-[var(--muted)]">
              Dial a real Twilio-verified phone number with your generated
              Telugu audio prompts, press 1, 2, or 3 on the handset, and watch
              feedback arrive here live. The browser simulator on{" "}
              <Link
                href="/keypad"
                className="text-[var(--ink)] font-semibold underline underline-offset-4"
              >
                Voice Line
              </Link>{" "}
              stays untouched.
            </p>
          </div>
          <Link href="/keypad" className="ui-btn ui-btn-subtle shrink-0">
            Open demo keypad
          </Link>
        </div>

        {/* Readiness Checklist */}
        {readiness && (
          <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div
              className={`rounded-3xl p-5 flex items-start gap-3 ${
                readiness.twilioReady
                  ? "bg-[var(--ok-bg)] text-[var(--ok-ink)]"
                  : "bg-[var(--warn-bg)] text-[var(--warn-ink)]"
              }`}
            >
              {readiness.twilioReady ? (
                <CheckCircle2 className="h-5 w-5 shrink-0 mt-0.5" />
              ) : (
                <TriangleAlert className="h-5 w-5 shrink-0 mt-0.5" />
              )}
              <div className="text-[0.875rem] leading-[1.4]">
                <p className="font-semibold">Twilio Voice</p>
                <p className="opacity-85 mt-0.5">
                  {readiness.twilioReady
                    ? "SID, token & From number set"
                    : "Missing Twilio env variables"}
                </p>
              </div>
            </div>

            <div
              className={`rounded-3xl p-5 flex items-start gap-3 ${
                readiness.isHttps
                  ? "bg-[var(--ok-bg)] text-[var(--ok-ink)]"
                  : "bg-[var(--warn-bg)] text-[var(--warn-ink)]"
              }`}
            >
              {readiness.isHttps ? (
                <CheckCircle2 className="h-5 w-5 shrink-0 mt-0.5" />
              ) : (
                <TriangleAlert className="h-5 w-5 shrink-0 mt-0.5" />
              )}
              <div className="text-[0.875rem] leading-[1.4] min-w-0">
                <p className="font-semibold">Callback &amp; Audio URL</p>
                <p className="opacity-85 mt-0.5 break-all">
                  {readiness.isHttps
                    ? `${readiness.twimlWebhookUrl ?? `${readiness.appUrl}/api/twiml/checkin`}`
                    : "Still localhost — Twilio cannot reach it for audio or key callbacks"}
                </p>
              </div>
            </div>

            <div className="fluid-card p-5 flex items-start gap-3">
              <CheckCircle2 className="h-5 w-5 shrink-0 mt-0.5 text-[var(--accent)]" />
              <div className="text-[0.875rem] leading-[1.4]">
                <p className="font-semibold">9 Telugu WAV prompts</p>
                <p className="text-[var(--muted)] mt-0.5">
                  Served via Twilio Play on HTTPS
                </p>
              </div>
            </div>

            <div
              className={`rounded-3xl p-5 flex items-start gap-3 ${
                readiness.blobConfigured || readiness.firebaseConfigured
                  ? "bg-[var(--ok-bg)] text-[var(--ok-ink)]"
                  : "bg-white border border-[var(--hairline)] text-[var(--ink)]"
              }`}
            >
              <CheckCircle2 className="h-5 w-5 shrink-0 mt-0.5 opacity-80" />
              <div className="text-[0.875rem] leading-[1.4]">
                <p className="font-semibold">State storage</p>
                <p className="opacity-80 mt-0.5">
                  {readiness.blobConfigured
                    ? "Vercel Blob (persistent)"
                    : readiness.firebaseConfigured
                      ? "Firebase Firestore connected"
                      : "Local session JSON fallback"}
                </p>
              </div>
            </div>
          </section>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Left 7 columns: Dial Control Panel */}
          <section className="lg:col-span-7 fluid-panel p-6 sm:p-10 space-y-7">
            <div className="flex items-center justify-between gap-4">
              <h2 className="text-[1.5rem] font-semibold tracking-[-0.02em]">
                Place outbound check-in call
              </h2>
              <VoiceWaveSvg
                className="h-6 w-16 shrink-0"
                color={calling || playingPreview ? "#0b6e72" : "#7ca8a6"}
              />
            </div>

            <form
              onSubmit={(e) => void placeLiveCall(e)}
              className="space-y-6"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div className="sm:col-span-2">
                  <label
                    htmlFor="live-phone"
                    className="block text-[0.9375rem] font-semibold mb-1.5"
                  >
                    Verified phone number (E.164 format)
                  </label>
                  <input
                    id="live-phone"
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91XXXXXXXXXX"
                    className="ui-field tabular-nums text-[1.125rem]"
                  />
                  <p className="text-[0.8125rem] text-[var(--muted)] mt-1.5">
                    Trial accounts can only ring numbers verified in Twilio
                    Console (no spaces or dashes).
                  </p>
                </div>

                <div>
                  <label
                    htmlFor="live-name"
                    className="block text-[0.9375rem] font-semibold mb-1.5"
                  >
                    Patient label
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
                    className="block text-[0.9375rem] font-semibold mb-1.5"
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
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <span className="block text-[0.9375rem] font-semibold">
                    Call track &amp; multilingual audio preview
                  </span>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {(["te", "hi", "en"] as SupportedLanguage[]).map((code) => (
                      <button
                        key={code}
                        type="button"
                        onClick={() => setPreviewLang(code)}
                        className={`rounded-full px-3 py-1 text-[0.8125rem] font-semibold transition-colors ${
                          previewLang === code
                            ? "bg-[var(--accent)] text-white"
                            : "bg-[var(--bg)] border border-[var(--hairline)] text-[var(--ink)]"
                        }`}
                      >
                        {LANGUAGE_LABELS[code]}
                      </button>
                    ))}
                    <button
                      type="button"
                      onClick={() => playAudioPath(getAudioPath("lang_menu"))}
                      className="ui-btn ui-btn-subtle min-h-[1.9rem] px-3 text-[0.75rem]"
                    >
                      <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                      Opening menu
                    </button>
                  </div>
                </div>
                <p className="text-[0.8125rem] text-[var(--muted)]">
                  Every real call starts with the trilingual opener:{" "}
                  <strong>1</strong> Telugu · <strong>2</strong> Hindi ·{" "}
                  <strong>3</strong> English.
                </p>
                <div className="space-y-2.5">
                  {TRACK_OPTIONS.map((opt) => {
                    const selected = track === opt.key;
                    return (
                      <div
                        key={opt.key}
                        className={`rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3 transition-colors duration-150 ${
                          selected
                            ? "bg-[var(--surface-tint)] border border-[var(--accent)]"
                            : "bg-[var(--bg)] border border-[var(--hairline)]"
                        }`}
                      >
                        <label className="flex items-start gap-3 cursor-pointer flex-1 min-w-[200px]">
                          <input
                            type="radio"
                            name="live-track"
                            checked={selected}
                            onChange={() => setTrack(opt.key)}
                            className="mt-1 accent-[#0b6e72]"
                          />
                          <div>
                            <div className="font-semibold text-[0.96875rem]">
                              {opt.title}
                            </div>
                            <div className="text-[0.8125rem] text-[var(--muted)]">
                              {opt.note}
                            </div>
                          </div>
                        </label>
                        <button
                          type="button"
                          onClick={() => previewAudio(opt.key)}
                          className="ui-btn ui-btn-subtle min-h-[2.25rem] px-3.5 text-[0.8125rem]"
                        >
                          <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                          Preview
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="pt-1 flex flex-wrap items-center gap-4">
                <button
                  type="submit"
                  disabled={calling || !phone.trim()}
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
                  {calling ? "Placing Twilio call" : "Call real phone now"}
                </button>

                <Link
                  href="/central"
                  className="nav-link text-[0.9375rem] font-semibold"
                  style={{ textDecorationColor: "currentColor" }}
                >
                  Open operations desk
                </Link>
              </div>
            </form>

            {result && (
              <div
                role="status"
                className={`rounded-2xl p-5 space-y-1.5 text-[0.9375rem] ${
                  result.ok
                    ? "bg-[var(--ok-bg)] text-[var(--ok-ink)]"
                    : "bg-[var(--crit-bg)] text-[var(--crit-ink)]"
                }`}
              >
                <p className="font-semibold">
                  {result.ok
                    ? "Twilio outbound call initiated!"
                    : "Twilio did not place the call."}
                </p>
                {result.callSid && (
                  <div className="space-y-2 pt-0.5">
                    <p className="text-[0.875rem] tabular-nums">
                      Call SID: {result.callSid}
                      {result.callMode ? ` · Mode: ${result.callMode}` : ""}
                    </p>
                    <button
                      type="button"
                      disabled={checkingDiag}
                      onClick={() => void checkCallDiagnostics(result.callSid!)}
                      className="ui-btn ui-btn-subtle min-h-[2rem] px-3 text-[0.8125rem]"
                    >
                      {checkingDiag
                        ? "Checking Twilio logs..."
                        : "Check Twilio call errors"}
                    </button>
                  </div>
                )}
                {diagnostics && (
                  <div className="rounded-xl bg-white/75 text-[var(--ink)] p-3.5 text-[0.8125rem] space-y-1.5 mt-2">
                    <p className="font-semibold">
                      Twilio call status: {diagnostics.status ?? "unknown"}
                      {diagnostics.duration != null
                        ? ` · Duration: ${diagnostics.duration}s`
                        : ""}
                    </p>
                    {diagnostics.notifications &&
                    diagnostics.notifications.length > 0 ? (
                      <ul className="space-y-1 text-[var(--crit-ink)]">
                        {diagnostics.notifications.map((n, idx) => (
                          <li key={`${n.errorCode}-${idx}`}>
                            [{n.errorCode}] {n.messageText}
                          </li>
                        ))}
                      </ul>
                    ) : diagnostics.error ? (
                      <p className="text-[var(--crit-ink)]">
                        {diagnostics.error}
                      </p>
                    ) : (
                      <p className="text-[var(--muted)]">
                        No Twilio debugger errors logged for this call.
                      </p>
                    )}
                  </div>
                )}
                {(result.callError || result.error) && (
                  <p className="text-[0.875rem]">
                    {result.callErrorCode ? `[${result.callErrorCode}] ` : ""}
                    {result.callError || result.error}
                  </p>
                )}
                {result.ok && !result.isHttps && (
                  <p className="text-[0.8125rem] font-medium pt-1">
                    Note: your callback URL is still HTTP localhost, so Twilio
                    will fall back from WAV Play to Say and cannot POST keypad
                    presses back until an HTTPS URL is configured.
                  </p>
                )}
              </div>
            )}
          </section>

          {/* Right 5 columns: Live Callback & Key Feedback Monitor */}
          <aside className="lg:col-span-5 space-y-5">
            {readiness && !readiness.helplineConfigured && (
              <div className="rounded-2xl p-4 bg-[var(--warn-bg)] text-[var(--warn-ink)] text-[0.875rem] leading-[1.45]">
                <p className="font-semibold">HELPLINE_PHONE not set</p>
                <p className="opacity-90 mt-0.5">
                  Pressing 3 → 1 will play helpline_bridge.wav and log the
                  transfer, but will not dial a second phone until you set{" "}
                  <code className="font-mono">HELPLINE_PHONE</code> to a
                  verified test number.
                </p>
              </div>
            )}

            <section className="clinical-dark-aura text-[var(--field-1-ink)] rounded-3xl p-6 sm:p-8 space-y-5">
              <div className="space-y-1">
                <h2 className="text-[1.35rem] font-semibold tracking-[-0.02em]">
                  Live keypad feedback
                </h2>
                <p className="text-[0.875rem] text-teal-50/80">
                  Updates automatically every 1.4 seconds when the caller
                  presses 1, 2, or 3.
                </p>
              </div>

              {!trackedPatient ? (
                <div className="bg-white/8 border border-white/12 rounded-2xl p-5 text-[0.9375rem] text-teal-50/85 space-y-2">
                  <p>
                    Place a call on the left to watch live responses here:
                  </p>
                  <ul className="space-y-1 text-[0.875rem] opacity-90">
                    <li>Opening menu: 1 Telugu · 2 Hindi · 3 English</li>
                    <li>Key 1 → Plays localized normal_ok.wav (Stable)</li>
                    <li>Key 2 → Plays localized mild_issue.wav (Caretaker alert)</li>
                    <li>Key 3 → Plays localized confirm_critical.wav (2-step check)</li>
                    <li>Key 3 then 2 → cancel_false_alarm.wav · 3 then 1 → helpline_bridge.wav</li>
                  </ul>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="bg-white text-[var(--ink)] rounded-2xl p-5 space-y-1.5">
                    <div className="text-[0.8125rem] text-[var(--muted)]">
                      {trackedPatient.patient_name} ·{" "}
                      {trackedPatient.patient_phone}
                    </div>
                    <div className="text-[1.125rem] font-semibold">
                      {activeStep === "CONFIRM_CRITICAL"
                        ? "Awaiting 2-step check (1 confirm / 2 cancel)"
                        : statusLabel(trackedPatient.status)}
                    </div>
                  </div>

                  {trackedLogs.length > 0 && (
                    <div className="space-y-2">
                      <p className="text-[0.8125rem] font-semibold text-teal-100/90">
                        Event timeline
                      </p>
                      <ul className="space-y-2">
                        {trackedLogs.slice(0, 6).map((log) => (
                          <li
                            key={log.id}
                            className="bg-white/10 rounded-2xl p-3.5 text-[0.875rem] leading-[1.45]"
                          >
                            <div className="flex items-center justify-between gap-2 font-semibold">
                              <span>
                                {log.digit_pressed
                                  ? `Key ${log.digit_pressed} · ${log.event_type}`
                                  : log.event_type}
                              </span>
                              <span className="text-[0.75rem] opacity-80 tabular-nums">
                                {new Date(log.timestamp).toLocaleTimeString()}
                              </span>
                            </div>
                            <p className="opacity-85 mt-0.5">{log.summary}</p>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {trackedAlerts.length > 0 && (
                    <div className="bg-white/10 rounded-2xl p-4 text-[0.875rem] space-y-1">
                      <p className="font-semibold">Latest alert generated</p>
                      <p className="opacity-85">{trackedAlerts[0].title}</p>
                    </div>
                  )}
                </div>
              )}

              {centralState?.lastWebhookEvent && (
                <div className="bg-white/8 border border-white/12 rounded-2xl p-3.5 text-[0.8125rem] text-teal-50/85 space-y-0.5">
                  <p className="font-semibold">
                    Last webhook hit: {centralState.lastWebhookEvent.method}{" "}
                    {centralState.lastWebhookEvent.path} → HTTP{" "}
                    {centralState.lastWebhookEvent.status}
                  </p>
                  <p className="opacity-80 tabular-nums">
                    sig={String(centralState.lastWebhookEvent.hasSignature)} ·{" "}
                    {centralState.lastWebhookEvent.authMode
                      ? `auth=${centralState.lastWebhookEvent.authMode} · `
                      : ""}
                    alg={centralState.lastWebhookEvent.algorithm} ·{" "}
                    {new Date(
                      centralState.lastWebhookEvent.timestamp
                    ).toLocaleTimeString()}
                  </p>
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
