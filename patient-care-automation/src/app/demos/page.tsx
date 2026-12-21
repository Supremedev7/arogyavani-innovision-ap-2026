"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import {
  Activity,
  Bot,
  CalendarCheck,
  CheckCircle2,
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
    title: "1. Elder Keypad",
    subtitle: "2G buttons · Daily meds",
    icon: Phone,
  },
  {
    id: "chronic",
    title: "2. Chronic / Surgery",
    subtitle: "Voice → Symptoms & meds",
    icon: Activity,
  },
  {
    id: "routine",
    title: "3. 45-Day Health Check",
    subtitle: "Healthy citizen · Voice",
    icon: CalendarCheck,
  },
  {
    id: "agent",
    title: "4. Call AI Agent",
    subtitle: "Android dialer → Gemini",
    icon: Bot,
  },
];

const CHRONIC_CONFIG: AndroidPhoneConfig = {
  scenario: "CHRONIC_RECOVERY",
  deviceLabel: "Android Touch Phone — Chronic & Post-Surgery Recovery",
  initialScreen: "incoming",
  callerName: "ArogyaVani Recovery",
  callerSubtitle: "Post-Surgery & Chronic Care Voice Check",
  callerNumber: "155337",
  patientName: "Sri Venkata Ramana",
  age: 59,
  villageArea: "Kakinada Rural",
  diagnosis: "Post-Hernia Surgery (Day 5) & Type 2 Diabetes",
  prescribedMeds: "Amoxicillin 625mg, Paracetamol 650mg, Metformin 500mg",
  openingLines: {
    te: "నమస్కారం! ఆపరేషన్ తర్వాత మీ ఆరోగ్యం ఎలా ఉంది? మీకు ఉన్న లక్షణాలు లేదా మందుల వివరాలను నేరుగా మాట్లాడి చెప్పండి.",
    hi: "नमस्ते! सर्जरी और घर आने के बाद अब आपकी तबीयत कैसी है? अपने लक्षण और दवाइयों के बारे में सीधे बोलकर बताएँ।",
    en: "Hello! How is your recovery after surgery? Speak freely about any symptoms, pain, fever, or which medicines you took today.",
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
      "I took Paracetamol and Metformin, feeling mild fatigue today",
      "I forgot Amoxicillin and have high fever with wound pus",
      "Feeling fine, no fever or pain, took all medicines",
    ],
  },
};

const ROUTINE_CONFIG: AndroidPhoneConfig = {
  scenario: "ROUTINE_45DAY",
  deviceLabel: "Android Touch Phone — 45-Day Preventive Health Check",
  initialScreen: "incoming",
  callerName: "ArogyaVani Preventive",
  callerSubtitle: "Once-in-45-Days Wellness Check-In",
  callerNumber: "104",
  patientName: "Smt. Lakshmi Priya",
  age: 34,
  villageArea: "Mummidivaram",
  diagnosis: "Routine 45-Day Preventive Wellness Check",
  prescribedMeds: "Iron-Folic Acid (optional preventive)",
  openingLines: {
    te: "నమస్కారం! ఇది మీ 45 రోజుల సాధారణ ఆరోగ్య తనిఖీ కాల్. గత నెలలో మీ ఆరోగ్యం ఎలా ఉంది? ఏదైనా సమస్య లేదా మందుల అవసరం ఉందా?",
    hi: "नमस्ते! यह आपकी 45 दिनों की नियमित स्वास्थ्य जांच कॉल है। पिछले डेढ़ महीने में आपकी तबीयत कैसी रही? कुछ भी बदल गया हो तो बोलकर बताएँ।",
    en: "Hello! This is your 45-day routine health check-in. How have you been feeling over the past month, and are you taking any new medicines?",
  },
  sampleUtterances: {
    te: [
      "అంతా బాగుంది, జ్వరం లేదా దగ్గు లేదు",
      "గత వారం కొంచెం దగ్గు మరియు తల తిరగడం ఉంది",
    ],
    hi: [
      "सब ठीक है, कोई परेशानी या दवा नहीं",
      "पिछले हफ्ते हल्की खांसी और थकान थी",
    ],
    en: [
      "All good, sleeping well, no fever or symptoms at all",
      "Mild cough and occasional dizziness since last week",
    ],
  },
};

