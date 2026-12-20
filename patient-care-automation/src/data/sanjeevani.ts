export type AddonStatus = "Live" | "Planned";
export type AddonTier =
  | "Immediate Voice"
  | "Early Prevention"
  | "Cost & Anti-Fraud"
  | "Tribal & Frontline";

export interface SanjeevaniDisambiguation {
  name: string;
  agency: string;
  role: string;
  status: string;
}

export interface SanjeevaniAddon {
  id: string;
  title: string;
  tier: AddonTier;
  status: AddonStatus;
  summary: string;
  prevents: string;
  costLever: string;
  integratesWith: string;
}

export type IncomeCategory =
  | "BPL_RICE_CARD"
  | "APL"
  | "GOVT_EMPLOYEE"
  | "JOURNALIST";

export type ClinicalNeed =
  | "GENERAL_NCD"
  | "SURGERY_DISCHARGE"
  | "CANCER"
  | "TB"
  | "CKD_DISABILITY"
  | "MATERNAL_CHILD";

export interface ApScheme {
  id: string;
  name: string;
  category: string;
  benefit: string;
  helpline: string;
  actionNote: string;
  statusNote?: string;
  matches: (ctx: {
    age: number;
    income: IncomeCategory;
    need: ClinicalNeed;
  }) => boolean;
}

export interface ApHelpline {
  number: string;
  service: string;
  hours: string;
  portal: string;
  whenToCall: string;
}

export const SANJEEVANI_KEY_FIGURES = [
  {
    value: "1,800",
    label: "Primary and urban health centres in the Dec 2026 statewide trial across 28 districts.",
  },
  {
    value: "41",
    label: "Free village blood tests connected into automated screening and referral workflows.",
  },
  {
    value: "60",
    label: "State and central health applications unified inside Sanjeevani CareX.",
  },
  {
    value: "5 cr",
    label: "Residents targeted for ABHA-linked longitudinal electronic health records.",
  },
];

export const SANJEEVANI_DISAMBIGUATION: SanjeevaniDisambiguation[] = [
  {
    name: "Project Sanjeevani (CareX / Tata DiNC)",
    agency: "AP Dept. of Health, Medical & Family Welfare with Tata MD & Gates Foundation",
    role: "Statewide ABHA-linked EHR backbone, 41 free village blood tests, Digital Nerve Centre coordination, AI ambient clinical support.",
    status: "Statewide trial live since Dec 10, 2026; formal launch scheduled Jan 23, 2027 in Kakinada.",
  },
  {
    name: "eSanjeevani (AB-HWC & OPD)",
    agency: "Union Ministry of Health & Family Welfare (C-DAC Mohali)",
    role: "Free national doctor-to-doctor and patient-to-doctor video telemedicine service.",
    status: "Fully operational across AP with 3.17 crore+ consultations recorded.",
  },
  {
    name: "Bala Sanjeevani & Plus",
    agency: "AP Women Development & Child Welfare Dept.",
    role: "Supplementary maternal and child nutrition through 55,607 Anganwadi Centres.",
    status: "Fully operational with revised hot-cooked meal menu rolled out Dec 2025.",
  },
];

