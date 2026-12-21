import type { ConditionTrack, SupportedLanguage } from "./types";

export type PromptAudioKey =
  | "daily_medicine"
  | "post_discharge"
  | "long_term_cancer"
  | "routine_45day"
  | "ai_agent_greeting"
  | "confirm_critical"
  | "helpline_bridge"
  | "cancel_false_alarm"
  | "normal_ok"
  | "mild_issue"
  | "no_answer";

export const LANGUAGE_BCP47: Record<
  SupportedLanguage,
  "te-IN" | "hi-IN" | "en-IN"
> = {
  te: "te-IN",
  hi: "hi-IN",
  en: "en-IN",
};

export const LANGUAGE_LABELS: Record<SupportedLanguage, string> = {
  te: "Telugu (తెలుగు)",
  hi: "Hindi (हिंदी)",
  en: "English",
};

export const PROMPT_AUDIO_FILES: Record<PromptAudioKey, string> = {
  daily_medicine: "/audio/daily_medicine.wav",
  post_discharge: "/audio/post_discharge.wav",
  long_term_cancer: "/audio/long_term_cancer.wav",
  routine_45day: "/audio/routine_45day.wav",
  ai_agent_greeting: "/audio/ai_agent_greeting.wav",
  confirm_critical: "/audio/confirm_critical.wav",
  helpline_bridge: "/audio/helpline_bridge.wav",
  cancel_false_alarm: "/audio/cancel_false_alarm.wav",
  normal_ok: "/audio/normal_ok.wav",
  mild_issue: "/audio/mild_issue.wav",
  no_answer: "/audio/no_answer.wav",
};

export const LANG_MENU_AUDIO_PATH = "/audio/lang_menu.wav";

export const LANG_MENU_TEXT =
  "నమస్కారం! తెలుగు కోసం 1 నొక్కండి. नमस्ते! हिंदी के लिए 2 दबाएँ। Hello! For English, press 3.";

export const LOCALIZED_PROMPTS: Record<
  SupportedLanguage,
  Record<PromptAudioKey, string>