const AGENT_CONFIG: AndroidPhoneConfig = {
  scenario: "AI_HELPLINE_AGENT",
  deviceLabel: "Android Touch Phone — Dial Live Gemini AI Health Agent",
  initialScreen: "home",
  callerName: "ArogyaVani AI Agent",
  callerSubtitle: "24×7 Live Gemini Nurse Assistant",
  callerNumber: "155337",
  patientName: "Sri Subba Rao",
  age: 64,
  villageArea: "Amalapuram",
  diagnosis: "Post-Chemotherapy Cycle 2 & Hypertension",
  prescribedMeds: "Ondansetron 4mg, Amlodipine 5mg, Pantoprazole 40mg",
  suggestedDialNumbers: [
    { number: "155337", label: "Sanjeevani AI" },
    { number: "104", label: "Health Desk" },
    { number: "108", label: "Emergency" },
  ],
  openingLines: {
    te: "నమస్కారం! నేను ఆరోగ్యవాణి AI నర్స్ అసిస్టెంట్‌ని. మీకు ఉన్న లక్షణాలు లేదా మందుల సైడ్ ఎఫెక్ట్స్ గురించి చెప్పండి.",
    hi: "नमस्ते! मैं आरोग्यवाणी लाइव AI हेल्थ एजेंट हूँ। कृपया अपने लक्षण या दवाइयों के किसी साइड इफेक्ट के बारे में बताएँ।",
    en: "Hello! I am the live ArogyaVani AI Health Agent. Tell me how you feel after treatment, any side effects, or medicines you missed.",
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
      "I have high fever with chills since last night",
      "Missed my morning Amlodipine tablet and feeling slightly dizzy",
    ],
  },
};