export const SANJEEVANI_ADDONS: SanjeevaniAddon[] = [
  {
    id: "voice-loop",
    title: "Zero-portal Telugu voice follow-up and caretaker fallback",
    tier: "Immediate Voice",
    status: "Live",
    summary:
      "Calls basic 2G keypad phones on schedule, accepts 1/2/3 or spoken Telugu replies, and routes patients with no phone directly to a registered caretaker and ASHA worker.",
    prevents: "Missed chronic doses, uncontrolled hypertension, ketoacidosis, post-op sepsis.",
    costLever: "Pre-recorded Telugu audio clips and rules-first handling keep routine AI compute near zero.",
    integratesWith: "Sanjeevani DiNC 155337, 1,800 PHCs/UPHCs, 11,873 AAMs",
  },
  {
    id: "golden-hour",
    title: "Golden-hour micro-protocols for sudden emergencies",
    tier: "Immediate Voice",
    status: "Live",
    summary:
      "Two-step verified warm transfer passes diagnosis, medicines, and reported symptom straight to emergency dispatch for post-chemo fever, chest pain, stroke signs, and obstetric distress.",
    prevents: "Febrile neutropenia, STEMI heart attack, stroke, eclampsia, snakebite delays.",
    costLever: "Reuses existing 104/108 routing and 24 PM-ABHIM Critical Care Blocks.",
    integratesWith: "104, 108 ALS fleet, 24 Critical Care Blocks, 9 chemo hubs",
  },
  {
    id: "dpdp-consent",
    title: "Fifteen-second spoken Telugu DPDP consent receipt",
    tier: "Immediate Voice",
    status: "Planned",
    summary:
      "Plays plain-language Telugu audio consent before ABHA linking or ambient note capture, logs a timestamped preference, and lets residents revoke anytime through 155337.",
    prevents: "Unauthorized data exposure, insurer misuse, public trust collapse.",
    costLever: "Lightweight consent metadata inside CareX, zero extra app needed.",
    integratesWith: "CareX, ABHA EHR, DPDP Rules 2025 governance",
  },
  {
    id: "risk-41-tests",
    title: "41-test deterministic early risk interceptor",
    tier: "Early Prevention",
    status: "Planned",
    summary:
      "Computes eGFR and urine ACR trends for early kidney decline, FIB-4 scores from liver labs, youth 18–39 NCD tracks, and repeat Hb timers for severe anaemia using tests already funded.",
    prevents: "End-stage kidney failure, Uddanam CKDu, fatty liver cirrhosis, severe anaemia.",
    costLever: "Zero additional lab cost and zero LLM calls (pure clinical equations).",
    integratesWith: "104 auto-analyser vans, NTR Vaidya Pariksha, NCD 9-ailment cycle",
  },
  {
    id: "cancer-sla",
    title: "Seven-day cancer biopsy closure and HPV reminders",
    tier: "Early Prevention",
    status: "Planned",
    summary:
      "Starts a tracked referral clock after any positive oral, breast, or cervical screen until biopsy closure, while reminding parents about free school/PHC Gardasil-4 slots for 14-year-old girls.",
    prevents: "Late-stage oral, breast, and cervical cancer presentations.",
    costLever: "Shifts Stage-4 oncology costs toward early detection with simple voice reminders.",
    integratesWith: "NCD 4.0, 750 iBreast units, U-WIN HPV campaign, Cancer Atlas",
  },
  {
    id: "outbreak-heat",
    title: "Mandal outbreak, heat-stress, and TB contact radar",
    tier: "Early Prevention",
    status: "Planned",
    summary:
      "Aggregates anonymized symptom flags by mandal for early dengue/malaria response, triggers heat-wave hydration alerts for outdoor workers, and screens household contacts across TB hotspot villages.",
    prevents: "Seasonal vector outbreaks, heat-linked kidney injury, household TB spread.",
    costLever: "Software aggregation over existing calls, labs, and 100 offline X-ray units.",
    integratesWith: "APSACS, NTEP 4,126 hotspot villages, Uddanam clinics",
  },
  {
    id: "benefit-stacker",
    title: "Zero-leak AP scheme benefit stacker",
    tier: "Cost & Anti-Fraud",
    status: "Planned",
    summary:
      "Matches each patient's age, card, and diagnosis deterministically against existing cashless covers, wage-loss DBT, nutrition grants, and medical pensions so eligible households stop paying cash.",
    prevents: "Unclaimed Vay Vandana 70+ cover and catastrophic out-of-pocket medical bills.",
    costLever: "Static rules matrix unlocking already-budgeted state and central entitlements.",
    integratesWith: "Dr. NTR Vaidya Seva, PM-JAY, Aarogya Aasara, NTR Bharosa",
  },
  {
    id: "generic-shield",
    title: "Generic-first medicine shield and stockout alert",
    tier: "Cost & Anti-Fraud",
    status: "Planned",
    summary:
      "Checks free e-Aushadhi clinic stock first, points patients to the nearest Jan Aushadhi or AMRIT pharmacy when out of package, and escalates repeated shortages to APMSIDC.",
    prevents: "High retail costs for cardiac stents, oncology drugs, and chronic tablets.",
    costLever: "30%–50%+ typical savings via AMRIT (18 GMCs) and 316 Jan Aushadhi outlets.",
    integratesWith: "e-Aushadhi, AMRIT pharmacies, PMBJP Jan Aushadhi",
  },
  {
    id: "anti-fraud-48h",
    title: "48-hour post-discharge proof-of-care verification",
    tier: "Cost & Anti-Fraud",
    status: "Planned",
    summary:
      "One 20-second Telugu check asks discharged patients if admission occurred, if extra cash was requested, and if 10-day discharge medicines were handed over.",
    prevents: "Ghost billing, illegal out-of-pocket charges, and delayed honest hospital payouts.",
    costLever: "Helps curb leakage on a ₹4,000 cr assurance budget while speeding verified claims.",
    integratesWith: "Dr. NTR Vaidya Seva Trust, EHS, 4-stage claims audit",
  },
  {
    id: "earned-refills",
    title: "90-day earned refill packs for controlled chronic care",
    tier: "Cost & Anti-Fraud",
    status: "Planned",
    summary:
      "Stable patients with consecutive normal check-ins qualify for multi-month medicine bundles via 104 vans or VHCs, focusing nurse follow-up on uncontrolled cases.",
    prevents: "Missed BP and diabetes doses driven by monthly travel expense and lost wages.",
    costLever: "Lowers travel burden and trims routine PHC queue pressure.",
    integratesWith: "e-Aushadhi, 104 Mobile Medical Units, Village Health Clinics",
  },
  {
    id: "tribal-offline",
    title: "Offline-first tribal Agency care pack across 7 ITDAs",
    tier: "Tribal & Frontline",
    status: "Planned",
    summary:
      "Local burst-sync queues for low-signal hamlets, short Koya/Savara/Lambadi voice prompts, bike ambulance relay into Birth Waiting Homes, and sickle cell card tracking.",
    prevents: "Remote obstetric deaths, delayed sickle cell care, and tribal card exclusion.",
    costLever: "Runs on existing ASHA/ANM phones with SMS-compressed sync.",
    integratesWith: "7 ITDAs, 111 Birth Waiting Homes, NSCAEM 14.9L screenings",
  },
  {
    id: "asha-telemanas",
    title: "Top-10 daily ASHA worklist and PHQ-2 mental health link",
    tier: "Tribal & Frontline",
    status: "Planned",
    summary:
      "Replaces sprawling lists with ten ranked daily actions, lets workers record short Telugu voice notes, and embeds a two-question mood check routing directly to Tele-MANAS 14416.",
    prevents: "Frontline burnout across 60 merged portals and untreated chronic-care depression.",
    costLever: "Zero extra staff cost; leverages existing Tele-MANAS counsellors.",
    integratesWith: "Tele-MANAS 14416, Care Provider App, ASHA/ANM teams",
  },
];

