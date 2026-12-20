"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Loader2, Plus, Trash2 } from "lucide-react";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import {
  getEligibleSchemes,
  mapTrackToClinicalNeed,
  type IncomeCategory,
} from "@/data/sanjeevani";
import type { ConditionTrack, PatientRecord, PhoneStatus } from "@/lib/types";

interface HospitalEntryResponse {
  ok: boolean;
  patient: PatientRecord;
  dispatch: {
    mode: "NO_PHONE_ROUTED" | "VOICE_CALL_RINGING";
    callChannel?: string;
  };
}

const INTAKE_TEMPLATES = [
  {
    presetId: "preset_1_medicine",
    title: "Hypertension and diabetes elder",
    detail:
      "68-year-old resident in Mummidivaram with a keypad phone. Starts daily Telugu medicine confirmation.",
    actionLabel: "Load and dispatch",
  },
  {
    presetId: "preset_2_nophone",
    title: "Post-surgery discharge, no phone",
    detail:
      "72-year-old resident in Amalapuram without a personal mobile. Routes straight to caretaker and ASHA worker.",
    actionLabel: "Load and route",
  },
  {
    presetId: "preset_3_cancer",
    title: "Post-chemotherapy cycle follow-up",
    detail:
      "54-year-old resident in Kakinada Rural. Screens for fever or chills with two-step helpline transfer.",
    actionLabel: "Load and dispatch",
  },
] as const;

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
    "Hypertension and diabetes follow-up"
  );
  const [incomeCategory, setIncomeCategory] =
    useState<IncomeCategory>("BPL_RICE_CARD");
  const [phoneStatus, setPhoneStatus] = useState<PhoneStatus>("HAS_PHONE");
  const [patientPhone, setPatientPhone] = useState("+919848011223");
  const [caretakerPhone, setCaretakerPhone] = useState("+919848044556");
  const [healthWorkerPhone, setHealthWorkerPhone] = useState("+919440177889");
  const [medicines, setMedicines] = useState([
    { name: "Metformin 500mg", timing: "Morning and night after meals" },
    { name: "Amlodipine 5mg", timing: "Morning after breakfast" },
  ]);

  const matchingSchemes = useMemo(() => {
    const numericAge = Number(age) || 65;
    return getEligibleSchemes({
      age: numericAge,
      income: incomeCategory,
      need: mapTrackToClinicalNeed(conditionTrack),
    }).slice(0, 4);
  }, [age, conditionTrack, incomeCategory]);

  async function triggerTemplate(presetId: string) {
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
        throw new Error(data.error || "Could not create intake record.");
      }
      setResult(data as HospitalEntryResponse);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not create intake record."
      );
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
          medicines: medicines
            .filter((m) => m.name.trim().length > 0)
            .map((m) => ({
              name: m.name.trim(),
              timing: m.timing.trim() || "As prescribed",
            })),
          phone_status: phoneStatus,
          patient_phone: phoneStatus === "HAS_PHONE" ? patientPhone : undefined,
          caretaker_phone: caretakerPhone,
          health_worker_phone: healthWorkerPhone,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Could not enroll patient.");
      }
      setResult(data as HospitalEntryResponse);
      setPatientName("");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not enroll patient."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-[100svh] clinical-aura text-[var(--ink)] flex flex-col">
      <SiteHeader active="hospital" />

      <main className="flex-1 w-full max-w-[1320px] mx-auto px-6 sm:px-10 lg:px-12 pt-10 pb-16 space-y-10">
        <div className="max-w-[58ch] space-y-3">
          <h1 className="text-[clamp(2.2rem,4vw,3.5rem)] leading-[1.02] tracking-[-0.03em] font-semibold">
            Sanjeevani CareX intake demo
          </h1>
          <p className="text-[1.0625rem] leading-[1.58] text-[var(--muted)]">
            This downstream demo simulates a discharge record uploaded from
            Sanjeevani CareX. Saving a record immediately starts automated
            Telugu voice follow-up across chronic recovery, elderly pills, or
            side effects — or routes no-phone patients to their caretaker and
            ASHA worker.
          </p>
        </div>

        {error && (
          <div
            role="alert"
            className="rounded-2xl bg-[var(--crit-bg)] text-[var(--crit-ink)] px-5 py-4 text-[0.9375rem] font-semibold"
          >
            {error}
          </div>
        )}

        {result && (
          <section className="tab-swap rounded-3xl bg-[var(--ok-bg)] text-[var(--ok-ink)] p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6 border border-[#b9dfc7]">
            <div className="space-y-1.5">
              <p className="text-[1.125rem] font-semibold">
                {result.dispatch.mode === "VOICE_CALL_RINGING"
                  ? "Record saved and Telugu check-in call is ringing."
                  : "Record saved and follow-up routed to caretaker and ASHA worker."}
              </p>
              <p className="text-[0.9375rem] tabular-nums">
                {result.patient.patient_name}, {result.patient.age} years,{" "}
                {result.patient.village_area}. Scheduled follow-up days:{" "}
                {result.patient.checkin_schedule_days.join(", ")}.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-4 shrink-0">
              {result.dispatch.mode === "VOICE_CALL_RINGING" ? (
                <Link href="/keypad" className="ui-btn ui-btn-primary">
                  Open voice line
                </Link>
              ) : (
                <Link href="/central" className="ui-btn ui-btn-primary">
                  Confirm handoff
                </Link>
              )}
              <Link
                href="/central"
                className="nav-link text-[0.9375rem] font-semibold text-[var(--ok-ink)]"
                style={{ textDecorationColor: "currentColor" }}
              >
                View care queue
              </Link>
            </div>
          </section>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Left asymmetric column: Discharge form */}
          <section className="lg:col-span-8 fluid-panel p-6 sm:p-10 space-y-8">
            <h2 className="text-[1.5rem] font-semibold tracking-[-0.02em]">
              Enter patient record
            </h2>

            <form
              onSubmit={(e) => void handleFormSubmit(e)}
              className="space-y-6"
            >
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-5">
                <div className="sm:col-span-6">
                  <label
                    htmlFor="patient-name"
                    className="block text-[0.9375rem] font-semibold mb-1.5"
                  >
                    Patient name
                  </label>
                  <input
                    id="patient-name"
                    required
                    value={patientName}
                    onChange={(e) => setPatientName(e.target.value)}
                    placeholder="Smt. Lakshmi Narayana"
                    className="ui-field"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label
                    htmlFor="patient-age"
                    className="block text-[0.9375rem] font-semibold mb-1.5"
                  >
                    Age
                  </label>
                  <input
                    id="patient-age"
                    required
                    type="number"
                    min={1}
                    max={120}
                    value={age}
                    onChange={(e) => setAge(e.target.value)}
                    className="ui-field tabular-nums"
                  />
                </div>
                <div className="sm:col-span-4">
                  <label
                    htmlFor="village-area"
                    className="block text-[0.9375rem] font-semibold mb-1.5"
                  >
                    Village or mandal
                  </label>
                  <input
                    id="village-area"
                    required
                    value={villageArea}
                    onChange={(e) => setVillageArea(e.target.value)}
                    className="ui-field"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label
                    htmlFor="condition-track"
                    className="block text-[0.9375rem] font-semibold mb-1.5"
                  >
                    Follow-up track
                  </label>
                  <select
                    id="condition-track"
                    value={conditionTrack}
                    onChange={(e) =>
                      setConditionTrack(e.target.value as ConditionTrack)
                    }
                    className="ui-field"
                  >
                    <option value="DAILY_MEDICINE">
                      Daily medicine adherence (BP, diabetes)
                    </option>
                    <option value="POST_DISCHARGE">
                      Post-discharge recovery and side effects
                    </option>
                    <option value="LONG_TERM_CANCER">
                      Long-term oncology and post-chemo care
                    </option>
                  </select>
                </div>
                <div>
                  <label
                    htmlFor="income-category"
                    className="block text-[0.9375rem] font-semibold mb-1.5"
                  >
                    Household card category
                  </label>
                  <select
                    id="income-category"
                    value={incomeCategory}
                    onChange={(e) =>
                      setIncomeCategory(e.target.value as IncomeCategory)
                    }
                    className="ui-field"
                  >
                    <option value="BPL_RICE_CARD">
                      White / Rice Card (up to ₹5L)
                    </option>
                    <option value="APL">Above Poverty Line (APL)</option>
                    <option value="GOVT_EMPLOYEE">Government employee</option>
                    <option value="JOURNALIST">Accredited journalist</option>
                  </select>
                </div>
              </div>

              <div>
                <label
                  htmlFor="diagnosis"
                  className="block text-[0.9375rem] font-semibold mb-1.5"
                >
                  Diagnosis or discharge note
                </label>
                <input
                  id="diagnosis"
                  required
                  value={diagnosis}
                  onChange={(e) => setDiagnosis(e.target.value)}
                  className="ui-field"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label
                    htmlFor="phone-status"
                    className="block text-[0.9375rem] font-semibold mb-1.5"
                  >
                    Patient phone availability
                  </label>
                  <select
                    id="phone-status"
                    value={phoneStatus}
                    onChange={(e) =>
                      setPhoneStatus(e.target.value as PhoneStatus)
                    }
                    className="ui-field"
                  >
                    <option value="HAS_PHONE">
                      Has personal keypad or mobile phone
                    </option>
                    <option value="NO_PHONE">
                      No personal phone (route to caretaker and ASHA)
                    </option>
                  </select>
                </div>
                <div>
                  <label
                    htmlFor="patient-phone"
                    className="block text-[0.9375rem] font-semibold mb-1.5"
                  >
                    Patient phone number
                  </label>
                  <input
                    id="patient-phone"
                    type="tel"
                    value={patientPhone}
                    onChange={(e) => setPatientPhone(e.target.value)}
                    disabled={phoneStatus === "NO_PHONE"}
                    placeholder="+919848011223"
                    className="ui-field tabular-nums"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label
                    htmlFor="caretaker-phone"
                    className="block text-[0.9375rem] font-semibold mb-1.5"
                  >
                    Family caretaker phone
                  </label>
                  <input
                    id="caretaker-phone"
                    type="tel"
                    required
                    value={caretakerPhone}
                    onChange={(e) => setCaretakerPhone(e.target.value)}
                    className="ui-field tabular-nums"
                  />
                </div>
                <div>
                  <label
                    htmlFor="worker-phone"
                    className="block text-[0.9375rem] font-semibold mb-1.5"
                  >
                    ASHA or ANM worker phone
                  </label>
                  <input
                    id="worker-phone"
                    type="tel"
                    required
                    value={healthWorkerPhone}
                    onChange={(e) => setHealthWorkerPhone(e.target.value)}
                    className="ui-field tabular-nums"
                  />
                </div>
              </div>

              <div className="space-y-3 pt-1">
                <div className="flex items-center justify-between gap-3">
                  <span className="text-[0.9375rem] font-semibold">
                    Prescribed medicines and timings
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setMedicines((prev) => [
                        ...prev,
                        { name: "", timing: "Morning" },
                      ])
                    }
                    className="inline-flex items-center gap-1.5 text-[0.9rem] font-semibold text-[var(--ink)] nav-link cursor-pointer"
                    style={{ textDecorationColor: "currentColor" }}
                  >
                    <Plus className="h-4 w-4" aria-hidden="true" />
                    Add medicine
                  </button>
                </div>

                <div className="space-y-2.5">
                  {medicines.map((m, idx) => (
                    <div key={idx} className="flex gap-2.5">
                      <input
                        value={m.name}
                        onChange={(e) =>
                          setMedicines((prev) =>
                            prev.map((item, i) =>
                              i === idx
                                ? { ...item, name: e.target.value }
                                : item
                            )
                          )
                        }
                        aria-label={`Medicine ${idx + 1} name`}
                        placeholder="Medicine name"
                        className="ui-field flex-1"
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
                        aria-label={`Medicine ${idx + 1} timing`}
                        placeholder="Dosage timing"
                        className="ui-field flex-1"
                      />
                      {medicines.length > 1 && (
                        <button
                          type="button"
                          onClick={() =>
                            setMedicines((prev) =>
                              prev.filter((_, i) => i !== idx)
                            )
                          }
                          aria-label={`Remove medicine ${idx + 1}`}
                          className="ui-btn ui-btn-subtle px-3"
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={loading || !patientName.trim()}
                  className="ui-btn ui-btn-primary px-7 h-12"
                >
                  {loading && (
                    <Loader2
                      className="h-4 w-4 animate-spin"
                      aria-hidden="true"
                    />
                  )}
                  {loading
                    ? "Enrolling and dispatching"
                    : "Save record and start check-in"}
                </button>
              </div>
            </form>
          </section>

          {/* Right asymmetric column: Quick templates + live Sanjeevani scheme preview */}
          <aside className="lg:col-span-4 space-y-10">
            <section className="space-y-5">
              <div className="space-y-1">
                <h2 className="text-[1.25rem] font-semibold tracking-[-0.015em]">
                  Sample intake records
                </h2>
                <p className="text-[0.9rem] text-[var(--muted)]">
                  Load a realistic discharge case to test voice calls or
                  no-phone routing in one step.
                </p>
              </div>

              <div className="space-y-3">
                {INTAKE_TEMPLATES.map((tpl) => (
                  <button
                    key={tpl.presetId}
                    type="button"
                    disabled={loading}
                    onClick={() => void triggerTemplate(tpl.presetId)}
                    className="w-full text-left fluid-card fluid-card-hover p-5 space-y-2 cursor-pointer disabled:opacity-50"
                  >
                    <div className="text-[1rem] font-semibold text-[var(--ink)]">
                      {tpl.title}
                    </div>
                    <p className="text-[0.875rem] leading-[1.45] text-[var(--muted)]">
                      {tpl.detail}
                    </p>
                    <div className="text-[0.875rem] font-semibold underline underline-offset-4 pt-1">
                      {tpl.actionLabel}
                    </div>
                  </button>
                ))}
              </div>
            </section>

            {/* Live deterministic Sanjeevani Benefit-Stacker Preview */}
            <section className="clinical-dark-aura text-[var(--field-1-ink)] rounded-3xl p-6 space-y-4">
              <div className="space-y-1">
                <h2 className="text-[1.2rem] font-semibold tracking-[-0.015em]">
                  Matching AP schemes
                </h2>
                <p className="text-[0.875rem] opacity-85">
                  Preview based on the age, card category, and track selected in
                  the form.
                </p>
              </div>

              <ul className="space-y-3.5 text-[0.9rem] leading-[1.45]">
                {matchingSchemes.map((scheme) => (
                  <li key={scheme.id} className="space-y-0.5">
                    <div className="font-semibold flex items-baseline justify-between gap-2">
                      <span>{scheme.name}</span>
                      <span className="tabular-nums opacity-85 shrink-0">
                        {scheme.helpline}
                      </span>
                    </div>
                    <p className="text-[0.8125rem] opacity-85">
                      {scheme.benefit}
                    </p>
                  </li>
                ))}
              </ul>

              <div className="pt-2">
                <Link
                  href="/sanjeevani#benefit-stacker"
                  className="nav-link text-[0.9rem] font-semibold"
                  style={{ textDecorationColor: "currentColor" }}
                >
                  Open full scheme directory
                </Link>
              </div>
            </section>
          </aside>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
