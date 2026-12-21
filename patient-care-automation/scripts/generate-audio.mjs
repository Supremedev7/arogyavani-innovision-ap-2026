import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { GoogleGenAI } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, "..");
const AUDIO_DIR = path.join(ROOT, "public", "audio");
const ENV_LOCAL = path.join(ROOT, ".env.local");

export const AUDIO_MANIFEST = [
  // Trilingual language selector (played first on outbound calls)
  {
    lang: "menu",
    file: "lang_menu.wav",
    style:
      "warm, clear, calm healthcare nurse voice speaking Telugu, then Hindi, then Indian English slowly and clearly",
    text: "నమస్కారం! తెలుగు కోసం 1 నొక్కండి. नमस्ते! हिंदी के लिए 2 दबाएँ। Hello! For English, press 3.",
  },

  // Telugu (kept at public/audio/*.wav for backward compatibility)
  {
    lang: "te",
    file: "daily_medicine.wav",
    style: "warm, calm, clear rural healthcare nurse tone in Telugu",
    text: "నమస్కారం! మీరు ఉదయం మరియు రాత్రి వేసుకోవాల్సిన మీ బిళ్ళలు సమయానికి వేసుకున్నారా? వేసుకుంటే 1 నొక్కండి, తర్వాత వేసుకుంటే 2 నొక్కండి, ఏదైనా అసౌకర్యం లేదా సమస్య ఉంటే 3 నొక్కండి.",
  },
  {
    lang: "te",
    file: "post_discharge.wav",
    style: "warm, calm, clear rural healthcare nurse tone in Telugu",
    text: "నమస్కారం! ఆసుపత్రి నుండి ఇంటికి వచ్చాక మీ ఆరోగ్యం ఎలా ఉంది? మందుల వల్ల ఎటువంటి దుష్ప్రభావాలు, జ్వరం లేదా కుట్ల దగ్గర నొప్పి లేకపోతే 1 నొక్కండి, చిన్న అసౌకర్యం ఉంటే 2 నొక్కండి, తీవ్రమైన నొప్పి లేదా జ్వరం ఉంటే వెంటనే 3 నొక్కండి. సైడ్ ఎఫెక్ట్స్ గురించి మాట్లాడాలంటే నేరుగా చెప్పండి.",
  },
  {
    lang: "te",
    file: "long_term_cancer.wav",
    style: "warm, calm, clear rural healthcare nurse tone in Telugu",
    text: "నమస్కారం! కీమోథెరపీ తర్వాత మీ ఆరోగ్యం ఎలా ఉంది? చలితో కూడిన జ్వరం, ఆగని వాంతులు లేదా తీవ్రమైన నీరసం లేకపోతే 1 నొక్కండి, కొంచెం నీరసంగా ఉంటే 2 నొక్కండి, చలి జ్వరం లేదా తీవ్రమైన లక్షణాలు ఉంటే వెంటనే 3 నొక్కండి. సైడ్ ఎఫెక్ట్స్ గురించి మాట్లాడాలంటే నేరుగా చెప్పండి.",
  },
  {
    lang: "te",
    file: "routine_45day.wav",
    style:
      "warm, friendly, calm, smooth natural human voice at relaxed lower pitch in Telugu",
    text: "నమస్కారం! ఇది మీ 45 రోజుల సాధారణ ఆరోగ్య పలకరింపు కాల్. గత కొద్ది వారాల్లో మీరు ఎలా ఉన్నారు? మీ నిద్ర, శక్తి బాగున్నాయా? ఏదైనా చిన్నపాటి తలనొప్పి, దగ్గు, నీరసం లేదా ఇతర ఆరోగ్య సమస్యలు అనిపిస్తే దయచేసి చెప్పండి.",
  },
  {
    lang: "te",
    file: "ai_agent_greeting.wav",
    style:
      "warm, calm, smooth natural human nurse voice at relaxed lower pitch in Telugu",
    text: "నమస్కారం! నేను ఆరోగ్యవాణి AI నర్స్ అసిస్టెంట్‌ని. ఈ రోజు మీకు ఎలా అనిపిస్తోంది? ఏదైనా లక్షణాలు లేదా మందుల గురించి నేరుగా మాట్లాడి చెప్పండి.",
  },
  {
    lang: "te",
    file: "confirm_critical.wav",
    style: "warm, calm, clear rural healthcare nurse tone in Telugu",
    text: "తీవ్రమైన సమస్య ఉందా? హెల్ప్‌లైన్‌కు కలపడానికి మళ్ళీ 1 నొక్కండి. పొరపాటున నొక్కితే 2 నొక్కండి.",
  },
  {
    lang: "te",
    file: "helpline_bridge.wav",
    style: "warm, calm, reassuring rural healthcare nurse tone in Telugu",
    text: "మీ కాల్‌ను వెంటనే 104 / 108 మెడికల్ హెల్ప్‌లైన్ డాక్టర్‌కు కలుపుతున్నాము. దయచేసి లైన్‌లో ఉండండి.",
  },
  {
    lang: "te",
    file: "cancel_false_alarm.wav",
    style: "warm, calm, reassuring rural healthcare nurse tone in Telugu",
    text: "సరే అండీ, హెల్ప్‌లైన్ కాల్ రద్దు చేయబడింది. జాగ్రత్తగా ఉండండి.",
  },
  {
    lang: "te",
    file: "normal_ok.wav",
    style: "warm, calm, encouraging rural healthcare nurse tone in Telugu",
    text: "ధన్యవాదాలు! మీరు మందులు వేసుకుని ఆరోగ్యంగా ఉన్నందుకు సంతోషం. జాగ్రత్తగా ఉండండి.",
  },
  {
    lang: "te",
    file: "mild_issue.wav",
    style: "warm, calm, reassuring rural healthcare nurse tone in Telugu",
    text: "సరే అండీ, మేము మీ కుటుంబ సంరక్షకులకు సమాచారం పంపాము. రెండు గంటల్లో మళ్ళీ గుర్తు చేస్తాము.",
  },
  {
    lang: "te",
    file: "no_answer.wav",
    style: "warm, calm, clear rural healthcare nurse tone in Telugu",
    text: "సమాధానం అందలేదు. మేము మళ్ళీ కాల్ చేస్తాము.",
  },

  // Hindi (public/audio/hi/*.wav)
  {
    lang: "hi",
    file: path.join("hi", "daily_medicine.wav"),
    style: "warm, calm, clear healthcare nurse tone in Hindi",
    text: "नमस्ते! क्या आपने सुबह और रात की अपनी दवाइयाँ समय पर ली हैं? अगर ले ली हैं तो 1 दबाएँ, बाद में लेंगे तो 2 दबाएँ, और किसी भी परेशानी या असुविधा के लिए 3 दबाएँ।",
  },
  {
    lang: "hi",
    file: path.join("hi", "post_discharge.wav"),
    style: "warm, calm, clear healthcare nurse tone in Hindi",
    text: "नमस्ते! अस्पताल से घर आने के बाद अब आपकी तबीयत कैसी है? अगर दवाओं का कोई दुष्प्रभाव, बुखार या टांकों में दर्द नहीं है तो 1 दबाएँ, हल्की परेशानी है तो 2 दबाएँ, तेज़ दर्द या बुखार है तो तुरंत 3 दबाएँ। किसी साइड इफेक्ट के बारे में बताना हो तो सीधे बोलें।",
  },
  {
    lang: "hi",
    file: path.join("hi", "long_term_cancer.wav"),
    style: "warm, calm, clear healthcare nurse tone in Hindi",
    text: "नमस्ते! कीमोथेरेपी के बाद आपकी तबीयत कैसी है? अगर ठंड लगकर बुखार, लगातार उल्टी या ज़्यादा कमज़ोरी नहीं है तो 1 दबाएँ, हल्की कमज़ोरी है तो 2 दबाएँ, तेज़ बुखार या गंभीर लक्षण हों तो तुरंत 3 दबाएँ। किसी साइड इफेक्ट के बारे में बताना हो तो सीधे बोलें।",
  },
  {
    lang: "hi",
    file: path.join("hi", "routine_45day.wav"),
    style:
      "warm, friendly, calm, smooth natural human voice at relaxed lower pitch in Hindi",
    text: "नमस्ते! यह आपकी 45 दिनों की सामान्य स्वास्थ्य बातचीत कॉल है। पिछले कुछ हफ्तों से आप कैसा महसूस कर रहे हैं? नींद और ऊर्जा ठीक है न? अगर कोई छोटी-मोटी परेशानी, जैसे हल्का सिरदर्द, खांसी या थकान हो, तो बेझिझक बताएँ।",
  },
  {
    lang: "hi",
    file: path.join("hi", "ai_agent_greeting.wav"),
    style:
      "warm, calm, smooth natural human nurse voice at relaxed lower pitch in Hindi",
    text: "नमस्ते! मैं आरोग्यवाणी की AI हेल्थ असिस्टेंट हूँ। आज आपकी तबीयत कैसी है? कोई भी लक्षण या दवा से जुड़ा सवाल हो, सीधे बोलकर बताएँ।",
  },
  {
    lang: "hi",
    file: path.join("hi", "confirm_critical.wav"),
    style: "warm, calm, clear healthcare nurse tone in Hindi",
    text: "क्या यह गंभीर समस्या है? हेल्पलाइन से जुड़ने के लिए फिर से 1 दबाएँ। गलती से दब गया हो तो 2 दबाएँ।",
  },
  {
    lang: "hi",
    file: path.join("hi", "helpline_bridge.wav"),
    style: "warm, calm, reassuring healthcare nurse tone in Hindi",
    text: "हम आपकी कॉल तुरंत 104 या 108 मेडिकल हेल्पलाइन डॉक्टर से जोड़ रहे हैं। कृपया लाइन पर बने रहें।",
  },
  {
    lang: "hi",
    file: path.join("hi", "cancel_false_alarm.wav"),
    style: "warm, calm, reassuring healthcare nurse tone in Hindi",
    text: "ठीक है, हेल्पलाइन कॉल रद्द कर दी गई है। अपना ध्यान रखें।",
  },
  {
    lang: "hi",
    file: path.join("hi", "normal_ok.wav"),
    style: "warm, calm, encouraging healthcare nurse tone in Hindi",
    text: "धन्यवाद! हमें खुशी है कि आपने दवाइयाँ ली हैं और आप स्वस्थ हैं। अपना ध्यान रखें।",
  },
  {
    lang: "hi",
    file: path.join("hi", "mild_issue.wav"),
    style: "warm, calm, reassuring healthcare nurse tone in Hindi",
    text: "ठीक है, हमने आपके परिवार के देखभालकर्ता को सूचना भेज दी है। हम दो घंटे में फिर से याद दिलाएँगे।",
  },
  {
    lang: "hi",
    file: path.join("hi", "no_answer.wav"),
    style: "warm, calm, clear healthcare nurse tone in Hindi",
    text: "हमें आपका जवाब नहीं मिला। हम दोबारा कॉल करेंगे।",
  },

  // Indian English (public/audio/en/*.wav)
  {
    lang: "en",
    file: path.join("en", "daily_medicine.wav"),
    style: "warm, calm, clear healthcare nurse tone in Indian English",
    text: "Hello! Have you taken your morning and night medicines on time? Press 1 if you have taken them, press 2 if you will take them later, or press 3 if you feel unwell or have any discomfort.",
  },
  {
    lang: "en",
    file: path.join("en", "post_discharge.wav"),
    style: "warm, calm, clear healthcare nurse tone in Indian English",
    text: "Hello! How are you feeling after coming home from the hospital? Press 1 if you have no fever, wound pain, or side effects, press 2 for mild discomfort, or press 3 right away for severe pain or fever. You can also speak directly about any side effects.",
  },
  {
    lang: "en",
    file: path.join("en", "long_term_cancer.wav"),
    style: "warm, calm, clear healthcare nurse tone in Indian English",
    text: "Hello! How are you feeling after chemotherapy? Press 1 if you have no fever with chills, unstoppable vomiting, or severe weakness, press 2 for mild fatigue, or press 3 right away for high fever or serious symptoms. You can also speak directly about any side effects.",
  },
  {
    lang: "en",
    file: path.join("en", "routine_45day.wav"),
    style:
      "warm, friendly, calm, smooth natural human voice at relaxed lower pitch in Indian English",
    text: "Hello! This is your friendly 45-day routine wellness check-in. You have not needed a hospital visit, so we are just checking in on how you feel overall. Are your energy and sleep good, or have you noticed any small health issues like a mild cough, headache, or fatigue?",
  },
  {
    lang: "en",
    file: path.join("en", "ai_agent_greeting.wav"),
    style:
      "warm, calm, smooth natural human nurse voice at relaxed lower pitch in Indian English",
    text: "Hello! I am the ArogyaVani AI health assistant. How are you feeling today? Go ahead and speak naturally about any symptoms, side effects, or questions.",
  },
  {
    lang: "en",
    file: path.join("en", "confirm_critical.wav"),
    style: "warm, calm, clear healthcare nurse tone in Indian English",
    text: "Is this a serious emergency? Press 1 again to connect to the medical helpline. Press 2 if you pressed by mistake.",
  },
  {
    lang: "en",
    file: path.join("en", "helpline_bridge.wav"),
    style: "warm, calm, reassuring healthcare nurse tone in Indian English",
    text: "We are connecting your call to the 104 or 108 medical helpline doctor now. Please stay on the line.",
  },
  {
    lang: "en",
    file: path.join("en", "cancel_false_alarm.wav"),
    style: "warm, calm, reassuring healthcare nurse tone in Indian English",
    text: "Okay, the helpline transfer has been cancelled. Please take care of yourself.",
  },
  {
    lang: "en",
    file: path.join("en", "normal_ok.wav"),
    style: "warm, calm, encouraging healthcare nurse tone in Indian English",
    text: "Thank you! We are glad you took your medicines and are feeling well. Please take care.",
  },
  {
    lang: "en",
    file: path.join("en", "mild_issue.wav"),
    style: "warm, calm, reassuring healthcare nurse tone in Indian English",
    text: "Okay, we have notified your family caretaker to check in on you. We will remind you again in two hours.",
  },
  {
    lang: "en",
    file: path.join("en", "no_answer.wav"),
    style: "warm, calm, clear healthcare nurse tone in Indian English",
    text: "We did not receive a response. We will call you again shortly.",
  },
];