export const AP_SCHEMES: ApScheme[] = [
  {
    id: "sanjeevani",
    name: "Project Sanjeevani (CareX / Tata DiNC)",
    category: "Digital primary care & diagnostics",
    benefit: "Universal free screening (41 blood tests) and ABHA-linked electronic health record across 1,800 PHCs/UPHCs.",
    helpline: "155337",
    actionNote: "Carry Aadhaar for ABHA linking, active mobile number, and past prescriptions to the PHC Sanjeevani Desk.",
    matches: () => true,
  },
  {
    id: "vay-vandana",
    name: "Ayushman Vay Vandana Card (70+)",
    category: "Universal senior hospital cover",
    benefit: "₹5 lakh/year cashless inpatient cover with no income test; exclusive top-up for seniors inside PM-JAY families.",
    helpline: "14555",
    actionNote: "Enroll via Aadhaar e-KYC at beneficiary.nha.gov.in or Ayushman App.",
    matches: ({ age }) => age >= 70,
  },
  {
    id: "ntr-vaidya-seva",
    name: "Dr. NTR Vaidya Seva (Hybrid Policy)",
    category: "Cashless secondary & tertiary care",
    benefit: "Up to ₹25 lakh/family/year cashless cover across 3,257 procedures for Rice Card and ≤₹5L households (cancer noted uncapped).",
    helpline: "104",
    actionNote: "Confirm empanelment and package code at the hospital Vaidya Mitra desk before admission.",
    matches: ({ income }) => income === "BPL_RICE_CARD",
  },
  {
    id: "uhp-apl",
    name: "Universal Health Policy, APL Tier",
    category: "Cashless cover (in transition)",
    benefit: "Planned ₹2.50 lakh/family/year cover for 20 lakh APL households through a tendered insurer.",
    helpline: "104",
    actionNote: "Check live notifications on drntrvaidyaseva.ap.gov.in before assuming private hospital cashless admission.",
    statusNote: "Insurer onboarding remains in transition entering 2027.",
    matches: ({ income }) => income === "APL",
  },
  {
    id: "ehs",
    name: "Employees Health Scheme (EHS)",
    category: "Public employee health cover",
    benefit: "Cashless ₹2 lakh per illness episode (unlimited episodes), chronic OP care, and 30-day follow-up.",
    helpline: "104",
    actionNote: "Verify EHS card and empaneled hospital status via the Vaidya Mitra desk.",
    matches: ({ income }) => income === "GOVT_EMPLOYEE",
  },
  {
    id: "wjhs",
    name: "Working Journalists Health Scheme (WJHS)",
    category: "Accredited journalist cover",
    benefit: "EHS-equivalent ₹2 lakh per illness episode cashless cover with unlimited episodes.",
    helpline: "104",
    actionNote: "Coordinate card activation through I&PR and Dr. NTR Vaidya Seva Trust.",
    matches: ({ income }) => income === "JOURNALIST",
  },
  {
    id: "aarogya-aasara",
    name: "Aarogya Aasara Wage-Loss Support",
    category: "Post-operative DBT",
    benefit: "₹225/day (up to ₹5,000/month) recovery allowance for 15–90 days across 1,500+ surgeries.",
    helpline: "104",
    actionNote: "Ensure Aadhaar-seeded bank account is checked by Vaidya Mitra at hospital discharge.",
    matches: ({ income, need }) =>
      income === "BPL_RICE_CARD" && need === "SURGERY_DISCHARGE",
  },
  {
    id: "ntep-nikshay",
    name: "NTEP & Nikshay Poshan Yojana",
    category: "TB diagnosis, drugs & nutrition",
    benefit: "Free TB diagnostics and therapy plus ₹1,000/month DBT nutritional support and Ni-kshay Mitra food baskets.",
    helpline: "1800-11-6666",
    actionNote: "Confirm the clinic notifies the case on nikshay.in so DBT payments begin.",
    matches: ({ need }) => need === "TB",
  },
  {
    id: "ntr-bharosa",
    name: "NTR Bharosa Chronic & Disability Pensions",
    category: "Monthly cash social security",
    benefit: "₹15,000/mo bedridden paralysis/MD, ₹10,000/mo CKDu/dialysis/thalassemia/sickle cell, ₹6,000/mo disability, ₹4,000/mo ART.",
    helpline: "104",
    actionNote: "Apply at Grama/Ward Sachivalayam with specialist/SADAREM verification and Rice Card.",
    matches: ({ income, need }) =>
      income === "BPL_RICE_CARD" && need === "CKD_DISABILITY",
  },
  {
    id: "maternal-suite",
    name: "102 Thalli Bidda Express & NTR Baby Kit",
    category: "Maternal & newborn discharge",
    benefit: "Free AC drop-back home, 14-item newborn care kit at public hospitals, plus zero-expense JSSK delivery and PMMVY.",
    helpline: "102",
    actionNote: "Request 102 transport and the NTR Baby Kit before leaving the government maternity ward.",
    matches: ({ need }) => need === "MATERNAL_CHILD",
  },
  {
    id: "amrit-pmbjp",
    name: "AMRIT Pharmacies & Jan Aushadhi Kendras",
    category: "Out-of-pocket drug savings",
    benefit: "30%–50%+ discounts on 6,500+ branded oncology/cardiac drugs and stents (AMRIT) and 2,110 generics (PMBJP).",
    helpline: "104",
    actionNote: "Check free e-Aushadhi clinic supply first, then compare out-of-package medicines at nearest store.",
    matches: ({ need }) =>
      need === "GENERAL_NCD" ||
      need === "CANCER" ||
      need === "CKD_DISABILITY" ||
      need === "SURGERY_DISCHARGE",
  },
  {
    id: "tele-manas",
    name: "Tele-MANAS Mental Health Support",
    category: "24×7 counselling helpline",
    benefit: "Free multilingual phone counselling, video consults, and specialist referrals through Vijayawada and Visakhapatnam cells.",
    helpline: "14416",
    actionNote: "Dial 14416 or 1-800-891-4416 anytime for stress, depression, insomnia, or caregiver distress.",
    matches: ({ need }) =>
      need === "CANCER" || need === "CKD_DISABILITY" || need === "GENERAL_NCD",
  },
  {
    id: "cancer-hubs",
    name: "AP Cancer Atlas & 9 District Chemo Hubs",
    category: "Decentralized oncology",
    benefit: "Day-care chemotherapy closer to home plus tertiary referral care and post-chemo follow-up.",
    helpline: "104",
    actionNote: "Request referral mapping through PHC Sanjeevani Desk and Vaidya Mitra for cycle tracking.",
    matches: ({ need }) => need === "CANCER",
  },
  {
    id: "cmrf",
    name: "Chief Minister's Relief Fund (CMRF)",
    category: "Discretionary emergency aid",
    benefit: "Same-day Letter of Credit (LOC) for uncovered emergencies or post-treatment bill reimbursement.",
    helpline: "104",
    actionNote: "File via apcmrf.ap.gov.in within 90–100 days of discharge with original bills and case sheets.",
    matches: ({ income, need }) =>
      income !== "GOVT_EMPLOYEE" &&
      (need === "CANCER" || need === "SURGERY_DISCHARGE"),
  },
];

