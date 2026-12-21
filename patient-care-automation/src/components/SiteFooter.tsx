import Link from "next/link";
import { BrandPulseMark } from "@/components/MedicalSvgs";

export function SiteFooter() {
  return (
    <footer className="clinical-dark-aura text-[var(--field-1-ink)] mt-20">
      <div className="max-w-[1280px] mx-auto px-6 sm:px-10 lg:px-12 pt-14 pb-10 space-y-10">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
          <div className="md:col-span-5 space-y-3">
            <Link
              href="/"
              className="inline-flex items-center gap-2.5 text-[1.1rem] font-semibold tracking-[-0.025em]"
            >
              <BrandPulseMark className="h-7 w-7" />
              <span>arogyavani</span>
            </Link>
            <p className="text-[0.92rem] leading-[1.6] text-teal-50/75 max-w-[38ch]">
              Trilingual voice-first patient follow-up: 2G keypad check-ins,
              Android AI voice symptom extraction, real Twilio phone calls, and
              a live operations desk.
            </p>
          </div>

          <div className="md:col-span-3 space-y-2.5 text-[0.9rem]">
            <p className="font-semibold text-white">Navigation</p>
            <ul className="space-y-2 text-teal-50/75">
              <li>
                <Link href="/" className="footer-menu-link">
                  Overview
                </Link>
              </li>
              <li>
                <Link href="/demos" className="footer-menu-link">
                  Calls Demo
                </Link>
              </li>
              <li>
                <Link href="/live-call" className="footer-menu-link">
                  Live Call
                </Link>
              </li>
              <li>
                <Link href="/central" className="footer-menu-link">
                  Operations
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-4 space-y-2.5 text-[0.9rem] tabular-nums">
            <p className="font-semibold text-white">Escalation Helplines</p>
            <ul className="space-y-2 text-teal-50/75">
              <li>155337 · Sanjeevani CareX</li>
              <li>104 · Health advice desk</li>
              <li>108 · Emergency ambulance (24×7)</li>
            </ul>
          </div>
        </div>

        <div className="border-t border-white/12 pt-5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[0.8125rem] text-teal-50/60">
          <p>Innovision AP 2026 · Team SwarnaCare · Live prototype.</p>
          <p>Telugu · Hindi · English · Fictional demo patient records.</p>
        </div>
      </div>
    </footer>
  );
}