function stripExtraWavChunks(rawBuf) {
  if (
    rawBuf.length < 12 ||
    rawBuf.toString("ascii", 0, 4) !== "RIFF" ||
    rawBuf.toString("ascii", 8, 12) !== "WAVE"
  ) {
    return rawBuf;
  }
  const keep = [rawBuf.subarray(0, 12)];
  let off = 12;
  while (off + 8 <= rawBuf.length) {
    const id = rawBuf.toString("ascii", off, off + 4);
    const sz = rawBuf.readUInt32LE(off + 4);
    const end = off + 8 + sz + (sz % 2);
    if (id === "fmt " || id === "data") {
      keep.push(rawBuf.subarray(off, Math.min(end, rawBuf.length)));
    }
    off = end;
  }
  const clean = Buffer.concat(keep);
  clean.writeUInt32LE(clean.length - 8, 4);
  return clean;
}

function parseEnvFile() {
  const vars = {};
  if (!fs.existsSync(ENV_LOCAL)) return vars;
  const lines = fs.readFileSync(ENV_LOCAL, "utf-8").split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq < 0) continue;
    const key = trimmed.slice(0, eq).trim();
    const val = trimmed
      .slice(eq + 1)
      .trim()
      .replace(/^["']|["']$/g, "");
    vars[key] = val;
  }
  return vars;
}

