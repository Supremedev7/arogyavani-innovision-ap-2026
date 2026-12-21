import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { GoogleGenAI } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, "..");
const AUDIO_DIR = path.join(ROOT, "public", "audio");
const ENV_LOCAL = path.join(ROOT, ".env.local");

const PROMPTS = [
  {
    file: "daily_medicine.wav",
    text: "నమస్కారం! మీరు ఉదయం మరియు రాత్రి వేసుకోవాల్సిన మీ బిళ్ళలు సమయానికి వేసుకున్నారా? వేసుకుంటే 1 నొక్కండి, తర్వాత వేసుకుంటే 2 నొక్కండి, ఏదైనా అసౌకర్యం లేదా సమస్య ఉంటే 3 నొక్కండి.",
  },
  {
    file: "post_discharge.wav",
    text: "నమస్కారం! ఆసుపత్రి నుండి ఇంటికి వచ్చాక మీ ఆరోగ్యం ఎలా ఉంది? మందుల వల్ల ఎటువంటి దుష్ప్రభావాలు, జ్వరం లేదా కుట్ల దగ్గర నొప్పి లేకపోతే 1 నొక్కండి, చిన్న అసౌకర్యం ఉంటే 2 నొక్కండి, తీవ్రమైన నొప్పి లేదా జ్వరం ఉంటే వెంటనే 3 నొక్కండి.",
  },
  {
    file: "long_term_cancer.wav",
    text: "నమస్కారం! కీమోథెరపీ తర్వాత మీ ఆరోగ్యం ఎలా ఉంది? చలితో కూడిన జ్వరం, ఆగని వాంతులు లేదా తీవ్రమైన నీరసం లేకపోతే 1 నొక్కండి, కొంచెం నీరసంగా ఉంటే 2 నొక్కండి, చలి జ్వరం లేదా తీవ్రమైన లక్షణాలు ఉంటే వెంటనే 3 నొక్కండి.",
  },
  {
    file: "confirm_critical.wav",
    text: "తీవ్రమైన సమస్య ఉందా? హెల్ప్‌లైన్‌కు కలపడానికి మళ్ళీ 1 నొక్కండి. పొరపాటున నొక్కితే 2 నొక్కండి.",
  },
  {
    file: "helpline_bridge.wav",
    text: "మీ కాల్‌ను వెంటనే 104 / 108 మెడికల్ హెల్ప్‌లైన్ డాక్టర్‌కు కలుపుతున్నాము. దయచేసి లైన్‌లో ఉండండి.",
  },
  {
    file: "cancel_false_alarm.wav",
    text: "సరే అండీ, హెల్ప్‌లైన్ కాల్ రద్దు చేయబడింది. జాగ్రత్తగా ఉండండి.",
  },
  {
    file: "normal_ok.wav",
    text: "ధన్యవాదాలు! మీరు మందులు వేసుకుని ఆరోగ్యంగా ఉన్నందుకు సంతోషం. జాగ్రత్తగా ఉండండి.",
  },
  {
    file: "mild_issue.wav",
    text: "సరే అండీ, మేము మీ కుటుంబ సంరక్షకులకు సమాచారం పంపాము. రెండు గంటల్లో మళ్ళీ గుర్తు చేస్తాము.",
  },
  {
    file: "no_answer.wav",
    text: "సమాధానం అందలేదు. మేము మళ్ళీ కాల్ చేస్తాము.",
  },
];

function loadEnvKey() {
  if (process.env.GEMINI_API_KEY?.trim()) {
    return process.env.GEMINI_API_KEY.trim();
  }
  if (!fs.existsSync(ENV_LOCAL)) return "";
  const lines = fs.readFileSync(ENV_LOCAL, "utf-8").split(/\r?\n/);
  for (const line of lines) {
    const match = line.match(/^GEMINI_API_KEY=(.*)$/);
    if (match) return match[1].trim().replace(/^["']|["']$/g, "");
  }
  return "";
}

async function main() {
  const dryRun = process.argv.includes("--dry-run");
  const apiKey = loadEnvKey();
  const voice = process.env.GEMINI_TTS_VOICE?.trim() || "Kore";
  const model = process.env.GEMINI_TTS_MODEL?.trim() || "gemini-3.8-flash-tts";

  fs.mkdirSync(AUDIO_DIR, { recursive: true });

  if (dryRun) {
    console.log(
      `Dry run: would generate ${PROMPTS.length} Telugu WAV files in ${AUDIO_DIR} using ${model} (voice: ${voice}).`
    );
    for (const item of PROMPTS) {
      console.log(` - ${item.file}`);
    }
    return;
  }

  if (!apiKey) {
    console.error(
      "Missing GEMINI_API_KEY. Add it to patient-care-automation/.env.local and rerun: npm run audio:generate"
    );
    process.exit(1);
  }

  const client = new GoogleGenAI({
    apiKey,
    httpOptions: { apiVersion: "v1beta" },
  });

  for (const item of PROMPTS) {
    const outPath = path.join(AUDIO_DIR, item.file);
    process.stdout.write(`Generating ${item.file} ... `);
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
                  style: "warm, calm, clear rural healthcare nurse tone in Telugu",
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
    const rawBuf = Buffer.from(audioData, "base64");
    let finalBuf = rawBuf;
    if (
      rawBuf.length >= 12 &&
      rawBuf.toString("ascii", 0, 4) === "RIFF" &&
      rawBuf.toString("ascii", 8, 12) === "WAVE"
    ) {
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
      finalBuf = Buffer.concat(keep);
      finalBuf.writeUInt32LE(finalBuf.length - 8, 4);
    }
    fs.writeFileSync(outPath, finalBuf);
    console.log("saved");
  }

  console.log(`\nDone. All ${PROMPTS.length} Telugu audio prompts saved to ${AUDIO_DIR}`);
}

main().catch((err) => {
  console.error("\nAudio generation failed:", err instanceof Error ? err.message : err);
  process.exit(1);
});
