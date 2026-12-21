import { GoogleGenAI } from "@google/genai";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

export const dynamic = "force-dynamic";

const TtsSchema = z.object({
  text: z.string().trim().min(1).max(480),
  language: z.enum(["te", "hi", "en"]).default("en"),
});

const TTS_MODELS = [
  "gemini-2.5-flash-preview-tts",
  "gemini-3.1-flash-tts-preview",
];

function pcm16ToWav(pcmBuf: Buffer, sampleRate = 24000, channels = 1): Buffer {
  const header = Buffer.alloc(44);
  header.write("RIFF", 0);
  header.writeUInt32LE(36 + pcmBuf.length, 4);
  header.write("WAVE", 8);
  header.write("fmt ", 12);
  header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20);
  header.writeUInt16LE(channels, 22);
  header.writeUInt32LE(sampleRate, 24);
  header.writeUInt32LE(sampleRate * channels * 2, 28);
  header.writeUInt16LE(channels * 2, 32);
  header.writeUInt16LE(16, 34);
  header.write("data", 36);
  header.writeUInt32LE(pcmBuf.length, 40);
  return Buffer.concat([header, pcmBuf]);
}

function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const t = setTimeout(() => reject(new Error("TTS timeout")), ms);
    promise.then(
      (v) => {
        clearTimeout(t);
        resolve(v);
      },
      (err) => {
        clearTimeout(t);
        reject(err);
      }
    );
  });
}

function styleForLang(lang: "te" | "hi" | "en"): string {
  if (lang === "te") {
    return "smooth, warm, calm, natural human healthcare nurse voice at a relaxed lower pitch in Telugu";
  }
  if (lang === "hi") {
    return "smooth, warm, calm, natural human healthcare nurse voice at a relaxed lower pitch in Hindi";
  }
  return "smooth, warm, calm, natural human healthcare nurse voice at a relaxed lower pitch in Indian English";
}

export async function POST(req: NextRequest) {
  let raw: unknown;
  try {
    raw = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = TtsSchema.safeParse(raw);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Provide text (1-480 chars) and language." },
      { status: 400 }
    );
  }

  const keys = [
    process.env.GEMINI_API_KEY?.trim(),
    process.env.GEMINI_API_KEY_2?.trim(),
    process.env.GEMINI_API_KEY_3?.trim(),
  ].filter((k): k is string => Boolean(k));

  if (keys.length === 0) {
    return NextResponse.json(
      { error: "No Gemini API key configured" },
      { status: 503 }
    );
  }

  const voiceName = process.env.GEMINI_TTS_VOICE?.trim() || "Sulafat";
  const prompt = `Speak ONLY the following text aloud in a ${styleForLang(
    parsed.data.language
  )}. Do not add extra words:\n\n${parsed.data.text}`;

  for (const apiKey of keys) {
    const ai = new GoogleGenAI({ apiKey });
    for (const model of TTS_MODELS) {
      try {
        const res = await withTimeout(
          ai.models.generateContent({
            model,
            contents: [{ parts: [{ text: prompt }] }],
            config: {
              responseModalities: ["AUDIO"],
              speechConfig: {
                voiceConfig: {
                  prebuiltVoiceConfig: { voiceName },
                },
              },
            },
          }),
          11000
        );
        const inlineData =
          res.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
        if (!inlineData) continue;
        const rawBuf = Buffer.from(inlineData, "base64");
        const isRiff =
          rawBuf.length >= 12 &&
          rawBuf.toString("ascii", 0, 4) === "RIFF" &&
          rawBuf.toString("ascii", 8, 12) === "WAVE";
        const wavBuf = isRiff ? rawBuf : pcm16ToWav(rawBuf, 24000, 1);

        return new NextResponse(new Uint8Array(wavBuf), {
          status: 200,
          headers: {
            "Content-Type": "audio/wav",
            "Content-Length": String(wavBuf.length),
            "Cache-Control": "private, max-age=300",
          },
        });
      } catch (err) {
        console.error(
          `[api/tts] ${model} failed:`,
          err instanceof Error ? err.message : err
        );
      }
    }
  }

  return NextResponse.json(
    { error: "Smooth TTS temporarily unavailable" },
    { status: 503 }
  );
}
