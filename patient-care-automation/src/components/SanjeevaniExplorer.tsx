"use client";

import { useMemo, useState } from "react";
import {
  getEligibleSchemes,
  SANJEEVANI_ADDONS,
  type AddonTier,
  type ClinicalNeed,
  type IncomeCategory,
} from "@/data/sanjeevani";

const TIER_TABS: Array<"All" | AddonTier> = [
  "All",
  "Immediate Voice",
  "Early Prevention",
  "Cost & Anti-Fraud",
  "Tribal & Frontline",
];

export function SanjeevaniExplorer() {
  const [selectedTier, setSelectedTier] = useState<"All" | AddonTier>("All");

  // Interactive Benefit-Stacker state (100% deterministic, zero AI cost)
  const [ageGroup, setAgeGroup] = useState("65");
  const [income, setIncome] = useState<IncomeCategory>("BPL_RICE_CARD");
  const [need, setNeed] = useState<ClinicalNeed>("GENERAL_NCD");

  const visibleAddons = useMemo(() => {
    if (selectedTier === "All") return SANJEEVANI_ADDONS;
    return SANJEEVANI_ADDONS.filter((addon) => addon.tier === selectedTier);
  }, [selectedTier]);

  const matchedSchemes = useMemo(() => {
    return getEligibleSchemes({
      age: Number(ageGroup),
      income,
      need,
    });
  }, [ageGroup, income, need]);

  return (
    <>
      {/* 12 Power-Up Add-Ons (Filterable, asymmetric sticky heading left + flowing list right) */}
      <section className="max-w-[1320px] mx-auto px-6 sm:px-10 lg:px-12 py-8">
        <div className="clinical-dark-aura text-[var(--field-1-ink)] rounded-[2.25rem] p-7 sm:p-10 lg:p-14 grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          <div className="lg:col-span-4 lg:sticky lg:top-24 space-y-6">
            <h2 className="text-[clamp(2rem,3.4vw,3rem)] leading-[1.06] tracking-[-0.025em] font-semibold">
              Twelve power-up add-ons
            </h2>
            <p className="text-[1rem] leading-[1.55] text-teal-50/85 max-w-[30ch]">
              Two core voice workflows are live today in ArogyaVani; ten
              additional rules-first modules are planned to plug directly into
              Sanjeevani CareX without inflating LLM or cloud compute bills.
            </p>

            <div
              role="tablist"
              aria-label="Filter add-ons by category"
              className="flex flex-wrap lg:flex-col items-start gap-2 pt-2"
            >
              {TIER_TABS.map((tier) => {
                const active = selectedTier === tier;
                return (
                  <button
                    key={tier}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setSelectedTier(tier)}
                    className={`px-4 py-2 rounded-full text-left text-[0.9375rem] cursor-pointer transition-colors duration-200 ${
                      active
                        ? "bg-white text-[var(--field-1)] font-semibold"
                        : "text-teal-50/82 hover:bg-white/10 hover:text-white"
                    }`}
                  >
                    {tier}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-8 space-y-5">
            {visibleAddons.map((addon) => (
              <article
                key={`${selectedTier}-${addon.id}`}
                className="tab-swap rounded-3xl bg-white/8 border border-white/12 p-7 sm:p-8 space-y-4"
              >
                <div className="flex flex-wrap items-baseline justify-between gap-3">
                  <h3 className="text-[1.45rem] font-semibold leading-[1.2] tracking-[-0.015em]">
                    {addon.title}
                  </h3>
                  <span className="text-[0.875rem] opacity-85 whitespace-nowrap">
                    {addon.status === "Live"
                      ? "Live in ArogyaVani"
                      : "Planned integration"}
                  </span>
                </div>

                <p className="text-[1rem] leading-[1.58] opacity-92 max-w-[62ch]">
                  {addon.summary}
                </p>

                <dl className="grid grid-cols-1 sm:grid-cols-3 gap-5 pt-3 text-[0.9rem] leading-[1.45]">
                  <div>
                    <dt className="font-semibold opacity-100 mb-1">
                      Risks prevented
                    </dt>
                    <dd className="opacity-85">{addon.prevents}</dd>
                  </div>
                  <div>
                    <dt className="font-semibold opacity-100 mb-1">
                      Cost control
                    </dt>
                    <dd className="opacity-85">{addon.costLever}</dd>
                  </div>
                  <div>
                    <dt className="font-semibold opacity-100 mb-1">
                      Connects to
                    </dt>
                    <dd className="opacity-85">{addon.integratesWith}</dd>
                  </div>
                </dl>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Interactive Benefit-Stacker Preview */}
      <section
        id="benefit-stacker"
        className="px-6 sm:px-10 lg:px-12 py-16 lg:py-24"
      >
        <div className="max-w-[1320px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-4 fluid-panel p-7 space-y-6">
            <h2 className="text-[clamp(2rem,3.4vw,3rem)] leading-[1.06] tracking-[-0.025em] font-semibold text-[var(--ink)]">
              Scheme eligibility finder
            </h2>
            <p className="text-[1rem] leading-[1.55] text-[var(--muted)]">
              Check which implemented Andhra Pradesh health programmes align
              with a resident&apos;s age, household category, and current care
              need. Rules run deterministically in the browser with no AI call.
            </p>

            <div className="space-y-5 pt-2">
              <div>
                <label
                  htmlFor="finder-age"
                  className="block text-[0.9375rem] font-semibold mb-1.5"
                >
                  Patient age group
                </label>
                <select
                  id="finder-age"
                  value={ageGroup}
                  onChange={(e) => setAgeGroup(e.target.value)}
                  className="ui-field"
                >
                  <option value="14">Under 18 (child / adolescent)</option>
                  <option value="28">18 to 39 (young adult)</option>
                  <option value="55">40 to 69 (adult / chronic watch)</option>
                  <option value="74">70 and above (Vay Vandana eligible)</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="finder-income"
                  className="block text-[0.9375rem] font-semibold mb-1.5"
                >
                  Household category
                </label>
                <select
                  id="finder-income"
                  value={income}
                  onChange={(e) => setIncome(e.target.value as IncomeCategory)}
                  className="ui-field"
                >
                  <option value="BPL_RICE_CARD">
                    White / Rice Card (up to ₹5L income)
                  </option>
                  <option value="APL">Above Poverty Line (APL)</option>
                  <option value="GOVT_EMPLOYEE">
                    State government employee / pensioner
                  </option>
                  <option value="JOURNALIST">
                    Accredited working journalist
                  </option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="finder-need"
                  className="block text-[0.9375rem] font-semibold mb-1.5"
                >
                  Current medical need
                </label>
                <select
                  id="finder-need"
                  value={need}
                  onChange={(e) => setNeed(e.target.value as ClinicalNeed)}
                  className="ui-field"
                >
                  <option value="GENERAL_NCD">
                    Daily medicine / BP / diabetes / screening
                  </option>
                  <option value="SURGERY_DISCHARGE">
                    Post-surgery discharge recovery
                  </option>
                  <option value="CANCER">Oncology / chemotherapy care</option>
                  <option value="TB">Tuberculosis (NTEP) care</option>
                  <option value="CKD_DISABILITY">
                    CKDu, dialysis, sickle cell, or disability
                  </option>
                  <option value="MATERNAL_CHILD">
                    Maternity delivery or newborn care
                  </option>
                </select>
              </div>
            </div>
          </div>

          <div className="lg:col-span-8">
            <div className="overflow-x-auto fluid-card">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[var(--surface-tint)] text-[0.875rem] font-semibold text-[var(--ink)]">
                    <th className="py-3.5 px-5">Programme</th>
                    <th className="py-3.5 px-5">Key benefit</th>
                    <th className="py-3.5 px-5 whitespace-nowrap">Helpline</th>
                  </tr>
                </thead>
                <tbody className="text-[0.9375rem] leading-[1.5]">
                  {matchedSchemes.map((scheme) => (
                    <tr
                      key={scheme.id}
                      className="even:bg-[var(--surface)] align-top"
                    >
                      <td className="py-4 px-5 min-w-[200px]">
                        <div className="font-semibold text-[var(--ink)]">
                          {scheme.name}
                        </div>
                        <div className="text-[0.8125rem] text-[var(--muted)] mt-0.5">
                          {scheme.category}
                        </div>
                      </td>
                      <td className="py-4 px-5 text-[var(--ink)] max-w-[44ch]">
                        <div>{scheme.benefit}</div>
                        <div className="text-[0.8125rem] text-[var(--muted)] mt-1">
                          {scheme.actionNote}
                        </div>
                        {scheme.statusNote && (
                          <div className="text-[0.8125rem] font-semibold text-[var(--warn-ink)] mt-1">
                            {scheme.statusNote}
                          </div>
                        )}
                      </td>
                      <td className="py-4 px-5 font-semibold text-[var(--ink)] whitespace-nowrap tabular-nums">
                        {scheme.helpline}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="text-[0.8125rem] text-[var(--muted)] mt-3">
              Informational eligibility guide based on public AP briefings as of
              Dec 17, 2026. Always confirm hospital empanelment with the Vaidya
              Mitra desk prior to admission.
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
