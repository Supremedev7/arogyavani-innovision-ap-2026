"use client";

import Link from "next/link";
import { useState } from "react";
import {
  ArrowLeft,
  Building2,
  CheckCircle2,
  Loader2,
  PhoneCall,
  Plus,
  Sparkles,
  Trash2,
  Users,
} from "lucide-react";
import type { ConditionTrack, PatientRecord, PhoneStatus } from "@/lib/types";

interface HospitalEntryResponse {
  ok: boolean;
  patient: PatientRecord;
  dispatch: {
    mode: "NO_PHONE_ROUTED" | "VOICE_CALL_RINGING";
    callChannel?: string;
  };
}

export default function HospitalEntryPage() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<HospitalEntryResponse | null>(null);

  const [patientName, setPatientName] = useState("");
  const [age, setAge] = useState("66");
  const [villageArea, setVillageArea] = useState("Mummidivaram");
  const [conditionTrack, setConditionTrack] =
    useState<ConditionTrack>("DAILY_MEDICINE");
  const [diagnosis, setDiagnosis] = useState(
    "Hypertension & Diabetes Follow-up"
  );
  const [phoneStatus, setPhoneStatus] = useState<PhoneStatus>("HAS_PHONE");
  const [patientPhone, setPatientPhone] = useState("+91-98480-11223");
  const [caretakerPhone, setCaretakerPhone] = useState("+91-98480-44556");
  const [healthWorkerPhone, setHealthWorkerPhone] = useState("+91-94401-77889");
  const [medicines, setMedicines] = useState([
    { name: "Metformin 500mg", timing: "Morning & Night after meals" },
    { name: "Amlodipine 5mg", timing: "Morning after breakfast" },
  ]);

  async function triggerPreset(presetId: string) {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/hospital-entry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ presetId }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to trigger hospital preset");
      }
      setResult(data as HospitalEntryResponse);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save record");
    } finally {
      setLoading(false);
    }
  }

  async function handleFormSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/hospital-entry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          patient_name: patientName,
          age: Number(age),
          village_area: villageArea,
          condition_track: conditionTrack,
          diagnosis,
          medicines: medicines.filter((m) => m.name.trim().length > 0),
          phone_status: phoneStatus,
          patient_phone: phoneStatus === "HAS_PHONE" ? patientPhone : undefined,
          caretaker_phone: caretakerPhone,
          health_worker_phone: healthWorkerPhone,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to enroll patient");
      }
      setResult(data as HospitalEntryResponse);
      setPatientName("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Enrollment failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 pb-14">
      <header className="sticky top-0 z-20 border-b border-slate-800 bg-slate-900/90 backdrop-blur-md">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-300 hover:text-white"
          >
            <ArrowLeft className="h-4 w-4" /> Hub
          </Link>
          <div className="text-center">
            <h1 className="text-sm sm:text-base font-bold text-white flex items-center justify-center gap-2">
              <Building2 className="h-4 w-4 text-emerald-400" />
              Hospital Discharge &amp; Treatment Trigger
            </h1>
            <p className="text-[11px] text-slate-400">
              Staff Entry Automatically Starts Telugu Voice / Fallback Check-Ins
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Link
              href="/keypad"
              className="rounded-lg bg-sky-600/20 border border-sky-500/40 px-2.5 py-1 text-xs font-semibold text-sky-300"
            >
              /keypad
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

      <main className="max-w-5xl mx-auto px-4 sm:px-6 pt-6 space-y-6">
        {/* 3 One-Click Presets */}
        <section className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-bold text-white flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-amber-400" />
              1-Click Realistic Hospital Record Presets (Instant Automation)
            </h2>
            {loading && (
              <span className="inline-flex items-center gap-1.5 text-xs text-emerald-400">
                <Loader2 className="h-3.5 w-3.5 animate-spin" /> Dispatching...
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <button
              type="button"
              onClick={() => void triggerPreset("preset_1_medicine")}
              disabled={loading}
              className="text-left rounded-xl border border-emerald-500/30 bg-emerald-500/10 hover:bg-emerald-500/20 p-4 space-y-2 transition cursor-pointer disabled:opacity-50"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-emerald-300">
                  PRESET 1 • DAILY MEDICINE
                </span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-sky-500/20 text-sky-300">
                  HAS_PHONE
                </span>
              </div>
              <div className="text-sm font-bold text-white">
                68yo BP / Diabetes Elder
              </div>
              <p className="text-xs text-slate-300">
                Calls elder&apos;s keypad phone in Telugu to verify morning &amp;
                night tablets.
              </p>
            </button>

            <button
              type="button"
              onClick={() => void triggerPreset("preset_2_nophone")}
              disabled={loading}
              className="text-left rounded-xl border border-amber-500/30 bg-amber-500/10 hover:bg-amber-500/20 p-4 space-y-2 transition cursor-pointer disabled:opacity-50"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-amber-300">
                  PRESET 2 • POST-DISCHARGE
                </span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-amber-500/30 text-amber-200">
                  NO_PHONE
                </span>
              </div>
              <div className="text-sm font-bold text-white">
                72yo Post-Surgery (No Mobile)
              </div>
              <p className="text-xs text-slate-300">
                Skips patient call and auto-routes check-in to Caretaker &amp;
                ASHA/ANM worker.
              </p>
            </button>

            <button
              type="button"
              onClick={() => void triggerPreset("preset_3_cancer")}
              disabled={loading}
              className="text-left rounded-xl border border-rose-500/40 bg-rose-500/10 hover:bg-rose-500/20 p-4 space-y-2 transition cursor-pointer disabled:opacity-50"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-rose-300">
                  PRESET 3 • LONG-TERM CANCER
                </span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-rose-500/30 text-rose-200">
                  CRITICAL DEMO
                </span>
              </div>
              <div className="text-sm font-bold text-white">
                54yo Post-Chemo Oncology
              </div>
              <p className="text-xs text-slate-300">
                Screens for chemo fever/chills and tests live Helpline
                (&lt;Dial&gt;) transfer.
              </p>
            </button>
          </div>
        </section>

        {error && (
          <div className="rounded-xl border border-rose-500/50 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
            {error}
          </div>
        )}

        {result && (
          <section className="rounded-2xl border-2 border-emerald-500/70 bg-emerald-950/30 p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-sm font-bold text-emerald-300">
                <CheckCircle2 className="h-5 w-5 text-emerald-400" />
                Hospital Record Logged &amp; Automation Started!
              </div>
              <span className="text-xs font-mono px-2.5 py-0.5 rounded bg-slate-900 text-emerald-300 border border-emerald-500/30">
                {result.dispatch.mode}
              </span>
            </div>

            <div className="text-xs text-slate-200 space-y-1">
              <div>
                <strong>Patient:</strong> {result.patient.patient_name} (
                {result.patient.age}y, {result.patient.village_area}) •{" "}
                <strong>Track:</strong> {result.patient.condition_track}
              </div>
              <div>
                <strong>Scheduled Days:</strong>{" "}
                {result.patient.checkin_schedule_days.join(", ")}
              </div>
            </div>

            <div className="flex flex-wrap gap-3 pt-1">
              {result.dispatch.mode === "VOICE_CALL_RINGING" ? (
                <Link
                  href="/keypad"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-sky-600 hover:bg-sky-500 px-4 py-2 text-xs font-bold text-white"
                >
                  <PhoneCall className="h-4 w-4" />
                  Answer Incoming Call on /keypad
                </Link>
              ) : (
                <Link
                  href="/central"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-amber-600 hover:bg-amber-500 px-4 py-2 text-xs font-bold text-white"
                >
                  <Users className="h-4 w-4" />
                  Confirm No-Phone Handoff on /central
                </Link>
              )}
              <Link
                href="/central"
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 hover:bg-slate-800 px-4 py-2 text-xs font-bold text-slate-200"
              >
                Open /central Database
              </Link>
            </div>
          </section>
        )}

        {/* Custom Hospital Entry Form */}
        <section className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5">
          <h2 className="text-sm font-bold text-white mb-4">
            Or Enter Custom Hospital Treatment / Discharge Record
          </h2>
          <form onSubmit={(e) => void handleFormSubmit(e)} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Patient Name *
                </label>
                <input
                  required
                  value={patientName}
                  onChange={(e) => setPatientName(e.target.value)}
                  placeholder="e.g., Smt. Lakshmi Narayana"
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Age *
                </label>
                <input
                  required
                  type="number"
                  min={1}
                  max={120}
                  value={age}
                  onChange={(e) => setAge(e.target.value)}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Village / Area *
                </label>
                <input
                  required
                  value={villageArea}
                  onChange={(e) => setVillageArea(e.target.value)}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Condition Check-In Track *
                </label>
                <select
                  value={conditionTrack}
                  onChange={(e) =>
                    setConditionTrack(e.target.value as ConditionTrack)
                  }
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                >
                  <option value="DAILY_MEDICINE">
                    Daily Medicine Check-Ins (BP/Sugar/Chronic)
                  </option>
                  <option value="POST_DISCHARGE">
                    Post-Discharge Health &amp; Side-Effect Check-Ins
                  </option>
                  <option value="LONG_TERM_CANCER">
                    Long-Term / Post-Chemo Cancer Check-Ins
                  </option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Diagnosis / Discharge Note *
                </label>
                <input
                  required
                  value={diagnosis}
                  onChange={(e) => setDiagnosis(e.target.value)}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Patient Mobile Availability
                </label>
                <select
                  value={phoneStatus}
                  onChange={(e) =>
                    setPhoneStatus(e.target.value as PhoneStatus)
                  }
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                >
                  <option value="HAS_PHONE">HAS_PHONE (Voice Call)</option>
                  <option value="NO_PHONE">NO_PHONE (ASHA Fallback)</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Patient Phone
                </label>
                <input
                  value={patientPhone}
                  onChange={(e) => setPatientPhone(e.target.value)}
                  disabled={phoneStatus === "NO_PHONE"}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white disabled:opacity-40"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Caretaker Phone *
                </label>
                <input
                  required
                  value={caretakerPhone}
                  onChange={(e) => setCaretakerPhone(e.target.value)}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Health Worker (ASHA/ANM) *
                </label>
                <input
                  required
                  value={healthWorkerPhone}
                  onChange={(e) => setHealthWorkerPhone(e.target.value)}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
                />
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-slate-300">
                  Medicines &amp; Timings
                </label>
                <button
                  type="button"
                  onClick={() =>
                    setMedicines((prev) => [
                      ...prev,
                      { name: "", timing: "Morning" },
                    ])
                  }
                  className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-400 hover:text-emerald-300 cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" /> Add Medicine
                </button>
              </div>
              <div className="space-y-2">
                {medicines.map((m, idx) => (
                  <div key={idx} className="flex gap-2">
                    <input
                      value={m.name}
                      onChange={(e) =>
                        setMedicines((prev) =>
                          prev.map((item, i) =>
                            i === idx ? { ...item, name: e.target.value } : item
                          )
                        )
                      }
                      placeholder="Medicine name"
                      className="flex-1 rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
                    />
                    <input
                      value={m.timing}
                      onChange={(e) =>
                        setMedicines((prev) =>
                          prev.map((item, i) =>
                            i === idx
                              ? { ...item, timing: e.target.value }
                              : item
                          )
                        )
                      }
                      placeholder="Timing"
                      className="flex-1 rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
                    />
                    {medicines.length > 1 && (
                      <button
                        type="button"
                        onClick={() =>
                          setMedicines((prev) =>
                            prev.filter((_, i) => i !== idx)
                          )
                        }
                        className="rounded-xl border border-slate-700 px-2.5 text-slate-400 hover:text-rose-400 cursor-pointer"
                        aria-label="Remove medicine"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <button
              type="submit"
              disabled={loading || !patientName.trim()}
              className="w-full sm:w-auto rounded-xl bg-emerald-600 hover:bg-emerald-500 px-6 py-3 text-sm font-bold text-white cursor-pointer disabled:opacity-50"
            >
              {loading
                ? "Enrolling & Dispatching..."
                : "Save Hospital Record & Start Automated Check-In"}
            </button>
          </form>
        </section>
      </main>
    </div>
  );
}
