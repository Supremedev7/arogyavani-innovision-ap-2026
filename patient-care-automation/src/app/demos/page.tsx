"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import {
  Activity,
  Bot,
  CalendarCheck,
  CheckCircle2,
  Loader2,
  Phone,
  Pill,
  ShieldAlert,
} from "lucide-react";
import {
  AndroidPhoneFrame,
  type AndroidPhoneConfig,
} from "@/components/phones/AndroidPhoneFrame";
import { ElderKeypadPhone } from "@/components/phones/ElderKeypadPhone";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import type {
  CentralState,
  ExtractedMedication,
  SupportedLanguage,
  TriageLevel,
  VoiceIntakeRecord,
} from "@/lib/types";

type DemoTab = "elder" | "chronic" | "routine" | "agent";

const TABS: Array<{
  id: DemoTab;
  title: string;
  subtitle: string;
  icon: typeof Phone;
}> = [
  {
    id: "elder",
    title: "Elder Keypad",
    subtitle: "2G buttons · Daily meds",
    icon: Phone,
  },
  {
    id: "chronic",
    title: "Chronic / Surgery",
    subtitle: "Voice · Symptoms & meds",
    icon: Activity,
  },
  {
    id: "routine",
    title: "45-Day Check",
    subtitle: "Routine wellness voice",
    icon: CalendarCheck,
  },
  {
    id: "agent",
    title: "Call AI Agent",
    subtitle: "Home → Dialer → Gemini",
    icon: Bot,
  },
];

const ROUTINE_CONFIG: AndroidPhoneConfig = {
  scenario: "ROUTINE_45DAY",
  deviceLabel: "Smartphone — 45-Day Preventive Health Check",
  initialScreen: "incoming",
  allowMicRecording: false,
  openingAudioKey: "routine_45day",
  callerName: "ArogyaVani Wellness",
  callerSubtitle: "45-Day Healthy Check-In (No Hospital Visit)",
  callerNumber: "104",
  patientName: "Smt. Lakshmi Priya",
  age: 34,
  villageArea: "Mummidivaram",
  diagnosis: "Healthy Citizen — Routine 45-Day Wellness Check",
  prescribedMeds: "None (healthy preventive check)",
  openingLines: {
    te: "నమస్కారం! ఇది మీ 45 రోజుల సాధారణ ఆరోగ్య పలకరింపు కాల్. గత కొద్ది వారాల్లో మీరు ఎలా ఉన్నారు? మీ నిద్ర, శక్తి బాగున్నాయా? ఏదైనా చిన్నపాటి తలనొప్పి, దగ్గు, నీరసం లేదా ఇతర ఆరోగ్య సమస్యలు అనిపిస్తే దయచేసి చెప్పండి.",
    hi: "नमस्ते! यह आपकी 45 दिनों की सामान्य स्वास्थ्य बातचीत कॉल है। पिछले कुछ हफ्तों से आप कैसा महसूस कर रहे हैं? नींद और ऊर्जा ठीक है न? अगर कोई छोटी-मोटी परेशानी, जैसे हल्का सिरदर्द, खांसी या थकान हो, तो बेझिझक बताएँ।",
    en: "Hello! This is your friendly 45-day routine wellness check-in. You haven't needed a hospital visit, so we're just checking in on how you feel overall. Are your energy and sleep good, or have you noticed any small health issues like a mild cough, headache, or fatigue?",
  },
  sampleUtterances: {
    te: [
      "నేను చాలా ఆరోగ్యంగా ఉన్నాను, నిద్ర మరియు శక్తి బాగున్నాయి",
      "గత కొన్ని రోజులుగా కొంచెం తలనొప్పి మరియు జలుబు ఉంది",
      "కొద్దిగా అలసటగా అనిపిస్తోంది, వేరే సమస్య లేదు",
    ],
    hi: [
      "मैं बिल्कुल ठीक हूँ, नींद और ऊर्जा अच्छी है",
      "पिछले कुछ दिनों से हल्का सिरदर्द और जुकाम है",
      "थोड़ी थकान लग रही है, बाकी सब ठीक है",
    ],
    en: [
      "Feeling great overall, good sleep and energy, no health issues",
      "Mild headache and slight seasonal cold for two days",
      "A little tired after work lately, nothing serious",
    ],
  },
};

