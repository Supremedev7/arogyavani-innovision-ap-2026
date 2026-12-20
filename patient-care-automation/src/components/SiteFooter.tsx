import Link from "next/link";
import { BrandPulseMark, VoiceWaveSvg } from "@/components/MedicalSvgs";

export function SiteFooter() {
  return (
    <footer className="clinical-dark-aura text-[var(--field-1-ink)] mt-20">
      <div className="max-w-[1320px] mx-auto px-6 sm:px-10 lg:px-12 pt-16 pb-12 space-y-14">
        {/* Top CTA strip */}
        <div className="bg-white/6 border border-white/10 rounded-3xl p-7 sm:p-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2 max-w-[52ch]">
            <div className="flex items-center gap-3">
              <VoiceWaveSvg className="h-6 w-16" color="#5eead4" />
              <span className="text-[0.875rem] text-teal-100/85 font-medium">
                Downstream extension for Project Sanjeevani CareX
              </span>
            </div>
            <h2 className="text-[clamp(1.5rem,2.4vw,2rem)] font-semibold leading-[1.15] tracking-[-0.02em]">
              Closing the follow-up loop after every CareX discharge
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Link href="/hospital" className="ui-btn ui-btn-inverse">
              Launch intake demo
            </Link>
            <Link
              href="/sanjeevani"
              className="ui-btn bg-white/10 text-white hover:bg-white/18 border border-white/15"
            >
              View Sanjeevani plan
            </Link>
          </div>
        </div>

        {/* Modern multi-column directory */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-4 space-y-4">
            <Link
              href="/"
              className="inline-flex items-center gap-2.5 text-[1.15rem] font-semibold tracking-[-0.025em]"
            >
              <BrandPulseMark className="h-8 w-8" />
              <span>arogyavani</span>
            </Link>
            <p className="text-[0.9375rem] leading-[1.6] text-teal-50/78 max-w-[36ch]">
              Interactive prototype demonstrating automated Telugu voice
              follow-up, medication side-effect checks, elderly pill tracking,
              and maternal monitoring using records sourced from Sanjeevani
              CareX.
            </p>
          </div>

          <div className="lg:col-span-2 space-y-3.5 text-[0.9375rem]">
            <p className="font-semibold text-white">Platform</p>
            <ul className="space-y-2.5 text-teal-50/78">
              <li>
                <Link href="/" className="footer-menu-link">
                  Overview
                </Link>
              </li>
              <li>
                <Link href="/hospital" className="footer-menu-link">
                  CareX Intake
                </Link>
              </li>
              <li>
                <Link href="/live-call" className="footer-menu-link">
                  Live Call Test
                </Link>
              </li>
              <li>
                <Link href="/keypad" className="footer-menu-link">
                  2G Voice Line
                </Link>
              </li>
              <li>
                <Link href="/central" className="footer-menu-link">
                  Operations Desk
                </Link>
              </li>
              <li>
                <Link href="/sanjeevani" className="footer-menu-link">
                  Sanjeevani Hub
                </Link>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-3 space-y-3.5 text-[0.9375rem]">
            <p className="font-semibold text-white">Monitoring Tiers</p>
            <ul className="space-y-2.5 text-teal-50/78">
              <li>Chronic &amp; post-surgery recovery</li>
              <li>Medication side-effect checks</li>
              <li>Elderly daily pill adherence</li>
              <li>Maternal &amp; pregnancy watch</li>
              <li>No-phone caretaker &amp; ASHA fallback</li>
            </ul>
          </div>

          <div className="lg:col-span-3 space-y-3.5 text-[0.9375rem] tabular-nums">
            <p className="font-semibold text-white">AP Public Helplines</p>
            <ul className="space-y-2.5 text-teal-50/78">
              <li>155337 · Sanjeevani CareX (DiNC)</li>
              <li>108 · Emergency ambulance (24×7)</li>
              <li>104 · Health advice &amp; Vaidya Seva</li>
              <li>102 · Thalli Bidda Express</li>
              <li>14416 · Tele-MANAS mental health</li>
            </ul>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="border-t border-white/12 pt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-[0.8125rem] text-teal-50/68">
          <p>
            Innovision AP 2026 · Team SwarnaCare · Demonstration interface using
            fictional patient records.
          </p>
          <p>AP scheme facts sourced from Dec 17, 2026 public briefings.</p>
        </div>
      </div>
    </footer>
  );
}