function loadGeminiKeys(envVars) {
  const rawList = [
    process.env.GEMINI_API_KEY || envVars.GEMINI_API_KEY,
    process.env.GEMINI_API_KEY_2 || envVars.GEMINI_API_KEY_2,
    process.env.GEMINI_API_KEY_3 || envVars.GEMINI_API_KEY_3,
    ...((process.env.GEMINI_API_KEYS || envVars.GEMINI_API_KEYS || "").split(
      ","
    )),
  ];
  const unique = [];
  const seen = new Set();
  for (const entry of rawList) {
    const cleaned = (entry || "").trim();
    if (!cleaned || seen.has(cleaned)) continue;
    seen.add(cleaned);
    unique.push(cleaned);
  }
  return unique.slice(0, 3);
}

function getLangFilter() {
  const arg = process.argv.find((a) => a.startsWith("--lang="));
  if (!arg) return new Set(["menu", "te", "hi", "en"]);
  return new Set(
    arg
      .slice("--lang=".length)
      .split(",")
      .map((s) => s.trim().toLowerCase())
      .filter(Boolean)
  );
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function isRateLimitError(err) {
  const msg = err instanceof Error ? err.message : String(err);
  return /429|quota|rate|resource_exhausted/i.test(msg);
}

function pcm16ToWav(pcmBuf, sampleRate = 24000, channels = 1) {
  const header = Buffer.alloc(44);
  const byteRate = sampleRate * channels * 2;
  header.write("RIFF", 0);
  header.writeUInt32LE(36 + pcmBuf.length, 4);
  header.write("WAVE", 8);
  header.write("fmt ", 12);
  header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20);
  header.writeUInt16LE(channels, 22);
  header.writeUInt32LE(sampleRate, 24);
  header.writeUInt32LE(byteRate, 28);
  header.writeUInt16LE(channels * 2, 32);
  header.writeUInt16LE(16, 34);
  header.write("data", 36);
  header.writeUInt32LE(pcmBuf.length, 40);
  return Buffer.concat([header, pcmBuf]);
}