const AGENT_CONFIG: AndroidPhoneConfig = {
  scenario: "AI_HELPLINE_AGENT",
  deviceLabel: "Smartphone — Dial Live Gemini AI Health Agent",
  initialScreen: "home1",
  showOsScreens: true,
  allowMicRecording: true,
  openingAudioKey: "ai_agent_greeting",
  callerName: "ArogyaVani AI",
  callerSubtitle: "24×7 Live Gemini Health Agent",
  callerNumber: "155337",
  patientName: "Sri Subba Rao",
  age: 64,
  villageArea: "Amalapuram",
  diagnosis: "Post-Chemotherapy Cycle 2 & Hypertension",
  prescribedMeds: "Ondansetron 4mg, Amlodipine 5mg, Pantoprazole 40mg",
  openingLines: {
    te: "నమస్కారం! నేను ఆరోగ్యవాణి AI నర్స్ అసిస్టెంట్‌ని. ఈ రోజు మీకు ఎలా అనిపిస్తోంది? ఏదైనా లక్షణాలు లేదా మందుల గురించి నేరుగా మాట్లాడి చెప్పండి.",
    hi: "नमस्ते! मैं आरोग्यवाणी की AI हेल्थ असिस्टेंट हूँ। आज आपकी तबीयत कैसी है? कोई भी लक्षण या दवा से जुड़ा सवाल हो, सीधे बोलकर बताएँ।",
    en: "Hello! I am the ArogyaVani AI health assistant. How are you feeling today? Go ahead and speak naturally about any symptoms, side effects, or questions.",
  },
  sampleUtterances: {
    te: [
      "కీమో తర్వాత కొంచెం వాంతి వచ్చినట్లు ఉంది",
      "నాకు చలి జ్వరం ఉంది",
      "ఈ రోజు ఉదయం ఆమ్లోడిపిన్ వేసుకున్నాను",
    ],
    hi: [
      "कीमो के बाद हल्की उल्टी और कमज़ोरी है",
      "मुझे ठंड लगकर तेज़ बुखार आ रहा है",
      "मैंने सुबह की दवा ले ली, हल्का चक्कर है",
    ],
    en: [
      "I took Ondansetron but still have mild nausea and fatigue",
      "High fever with chills since last night",
      "Missed my morning Amlodipine and feeling dizzy",
    ],
  },
};

function triageBadgeClass(triage: TriageLevel): string {
  if (triage === "CRITICAL")
    return "bg-[var(--crit-bg)] text-[var(--crit-ink)]";
  if (triage === "MILD_ISSUE")
    return "bg-[var(--warn-bg)] text-[var(--warn-ink)]";
  return "bg-[var(--ok-bg)] text-[var(--ok-ink)]";
}

function medBadgeClass(status: ExtractedMedication["status"]): string {
  if (status === "TAKEN" || status === "NONE") {
    return "bg-[var(--ok-bg)] text-[var(--ok-ink)]";
  }
  if (status === "SIDE_EFFECT" || status === "MISSED") {
    return "bg-[var(--crit-bg)] text-[var(--crit-ink)]";
  }
  return "bg-[var(--warn-bg)] text-[var(--warn-ink)]";
}

