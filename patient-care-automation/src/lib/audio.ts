export type PromptAudioKey =
  | "daily_medicine"
  | "post_discharge"
  | "long_term_cancer"
  | "confirm_critical"
  | "helpline_bridge"
  | "cancel_false_alarm"
  | "normal_ok"
  | "mild_issue"
  | "no_answer";

export const PROMPT_AUDIO_FILES: Record<PromptAudioKey, string> = {
  daily_medicine: "/audio/daily_medicine.wav",
  post_discharge: "/audio/post_discharge.wav",
  long_term_cancer: "/audio/long_term_cancer.wav",
  confirm_critical: "/audio/confirm_critical.wav",
  helpline_bridge: "/audio/helpline_bridge.wav",
  cancel_false_alarm: "/audio/cancel_false_alarm.wav",
  normal_ok: "/audio/normal_ok.wav",
  mild_issue: "/audio/mild_issue.wav",
  no_answer: "/audio/no_answer.wav",
};

const TEXT_TO_AUDIO_PATH: Array<{ match: string; path: string }> = [
  {
    match: "మీరు ఉదయం మరియు రాత్రి వేసుకోవాల్సిన మీ బిళ్ళలు",
    path: PROMPT_AUDIO_FILES.daily_medicine,
  },
  {
    match: "ఆసుపత్రి నుండి ఇంటికి వచ్చాక మీ ఆరోగ్యం ఎలా ఉంది",
    path: PROMPT_AUDIO_FILES.post_discharge,
  },
  {
    match: "కీమోథెరపీ తర్వాత మీ ఆరోగ్యం ఎలా ఉంది",
    path: PROMPT_AUDIO_FILES.long_term_cancer,
  },
  {
    match: "తీవ్రమైన సమస్య ఉందా? హెల్ప్‌లైన్‌కు కలపడానికి",
    path: PROMPT_AUDIO_FILES.confirm_critical,
  },
  {
    match: "మీ కాల్‌ను వెంటనే 104 / 108 మెడికల్ హెల్ప్‌లైన్",
    path: PROMPT_AUDIO_FILES.helpline_bridge,
  },
  {
    match: "హెల్ప్‌లైన్ కాల్ రద్దు చేయబడింది",
    path: PROMPT_AUDIO_FILES.cancel_false_alarm,
  },
  {
    match: "మీరు మందులు వేసుకుని ఆరోగ్యంగా ఉన్నందుకు సంతోషం",
    path: PROMPT_AUDIO_FILES.normal_ok,
  },
  {
    match: "మేము మీ కుటుంబ సంరక్షకులకు సమాచారం పంపాము",
    path: PROMPT_AUDIO_FILES.mild_issue,
  },
  {
    match: "సమాధానం అందలేదు",
    path: PROMPT_AUDIO_FILES.no_answer,
  },
];

export function resolveLocalAudioPath(text: string): string | null {
  const hit = TEXT_TO_AUDIO_PATH.find((entry) => text.includes(entry.match));
  return hit ? hit.path : null;
}

export function getAudioPathForTrack(
  track: "DAILY_MEDICINE" | "POST_DISCHARGE" | "LONG_TERM_CANCER"
): string {
  if (track === "POST_DISCHARGE") return PROMPT_AUDIO_FILES.post_discharge;
  if (track === "LONG_TERM_CANCER") return PROMPT_AUDIO_FILES.long_term_cancer;
  return PROMPT_AUDIO_FILES.daily_medicine;
}
