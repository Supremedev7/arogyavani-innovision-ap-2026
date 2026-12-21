"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { PhoneCall } from "lucide-react";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { SystemArchitectureBlueprint } from "@/components/SystemArchitectureBlueprint";
import type { CentralState, PatientRecord } from "@/lib/types";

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
      gain.gain.setValueAtTime(0.08, ctx.currentTime + idx * 0.15);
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
    // Ignore audio restrictions
  }
}

function formatPatientStatus(status: PatientRecord["status"]): string {
  if (status === "HELPLINE_FORWARDED") return "Helpline transfer";
  if (status === "NO_PHONE_ROUTED") return "Caretaker routed";
  if (status === "MILD_ISSUE") return "Follow-up needed";
  if (status === "NORMAL") return "Stable";
  return "Scheduled";
}

function formatTrack(track: PatientRecord["condition_track"]): string {
  if (track === "LONG_TERM_CANCER") return "Post-chemo";
  if (track === "POST_DISCHARGE") return "Post-discharge";
  return "Daily medicine";
}

function formatEventType(type: string): string {
  if (type === "CHECKIN_TRIGGERED") return "Call placed";
  if (type === "NORMAL") return "Stable response";
  if (type === "MILD_ISSUE") return "Follow-up requested";
  if (type === "NO_PHONE_ROUTED") return "Routed to caretaker";
  if (type === "HELPLINE_FORWARDED") return "Transferred to helpline";
  if (type === "FALSE_ALARM_CANCELLED") return "Alert cancelled";
  return type;
}