export default function CallsDemoPage() {
  const [activeTab, setActiveTab] = useState<DemoTab>("agent");

  // Prefilled intake form state — ELDER KEYPAD ONLY
  const [elderName, setElderName] = useState("Smt. Satyavati Devi");
  const [elderAge, setElderAge] = useState("68");
  const [elderVillage, setElderVillage] = useState("Mummidivaram");
  const [elderPhone, setElderPhone] = useState("+919848011223");
  const [elderDiagnosis, setElderDiagnosis] = useState(
    "Hypertension & Type 2 Diabetes"
  );
  const [elderMeds, setElderMeds] = useState(
    "Amlodipine 5mg (AM), Metformin 500mg (AM/PM)"
  );
  const [elderSaving, setElderSaving] = useState(false);
  const [elderSavedNote, setElderSavedNote] = useState<string | null>(null);
  const [elderRingCount, setElderRingCount] = useState(0);
  const [elderOutcome, setElderOutcome] = useState<{
    lang: SupportedLanguage;
    outcome: string;
  } | null>(null);

  // Prefilled intake form state — CHRONIC / SURGERY ONLY
  const [chronicName, setChronicName] = useState("Sri Venkata Ramana");
  const [chronicAge, setChronicAge] = useState("59");
  const [chronicVillage, setChronicVillage] = useState("Kakinada Rural");
  const [chronicPhone, setChronicPhone] = useState("+919701233445");
  const [chronicDiagnosis, setChronicDiagnosis] = useState(
    "Post-Hernia Surgery (Day 5) & Diabetes"
  );
  const [chronicMeds, setChronicMeds] = useState(
    "Amoxicillin 625mg, Paracetamol 650mg, Metformin 500mg"
  );
  const [chronicSaving, setChronicSaving] = useState(false);
  const [chronicSavedNote, setChronicSavedNote] = useState<string | null>(null);

  const [latestExtraction, setLatestExtraction] = useState<{
    transcript: string;
    agentReply: string;
    symptoms: string[];
    medications: ExtractedMedication[];
    triage: TriageLevel;
    summary: string;
    recommendedAction: string;
    usedAi: boolean;
  } | null>(null);
  const [syncedIntakes, setSyncedIntakes] = useState<VoiceIntakeRecord[]>([]);

  const fetchSynced = useCallback(async () => {
    try {
      const res = await fetch("/api/state", { cache: "no-store" });
      if (!res.ok) return;
      const data = (await res.json()) as CentralState;
      setSyncedIntakes(data.voiceIntakes ?? []);
    } catch {
      // Ignore transient poll errors
    }
  }, []);

  useEffect(() => {
    const t0 = setTimeout(() => void fetchSynced(), 0);
    const interval = setInterval(() => void fetchSynced(), 2500);
    return () => {
      clearTimeout(t0);
      clearInterval(interval);
    };
  }, [fetchSynced]);

  async function saveElderIntakeAndRing(e: React.FormEvent) {
    e.preventDefault();
    setElderSaving(true);
    setElderSavedNote(null);
    try {
      const medsList = elderMeds
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean)
        .map((name) => ({ name, timing: "Daily prescribed" }));
      const res = await fetch("/api/hospital-entry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          patient_name: elderName.trim() || "Elder Patient",
          age: Number(elderAge) || 68,
          village_area: elderVillage.trim() || "Mummidivaram",
          condition_track: "DAILY_MEDICINE",
          diagnosis: elderDiagnosis.trim() || "Daily medication follow-up",
          medicines: medsList,
          phone_status: "HAS_PHONE",
          patient_phone: elderPhone.trim() || "+919848011223",
        }),
      });
      if (!res.ok) throw new Error("Could not enroll patient.");
      setElderSavedNote("Enrolled & ringing 2G handset.");
      setElderRingCount((c) => c + 1);
    } catch (err) {
      setElderSavedNote(
        err instanceof Error ? err.message : "Could not enroll patient."
      );
    } finally {
      setElderSaving(false);
    }
  }

  async function saveChronicIntake(e: React.FormEvent) {
    e.preventDefault();
    setChronicSaving(true);
    setChronicSavedNote(null);
    try {
      const medsList = chronicMeds
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean)
        .map((name) => ({ name, timing: "Post-discharge schedule" }));
      const res = await fetch("/api/hospital-entry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          patient_name: chronicName.trim() || "Chronic Patient",
          age: Number(chronicAge) || 59,
          village_area: chronicVillage.trim() || "Kakinada Rural",
          condition_track: "POST_DISCHARGE",
          diagnosis: chronicDiagnosis.trim() || "Post-surgery recovery",
          medicines: medsList,
          phone_status: "HAS_PHONE",
          patient_phone: chronicPhone.trim() || "+919701233445",
        }),
      });
      if (!res.ok) throw new Error("Could not save chronic intake.");
      setChronicSavedNote("Saved to Operations Desk. Ready to answer call.");
    } catch (err) {
      setChronicSavedNote(
        err instanceof Error ? err.message : "Could not save intake."
      );
    } finally {
      setChronicSaving(false);
    }
  }

  const chronicConfig: AndroidPhoneConfig = {
    scenario: "CHRONIC_RECOVERY",
    deviceLabel: "Smartphone — Chronic & Post-Surgery Recovery",
    initialScreen: "incoming",
    allowMicRecording: false,
    openingAudioKey: "post_discharge",
    callerName: "ArogyaVani Recovery",
    callerSubtitle: "Post-Surgery & Chronic Voice Check",
    callerNumber: "155337",
    patientName: chronicName.trim() || "Sri Venkata Ramana",
    age: Number(chronicAge) || 59,
    villageArea: chronicVillage.trim() || "Kakinada Rural",
    diagnosis: chronicDiagnosis.trim(),
    prescribedMeds: chronicMeds.trim(),
    openingLines: {
      te: "నమస్కారం! ఆపరేషన్ తర్వాత మీ ఆరోగ్యం ఎలా ఉంది? మీ లక్షణాలు లేదా మందుల వివరాలు చెప్పండి.",
      hi: "नमस्ते! सर्जरी और घर आने के बाद अब आपकी तबीयत कैसी है? लक्षण और दवाइयों के बारे में बताएँ।",
      en: "Hello! How is your recovery after discharge? Tell me about any symptoms or medicines you took today.",
    },
    sampleUtterances: {
      te: [
        "నేను మందులు వేసుకున్నాను, కానీ కొంచెం నీరసంగా ఉంది",
        "కుట్ల దగ్గర చీము మరియు జ్వరం ఉంది",
        "జ్వరం లేదు, అంతా బాగుంది",
      ],
      hi: [
        "मैंने सुबह की दवा ले ली है, हल्की थकान है",
        "टांकों में सूजन और तेज़ बुखार है",
        "बुखार नहीं है, मैं ठीक हूँ",
      ],
      en: [
        "Took Paracetamol and Metformin, feeling mild fatigue",
        "Forgot Amoxicillin and have high fever with wound pus",
        "Feeling fine, no fever or pain, took all medicines",
      ],
    },
  };

  const activeAndroidConfig =
    activeTab === "chronic"
      ? chronicConfig
      : activeTab === "routine"
        ? ROUTINE_CONFIG
        : AGENT_CONFIG;

  return (
    <div className="min-h-[100svh] clinical-aura text-[var(--ink)] flex flex-col">
      <SiteHeader active="demos" />

      <main className="flex-1 w-full max-w-[1280px] mx-auto px-6 sm:px-10 lg:px-12 pt-8 pb-16 space-y-8">
        {/* Clean concise header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-1.5">
            <h1 className="text-[clamp(2rem,3.6vw,3rem)] leading-[1.04] tracking-[-0.03em] font-semibold">
              Calls Demo
            </h1>
            <p className="text-[1rem] text-[var(--muted)]">
              Operate all four realistic phone workflows. Voice calls extract
              symptoms &amp; medicines live to Operations.
            </p>
          </div>
          <Link href="/central" className="ui-btn ui-btn-subtle shrink-0">
            View Operations
          </Link>
        </div>

        {/* Clean 4-tab bar */}
        <nav
          aria-label="Call demo tabs"
          className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 bg-white/75 backdrop-blur-md p-1.5 rounded-3xl border border-[var(--hairline)]"
        >
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const selected = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setActiveTab(tab.id);
                  setLatestExtraction(null);
                }}
                className={`text-left rounded-2xl px-4 py-3 flex items-center gap-3 transition-all cursor-pointer ${
                  selected
                    ? "bg-[var(--ink)] text-white shadow-sm"
                    : "text-[var(--ink)] hover:bg-[var(--surface-tint)]"
                }`}
              >
                <Icon
                  className={`h-4 w-4 shrink-0 ${
                    selected ? "text-teal-300" : "text-[var(--accent)]"
                  }`}
                />
                <div className="min-w-0">
                  <div className="font-semibold text-[0.9rem] leading-tight truncate">
                    {tab.title}
                  </div>
                  <div
                    className={`text-[0.74rem] truncate mt-0.5 ${
                      selected ? "text-teal-100/80" : "text-[var(--muted)]"
                    }`}
                  >
                    {tab.subtitle}
                  </div>
                </div>
              </button>
            );
          })}
        </nav>

        {/* Stage */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left: Clean Phone Hardware Stage */}
          <section className="lg:col-span-5 flex flex-col items-center py-2">
            {activeTab === "elder" ? (
              <ElderKeypadPhone
                key={elderRingCount}
                patientName={elderName}
                initialRinging={elderRingCount > 0}
                onOutcome={(info) => setElderOutcome(info)}
              />
            ) : (
              <AndroidPhoneFrame
                key={activeTab}
                config={activeAndroidConfig}
                defaultLanguage="en"
                onResult={(res) => {
                  setLatestExtraction(res);
                  if (res.savedRecord) {
                    void fetchSynced();
                  }
                }}
              />
            )}
          </section>

          {/* Right: Prefilled Intake (ONLY Elder & Chronic) + Live Outcome/Extraction */}
          <aside className="lg:col-span-7 space-y-6">
            {/* Prefilled Patient Intake Form — ONLY on Elder Keypad */}
            {activeTab === "elder" && (
              <form
                onSubmit={(e) => void saveElderIntakeAndRing(e)}
                className="fluid-card p-6 sm:p-7 space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="text-[1.2rem] font-semibold tracking-[-0.015em]">
                      Prefilled elder intake
                    </h2>
                    <p className="text-[0.82rem] text-[var(--muted)]">
                      Edit or submit directly to enroll &amp; ring the 2G phone.
                    </p>
                  </div>
                  <span className="rounded-full bg-[var(--surface-tint)] px-3 py-1 text-[0.72rem] font-semibold text-[var(--ink)]">
                    Daily Medicine
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <label className="sm:col-span-2 block text-[0.78rem] font-semibold">
                    Patient name
                    <input
                      value={elderName}
                      onChange={(e) => setElderName(e.target.value)}
                      className="ui-field mt-1 py-2 text-[0.88rem]"
                    />
                  </label>
                  <label className="block text-[0.78rem] font-semibold">
                    Age
                    <input
                      type="number"
                      value={elderAge}
                      onChange={(e) => setElderAge(e.target.value)}
                      className="ui-field mt-1 py-2 text-[0.88rem] tabular-nums"
                    />
                  </label>
                  <label className="block text-[0.78rem] font-semibold">
                    Village
                    <input
                      value={elderVillage}
                      onChange={(e) => setElderVillage(e.target.value)}
                      className="ui-field mt-1 py-2 text-[0.88rem]"
                    />
                  </label>
                  <label className="sm:col-span-2 block text-[0.78rem] font-semibold">
                    Phone number
                    <input
                      value={elderPhone}
                      onChange={(e) => setElderPhone(e.target.value)}
                      className="ui-field mt-1 py-2 text-[0.88rem] tabular-nums"
                    />
                  </label>
                  <label className="sm:col-span-3 block text-[0.78rem] font-semibold">
                    Condition / Diagnosis
                    <input
                      value={elderDiagnosis}
                      onChange={(e) => setElderDiagnosis(e.target.value)}
                      className="ui-field mt-1 py-2 text-[0.88rem]"
                    />
                  </label>
                  <label className="sm:col-span-3 block text-[0.78rem] font-semibold">
                    Medicines
                    <input
                      value={elderMeds}
                      onChange={(e) => setElderMeds(e.target.value)}
                      className="ui-field mt-1 py-2 text-[0.88rem]"
                    />
                  </label>
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <button
                    type="submit"
                    disabled={elderSaving}
                    className="ui-btn ui-btn-primary"
                  >
                    {elderSaving && (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    )}
                    Enroll &amp; Ring Handset
                  </button>
                  {elderSavedNote && (
                    <span className="text-[0.82rem] font-medium text-[var(--ok-ink)]">
                      {elderSavedNote}
                    </span>
                  )}
                </div>
              </form>
            )}

            {/* Prefilled Patient Intake Form — ONLY on Chronic / Surgery */}
            {activeTab === "chronic" && (
              <form
                onSubmit={(e) => void saveChronicIntake(e)}
                className="fluid-card p-6 sm:p-7 space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="text-[1.2rem] font-semibold tracking-[-0.015em]">
                      Prefilled chronic / discharge intake
                    </h2>
                    <p className="text-[0.82rem] text-[var(--muted)]">
                      Feeds live into the phone call and Gemini symptom
                      extraction.
                    </p>
                  </div>
                  <span className="rounded-full bg-[var(--surface-tint)] px-3 py-1 text-[0.72rem] font-semibold text-[var(--ink)]">
                    Post-Discharge
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <label className="sm:col-span-2 block text-[0.78rem] font-semibold">
                    Patient name
                    <input
                      value={chronicName}
                      onChange={(e) => setChronicName(e.target.value)}
                      className="ui-field mt-1 py-2 text-[0.88rem]"
                    />
                  </label>
                  <label className="block text-[0.78rem] font-semibold">
                    Age
                    <input
                      type="number"
                      value={chronicAge}
                      onChange={(e) => setChronicAge(e.target.value)}
                      className="ui-field mt-1 py-2 text-[0.88rem] tabular-nums"
                    />
                  </label>
                  <label className="block text-[0.78rem] font-semibold">
                    Village
                    <input
                      value={chronicVillage}
                      onChange={(e) => setChronicVillage(e.target.value)}
                      className="ui-field mt-1 py-2 text-[0.88rem]"
                    />
                  </label>
                  <label className="sm:col-span-2 block text-[0.78rem] font-semibold">
                    Phone number
                    <input
                      value={chronicPhone}
                      onChange={(e) => setChronicPhone(e.target.value)}
                      className="ui-field mt-1 py-2 text-[0.88rem] tabular-nums"
                    />
                  </label>
                  <label className="sm:col-span-3 block text-[0.78rem] font-semibold">
                    Diagnosis / Surgery
                    <input
                      value={chronicDiagnosis}
                      onChange={(e) => setChronicDiagnosis(e.target.value)}
                      className="ui-field mt-1 py-2 text-[0.88rem]"
                    />
                  </label>
                  <label className="sm:col-span-3 block text-[0.78rem] font-semibold">
                    Prescribed medicines
                    <input
                      value={chronicMeds}
                      onChange={(e) => setChronicMeds(e.target.value)}
                      className="ui-field mt-1 py-2 text-[0.88rem]"
                    />
                  </label>
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <button
                    type="submit"
                    disabled={chronicSaving}
                    className="ui-btn ui-btn-primary"
                  >
                    {chronicSaving && (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    )}
                    Save to Operations Desk
                  </button>
                  {chronicSavedNote && (
                    <span className="text-[0.82rem] font-medium text-[var(--ok-ink)]">
                      {chronicSavedNote}
                    </span>
                  )}
                </div>
              </form>
            )}

            {/* Outcome / Live Gemini Extraction Card */}
            <section className="fluid-card p-6 sm:p-7 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-[1.2rem] font-semibold tracking-[-0.015em]">
                  {activeTab === "elder"
                    ? "Call outcome"
                    : "Live Gemini extraction"}
                </h2>
                {latestExtraction && activeTab !== "elder" && (
                  <span
                    className={`rounded-full px-3 py-1 text-[0.74rem] font-semibold ${triageBadgeClass(
                      latestExtraction.triage
                    )}`}
                  >
                    {latestExtraction.triage} ·{" "}
                    {latestExtraction.usedAi ? "Gemini AI" : "Fallback"}
                  </span>
                )}
              </div>

              {activeTab === "elder" ? (
                elderOutcome ? (
                  <div className="rounded-2xl bg-[var(--surface-tint)] p-4 flex items-start gap-2.5 text-[0.92rem]">
                    <CheckCircle2 className="h-5 w-5 text-[var(--ok-ink)] shrink-0 mt-0.5" />
                    <div>
                      <p className="font-semibold">
                        Language: {elderOutcome.lang.toUpperCase()}
                      </p>
                      <p className="text-[var(--muted)]">
                        {elderOutcome.outcome}
                      </p>
                    </div>
                  </div>
                ) : (
                  <p className="text-[0.9rem] text-[var(--muted)]">
                    Press <strong>Enroll &amp; Ring Handset</strong> (or the
                    green phone button), pick <strong>1</strong> Telugu,{" "}
                    <strong>2</strong> Hindi, or <strong>3</strong> English, and
                    reply with keys 1, 2, or 3.
                  </p>
                )
              ) : latestExtraction ? (
                <div className="space-y-3.5">
                  <div className="rounded-2xl bg-[var(--bg)] p-4 text-[0.9rem]">
                    <p className="text-[0.72rem] uppercase tracking-wider font-semibold text-[var(--muted)]">
                      Transcript
                    </p>
                    <p className="mt-1 font-medium">
                      &ldquo;{latestExtraction.transcript}&rdquo;
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div className="rounded-2xl border border-[var(--hairline)] p-4 space-y-2">
                      <p className="inline-flex items-center gap-1.5 text-[0.8rem] font-semibold">
                        <ShieldAlert className="h-4 w-4 text-[var(--accent)]" />
                        Symptoms
                      </p>
                      {latestExtraction.symptoms.length > 0 ? (
                        <div className="flex flex-wrap gap-1.5">
                          {latestExtraction.symptoms.map((s) => (
                            <span
                              key={s}
                              className="rounded-full bg-[var(--warn-bg)] text-[var(--warn-ink)] px-2.5 py-0.5 text-[0.78rem] font-semibold"
                            >
                              {s}
                            </span>
                          ))}
                        </div>
                      ) : (
                        <p className="text-[0.82rem] text-[var(--muted)]">
                          None reported
                        </p>
                      )}
                    </div>

                    <div className="rounded-2xl border border-[var(--hairline)] p-4 space-y-2">
                      <p className="inline-flex items-center gap-1.5 text-[0.8rem] font-semibold">
                        <Pill className="h-4 w-4 text-[var(--accent)]" />
                        Medications
                      </p>
                      {latestExtraction.medications.length > 0 ? (
                        <ul className="space-y-1.5 text-[0.82rem]">
                          {latestExtraction.medications.map((m, i) => (
                            <li
                              key={`${m.name}-${i}`}
                              className="flex items-center justify-between gap-2"
                            >
                              <span className="font-medium truncate">
                                {m.name}
                              </span>
                              <span
                                className={`rounded-full px-2 py-0.5 text-[0.7rem] font-semibold shrink-0 ${medBadgeClass(
                                  m.status
                                )}`}
                              >
                                {m.status}
                              </span>
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <p className="text-[0.82rem] text-[var(--muted)]">
                          No updates
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="rounded-2xl bg-[var(--surface-tint)] p-4 text-[0.88rem] space-y-1">
                    <p className="font-semibold">{latestExtraction.summary}</p>
                    <p className="text-[var(--muted)] text-[0.82rem]">
                      Next: {latestExtraction.recommendedAction}
                    </p>
                  </div>
                </div>
              ) : (
                <p className="text-[0.9rem] text-[var(--muted)]">
                  {activeTab === "agent"
                    ? "Unlock or tap the green Phone icon on the dock → dial 155337 or 104 → press Call → tap Record (direct live Gemini AI mic) or a sample phrase below the phone."
                    : "Tap Answer to hear the real studio WAV prompt → pick a quick reply or type the response below the phone (no mic recording needed) → press End to sync."}
                </p>
              )}
            </section>

            {/* Synced Intakes Feed */}
            {activeTab !== "elder" && (
              <section className="clinical-dark-aura text-[var(--field-1-ink)] rounded-3xl p-6 space-y-3.5">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-[1.12rem] font-semibold">
                    Synced to Operations ({syncedIntakes.length})
                  </h2>
                  <Link
                    href="/central"
                    className="text-[0.82rem] underline underline-offset-4 text-teal-200"
                  >
                    Open desk
                  </Link>
                </div>

                {syncedIntakes.length === 0 ? (
                  <p className="text-[0.85rem] text-teal-100/75">
                    Voice call extractions appear here automatically when you
                    end a call or report an urgent symptom.
                  </p>
                ) : (
                  <ul className="space-y-2.5">
                    {syncedIntakes.slice(0, 4).map((rec) => (
                      <li
                        key={rec.id}
                        className="rounded-2xl bg-white/10 border border-white/10 p-3.5 text-[0.84rem] space-y-1"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="font-semibold">
                            {rec.patient_name} ({rec.language.toUpperCase()})
                          </span>
                          <span
                            className={`rounded-full px-2 py-0.5 text-[0.68rem] font-semibold ${triageBadgeClass(
                              rec.triage
                            )}`}
                          >
                            {rec.triage}
                          </span>
                        </div>
                        <p className="text-teal-50/85">
                          Symptoms:{" "}
                          {rec.symptoms.length > 0
                            ? rec.symptoms.join(", ")
                            : "None"}
                        </p>
                        <p className="text-teal-50/80 text-[0.78rem]">
                          {rec.summary}
                        </p>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            )}
          </aside>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