export const AP_HELPLINES: ApHelpline[] = [
  {
    number: "155337",
    service: "Project Sanjeevani (Tata DiNC)",
    hours: "Mon–Sat, 9 AM–4 PM",
    portal: "hmfw.ap.gov.in",
    whenToCall: "Care coordination, PHC referrals, chronic-care follow-up",
  },
  {
    number: "108",
    service: "Emergency Ambulance (ALS / BLS)",
    hours: "24×7 toll-free",
    portal: "hmfw.ap.gov.in",
    whenToCall: "Cardiac, stroke, trauma, obstetric, or sudden critical symptoms",
  },
  {
    number: "104",
    service: "Health Information & NTR Vaidya Seva",
    hours: "24×7 toll-free",
    portal: "drntrvaidyaseva.ap.gov.in",
    whenToCall: "Scheme eligibility, EHS/WJHS queries, mobile medical unit schedule",
  },
  {
    number: "102",
    service: "Thalli Bidda Express",
    hours: "24×7 toll-free",
    portal: "hmfw.ap.gov.in",
    whenToCall: "Free post-delivery mother and newborn hospital-to-home drop-back",
  },
  {
    number: "14416",
    service: "Tele-MANAS Mental Health",
    hours: "24×7 toll-free",
    portal: "telemanas.mohfw.gov.in",
    whenToCall: "Psychological distress, depression, insomnia, addiction, caregiver support",
  },
  {
    number: "14555",
    service: "Ayushman Bharat PM-JAY & Vay Vandana",
    hours: "24×7 toll-free",
    portal: "beneficiary.nha.gov.in",
    whenToCall: "70+ senior card enrollment and national hospital portability",
  },
  {
    number: "1800-11-6666",
    service: "TB Sampark (NTEP / Ni-kshay)",
    hours: "Toll-free",
    portal: "nikshay.in",
    whenToCall: "Free TB testing, therapy tracking, and ₹1,000/month DBT queries",
  },
];

export function getEligibleSchemes(ctx: {
  age: number;
  income: IncomeCategory;
  need: ClinicalNeed;
}): ApScheme[] {
  return AP_SCHEMES.filter((scheme) => scheme.matches(ctx));
}

export function mapTrackToClinicalNeed(track: string): ClinicalNeed {
  if (track === "LONG_TERM_CANCER") return "CANCER";
  if (track === "POST_DISCHARGE") return "SURGERY_DISCHARGE";
  return "GENERAL_NCD";
}