function isBillingOrDailyError(err) {
  const msg = err instanceof Error ? err.message : String(err);
  return /402|prepayment|credits are depleted|per day|requests per day/i.test(msg);
}

async function synthesizeOne({ client, model, voice, item }) {
  try {
    const interaction = await client.interactions.create({
      model,
      input: [
        {
          type: "user_input",
          content: [
            {
              type: "text",
              text: item.text,
              annotations: [
                {
                  type: "speech_metadata",
                  style: item.style,
                },
              ],
            },
          ],
        },
      ],
      response_format: { type: "audio" },
      generation_config: {
        speech_config: [{ voice }],
      },
    });

    const audioData = interaction.output_audio?.data;
    if (!audioData) {
      throw new Error(`No audio data returned for ${item.file}`);
    }
    const cleanBuf = stripExtraWavChunks(Buffer.from(audioData, "base64"));
    const outPath = path.join(AUDIO_DIR, item.file);
    fs.mkdirSync(path.dirname(outPath), { recursive: true });
    fs.writeFileSync(outPath, cleanBuf);
    return cleanBuf.length;
  } catch (err) {
    if (!isRateLimitError(err) || model === "gemini-3.1-flash-tts-preview") {
      throw err;
    }
    const fallbackRes = await client.models.generateContent({
      model: "gemini-3.1-flash-tts-preview",
      contents: [
        {
          parts: [
            {
              text: `Read the following text aloud in a ${item.style}. Output ONLY the spoken transcript:\n\n${item.text}`,
            },
          ],
        },
      ],
      config: {
        responseModalities: ["AUDIO"],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: voice },
          },
        },
      },
    });
    const inline =
      fallbackRes.candidates?.[0]?.content?.parts?.[0]?.inlineData;
    if (!inline?.data) {
      throw err;
    }
    const rawBuf = Buffer.from(inline.data, "base64");
    const isRiff =
      rawBuf.length >= 12 &&
      rawBuf.toString("ascii", 0, 4) === "RIFF" &&
      rawBuf.toString("ascii", 8, 12) === "WAVE";
    const cleanBuf = isRiff
      ? stripExtraWavChunks(rawBuf)
      : pcm16ToWav(rawBuf, 24000, 1);
    const outPath = path.join(AUDIO_DIR, item.file);
    fs.mkdirSync(path.dirname(outPath), { recursive: true });
    fs.writeFileSync(outPath, cleanBuf);
    return cleanBuf.length;
  }
}

