import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, "..");
const AUDIO_DIR = path.join(ROOT, "public", "audio");
const ENV_LOCAL = path.resolve(ROOT, "..", "patient-care-automation", ".env.local");
const GENAI_PATH = path.resolve(
  ROOT,
  "..",
  "patient-care-automation",
  "node_modules",
  "@google",
  "genai",
  "dist",
  "node",
  "index.mjs"
);

const BEATS = [
  {
    file: "vo_01_gap.wav",
    text: "When a patient leaves the hospital, recovery begins at home. Yet between discharge and the next clinic visit, most follow-up simply disappears.",
  },
  {
    file: "vo_02_survey.wav",
    text: "In Andhra Pradesh, roughly eighty lakh residents manage severe chronic conditions. A Visakhapatnam tribal Agency survey found zero of seventy-two empanelled hospitals inside Agency mandals, and sixty-one percent of patients still paying out of pocket. Apps and portals cannot close that gap when households rely on basic keypad phones.",
  },
  {
    file: "vo_03_sanjeevani.wav",
    text: "Project Sanjeevani is unifying sixty health portals and forty-one free village tests across eighteen hundred clinics in twenty-eight districts. But its four hundred thirty-three crore budget excludes ongoing AI and cloud compute. Any follow-up layer has to stay radically efficient.",
  },
  {
    file: "vo_04_ui_assembly.wav",
    text: "ArogyaVani plugs directly downstream of Sanjeevani CareX. No new patient apps. No passwords. Every discharge automatically triggers a scheduled voice check-in, a caretaker handoff, and a live operations feed.",
  },
  {
    file: "vo_05_call.wav",
    text: "Patients answer on any ordinary keypad phone in their own language. Press one for okay. Press two for a missed dose or mild issue. And if a household has no phone at all, the alert routes straight to their caretaker and local ASHA worker.",
  },
  {
    file: "vo_06_safety.wav",
    text: "Urgent replies never trigger blind panic. A negation guard filters phrases like no fever, and a two-step check lets callers cancel accidental presses, while confirmed emergencies transfer straight to one-zero-four or one-zero-eight with full diagnosis context.",
  },
  {
    file: "vo_07_data.wav",
    text: "Running live AI on every call would break public health budgets. By using rules and pre-recorded voice for routine replies, our illustrative model shifts roughly ninety percent of check-ins off live AI, reserving compute only for open-ended symptoms.",
  },
  {
    file: "vo_08_finale.wav",
    text: "ArogyaVani. Live today. Built for every patient Sanjeevani reaches.",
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
  const apiKey = loadEnvKey();
  if (!apiKey) {
    console.error("Missing GEMINI_API_KEY in patient-care-automation/.env.local");
    process.exit(1);
  }
  const { GoogleGenAI } = await import(pathToFileURL(GENAI_PATH).href);
  const voice = process.env.GEMINI_EN_VOICE?.trim() || "Charon";
  const model = process.env.GEMINI_TTS_MODEL?.trim() || "gemini-3.8-flash-tts";

  fs.mkdirSync(AUDIO_DIR, { recursive: true });
  const client = new GoogleGenAI({
    apiKey,
    httpOptions: { apiVersion: "v1beta" },
  });

  for (const beat of BEATS) {
    const outPath = path.join(AUDIO_DIR, beat.file);
    if (fs.existsSync(outPath) && fs.statSync(outPath).size > 1000) {
      console.log(`Skipping ${beat.file} (already generated)`);
      continue;
    }
    process.stdout.write(`Generating ${beat.file} ... `);
    const interaction = await client.interactions.create({
      model,
      input: [
        {
          type: "user_input",
          content: [
            {
              type: "text",
              text: beat.text,
              annotations: [
                {
                  type: "speech_metadata",
                  style:
                    "calm, crisp, confident English product documentary narrator like an Apple keynote or Vox explainer; measured pacing, clear diction, zero hype",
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
      throw new Error(`No audio data returned for ${beat.file}`);
    }
    fs.writeFileSync(outPath, Buffer.from(audioData, "base64"));
    console.log("saved");
  }
  console.log(`\nDone: generated ${BEATS.length} English narration WAVs.`);
}

main().catch((err) => {
  console.error("VO generation failed:", err instanceof Error ? err.message : err);
  process.exit(1);
});