> = {
  te: {
    daily_medicine:
      "నమస్కారం! మీరు ఉదయం మరియు రాత్రి వేసుకోవాల్సిన మీ బిళ్ళలు సమయానికి వేసుకున్నారా? వేసుకుంటే 1 నొక్కండి, తర్వాత వేసుకుంటే 2 నొక్కండి, ఏదైనా అసౌకర్యం లేదా సమస్య ఉంటే 3 నొక్కండి.",
    post_discharge:
      "నమస్కారం! ఆసుపత్రి నుండి ఇంటికి వచ్చాక మీ ఆరోగ్యం ఎలా ఉంది? మందుల వల్ల ఎటువంటి దుష్ప్రభావాలు, జ్వరం లేదా కుట్ల దగ్గర నొప్పి లేకపోతే 1 నొక్కండి, చిన్న అసౌకర్యం ఉంటే 2 నొక్కండి, తీవ్రమైన నొప్పి లేదా జ్వరం ఉంటే వెంటనే 3 నొక్కండి.",
    long_term_cancer:
      "నమస్కారం! కీమోథెరపీ తర్వాత మీ ఆరోగ్యం ఎలా ఉంది? చలితో కూడిన జ్వరం, ఆగని వాంతులు లేదా తీవ్రమైన నీరసం లేకపోతే 1 నొక్కండి, కొంచెం నీరసంగా ఉంటే 2 నొక్కండి, చలి జ్వరం లేదా తీవ్రమైన లక్షణాలు ఉంటే వెంటనే 3 నొక్కండి.",
    routine_45day:
      "నమస్కారం! ఇది మీ 45 రోజుల సాధారణ ఆరోగ్య పలకరింపు కాల్. గత కొద్ది వారాల్లో మీరు ఎలా ఉన్నారు? మీ నిద్ర, శక్తి బాగున్నాయా? ఏదైనా చిన్నపాటి తలనొప్పి, దగ్గు, నీరసం లేదా ఇతర ఆరోగ్య సమస్యలు అనిపిస్తే దయచేసి చెప్పండి.",
    ai_agent_greeting:
      "నమస్కారం! నేను ఆరోగ్యవాణి AI నర్స్ అసిస్టెంట్‌ని. ఈ రోజు మీకు ఎలా అనిపిస్తోంది? ఏదైనా లక్షణాలు లేదా మందుల గురించి నేరుగా మాట్లాడి చెప్పండి.",
    confirm_critical:
      "తీవ్రమైన సమస్య ఉందా? హెల్ప్‌లైన్‌కు కలపడానికి మళ్ళీ 1 నొక్కండి. పొరపాటున నొక్కితే 2 నొక్కండి.",
    helpline_bridge:
      "మీ కాల్‌ను వెంటనే 104 / 108 మెడికల్ హెల్ప్‌లైన్ డాక్టర్‌కు కలుపుతున్నాము. దయచేసి లైన్‌లో ఉండండి.",
    cancel_false_alarm:
      "సరే అండీ, హెల్ప్‌లైన్ కాల్ రద్దు చేయబడింది. జాగ్రత్తగా ఉండండి.",
    normal_ok:
      "ధన్యవాదాలు! మీరు మందులు వేసుకుని ఆరోగ్యంగా ఉన్నందుకు సంతోషం. జాగ్రత్తగా ఉండండి.",
    mild_issue:
      "సరే అండీ, మేము మీ కుటుంబ సంరక్షకులకు సమాచారం పంపాము. రెండు గంటల్లో మళ్ళీ గుర్తు చేస్తాము.",
    no_answer: "సమాధానం అందలేదు. మేము మళ్ళీ కాల్ చేస్తాము.",
  },
  hi: {
    daily_medicine:
      "नमस्ते! क्या आपने सुबह और रात की अपनी दवाइयाँ समय पर ली हैं? अगर ले ली हैं तो 1 दबाएँ, बाद में लेंगे तो 2 दबाएँ, और किसी भी परेशानी या असुविधा के लिए 3 दबाएँ।",
    post_discharge:
      "नमस्ते! अस्पताल से घर आने के बाद अब आपकी तबीयत कैसी है? अगर दवाओं का कोई दुष्प्रभाव, बुखार या टांकों में दर्द नहीं है तो 1 दबाएँ, हल्की परेशानी है तो 2 दबाएँ, तेज़ दर्द या बुखार है तो तुरंत 3 दबाएँ। किसी साइड इफेक्ट के बारे में बताना हो तो सीधे बोलें।",
    long_term_cancer:
      "नमस्ते! कीमोथेरेपी के बाद आपकी तबीयत कैसी है? अगर ठंड लगकर बुखार, लगातार उल्टी या ज़्यादा कमज़ोरी नहीं है तो 1 दबाएँ, हल्की कमज़ोरी है तो 2 दबाएँ, तेज़ बुखार या गंभीर लक्षण हों तो तुरंत 3 दबाएँ। किसी साइड इफेक्ट के बारे में बताना हो तो सीधे बोलें।",
    routine_45day:
      "नमस्ते! यह आपकी 45 दिनों की सामान्य स्वास्थ्य बातचीत कॉल है। पिछले कुछ हफ्तों से आप कैसा महसूस कर रहे हैं? नींद और ऊर्जा ठीक है न? अगर कोई छोटी-मोटी परेशानी, जैसे हल्का सिरदर्द, खांसी या थकान हो, तो बेझिझक बताएँ।",
    ai_agent_greeting:
      "नमस्ते! मैं आरोग्यवाणी की AI हेल्थ असिस्टेंट हूँ। आज आपकी तबीयत कैसी है? कोई भी लक्षण या दवा से जुड़ा सवाल हो, सीधे बोलकर बताएँ।",
    confirm_critical:
      "क्या यह गंभीर समस्या है? हेल्पलाइन से जुड़ने के लिए फिर से 1 दबाएँ। गलती से दब गया हो तो 2 दबाएँ।",
    helpline_bridge:
      "हम आपकी कॉल तुरंत 104 या 108 मेडिकल हेल्पलाइन डॉक्टर से जोड़ रहे हैं। कृपया लाइन पर बने रहें।",
    cancel_false_alarm:
      "ठीक है, हेल्पलाइन कॉल रद्द कर दी गई है। अपना ध्यान रखें।",
    normal_ok:
      "धन्यवाद! हमें खुशी है कि आपने दवाइयाँ ली हैं और आप स्वस्थ हैं। अपना ध्यान रखें।",
    mild_issue:
      "ठीक है, हमने आपके परिवार के देखभालकर्ता को सूचना भेज दी है। हम दो घंटे में फिर से याद दिलाएँगे।",
    no_answer: "हमें आपका जवाब नहीं मिला। हम दोबारा कॉल करेंगे।",
  },
  en: {
    daily_medicine:
      "Hello! Have you taken your morning and night medicines on time? Press 1 if you have taken them, press 2 if you will take them later, or press 3 if you feel unwell or have any discomfort.",
    post_discharge:
      "Hello! How are you feeling after coming home from the hospital? Press 1 if you have no fever, wound pain, or side effects, press 2 for mild discomfort, or press 3 right away for severe pain or fever. You can also speak directly about any side effects.",
    long_term_cancer:
      "Hello! How are you feeling after chemotherapy? Press 1 if you have no fever with chills, unstoppable vomiting, or severe weakness, press 2 for mild fatigue, or press 3 right away for high fever or serious symptoms. You can also speak directly about any side effects.",
    routine_45day:
      "Hello! This is your friendly 45-day routine wellness check-in. You haven't needed a hospital visit, so we're just checking in on how you feel overall. Are your energy and sleep good, or have you noticed any small health issues like a mild cough, headache, or fatigue?",
    ai_agent_greeting:
      "Hello! I am the ArogyaVani AI health assistant. How are you feeling today? Go ahead and speak naturally about any symptoms, side effects, or questions.",
    confirm_critical:
      "Is this a serious emergency? Press 1 again to connect to the medical helpline. Press 2 if you pressed by mistake.",
    helpline_bridge:
      "We are connecting your call to the 104 or 108 medical helpline doctor now. Please stay on the line.",
    cancel_false_alarm:
      "Okay, the helpline transfer has been cancelled. Please take care of yourself.",
    normal_ok:
      "Thank you! We are glad you took your medicines and are feeling well. Please take care.",
    mild_issue:
      "Okay, we have notified your family caretaker to check in on you. We will remind you again in two hours.",
    no_answer: "We did not receive a response. We will call you again shortly.",
  },
};