async function main() {
  const dryRun = process.argv.includes("--dry-run");
  const force = process.argv.includes("--force");
  const onlyMissing = process.argv.includes("--only-missing") && !force;
  const langs = getLangFilter();

  const envVars = parseEnvFile();
  const keys = loadGeminiKeys(envVars);
  const voice =
    process.env.GEMINI_TTS_VOICE?.trim() ||
    envVars.GEMINI_TTS_VOICE?.trim() ||
    "Kore";
  const model =
    process.env.GEMINI_TTS_MODEL?.trim() ||
    envVars.GEMINI_TTS_MODEL?.trim() ||
    "gemini-3.8-flash-tts";

  const jobs = AUDIO_MANIFEST.filter((item) => {
    if (!langs.has(item.lang)) return false;
    if (onlyMissing && fs.existsSync(path.join(AUDIO_DIR, item.file))) {
      return false;
    }
    return true;
  }).map((item) => ({ item, attempts: 0 }));

  if (dryRun) {
    console.log(
      `Dry run: ${jobs.length} file(s) queued using ${keys.length} Gemini key slot(s), model=${model}, voice=${voice}.`
    );
    for (const job of jobs) {
      console.log(` - ${job.item.file} (${job.item.lang})`);
    }
    return;
  }

  if (jobs.length === 0) {
    console.log("All requested audio files already exist. Nothing to generate.");
    return;
  }

  if (keys.length === 0) {
    console.error(
      "No Gemini API keys found. Add GEMINI_API_KEY (and optional GEMINI_API_KEY_2 / GEMINI_API_KEY_3) to patient-care-automation/.env.local"
    );
    process.exit(1);
  }

  console.log(
    `Generating ${jobs.length} audio file(s) in parallel across ${keys.length} Gemini key(s) [model=${model}, voice=${voice}]...`
  );

  const workers = keys.map((apiKey, index) => ({
    id: index + 1,
    client: new GoogleGenAI({
      apiKey,
      httpOptions: { apiVersion: "v1beta" },
    }),
    cooldownUntil: 0,
    consecutiveRateLimits: 0,
    disabled: false,
  }));

  const queue = [...jobs];
  const failures = [];
  let completed = 0;

  async function runWorker(worker) {
    while (queue.length > 0 && !worker.disabled) {
      const waitMs = worker.cooldownUntil - Date.now();
      if (waitMs > 0) {
        await sleep(Math.min(waitMs, 3000));
        continue;
      }
      const job = queue.shift();
      if (!job) break;

      try {
        const bytes = await synthesizeOne({
          client: worker.client,
          model,
          voice,
          item: job.item,
        });
        worker.consecutiveRateLimits = 0;
        completed += 1;
        console.log(
          `[key#${worker.id}] (${completed}/${jobs.length}) saved ${job.item.file} (${bytes} bytes)`
        );
        // Gentle spacing to stay comfortably under free-tier TTS RPM limits
        await sleep(4000);
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        if (isBillingOrDailyError(err)) {
          const activeOthers = workers.some(
            (other) => other !== worker && !other.disabled
          );
          if (activeOthers) {
            worker.disabled = true;
            queue.push(job);
            console.warn(
              `[key#${worker.id}] billing/daily quota unavailable; retiring worker for remaining jobs`
            );
            break;
          }
        }
        if (isRateLimitError(err)) {
          worker.consecutiveRateLimits += 1;
          const activeOthers = workers.some(
            (other) => other !== worker && !other.disabled
          );
          if (worker.consecutiveRateLimits >= 3 && activeOthers) {
            worker.disabled = true;
            queue.push(job);
            console.warn(
              `[key#${worker.id}] quota exhausted after 3 consecutive 429s; retiring worker so remaining keys finish ${job.item.file}`
            );
            break;
          }
          const isDaily = /per_day|daily|limit:\s*0/i.test(msg);
          if (isDaily && activeOthers) {
            worker.disabled = true;
            queue.push(job);
            console.warn(
              `[key#${worker.id}] daily quota reached; retiring worker for remaining jobs`
            );
            break;
          }
          worker.cooldownUntil = Date.now() + 25000;
          job.attempts += 1;
          console.warn(
            `[key#${worker.id}] rate-limited on ${job.item.file}; cooling down 25s and retrying (${job.attempts}/6)`
          );
        } else {
          job.attempts += 1;
          console.warn(
            `[key#${worker.id}] error on ${job.item.file}: ${msg} (attempt ${job.attempts}/6)`
          );
        }
        if (job.attempts < 6) {
          queue.push(job);
          await sleep(1500);
        } else {
          failures.push({ file: job.item.file, error: msg });
        }
      }
    }
  }

  await Promise.all(workers.map((w) => runWorker(w)));

  if (failures.length > 0) {
    console.error("\nFailed audio files:");
    for (const f of failures) {
      console.error(` - ${f.file}: ${f.error}`);
    }
    process.exit(1);
  }

  console.log(`\nDone. Generated ${completed} clean WAV file(s) in ${AUDIO_DIR}`);
}

main().catch((err) => {
  console.error("\nAudio generation failed:", err instanceof Error ? err.message : err);
  process.exit(1);
});