function triageBadgeClass(triage: TriageLevel): string {
  if (triage === "CRITICAL") return "bg-[var(--crit-bg)] text-[var(--crit-ink)]";
  if (triage === "MILD_ISSUE") return "bg-[var(--warn-bg)] text-[var(--warn-ink)]";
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
  const [activeTab, setActiveTab] = useState<DemoTab>("chronic");
  const [elderOutcome, setElderOutcome] = useState<{
    lang: SupportedLanguage;
    outcome: string;
  } | null>(null);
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
    const interval = setInterval(() => void fetchSynced(), 2000);
    return () => {
      clearTimeout(t0);
      clearInterval(interval);
    };
  }, [fetchSynced]);

  const activeAndroidConfig =
    activeTab === "chronic"
      ? CHRONIC_CONFIG
      : activeTab === "routine"
        ? ROUTINE_CONFIG
        : AGENT_CONFIG;

  return (
    <div className="min-h-[100svh] clinical-aura text-[var(--ink)] flex flex-col">
      <SiteHeader active="demos" />

      <main className="flex-1 w-full max-w-[1320px] mx-auto px-6 sm:px-10 lg:px-12 pt-10 pb-16 space-y-10">
        {/* Heading */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-[62ch] space-y-3">
            <h1 className="text-[clamp(2.2rem,4vw,3.4rem)] leading-[1.03] tracking-[-0.03em] font-semibold">
              Live mobile calls demo
            </h1>
            <p className="text-[1.0625rem] leading-[1.58] text-[var(--muted)]">
              Test all four ArogyaVani call experiences side by side: a tactile
              2G keypad handset for elders and three realistic Android touch
              phones that stream voice to Gemini LLM and push extracted symptoms
              &amp; medications straight to{" "}
              <Link
                href="/central"
                className="text-[var(--ink)] font-semibold underline underline-offset-4"
              >
                Operations Desk
              </Link>
              .
            </p>
          </div>
          <Link href="/central" className="ui-btn ui-btn-subtle shrink-0">
            Open Operations Desk
          </Link>
        </div>

        {/* 4 Demo Sub-Section Selector */}
        <nav
          aria-label="Call demo scenarios"
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5"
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
                className={`text-left rounded-3xl p-5 flex items-start gap-3.5 transition-all cursor-pointer border ${
                  selected
                    ? "bg-[var(--field-1)] text-[var(--field-1-ink)] border-[var(--field-1)] shadow-lg"
                    : "bg-white text-[var(--ink)] border-[var(--hairline)] hover:bg-[var(--surface-tint)]"
                }`}
              >
                <span
                  className={`h-10 w-10 rounded-2xl shrink-0 flex items-center justify-center ${
                    selected
                      ? "bg-teal-400/20 text-teal-200"
                      : "bg-[var(--surface-tint)] text-[var(--accent)]"
                  }`}
                >
                  <Icon className="h-5 w-5" />
                </span>
                <div>
                  <div className="font-semibold text-[0.96875rem] leading-tight">
                    {tab.title}
                  </div>
                  <div
                    className={`text-[0.8125rem] mt-1 ${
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

        {/* Active Demo Stage */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Left: Realistic Mobile Frame */}
          <section className="lg:col-span-5 fluid-panel p-6 sm:p-8 flex flex-col items-center gap-4">
            <div className="text-center space-y-1">
              <p className="text-[0.8125rem] font-semibold uppercase tracking-wider text-[var(--accent)]">
                {activeTab === "elder"
                  ? "2G Feature Phone · Zero Smartphone Needed"
                  : activeTab === "agent"
                    ? "Android Home Screen → Dialer → Live Gemini AI"
                    : "Android Smartphone · Real Mic Voice Input"}
              </p>
              <p className="text-[0.8125rem] text-[var(--muted)]">
                {activeTab === "elder"
                  ? "Tap green to ring → 1 Telugu · 2 Hindi · 3 English → 1/2/3"
                  : activeTab === "agent"
                    ? "Tap Phone → dial 155337 or 104 → speak or tap a sample phrase"
                    : "Tap Answer → hold/tap mic (or pick a sample) → End & Sync"}
              </p>
            </div>

            {activeTab === "elder" ? (
              <ElderKeypadPhone onOutcome={(info) => setElderOutcome(info)} />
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

          {/* Right: Scenario Guide + Live Extracted Symptoms & Medications */}
          <aside className="lg:col-span-7 space-y-6">
            {/* Live Gemini Extraction Card */}
            <section className="fluid-card p-6 sm:p-8 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-[1.35rem] font-semibold tracking-[-0.02em]">
                    {activeTab === "elder"
                      ? "Elderly keypad outcome"
                      : "Live Gemini extraction (Symptoms & Meds)"}
                  </h2>
                  <p className="text-[0.875rem] text-[var(--muted)] mt-0.5">
                    {activeTab === "elder"
                      ? "Pre-generated Telugu, Hindi, and English WAV clips run at ₹0 runtime AI cost."
                      : "Audio or transcript goes straight to Gemini 2.5 Flash and syncs live to Operations Desk."}
                  </p>
                </div>
                {latestExtraction && activeTab !== "elder" && (
                  <span
                    className={`rounded-full px-3 py-1 text-[0.78rem] font-semibold ${triageBadgeClass(
                      latestExtraction.triage
                    )}`}
                  >
                    {latestExtraction.triage} ·{" "}
                    {latestExtraction.usedAi ? "Gemini AI" : "Rule fallback"}
                  </span>
                )}
              </div>

              {activeTab === "elder" ? (
                <div className="rounded-2xl bg-[var(--surface-tint)] p-5 text-[0.9375rem] space-y-2">
                  {elderOutcome ? (
                    <div className="flex items-start gap-2.5">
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
                    <p className="text-[var(--muted)]">
                      Tap the green phone button on the keypad handset to start
                      the ringing call and test <strong>1</strong> Telugu,{" "}
                      <strong>2</strong> Hindi, or <strong>3</strong> English.
                    </p>
                  )}
                </div>
              ) : latestExtraction ? (
                <div className="space-y-4">
                  <div className="rounded-2xl bg-[var(--bg)] p-4 text-[0.9rem]">
                    <span className="text-[0.75rem] font-semibold uppercase tracking-wider text-[var(--muted)]">
                      Transcribed speech
                    </span>
                    <p className="mt-1 font-medium">
                      &ldquo;{latestExtraction.transcript}&rdquo;
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="rounded-2xl border border-[var(--hairline)] p-4 space-y-2">
                      <div className="inline-flex items-center gap-1.5 text-[0.8125rem] font-semibold">
                        <ShieldAlert className="h-4 w-4 text-[var(--accent)]" />
                        Extracted Symptoms
                      </div>
                      {latestExtraction.symptoms.length > 0 ? (
                        <div className="flex flex-wrap gap-1.5">
                          {latestExtraction.symptoms.map((sym) => (
                            <span
                              key={sym}
                              className="rounded-full bg-[var(--warn-bg)] text-[var(--warn-ink)] px-2.5 py-1 text-[0.8rem] font-semibold"
                            >
                              {sym}
                            </span>
                          ))}
                        </div>
                      ) : (
                        <p className="text-[0.85rem] text-[var(--muted)]">
                          No active symptoms reported.
                        </p>
                      )}
                    </div>

                    <div className="rounded-2xl border border-[var(--hairline)] p-4 space-y-2">
                      <div className="inline-flex items-center gap-1.5 text-[0.8125rem] font-semibold">
                        <Pill className="h-4 w-4 text-[var(--accent)]" />
                        Medication Details
                      </div>
                      {latestExtraction.medications.length > 0 ? (
                        <ul className="space-y-1.5">
                          {latestExtraction.medications.map((m, i) => (
                            <li
                              key={`${m.name}-${i}`}
                              className="flex flex-wrap items-center justify-between gap-2 text-[0.84rem]"
                            >
                              <span className="font-medium">{m.name}</span>
                              <span
                                className={`rounded-full px-2 py-0.5 text-[0.72rem] font-semibold ${medBadgeClass(
                                  m.status
                                )}`}
                              >
                                {m.status}
                              </span>
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <p className="text-[0.85rem] text-[var(--muted)]">
                          No medication updates mentioned.
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="rounded-2xl bg-[var(--surface-tint)] p-4 text-[0.9rem] space-y-1">
                    <p className="font-semibold">
                      Clinical summary &amp; next step
                    </p>
                    <p>{latestExtraction.summary}</p>
                    <p className="text-[var(--muted)] text-[0.85rem]">
                      Action: {latestExtraction.recommendedAction}
                    </p>
                  </div>
                </div>
              ) : (
                <div className="rounded-2xl bg-[var(--surface-tint)] p-5 text-[0.9375rem] text-[var(--muted)] space-y-2">
                  <p className="font-semibold text-[var(--ink)]">
                    Active profile: {activeAndroidConfig.patientName} (
                    {activeAndroidConfig.age}y · {activeAndroidConfig.villageArea})
                  </p>
                  <p>Context: {activeAndroidConfig.diagnosis}</p>
                  <p>Medicines: {activeAndroidConfig.prescribedMeds}</p>
                  <p className="pt-1">
                    Record your voice inside the phone (or tap a sample phrase)
                    to watch Gemini extract structured symptoms &amp; medication
                    statuses here in real time.
                  </p>
                </div>
              )}
            </section>

            {/* Recent Synced Voice Intakes Feed */}
            <section className="clinical-dark-aura text-[var(--field-1-ink)] rounded-3xl p-6 sm:p-7 space-y-4">
              <div className="flex items-center justify-between gap-3">
                <h2 className="text-[1.25rem] font-semibold tracking-[-0.02em]">
                  Synced to website ({syncedIntakes.length})
                </h2>
                <Link
                  href="/central"
                  className="text-[0.85rem] underline underline-offset-4 text-teal-100"
                >
                  View all in Operations
                </Link>
              </div>

              {syncedIntakes.length === 0 ? (
                <p className="text-[0.9rem] text-teal-100/80">
                  No voice-extracted records saved yet. Speak on any of the 3
                  Android phones and press <strong>End &amp; Sync</strong> (or
                  report an urgent symptom) to see it land here immediately.
                </p>
              ) : (
                <ul className="space-y-3">
                  {syncedIntakes.slice(0, 5).map((rec) => (
                    <li
                      key={rec.id}
                      className="rounded-2xl bg-white/10 border border-white/12 p-4 text-[0.875rem] space-y-1.5"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-semibold">
                          {rec.patient_name} · {rec.scenario} (
                          {rec.language.toUpperCase()})
                        </span>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[0.7rem] font-semibold ${triageBadgeClass(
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
                      <p className="text-teal-50/85">
                        Meds:{" "}
                        {rec.medications.length > 0
                          ? rec.medications
                              .map((m) => `${m.name} (${m.status})`)
                              .join(", ")
                          : "None"}
                      </p>
                      <p className="text-[0.75rem] text-teal-100/70">
                        {rec.summary} ·{" "}
                        {new Date(rec.created_at).toLocaleTimeString()}
                      </p>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </aside>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
