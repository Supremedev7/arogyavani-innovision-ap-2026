export interface BeatAudioSpec {
  id: string;
  file: string;
  durationSec: number;
  caption: string;
}

export const AGENCY_SURVEY_BARS = [
  {
    label: "Empanelled hospitals in Agency mandals",
    value: 0,
    display: "0 of 72",
    color: "#9E1B32",
    note: "No network facility inside tribal Agency blocks",
  },
  {
    label: "Respondents with active linked card",
    value: 34,
    display: "34%",
    color: "#4A5F62",
    note: "n = 150 tribal beneficiaries surveyed",
  },
  {
    label: "Paid partial or full out-of-pocket charges",
    value: 61,
    display: "61%",
    color: "#9A5B13",
    note: "Despite reaching urban empanelled hospitals",
  },
] as const;

export const SANJEEVANI_DISAMBIGUATION = [
  {
    name: "Project Sanjeevani",
    org: "AP Health Dept · Tata MD · Gates",
    role: "CareX EHR backbone, 41 free village tests, Digital Nerve Centre",
    highlighted: true,
  },
  {
    name: "eSanjeevani",
    org: "Union MoHFW · C-DAC Mohali",
    role: "National free doctor-patient video telemedicine (3.17 Cr+ consults)",
    highlighted: false,
  },
  {
    name: "Bala Sanjeevani",
    org: "AP Women & Child Welfare Dept",
    role: "Supplementary nutrition via 55,607 Anganwadi Centres",
    highlighted: false,
  },
] as const;

export const SANJEEVANI_KPIS = [
  { value: "1,800", label: "PHCs & UPHCs in trial" },
  { value: "28", label: "Districts covered" },
  { value: "60", label: "Portals unified in CareX" },
  { value: "41", label: "Free village blood tests" },
] as const;

export const GO_185_BARS = [
  { label: "Original PHC-Only", value: 371, color: "#8C9B9D", sub: "Initial 5-yr estimate" },
  { label: "Core Statewide", value: 415.36, color: "#0B6E72", sub: "State + NHM/AYUSH" },
  { label: "Total Explicit", value: 433.35, color: "#0D1F22", sub: "+ ₹17.99 Cr HMIS" },
] as const;

export const AP_BUDGET_BARS = [
  { label: "Medical Education", value: 9381, max: 10000, color: "#0D1F22" },
  { label: "Health & Family Welfare", value: 5352, max: 10000, color: "#0B6E72" },
  { label: "Public Health", value: 2583, max: 10000, color: "#4A5F62" },
  { label: "Secondary Health", value: 1549, max: 10000, color: "#7B8E90" },
  { label: "AYUSH", value: 385, max: 10000, color: "#A4B2B4" },
] as const;

export const CAPTIONS: Record<string, string> = {
  s1: "When a patient leaves the hospital, recovery begins at home. Yet between discharge and the next clinic visit, most follow-up simply disappears.",
  s2: "Roughly 80 lakh Andhra Pradesh residents live with severe chronic illness. A Visakhapatnam tribal Agency survey found 0 of 72 empanelled hospitals inside Agency mandals, and 61% still paying out of pocket.",
  s3: "Project Sanjeevani unifies 60 portals and 41 free village tests across 1,800 clinics — yet its ₹433.35 Cr outlay excludes ongoing AI and cloud compute.",
  s4: "ArogyaVani plugs directly downstream of Sanjeevani CareX. No new patient apps. Every discharge triggers a voice check-in, caretaker handoff, and live care desk.",
  s5: "Patients answer on any keypad phone in their own language: press 1 for okay, 2 for a missed dose or mild issue — or route no-phone elders straight to a caretaker and ASHA worker.",
  s6: "A negation guard filters phrases like 'no fever,' and a two-step check lets callers cancel accidental presses — while confirmed emergencies transfer straight to 104 or 108.",
  s7: "Running live AI on every call would strain public budgets. Our illustrative model shifts ~90% of routine check-ins to rules and pre-recorded voice, reserving AI only for open-ended speech.",
  s8: "ArogyaVani. Live today. Built for every patient Sanjeevani reaches.",
};

// Exact durations synced to en-US-AndrewNeural Edge TTS WAV clips (+ breathing room)
export const SCENE_FRAMES_DEFAULT = {
  s1: 300, // VO 8.71s  -> 10.0s @ 30fps
  s2: 660, // VO 20.30s -> 22.0s @ 30fps
  s3: 550, // VO 16.68s -> 18.3s @ 30fps
  s4: 470, // VO 14.04s -> 15.7s @ 30fps
  s5: 480, // VO 14.33s -> 16.0s @ 30fps
  s6: 525, // VO 15.77s -> 17.5s @ 30fps
  s7: 510, // VO 15.29s -> 17.0s @ 30fps
  s8: 210, // VO 5.02s  -> 7.0s  @ 30fps
} as const;
