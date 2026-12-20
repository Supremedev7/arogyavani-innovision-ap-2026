import Link from "next/link";
import { Reveal } from "@/components/Reveal";
import { SanjeevaniExplorer } from "@/components/SanjeevaniExplorer";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import {
  AP_HELPLINES,
  SANJEEVANI_DISAMBIGUATION,
  SANJEEVANI_KEY_FIGURES,
} from "@/data/sanjeevani";

export default function SanjeevaniPage() {
  return (
    <div className="min-h-[100svh] clinical-aura text-[var(--ink)] flex flex-col">
      <SiteHeader active="sanjeevani" />

      <main className="flex-1">
        {/* Asymmetric Intro */}
        <section className="px-6 sm:px-10 lg:px-12 pt-10 pb-16 lg:pt-14 lg:pb-20 max-w-[1320px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-end">
          <div className="lg:col-span-7 space-y-6">
            <h1 className="text-[clamp(2.4rem,4.8vw,4.25rem)] leading-[0.98] tracking-[-0.035em] font-semibold">
              <span className="mask-line">
                <span className="hero-line" style={{ ["--i" as string]: 0 }}>
                  Project Sanjeevani
                </span>
              </span>
              <span className="mask-line">
                <span className="hero-line" style={{ ["--i" as string]: 1 }}>
                  add-on blueprint
                </span>
              </span>
            </h1>

            <p className="text-[1.125rem] leading-[1.55] text-[var(--muted)] max-w-[54ch]">
              Andhra Pradesh is running its statewide trial of Project
              Sanjeevani across 1,800 PHCs and UPHCs ahead of the January 23,
              2027 launch in Kakinada. ArogyaVani layers voice-first follow-up,
              rules-first risk detection, consent, and entitlement navigation on
              top of that network at minimal recurring AI cost.
            </p>

            <div className="flex flex-wrap items-center gap-5 pt-2">
              <a href="#benefit-stacker" className="ui-btn ui-btn-primary">
                Check scheme eligibility
              </a>
              <Link
                href="/hospital"
                className="nav-link text-[0.96875rem] font-semibold"
                style={{ textDecorationColor: "currentColor" }}
              >
                Open patient intake
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5 grid grid-cols-2 gap-4">
            {SANJEEVANI_KEY_FIGURES.map((item) => (
              <div key={item.value} className="fluid-card p-5 sm:p-6">
                <p className="text-[clamp(2rem,3vw,2.75rem)] leading-none tracking-[-0.03em] font-semibold tabular-nums">
                  {item.value}
                </p>
                <p className="mt-3 text-[0.875rem] leading-[1.45] text-[var(--muted)]">
                  {item.label}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Disambiguation Table */}
        <section className="px-6 sm:px-10 lg:px-16 pb-20 max-w-[1320px] mx-auto">
          <Reveal className="space-y-6">
            <div className="max-w-[52ch] space-y-2">
              <h2 className="text-[clamp(1.65rem,2.6vw,2.25rem)] leading-[1.12] tracking-[-0.02em] font-semibold">
                Three programmes sharing the name Sanjeevani
              </h2>
              <p className="text-[0.96875rem] text-[var(--muted)]">
                Clear separation avoids confusion between digital health
                records, national telemedicine, and Anganwadi nutrition.
              </p>
            </div>

            <div className="overflow-x-auto fluid-card">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[var(--surface-tint)] text-[0.875rem] font-semibold">
                    <th className="py-3.5 px-5">Initiative</th>
                    <th className="py-3.5 px-5">Administering body</th>
                    <th className="py-3.5 px-5">Core role</th>
                    <th className="py-3.5 px-5">Status (Dec 2026)</th>
                  </tr>
                </thead>
                <tbody className="text-[0.9375rem] leading-[1.5]">
                  {SANJEEVANI_DISAMBIGUATION.map((row) => (
                    <tr
                      key={row.name}
                      className="even:bg-[#e3ece9] align-top"
                    >
                      <td className="py-4 px-5 font-semibold min-w-[200px]">
                        {row.name}
                      </td>
                      <td className="py-4 px-5 text-[var(--muted)] min-w-[200px]">
                        {row.agency}
                      </td>
                      <td className="py-4 px-5 min-w-[240px]">{row.role}</td>
                      <td className="py-4 px-5 text-[var(--muted)] min-w-[200px]">
                        {row.status}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Reveal>
        </section>

        {/* 12 Power-Up Add-Ons + Interactive Benefit Stacker */}
        <SanjeevaniExplorer />

        {/* Real AP Helpline Directory */}
        <section className="px-6 sm:px-10 lg:px-16 py-24 lg:py-28 max-w-[1320px] mx-auto">
          <Reveal className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-4 space-y-3">
              <h2 className="text-[clamp(1.75rem,2.6vw,2.4rem)] leading-[1.1] tracking-[-0.025em] font-semibold">
                Public health helplines and portals
              </h2>
              <p className="text-[0.96875rem] text-[var(--muted)] leading-[1.55]">
                Verified toll-free contacts for Andhra Pradesh residents. Never
                route test calls directly to live 104 or 108 numbers during
                staging.
              </p>
            </div>

            <div className="lg:col-span-8 overflow-x-auto fluid-card">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[var(--surface-tint)] text-[0.875rem] font-semibold">
                    <th className="py-3.5 px-5">Number</th>
                    <th className="py-3.5 px-5">Service</th>
                    <th className="py-3.5 px-5">When to call</th>
                    <th className="py-3.5 px-5">Portal</th>
                  </tr>
                </thead>
                <tbody className="text-[0.9375rem] leading-[1.5]">
                  {AP_HELPLINES.map((line) => (
                    <tr
                      key={line.number}
                      className="even:bg-[#e3ece9] align-top"
                    >
                      <td className="py-3.5 px-5 font-semibold tabular-nums whitespace-nowrap">
                        {line.number}
                      </td>
                      <td className="py-3.5 px-5 min-w-[180px]">
                        <div className="font-semibold">{line.service}</div>
                        <div className="text-[0.8125rem] text-[var(--muted)]">
                          {line.hours}
                        </div>
                      </td>
                      <td className="py-3.5 px-5 text-[var(--muted)] min-w-[200px]">
                        {line.whenToCall}
                      </td>
                      <td className="py-3.5 px-5 text-[0.875rem] whitespace-nowrap">
                        {line.portal}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Reveal>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
