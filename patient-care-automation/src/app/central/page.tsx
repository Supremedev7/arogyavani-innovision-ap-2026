"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  Activity,
  AlertOctagon,
  ArrowLeft,
  CheckCircle2,
  Database,
  MessageSquare,
  PhoneCall,
  PhoneForwarded,
  Radio,
  RotateCcw,
  Siren,
  Users,
} from "lucide-react";
import type { CentralState } from "@/lib/types";

function playAlertChime() {
  if (typeof window === "undefined") return;
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    [880, 660, 880].forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.frequency.value = f;
      gain.gain.setValueAtTime(0.1, ctx.currentTime + idx * 0.15);
      gain.gain.exponentialRampToValueAtTime(
        0.001,
        ctx.currentTime + idx * 0.15 + 0.13
      );
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime + idx * 0.15);
      osc.stop(ctx.currentTime + idx * 0.15 + 0.14);
    });
    setTimeout(() => ctx.close().catch(() => {}), 700);
  } catch {
    // Ignore audio restriction
  }
}

export default function CentralDatabasePage() {
  const [state, setState] = useState<CentralState | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [resetting, setResetting] = useState(false);

  const seenTransfersRef = useRef<Set<string>>(new Set());

  const fetchState = useCallback(async () => {
    try {
      const res = await fetch("/api/state", { cache: "no-store" });
      if (!res.ok) return;
      const data = (await res.json()) as CentralState;
      setState(data);

      const newActive = data.helplineTransfers.filter(
        (t) => t.status === "ACTIVE_TRANSFER" && !seenTransfersRef.current.has(t.id)
      );
      if (newActive.length > 0) {
        newActive.forEach((t) => seenTransfersRef.current.add(t.id));
        playAlertChime();
      }
    } catch {
      // Ignore transient poll errors
    }
  }, []);

  useEffect(() => {
    const initial = setTimeout(() => {
      void fetchState();
    }, 0);
    const timer = setInterval(() => void fetchState(), 1500);
    return () => {
      clearTimeout(initial);
      clearInterval(timer);
    };
  }, [fetchState]);

  async function retriggerCheckin(patientId: string) {
    setBusyId(patientId);
    try {
      await fetch("/api/trigger-checkin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ patientId }),
      });
      await fetchState();
    } finally {
      setBusyId(null);
    }
  }

  async function resolveNoPhone(alertId: string, outcome: "OK" | "ISSUE") {
    setBusyId(alertId);
    try {
      await fetch("/api/state", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "RESOLVE_NO_PHONE_ALERT",
          alertId,
          outcome,
        }),
      });
      await fetchState();
    } finally {
      setBusyId(null);
    }
  }

  async function markConnected(transferId: string) {
    setBusyId(transferId);
    try {
      await fetch("/api/state", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "MARK_HELPLINE_CONNECTED",
          transferId,
        }),
      });
      await fetchState();
    } finally {
      setBusyId(null);
    }
  }

  async function resetDemo() {
    setResetting(true);
    try {
      await fetch("/api/state", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "RESET_DEMO" }),
      });
      seenTransfersRef.current.clear();
      await fetchState();
    } finally {
      setResetting(false);
    }
  }

  const activeTransfers =
    state?.helplineTransfers.filter((t) => t.status === "ACTIVE_TRANSFER") ??
    [];
  const hasActiveTransfer = activeTransfers.length > 0;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      <header className="sticky top-0 z-30 border-b border-slate-800 bg-slate-900/90 backdrop-blur-md">
        <div className="max-w-[1600px] mx-auto px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-800 px-2.5 py-1.5 text-xs font-semibold text-slate-200 hover:bg-slate-700"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> Hub
            </Link>
            <div className="flex items-center gap-2">
              <Activity className="h-5 w-5 text-emerald-400" />
              <div>
                <h1 className="text-sm sm:text-base font-bold text-white">
                  Central Health Database &amp; Live Monitor (/central)
                </h1>
                <p className="text-[11px] text-slate-400">
                  Real-Time Patient Records, Caretaker Alerts &amp; 104/108
                  Helpline Forwarding
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 px-2.5 py-1 text-[11px] font-semibold text-emerald-300">
              <Radio className="h-3 w-3 animate-pulse" />
              1.5s LIVE SYNC
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-800 border border-slate-700 px-2.5 py-1 text-[11px] text-slate-300">
              <Database className="h-3 w-3 text-sky-400" />
              {state?.storageMode === "FIRESTORE"
                ? "Firebase Firestore"
                : "In-Memory / JSON Store"}
            </span>
            <Link
              href="/hospital"
              className="rounded-lg bg-emerald-600 hover:bg-emerald-500 px-3 py-1.5 text-xs font-bold text-white"
            >
              + Hospital Entry
            </Link>
            <Link
              href="/keypad"
              className="rounded-lg bg-sky-600 hover:bg-sky-500 px-3 py-1.5 text-xs font-bold text-white"
            >
              Keypad Phone
            </Link>
            <button
              type="button"
              onClick={() => void resetDemo()}
              disabled={resetting}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-800 hover:bg-slate-700 px-2.5 py-1.5 text-xs font-semibold text-slate-200 cursor-pointer disabled:opacity-50"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-[1600px] w-full mx-auto px-4 sm:px-6 py-5 grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        {/* 1. Central Patient & Check-In Table */}
        <section className="xl:col-span-5 rounded-2xl border border-slate-800 bg-slate-900/80 overflow-hidden flex flex-col">
          <div className="px-4 py-3.5 border-b border-slate-800 bg-slate-900 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Users className="h-4 w-4 text-sky-400" />
              <div>
                <h2 className="text-sm font-bold text-white">
                  1. Central Patient &amp; Check-In Table
                </h2>
                <p className="text-[11px] text-slate-400">
                  Enrolled Patients, Schedules, No-Phone Handoffs &amp; Logs
                </p>
              </div>
            </div>
            <span className="rounded-full bg-slate-800 px-2.5 py-0.5 text-xs font-bold text-slate-200">
              {state?.patients.length ?? 0} Patients
            </span>
          </div>

          <div className="p-4 space-y-4 max-h-[760px] overflow-y-auto">
            {(state?.patients.length ?? 0) === 0 ? (
              <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-6 text-center text-xs text-slate-400">
                No patients enrolled yet. Open{" "}
                <Link href="/hospital" className="text-emerald-400 underline">
                  /hospital
                </Link>{" "}
                and click a 1-Click Preset to start automation.
              </div>
            ) : (
              <div className="space-y-3">
                {state?.patients.map((p) => (
                  <div
                    key={p.id}
                    className="rounded-xl border border-slate-800 bg-slate-950/70 p-3.5 space-y-2"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="text-sm font-bold text-white">
                          {p.patient_name} ({p.age}y)
                        </div>
                        <div className="text-[11px] text-slate-400">
                          {p.village_area} • {p.condition_track} •{" "}
                          <span className="font-mono">{p.phone_status}</span>
                        </div>
                      </div>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          p.status === "HELPLINE_FORWARDED"
                            ? "bg-rose-600 text-white"
                            : p.status === "MILD_ISSUE"
                              ? "bg-amber-500 text-slate-950"
                              : p.status === "NORMAL"
                                ? "bg-emerald-500 text-slate-950"
                                : p.status === "NO_PHONE_ROUTED"
                                  ? "bg-amber-500/20 text-amber-300 border border-amber-500/40"
                                  : "bg-sky-500/20 text-sky-300 border border-sky-500/40"
                        }`}
                      >
                        {p.status}
                      </span>
                    </div>

                    <div className="text-xs text-slate-300">{p.diagnosis}</div>
                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                      <span className="text-[11px] text-slate-400">
                        Check-In Days: {p.checkin_schedule_days.join(", ")}
                      </span>
                      <button
                        type="button"
                        onClick={() => void retriggerCheckin(p.id)}
                        disabled={busyId === p.id}
                        className="inline-flex items-center gap-1 rounded-lg border border-sky-500/40 bg-sky-500/10 hover:bg-sky-500/20 px-2.5 py-1 text-[11px] font-bold text-sky-300 cursor-pointer disabled:opacity-50"
                      >
                        <PhoneCall className="h-3 w-3" />
                        Trigger Check-In
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {(state?.checkInLogs.length ?? 0) > 0 && (
              <div className="space-y-2 pt-2 border-t border-slate-800">
                <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Recent Check-In Event Log
                </div>
                {state?.checkInLogs.slice(0, 10).map((log) => (
                  <div
                    key={log.id}
                    className="rounded-lg border border-slate-800/80 bg-slate-950/50 px-3 py-2 text-xs space-y-0.5"
                  >
                    <div className="flex items-center justify-between text-[10px]">
                      <span className="font-bold text-sky-300">
                        {log.event_type}
                      </span>
                      <span className="font-mono text-slate-500">
                        {new Date(log.timestamp).toLocaleTimeString()}
                      </span>
                    </div>
                    <div className="text-slate-200">
                      <strong>{log.patient_name}:</strong> {log.summary}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* 2. Caretaker Updates & No-Phone Handoff Feed */}
        <section className="xl:col-span-4 rounded-2xl border border-slate-800 bg-slate-900/80 overflow-hidden flex flex-col">
          <div className="px-4 py-3.5 border-b border-slate-800 bg-slate-900 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <MessageSquare className="h-4 w-4 text-emerald-400" />
              <div>
                <h2 className="text-sm font-bold text-white">
                  2. Caretaker &amp; Health Worker Updates
                </h2>
                <p className="text-[11px] text-slate-400">
                  Automated SMS/WhatsApp Updates &amp; No-Mobile Handoffs
                </p>
              </div>
            </div>
            <span className="rounded-full bg-slate-800 px-2 py-0.5 text-xs font-bold text-slate-200">
              {state?.caretakerAlerts.length ?? 0}
            </span>
          </div>

          <div className="p-4 space-y-3 max-h-[760px] overflow-y-auto">
            {(state?.caretakerAlerts.length ?? 0) === 0 ? (
              <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-6 text-center text-xs text-slate-400">
                Caretaker &amp; ASHA updates appear here automatically after any
                voice check-in or NO_PHONE hospital trigger.
              </div>
            ) : (
              state?.caretakerAlerts.map((alert) => (
                <div
                  key={alert.id}
                  className={`rounded-xl border p-3.5 space-y-2 ${
                    alert.severity === "RED"
                      ? "border-rose-500/60 bg-rose-950/35"
                      : alert.severity === "GREEN"
                        ? "border-emerald-500/40 bg-emerald-950/25"
                        : alert.severity === "YELLOW"
                          ? "border-amber-500/40 bg-amber-950/25"
                          : "border-sky-500/40 bg-sky-950/20"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-black/30 text-slate-200">
                      {alert.recipient_role} ({alert.recipient_phone})
                    </span>
                    <span className="text-[10px] font-mono text-slate-400">
                      {alert.channel}
                    </span>
                  </div>

                  <div className="text-xs font-bold text-white">
                    {alert.title}
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    {alert.message}
                  </p>
                  {alert.telugu_message && (
                    <div className="rounded-lg bg-black/25 border border-white/10 p-2 text-xs text-slate-100">
                      {alert.telugu_message}
                    </div>
                  )}

                  {alert.action_required &&
                    alert.resolved_status === "PENDING" && (
                      <div className="flex items-center gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => void resolveNoPhone(alert.id, "OK")}
                          disabled={busyId === alert.id}
                          className="rounded-lg bg-emerald-600 hover:bg-emerald-500 px-3 py-1.5 text-xs font-bold text-white cursor-pointer disabled:opacity-50"
                        >
                          1-Tap Confirm OK
                        </button>
                        <button
                          type="button"
                          onClick={() => void resolveNoPhone(alert.id, "ISSUE")}
                          disabled={busyId === alert.id}
                          className="rounded-lg bg-amber-600 hover:bg-amber-500 px-3 py-1.5 text-xs font-bold text-white cursor-pointer disabled:opacity-50"
                        >
                          Report ISSUE
                        </button>
                      </div>
                    )}

                  {alert.resolved_status &&
                    alert.resolved_status !== "PENDING" && (
                      <div className="text-[11px] font-bold text-emerald-300">
                        Verified Outcome: {alert.resolved_status}
                      </div>
                    )}
                </div>
              ))
            )}
          </div>
        </section>

        {/* 3. Helpline Escalation Panel */}
        <section
          className={`xl:col-span-3 rounded-2xl border overflow-hidden flex flex-col transition-all ${
            hasActiveTransfer
              ? "border-rose-500 bg-rose-950/60 animate-emergency-ring"
              : "border-slate-800 bg-slate-900/80"
          }`}
        >
          <div
            className={`px-4 py-3.5 border-b flex items-center justify-between ${
              hasActiveTransfer
                ? "border-rose-500/60 bg-rose-900/80"
                : "border-slate-800 bg-slate-900"
            }`}
          >
            <div className="flex items-center gap-2">
              <Siren
                className={`h-5 w-5 ${
                  hasActiveTransfer
                    ? "text-rose-200 animate-bounce"
                    : "text-rose-400"
                }`}
              />
              <div>
                <h2 className="text-sm font-bold text-white">
                  3. Helpline Escalation Desk
                </h2>
                <p className="text-[11px] text-slate-300">
                  Live &lt;Dial&gt; Transfers (104 / 108)
                </p>
              </div>
            </div>
            <span
              className={`rounded-full px-2 py-0.5 text-[10px] font-extrabold ${
                hasActiveTransfer
                  ? "bg-white text-rose-700 animate-pulse"
                  : "bg-emerald-500/20 text-emerald-300"
              }`}
            >
              {hasActiveTransfer
                ? `${activeTransfers.length} ACTIVE`
                : "STANDBY"}
            </span>
          </div>

          <div className="p-4 space-y-3 max-h-[760px] overflow-y-auto">
            {(state?.helplineTransfers.length ?? 0) === 0 ? (
              <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-5 text-center space-y-2">
                <PhoneForwarded className="h-7 w-7 mx-auto text-emerald-400" />
                <div className="text-xs font-bold text-white">
                  Helpline Standing By
                </div>
                <p className="text-[11px] text-slate-400 leading-relaxed">
                  When a patient presses <strong>3 → 1</strong> or speaks a
                  critical symptom on{" "}
                  <code className="text-sky-300">/keypad</code>, the live call
                  transfers here with diagnosis &amp; medicines.
                </p>
              </div>
            ) : (
              state?.helplineTransfers.map((tr) => {
                const active = tr.status === "ACTIVE_TRANSFER";
                return (
                  <div
                    key={tr.id}
                    className={`rounded-xl border-2 p-3.5 space-y-2.5 ${
                      active
                        ? "border-rose-400 bg-rose-900/70"
                        : "border-emerald-500/40 bg-slate-950/70"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1 rounded bg-rose-500 px-2 py-0.5 text-[10px] font-black text-white">
                        <AlertOctagon className="h-3.5 w-3.5" />
                        {tr.helpline_number}
                      </span>
                      <span className="text-[10px] font-mono text-rose-100">
                        {tr.transfer_mode}
                      </span>
                    </div>

                    <div className="text-xs space-y-1 text-white">
                      <div className="font-bold">
                        {tr.patient_name} ({tr.age}y, {tr.village_area})
                      </div>
                      <div className="text-rose-200">
                        <strong>Symptom:</strong> {tr.reported_symptom}
                      </div>
                      <div className="text-slate-200">
                        <strong>Diagnosis:</strong> {tr.diagnosis}
                      </div>
                      <div className="text-slate-300">
                        <strong>Medicines:</strong>{" "}
                        {tr.medicines.map((m) => m.name).join(", ")}
                      </div>
                    </div>

                    {active ? (
                      <button
                        type="button"
                        onClick={() => void markConnected(tr.id)}
                        disabled={busyId === tr.id}
                        className="w-full rounded-xl bg-white hover:bg-emerald-50 text-rose-900 font-extrabold py-2 px-3 text-xs cursor-pointer disabled:opacity-50"
                      >
                        Mark Helpline Connected
                      </button>
                    ) : (
                      <div className="inline-flex items-center gap-1 text-xs font-bold text-emerald-400">
                        <CheckCircle2 className="h-4 w-4" /> Helpline Connected
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </section>
      </main>
    </div>
  );
}