export default function CentralDatabasePage() {
  const [state, setState] = useState<CentralState | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const seenTransfersRef = useRef<Set<string>>(new Set());

  const fetchState = useCallback(async () => {
    try {
      const res = await fetch("/api/state", { cache: "no-store" });
      if (!res.ok) return;
      const data = (await res.json()) as CentralState;
      setState(data);

      const newActive = data.helplineTransfers.filter(
        (t) =>
          t.status === "ACTIVE_TRANSFER" && !seenTransfersRef.current.has(t.id)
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
    setErrorMsg(null);
    try {
      const res = await fetch("/api/trigger-checkin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ patientId }),
      });
      if (!res.ok) {
        const data = (await res.json().catch(() => null)) as {
          error?: string;
        } | null;
        throw new Error(data?.error || "Could not place follow-up call.");
      }
      await fetchState();
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Could not place follow-up call."
      );
    } finally {
      setBusyId(null);
    }
  }

  async function resolveNoPhone(alertId: string, outcome: "OK" | "ISSUE") {
    setBusyId(alertId);
    setErrorMsg(null);
    try {
      const res = await fetch("/api/state", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "RESOLVE_NO_PHONE_ALERT",
          alertId,
          outcome,
        }),
      });
      if (!res.ok) {
        const data = (await res.json().catch(() => null)) as {
          error?: string;
        } | null;
        throw new Error(data?.error || "Could not update caretaker handoff.");
      }
      await fetchState();
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : "Could not update caretaker handoff."
      );
    } finally {
      setBusyId(null);
    }
  }

  async function markConnected(transferId: string) {
    setBusyId(transferId);
    setErrorMsg(null);
    try {
      const res = await fetch("/api/state", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "MARK_HELPLINE_CONNECTED",
          transferId,
        }),
      });
      if (!res.ok) {
        const data = (await res.json().catch(() => null)) as {
          error?: string;
        } | null;
        throw new Error(data?.error || "Could not update helpline transfer.");
      }
      await fetchState();
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : "Could not update helpline transfer."
      );
    } finally {
      setBusyId(null);
    }
  }

  const patients = state?.patients ?? [];
  const checkInLogs = state?.checkInLogs ?? [];
  const caretakerAlerts = state?.caretakerAlerts ?? [];
  const helplineTransfers = state?.helplineTransfers ?? [];
  const voiceIntakes = state?.voiceIntakes ?? [];
  const activeTransfers = helplineTransfers.filter(
    (t) => t.status === "ACTIVE_TRANSFER"
  );
  const pendingHandoffs = caretakerAlerts.filter(
    (a) => a.action_required && a.resolved_status === "PENDING"
  ).length;
  const hasActiveTransfer = activeTransfers.length > 0;

  return (
    <div className="min-h-[100svh] clinical-aura text-[var(--ink)] flex flex-col">
      <SiteHeader active="central" />

      <main className="flex-1 w-full max-w-[1380px] mx-auto px-6 sm:px-10 lg:px-12 pt-10 pb-16 space-y-10">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="space-y-3 max-w-[54ch]">
            <h1 className="text-[clamp(2.2rem,4vw,3.5rem)] leading-[1.02] tracking-[-0.03em] font-semibold">
              Care operations desk
            </h1>
            <p className="text-[1.0625rem] leading-[1.55] text-[var(--muted)]">
              Live patient roster, caretaker and ASHA follow-up confirmations,
              and active 104 / 108 helpline transfers.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Link href="/demos" className="ui-btn ui-btn-primary">
              Open Calls Demo
            </Link>
            <Link href="/live-call" className="ui-btn ui-btn-subtle">
              Test Live Call
            </Link>
          </div>
        </div>

        {errorMsg && (
          <div
            role="alert"
            className="rounded-2xl bg-[var(--crit-bg)] text-[var(--crit-ink)] px-5 py-3.5 text-[0.9375rem] font-semibold flex items-center justify-between gap-4"
          >
            <span>{errorMsg}</span>
            <button
              type="button"
              onClick={() => setErrorMsg(null)}
              className="underline underline-offset-4 cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Asymmetric Summary Strip */}
        <section
          aria-label="Live operational summary"
          className="grid grid-cols-2 lg:grid-cols-4 gap-4"
        >
          <div className="fluid-card p-5 sm:p-6">
            <p className="text-[clamp(2rem,3vw,2.6rem)] font-semibold leading-none tabular-nums">
              {patients.length}
            </p>
            <p className="text-[0.875rem] text-[var(--muted)] mt-2.5">
              {patients.length === 1 ? "Enrolled patient" : "Enrolled patients"}
            </p>
          </div>
          <div className="fluid-card p-5 sm:p-6">
            <p className="text-[clamp(2rem,3vw,2.6rem)] font-semibold leading-none tabular-nums">
              {pendingHandoffs}
            </p>
            <p className="text-[0.875rem] text-[var(--muted)] mt-2.5">
              Pending caretaker handoffs
            </p>
          </div>
          <div
            className={`rounded-3xl p-5 sm:p-6 ${
              hasActiveTransfer
                ? "bg-[var(--crit-solid)] text-[var(--crit-solid-ink)]"
                : "fluid-card text-[var(--ink)]"
            }`}
          >
            <p className="text-[clamp(2rem,3vw,2.6rem)] font-semibold leading-none tabular-nums">
              {activeTransfers.length}
            </p>
            <p
              className={`text-[0.875rem] mt-2.5 ${
                hasActiveTransfer ? "opacity-90" : "text-[var(--muted)]"
              }`}
            >
              Active helpline transfers
            </p>
          </div>
          <div className="fluid-card p-5 sm:p-6">
            <p className="text-[clamp(2rem,3vw,2.6rem)] font-semibold leading-none tabular-nums">
              {checkInLogs.length}
            </p>
            <p className="text-[0.875rem] text-[var(--muted)] mt-2.5">
              Check-in events logged
            </p>
          </div>
        </section>

        {/* Main Asymmetric Operations Grid */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-10 items-start">
          {/* Left 8 columns: Enrolled Patients Table + Event Log + Caretaker Feed */}
          <div className="xl:col-span-8 space-y-12">
            <section className="space-y-4">
              <h2 className="text-[1.4rem] font-semibold tracking-[-0.015em]">
                Enrolled patients
              </h2>

              {patients.length === 0 ? (
                <div className="fluid-card p-8 space-y-3">
                  <p className="text-[1rem] text-[var(--muted)]">
                    No patients are enrolled yet. Log a discharge or load a
                    sample intake record to start automated calls.
                  </p>
                  <Link href="/demos" className="ui-btn ui-btn-primary">
                    Open Calls Demo
                  </Link>
                </div>
              ) : (
                <div className="overflow-x-auto fluid-card">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-[var(--surface-tint)] text-[0.875rem] font-semibold">
                        <th className="py-3.5 px-5">Patient</th>
                        <th className="py-3.5 px-5">Track</th>
                        <th className="py-3.5 px-5">Status</th>
                        <th className="py-3.5 px-5 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="text-[0.9375rem]">
                      {patients.map((p) => (
                        <tr
                          key={p.id}
                          className="even:bg-[var(--surface-tint)]/70 align-top"
                        >
                          <td className="py-4 px-5 min-w-[200px]">
                            <div className="font-semibold">
                              {p.patient_name}, {p.age}
                            </div>
                            <div className="text-[0.8125rem] text-[var(--muted)] mt-0.5">
                              {p.village_area} · {p.diagnosis}
                            </div>
                          </td>
                          <td className="py-4 px-5 whitespace-nowrap">
                            <div>{formatTrack(p.condition_track)}</div>
                            <div className="text-[0.8125rem] text-[var(--muted)] tabular-nums mt-0.5">
                              Days {p.checkin_schedule_days.join(", ")}
                            </div>
                          </td>
                          <td className="py-4 px-5 whitespace-nowrap font-semibold">
                            <span
                              className={
                                p.status === "HELPLINE_FORWARDED"
                                  ? "text-[var(--crit-ink)]"
                                  : p.status === "NORMAL"
                                    ? "text-[var(--ok-ink)]"
                                    : p.status === "MILD_ISSUE" ||
                                        p.status === "NO_PHONE_ROUTED"
                                      ? "text-[var(--warn-ink)]"
                                      : "text-[var(--ink)]"
                              }
                            >
                              {formatPatientStatus(p.status)}
                            </span>
                          </td>
                          <td className="py-4 px-5 text-right whitespace-nowrap">
                            <button
                              type="button"
                              onClick={() => void retriggerCheckin(p.id)}
                              disabled={busyId === p.id}
                              className="inline-flex items-center gap-1.5 text-[0.875rem] font-semibold text-[var(--ink)] nav-link cursor-pointer disabled:opacity-45"
                              style={{ textDecorationColor: "currentColor" }}
                            >
                              <PhoneCall
                                className="h-3.5 w-3.5"
                                aria-hidden="true"
                              />
                              Call again
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>

            {/* Caretaker & ASHA Updates */}
            <section className="space-y-4">
              <h2 className="text-[1.4rem] font-semibold tracking-[-0.015em]">
                Caretaker and ASHA updates
              </h2>

              {caretakerAlerts.length === 0 ? (
                <p className="fluid-card p-6 text-[0.96875rem] text-[var(--muted)]">
                  Updates appear here automatically after each voice check-in or
                  no-phone caretaker handoff.
                </p>
              ) : (
                <div className="space-y-4">
                  {caretakerAlerts.map((alert) => {
                    const toneClass =
                      alert.severity === "RED"
                        ? "bg-[var(--crit-bg)] text-[var(--crit-ink)]"
                        : alert.severity === "GREEN"
                          ? "bg-[var(--ok-bg)] text-[var(--ok-ink)]"
                          : alert.severity === "YELLOW"
                            ? "bg-[var(--warn-bg)] text-[var(--warn-ink)]"
                            : "bg-white border border-[var(--hairline)] text-[var(--ink)]";

                    return (
                      <article
                        key={alert.id}
                        className={`${toneClass} rounded-3xl p-6 space-y-3`}
                      >
                        <div className="flex flex-wrap items-baseline justify-between gap-2 text-[0.875rem]">
                          <span className="font-semibold">
                            {alert.recipient_role === "HEALTH_WORKER"
                              ? "ASHA / ANM worker"
                              : "Family caretaker"}{" "}
                            ({alert.recipient_phone})
                          </span>
                          <span className="opacity-80 tabular-nums">
                            {new Date(alert.timestamp).toLocaleTimeString()}
                          </span>
                        </div>

                        <h3 className="text-[1.0625rem] font-semibold leading-[1.3]">
                          {alert.title}
                        </h3>
                        <p className="text-[0.9375rem] leading-[1.5]">
                          {alert.message}
                        </p>
                        {alert.telugu_message && (
                          <p
                            className="text-[0.9375rem] leading-[1.55] pt-1 opacity-90"
                            lang="te"
                          >
                            {alert.telugu_message}
                          </p>
                        )}

                        {alert.action_required &&
                          alert.resolved_status === "PENDING" && (
                            <div className="flex flex-wrap items-center gap-3 pt-2">
                              <button
                                type="button"
                                onClick={() =>
                                  void resolveNoPhone(alert.id, "OK")
                                }
                                disabled={busyId === alert.id}
                                className="ui-btn ui-btn-primary"
                              >
                                Confirm patient OK
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  void resolveNoPhone(alert.id, "ISSUE")
                                }
                                disabled={busyId === alert.id}
                                className="ui-btn ui-btn-subtle"
                              >
                                Report issue
                              </button>
                            </div>
                          )}

                        {alert.resolved_status &&
                          alert.resolved_status !== "PENDING" && (
                            <p className="text-[0.875rem] font-semibold pt-1">
                              Verified outcome: {alert.resolved_status}
                            </p>
                          )}
                      </article>
                    );
                  })}
                </div>
              )}
            </section>

            {/* AI Voice-Extracted Symptoms & Medications (Touch Mobile Demos) */}
            {voiceIntakes.length > 0 && (
              <section className="space-y-4">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h2 className="text-[1.4rem] font-semibold tracking-[-0.015em]">
                    Voice-extracted symptoms &amp; medications
                  </h2>
                  <Link
                    href="/demos"
                    className="text-[0.875rem] font-semibold underline underline-offset-4 text-[var(--accent)]"
                  >
                    Open Calls Demo
                  </Link>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {voiceIntakes.slice(0, 6).map((vi) => (
                    <article
                      key={vi.id}
                      className="fluid-card p-5 space-y-2.5 text-[0.9rem]"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-semibold">
                          {vi.patient_name} ({vi.age}y)
                        </span>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[0.72rem] font-semibold ${
                            vi.triage === "CRITICAL"
                              ? "bg-[var(--crit-bg)] text-[var(--crit-ink)]"
                              : vi.triage === "MILD_ISSUE"
                                ? "bg-[var(--warn-bg)] text-[var(--warn-ink)]"
                                : "bg-[var(--ok-bg)] text-[var(--ok-ink)]"
                          }`}
                        >
                          {vi.triage} · {vi.language.toUpperCase()}
                        </span>
                      </div>
                      <p className="text-[0.8rem] text-[var(--muted)]">
                        {vi.scenario} ·{" "}
                        {new Date(vi.created_at).toLocaleTimeString()}
                      </p>
                      <p>
                        <span className="font-semibold">Symptoms:</span>{" "}
                        {vi.symptoms.length > 0
                          ? vi.symptoms.join(", ")
                          : "None reported"}
                      </p>
                      <p>
                        <span className="font-semibold">Medications:</span>{" "}
                        {vi.medications.length > 0
                          ? vi.medications
                              .map((m) => `${m.name} (${m.status})`)
                              .join(", ")
                          : "None mentioned"}
                      </p>
                      <p className="text-[0.84rem] text-[var(--muted)]">
                        {vi.summary}
                      </p>
                    </article>
                  ))}
                </div>
              </section>
            )}

            {/* Recent Event Log */}
            {checkInLogs.length > 0 && (
              <section className="space-y-4">
                <h2 className="text-[1.4rem] font-semibold tracking-[-0.015em]">
                  Recent check-in log
                </h2>
                <div className="overflow-x-auto fluid-card">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-[var(--surface-tint)] text-[0.875rem] font-semibold">
                        <th className="py-3 px-5">Time</th>
                        <th className="py-3 px-5">Event</th>
                        <th className="py-3 px-5">Summary</th>
                      </tr>
                    </thead>
                    <tbody className="text-[0.9rem]">
                      {checkInLogs.slice(0, 12).map((log) => (
                        <tr
                          key={log.id}
                          className="even:bg-[var(--surface-tint)]/70 align-top"
                        >
                          <td className="py-3 px-5 whitespace-nowrap tabular-nums text-[var(--muted)]">
                            {new Date(log.timestamp).toLocaleTimeString()}
                          </td>
                          <td className="py-3 px-5 whitespace-nowrap font-semibold">
                            {formatEventType(log.event_type)}
                          </td>
                          <td className="py-3 px-5">
                            <span className="font-semibold">
                              {log.patient_name}:
                            </span>{" "}
                            {log.summary}
                            {log.spoken_text && (
                              <span className="block text-[0.8125rem] text-[var(--muted)] mt-0.5">
                                Spoken reply: &ldquo;{log.spoken_text}&rdquo;
                              </span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            )}
          </div>

          {/* Right 4 columns: Sticky Helpline Escalation Desk */}
          <aside className="xl:col-span-4 xl:sticky xl:top-24 space-y-5">
            <div
              className={`rounded-3xl p-6 sm:p-7 space-y-5 ${
                hasActiveTransfer
                  ? "bg-[var(--crit-solid)] text-[var(--crit-solid-ink)]"
                  : "clinical-dark-aura text-[var(--field-1-ink)]"
              }`}
            >
              <div className="space-y-1.5">
                <h2 className="text-[1.4rem] font-semibold tracking-[-0.02em]">
                  104 / 108 Escalation Desk
                </h2>
                <p className="text-[0.9rem] opacity-85">
                  {hasActiveTransfer
                    ? `${activeTransfers.length} active transfer awaiting doctor connection.`
                    : "Standing by for confirmed critical symptoms."}
                </p>
              </div>

              {helplineTransfers.length === 0 ? (
                <p className="text-[0.9375rem] leading-[1.55] opacity-90">
                  When a patient confirms an urgent alert (Key 3 then Key 1) or
                  reports a critical Telugu symptom, diagnosis and medicine
                  context appear here immediately.
                </p>
              ) : (
                <div className="space-y-4">
                  {helplineTransfers.map((tr) => {
                    const active = tr.status === "ACTIVE_TRANSFER";
                    return (
                      <article
                        key={tr.id}
                        className={`rounded-2xl p-5 space-y-3 ${
                          active
                            ? "bg-white text-[var(--ink)]"
                            : "bg-white/12 text-white"
                        }`}
                      >
                        <div className="flex flex-wrap items-baseline justify-between gap-2 text-[0.875rem] font-semibold">
                          <span>{tr.helpline_number}</span>
                          <span className="opacity-80">
                            {active ? "Active transfer" : "Connected"}
                          </span>
                        </div>

                        <div className="space-y-1 text-[0.9375rem] leading-[1.45]">
                          <p className="font-semibold">
                            {tr.patient_name}, {tr.age} · {tr.village_area}
                          </p>
                          <p>
                            Symptom:{" "}
                            <span className="font-semibold">
                              {tr.reported_symptom}
                            </span>
                          </p>
                          <p>Diagnosis: {tr.diagnosis}</p>
                          <p className="opacity-85">
                            Medicines:{" "}
                            {tr.medicines.map((m) => m.name).join(", ")}
                          </p>
                        </div>

                        {active && (
                          <button
                            type="button"
                            onClick={() => void markConnected(tr.id)}
                            disabled={busyId === tr.id}
                            className="ui-btn ui-btn-primary w-full"
                          >
                            Mark helpline connected
                          </button>
                        )}
                      </article>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="fluid-card p-6 space-y-2 text-[0.875rem] text-[var(--muted)]">
              <p className="font-semibold text-[var(--ink)]">
                Connected storage
              </p>
              <p>
                {state?.storageMode === "VERCEL_BLOB"
                  ? "Vercel Blob (persistent shared store)"
                  : state?.storageMode === "FIRESTORE"
                    ? "Firebase Firestore live database"
                    : "Local session JSON store (add Vercel Blob or Firebase to persist remotely)"}
              </p>
              <p className="pt-1">
                <Link
                  href="/sanjeevani"
                  className="text-[var(--ink)] font-semibold underline underline-offset-4"
                >
                  Open Sanjeevani scheme directory
                </Link>
              </p>
            </div>
          </aside>
        </div>

        {/* Grounded Architecture, Financials, Tech Stack, Sanjeevani Alignment & Benefits */}
        <SystemArchitectureBlueprint />
      </main>

      <SiteFooter />
    </div>
  );
}
