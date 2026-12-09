import { GoogleGenAI, Type } from "@google/genai";
import protocolsJson from "@/data/protocols.json";
import type {
  ConditionTrack,
  PatientRecord,
  ProtocolDefinition,
  TriageLevel,
} from "./types";

const PROTOCOLS = protocolsJson as Record<ConditionTrack, ProtocolDefinition>;

export interface SpokenTriageOutput {
  triage: TriageLevel;
  reason: string;
  matchedSymptom: string | null;
}

export function getProtocol(track: ConditionTrack): ProtocolDefinition {
  return PROTOCOLS[track] ?? PROTOCOLS.DAILY_MEDICINE;
}

export async function classifySpokenSymptom(params: {
  patient: PatientRecord;
  digit?: string;
  spokenText?: string;
}): Promise<SpokenTriageOutput> {
  const protocol = getProtocol(params.patient.condition_track);
  const text = (params.spokenText ?? "").trim();
  const textLower = text.toLowerCase();

  const matchedKeyword = protocol.critical_keywords.find((kw) =>
    textLower.includes(kw.toLowerCase())
  );

  // If Gemini key is configured and patient spoke symptoms, run Gemini 2.5 Flash JSON classification
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (apiKey && text.length > 0) {
    try {
      const ai = new GoogleGenAI({ apiKey });
      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: `You are a clinical voice-call triage classifier for rural elders in Telugu and English.
Patient: ${params.patient.patient_name}, Age ${params.patient.age}
Track: ${params.patient.condition_track}
Diagnosis: ${params.patient.diagnosis}
Spoken reply during automated voice check-in: "${text}"

Classify strictly into one of:
- "NORMAL": patient took medicines / feels fine / no side effects.
- "MILD_ISSUE": missed dose, wants later reminder, or mild non-urgent discomfort.
- "CRITICAL": serious symptom requiring immediate 104/108 Helpline call transfer (e.g., high fever, chills, chest pain, breathlessness, unstoppable vomiting, bleeding, severe pain, post-chemo fever/chills, wound pus).`,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              triage: { type: Type.STRING },
              reason: { type: Type.STRING },
              matchedSymptom: { type: Type.STRING },
            },
            required: ["triage", "reason", "matchedSymptom"],
          },
        },
      });

      if (response.text) {
        const parsed = JSON.parse(response.text) as {
          triage: string;
          reason: string;
          matchedSymptom: string;
        };
        const validTriage: TriageLevel =
          parsed.triage === "CRITICAL" ||
          parsed.triage === "MILD_ISSUE" ||
          parsed.triage === "NORMAL"
            ? parsed.triage
            : matchedKeyword
              ? "CRITICAL"
              : "MILD_ISSUE";
        return {
          triage: validTriage,
          reason: parsed.reason,
          matchedSymptom: parsed.matchedSymptom || matchedKeyword || text,
        };
      }
    } catch {
      // Fall back to deterministic rule engine below
    }
  }

  // Deterministic fallback when GEMINI_API_KEY is unset or for keypad presses
  if (params.digit === "3" || Boolean(matchedKeyword)) {
    return {
      triage: "CRITICAL",
      reason: matchedKeyword
        ? `Critical symptom detected ("${matchedKeyword}") on ${params.patient.condition_track}`
        : `Patient pressed 3 reporting serious symptom on ${params.patient.condition_track}`,
      matchedSymptom: matchedKeyword || text || "Pressed 3 (Serious Symptom)",
    };
  }

  if (params.digit === "2") {
    return {
      triage: "MILD_ISSUE",
      reason: "Patient pressed 2 (missed dose / mild discomfort)",
      matchedSymptom: text || "Pressed 2 (Missed / Mild Discomfort)",
    };
  }

  if (params.digit === "1") {
    return {
      triage: "NORMAL",
      reason: "Patient pressed 1 (taken / feeling fine)",
      matchedSymptom: null,
    };
  }

  // Spoken text without clear critical keyword -> conservative MILD_ISSUE check
  const normalHints = ["ok", "fine", "good", "taken", "బాగుంది", "వేసుకున్నాను"];
  if (normalHints.some((h) => textLower.includes(h))) {
    return {
      triage: "NORMAL",
      reason: `Normal spoken confirmation: "${text}"`,
      matchedSymptom: null,
    };
  }

  return {
    triage: "MILD_ISSUE",
    reason: `Unclassified symptom reply: "${text}"`,
    matchedSymptom: text || "Unrecognized reply",
  };
}
