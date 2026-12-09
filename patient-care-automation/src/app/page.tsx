"use client";

import Link from "next/link";
import { useState } from "react";
import {
  Activity,
  ArrowRight,
  Building2,
  CheckCircle2,
  Database,
  PhoneCall,
  PhoneForwarded,
  RotateCcw,
  Users,
} from "lucide-react";

export default function HomePage() {
  const [resetting, setResetting] = useState(false);
  const [resetMessage, setResetMessage] = useState<string | null>(null);

  async function handleReset() {
    setResetting(true);
    setResetMessage(null);
    try {
      const res = await fetch("/api/state", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "RESET_DEMO" }),
      });
      if (res.ok) {
        setResetMessage("Central database and active call state cleared.");
      }
    } finally {
      setResetting(false);
    }
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      <header className="border-b border-slate-800 bg-slate-900/80 backdrop-blur-md">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-emerald-500/15 border border-emerald-500/40 flex items-center justify-center text-emerald-400">
              <Activity className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-base sm:text-lg font-bold text-white">
                Automated Voice-First Patient Care &amp; Escalation
              </h1>
              <p className="text-xs text-slate-400">
                Zero Patient Portals • Telugu Voice Calls • No-Phone Fallback •
                Live Helpline Forwarding
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => void handleReset()}
            disabled={resetting}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 hover:bg-slate-700 px-3 py-1.5 text-xs font-semibold text-slate-200 cursor-pointer disabled:opacity-50"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            {resetting ? "Resetting..." : "Reset Demo"}
          </button>
        </div>
      </header>

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 py-10 space-y-8">
        {resetMessage && (
          <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-200 flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
            {resetMessage}
          </div>
        )}

        <section className="space-y-3">
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-300">
            Zero Portals • Zero App Downloads • Zero Typing for Elders
          </div>
          <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-white max-w-3xl">
            Automated Patient Follow-Up from Hospital Entry to Helpline Rescue
          </h2>
          <p className="text-sm sm:text-base text-slate-300 max-w-2xl leading-relaxed">
            Automation triggers the moment hospital staff log a discharge or
            treatment record—calling elders in Telugu over standard mobile
            networks, routing to caretakers/ASHA workers when there is no phone,
            and forwarding critical symptoms live to 104/108.
          </p>
        </section>

        <section className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <Link
            href="/hospital"
            className="group rounded-2xl border border-slate-800 bg-slate-900/80 hover:border-emerald-500/60 p-6 flex flex-col justify-between gap-6 transition"
          >
            <div className="space-y-3">
              <div className="h-11 w-11 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
                <Building2 className="h-6 w-6" />
              </div>
              <div className="text-xs font-bold uppercase tracking-wider text-emerald-400">
                1. Hospital Entry Trigger
              </div>
              <h3 className="text-lg font-bold text-white">/hospital</h3>
              <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
                Enter patient treatment/discharge record or launch 3 one-click
                presets (Daily Medicine, Post-Discharge No-Phone, Post-Chemo
                Cancer) to start automation immediately.
              </p>
            </div>
            <div className="inline-flex items-center gap-1.5 text-sm font-bold text-emerald-400 group-hover:translate-x-1 transition">
              Open Hospital Entry <ArrowRight className="h-4 w-4" />
            </div>
          </Link>

          <Link
            href="/keypad"
            className="group rounded-2xl border border-slate-800 bg-slate-900/80 hover:border-sky-500/60 p-6 flex flex-col justify-between gap-6 transition"
          >
            <div className="space-y-3">
              <div className="h-11 w-11 rounded-xl bg-sky-500/15 border border-sky-500/30 flex items-center justify-center text-sky-400">
                <PhoneCall className="h-6 w-6" />
              </div>
              <div className="text-xs font-bold uppercase tracking-wider text-sky-400">
                2. Elder Feature Phone
              </div>
              <h3 className="text-lg font-bold text-white">/keypad</h3>
              <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
                Basic keypad phone simulator that rings on incoming automated
                Telugu check-in calls, speaks the prompt aloud, and processes 1,
                2, 3 keypad or spoken Telugu replies.
              </p>
            </div>
            <div className="inline-flex items-center gap-1.5 text-sm font-bold text-sky-400 group-hover:translate-x-1 transition">
              Open Keypad Phone <ArrowRight className="h-4 w-4" />
            </div>
          </Link>

          <Link
            href="/central"
            className="group rounded-2xl border border-slate-800 bg-slate-900/80 hover:border-rose-500/60 p-6 flex flex-col justify-between gap-6 transition"
          >
            <div className="space-y-3">
              <div className="h-11 w-11 rounded-xl bg-rose-500/15 border border-rose-500/30 flex items-center justify-center text-rose-400">
                <Database className="h-6 w-6" />
              </div>
              <div className="text-xs font-bold uppercase tracking-wider text-rose-400">
                3. Central Health Database
              </div>
              <h3 className="text-lg font-bold text-white">/central</h3>
              <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
                Live central patient &amp; check-in table, caretaker/ASHA
                updates feed (with 1-tap OK/ISSUE confirmation), and active
                104/108 Helpline call forwarding desk.
              </p>
            </div>
            <div className="inline-flex items-center gap-1.5 text-sm font-bold text-rose-400 group-hover:translate-x-1 transition">
              Open Central Database <ArrowRight className="h-4 w-4" />
            </div>
          </Link>
        </section>

        <section className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5 grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
          <div className="rounded-xl bg-slate-950/70 border border-slate-800 p-4 space-y-1.5">
            <div className="font-bold text-emerald-400 flex items-center gap-1.5">
              <PhoneCall className="h-4 w-4" /> Automated Voice Tracks
            </div>
            <p className="text-slate-400 leading-relaxed">
              Daily Medicine, Post-Discharge Recovery, and Long-Term Cancer
              check-ins in simple Telugu with 1 / 2 / 3 keypad or voice input.
            </p>
          </div>
          <div className="rounded-xl bg-slate-950/70 border border-slate-800 p-4 space-y-1.5">
            <div className="font-bold text-amber-400 flex items-center gap-1.5">
              <Users className="h-4 w-4" /> No-Mobile Fallback
            </div>
            <p className="text-slate-400 leading-relaxed">
              Patients marked <code className="text-amber-300">NO_PHONE</code>{" "}
              automatically route alerts to their Caretaker and local ASHA/ANM
              health worker.
            </p>
          </div>
          <div className="rounded-xl bg-slate-950/70 border border-slate-800 p-4 space-y-1.5">
            <div className="font-bold text-rose-400 flex items-center gap-1.5">
              <PhoneForwarded className="h-4 w-4" /> Live Helpline Transfer
            </div>
            <p className="text-slate-400 leading-relaxed">
              Critical symptoms pass a 2-step voice confirmation, then execute{" "}
              <code className="text-rose-300">&lt;Dial&gt;</code> transfer to
              104/108 with full diagnosis &amp; medicine context.
            </p>
          </div>
        </section>
      </main>
    </div>
  );
}