const MATCH_SUBSTRINGS: Array<{
  lang: SupportedLanguage;
  key: PromptAudioKey;
  match: string;
}> = [
  // Telugu
  { lang: "te", key: "daily_medicine", match: "మీరు ఉదయం మరియు రాత్రి వేసుకోవాల్సిన మీ బిళ్ళలు" },
  { lang: "te", key: "post_discharge", match: "ఆసుపత్రి నుండి ఇంటికి వచ్చాక మీ ఆరోగ్యం ఎలా ఉంది" },
  { lang: "te", key: "long_term_cancer", match: "కీమోథెరపీ తర్వాత మీ ఆరోగ్యం ఎలా ఉంది" },
  { lang: "te", key: "confirm_critical", match: "తీవ్రమైన సమస్య ఉందా? హెల్ప్‌లైన్‌కు కలపడానికి" },
  { lang: "te", key: "helpline_bridge", match: "మీ కాల్‌ను వెంటనే 104 / 108 మెడికల్ హెల్ప్‌లైన్" },
  { lang: "te", key: "cancel_false_alarm", match: "హెల్ప్‌లైన్ కాల్ రద్దు చేయబడింది" },
  { lang: "te", key: "normal_ok", match: "మీరు మందులు వేసుకుని ఆరోగ్యంగా ఉన్నందుకు సంతోషం" },
  { lang: "te", key: "mild_issue", match: "మేము మీ కుటుంబ సంరక్షకులకు సమాచారం పంపాము" },
  { lang: "te", key: "no_answer", match: "సమాధానం అందలేదు" },
  // Hindi
  { lang: "hi", key: "daily_medicine", match: "सुबह और रात की अपनी दवाइयाँ समय पर ली हैं" },
  { lang: "hi", key: "post_discharge", match: "अस्पताल से घर आने के बाद अब आपकी तबीयत कैसी है" },
  { lang: "hi", key: "long_term_cancer", match: "कीमोथेरेपी के बाद आपकी तबीयत कैसी है" },
  { lang: "hi", key: "confirm_critical", match: "क्या यह गंभीर समस्या है? हेल्पलाइन से जुड़ने" },
  { lang: "hi", key: "helpline_bridge", match: "104 या 108 मेडिकल हेल्पलाइन डॉक्टर से जोड़ रहे हैं" },
  { lang: "hi", key: "cancel_false_alarm", match: "हेल्पलाइन कॉल रद्द कर दी गई है" },
  { lang: "hi", key: "normal_ok", match: "हमें खुशी है कि आपने दवाइयाँ ली हैं" },
  { lang: "hi", key: "mild_issue", match: "परिवार के देखभालकर्ता को सूचना भेज दी है" },
  { lang: "hi", key: "no_answer", match: "हमें आपका जवाब नहीं मिला" },
  // English
  { lang: "en", key: "daily_medicine", match: "taken your morning and night medicines on time" },
  { lang: "en", key: "post_discharge", match: "feeling after coming home from the hospital" },
  { lang: "en", key: "long_term_cancer", match: "feeling after chemotherapy" },
  { lang: "en", key: "confirm_critical", match: "Is this a serious emergency" },
  { lang: "en", key: "helpline_bridge", match: "connecting your call to the 104 or 108 medical helpline" },
  { lang: "en", key: "cancel_false_alarm", match: "helpline transfer has been cancelled" },
  { lang: "en", key: "normal_ok", match: "glad you took your medicines and are feeling well" },
  { lang: "en", key: "mild_issue", match: "notified your family caretaker to check in" },
  { lang: "en", key: "no_answer", match: "did not receive a response" },
];

export function parseSupportedLanguage(raw?: string | null): SupportedLanguage {
  const val = (raw ?? "").trim().toLowerCase();
  if (val === "hi" || val === "2") return "hi";
  if (val === "en" || val === "3") return "en";
  return "te";
}

export function getAudioKeyForTrack(track: ConditionTrack): PromptAudioKey {
  if (track === "POST_DISCHARGE") return "post_discharge";
  if (track === "LONG_TERM_CANCER") return "long_term_cancer";
  return "daily_medicine";
}

export function getAudioPath(
  key: PromptAudioKey | "lang_menu",
  lang: SupportedLanguage = "te"
): string {
  if (key === "lang_menu") return LANG_MENU_AUDIO_PATH;
  if (lang === "hi") return `/audio/hi/${key}.wav`;
  if (lang === "en") return `/audio/en/${key}.wav`;
  return PROMPT_AUDIO_FILES[key];
}

export function getLocalizedPromptText(
  key: PromptAudioKey | "lang_menu",
  lang: SupportedLanguage = "te"
): string {
  if (key === "lang_menu") return LANG_MENU_TEXT;
  return LOCALIZED_PROMPTS[lang]?.[key] ?? LOCALIZED_PROMPTS.te[key];
}

export function resolveLocalAudioPath(
  text: string,
  lang?: SupportedLanguage
): string | null {
  if (text.includes("తెలుగు కోసం 1") || text.includes("हिंदी के लिए 2")) {
    return LANG_MENU_AUDIO_PATH;
  }
  const hit = MATCH_SUBSTRINGS.find(
    (entry) => (!lang || entry.lang === lang) && text.includes(entry.match)
  );
  if (hit) return getAudioPath(hit.key, hit.lang);
  const anyHit = MATCH_SUBSTRINGS.find((entry) => text.includes(entry.match));
  return anyHit ? getAudioPath(anyHit.key, anyHit.lang) : null;
}

export function getAudioPathForTrack(
  track: ConditionTrack,
  lang: SupportedLanguage = "te"
): string {
  return getAudioPath(getAudioKeyForTrack(track), lang);
}
