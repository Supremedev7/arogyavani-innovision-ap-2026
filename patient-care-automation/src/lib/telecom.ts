import twilio from "twilio";
import { getProtocol } from "./gemini";
import {
  appendCaretakerAlert,
  appendCheckInLog,
  savePatientRecord,
  setActiveCallSession,
} from "./store";
import type { ActiveCallSession, PatientRecord } from "./types";

function getTwilioClient() {
  const sid = process.env.TWILIO_ACCOUNT_SID?.trim();
  const token = process.env.TWILIO_AUTH_TOKEN?.trim();
  if (!sid || !token) return null;
  return twilio(sid, token);
}

export async function synthesizeTeluguSpeech(text: string): Promise<{
  provider: "sarvam" | "web_speech_fallback";
  audioBase64?: string;
  mimeType?: string;
  text: string;
  lang: "te-IN";
}> {
  const apiKey = process.env.SARVAM_API_KEY?.trim();
  if (!apiKey) {
    return { provider: "web_speech_fallback", text, lang: "te-IN" };
  }

  try {
    const res = await fetch("https://api.sarvam.ai/text-to-speech", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "api-subscription-key": apiKey,
      },
      body: JSON.stringify({
        inputs: [text.slice(0, 500)],
        target_language_code: "te-IN",
        speaker: "anushka",
        model: "bulbul:v2",
        enable_preprocessing: true,
      }),
    });

    if (!res.ok) {
      return { provider: "web_speech_fallback", text, lang: "te-IN" };
    }

    const data = (await res.json()) as { audios?: string[] };
    const audioBase64 = data.audios?.[0];
    if (!audioBase64) {
      return { provider: "web_speech_fallback", text, lang: "te-IN" };
    }

    return {
      provider: "sarvam",
      audioBase64,
      mimeType: "audio/wav",
      text,
      lang: "te-IN",
    };
  } catch {
    return { provider: "web_speech_fallback", text, lang: "te-IN" };
  }
}

export async function placeOutboundVoiceCall(params: {
  to?: string;
  patientId: string;
  teluguPrompt: string;
}): Promise<{ channel: "TWILIO_VOICE" | "SIMULATED_KEYPAD"; sid?: string }> {
  const client = getTwilioClient();
  const from = process.env.TWILIO_PHONE_NUMBER?.trim();
  const to = params.to?.trim();
  const baseUrl =
    process.env.NEXT_PUBLIC_APP_URL?.trim() || "http://localhost:3000";

  if (!client || !from || !to) {
    return { channel: "SIMULATED_KEYPAD" };
  }

  try {
    const actionUrl = `${baseUrl}/api/handle-key?patientId=${encodeURIComponent(
      params.patientId
    )}`;
    const call = await client.calls.create({
      from,
      to,
      twiml: buildTwimlGather({
        teluguPrompt: params.teluguPrompt,
        actionUrl,
      }),
    });
    return { channel: "TWILIO_VOICE", sid: call.sid };
  } catch {
    return { channel: "SIMULATED_KEYPAD" };
  }
}

export async function sendCaretakerMessage(params: {
  to?: string;
  body: string;
}): Promise<{ channel: "TWILIO_SMS_WHATSAPP" | "SIMULATED_LOG"; sid?: string }> {
  const client = getTwilioClient();
  const from = process.env.TWILIO_PHONE_NUMBER?.trim();
  const to = params.to?.trim();

  if (!client || !from || !to) {
    return { channel: "SIMULATED_LOG" };
  }

  try {
    const msg = await client.messages.create({
      from,
      to,
      body: params.body,
    });
    return { channel: "TWILIO_SMS_WHATSAPP", sid: msg.sid };
  } catch {
    return { channel: "SIMULATED_LOG" };
  }
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export function buildTwimlGather(params: {
  teluguPrompt: string;
  actionUrl: string;
}): string {
  return `<?xml version="1.0" encoding="UTF-8"?>
<Response>
  <Gather input="dtmf speech" language="te-IN" numDigits="1" action="${escapeXml(
    params.actionUrl
  )}" method="POST" timeout="12">
    <Say language="te-IN">${escapeXml(params.teluguPrompt)}</Say>
  </Gather>
  <Say language="te-IN">సమాధానం అందలేదు. మేము మళ్ళీ కాల్ చేస్తాము.</Say>
</Response>`;
}

export function buildTwimlHelplineDial(params: {
  teluguBridgeMessage: string;
  helplinePhone?: string;
}): string {
  const target =
    params.helplinePhone?.trim() || process.env.HELPLINE_PHONE?.trim() || "";
  if (!target) {
    return `<?xml version="1.0" encoding="UTF-8"?>
<Response>
  <Say language="te-IN">${escapeXml(params.teluguBridgeMessage)}</Say>
</Response>`;
  }
  return `<?xml version="1.0" encoding="UTF-8"?>
<Response>
  <Say language="te-IN">${escapeXml(params.teluguBridgeMessage)}</Say>
  <Dial>${escapeXml(target)}</Dial>
</Response>`;
}

export async function dispatchCheckinForPatient(
  patient: PatientRecord
): Promise<
  | {
      mode: "NO_PHONE_ROUTED";
      patient: PatientRecord;
    }
  | {
      mode: "VOICE_CALL_RINGING";
      patient: PatientRecord;
      callChannel: "TWILIO_VOICE" | "SIMULATED_KEYPAD";
      activeCall: ActiveCallSession;
    }
> {
  const protocol = getProtocol(patient.condition_track);

  if (patient.phone_status === "NO_PHONE") {
    const updatedPatient: PatientRecord = {
      ...patient,
      status: "NO_PHONE_ROUTED",
      last_checkin_at: new Date().toISOString(),
    };
    await savePatientRecord(updatedPatient);

    await appendCheckInLog({
      patient_id: patient.id,
      patient_name: patient.patient_name,
      track: patient.condition_track,
      event_type: "NO_PHONE_ROUTED",
      summary: `Patient has NO_PHONE — check-in automatically routed to Caretaker (${patient.caretaker_phone}) & ASHA/ANM (${patient.health_worker_phone}).`,
    });

    const teluguHandoff = `${patient.patient_name} (${patient.age} సం., ${patient.village_area}) గారికి ఫోన్ లేదు. దయచేసి ${protocol.label} కోసం నేరుగా ఇంటికి వెళ్లి లేదా పలకరించి OK లేదా ISSUE అని నిర్ధారించండి.`;

    const caretakerSend = await sendCaretakerMessage({
      to: patient.caretaker_phone,
      body: `[Patient Care Fallback] ${teluguHandoff}`,
    });

    await appendCaretakerAlert({
      patient_id: patient.id,
      patient_name: patient.patient_name,
      recipient_role: "CARETAKER",
      recipient_phone: patient.caretaker_phone,
      channel: caretakerSend.channel,
      severity: "INFO",
      title: `No-Mobile Fallback → Caretaker Check-In Prompt`,
      message: `${patient.patient_name} (${patient.village_area}) has NO_PHONE. Please check recovery & medicines and confirm OK or ISSUE below.`,
      telugu_message: teluguHandoff,
      action_required: true,
      resolved_status: "PENDING",
    });

    const workerSend = await sendCaretakerMessage({
      to: patient.health_worker_phone,
      body: `[ASHA/ANM Home Visit Alert] ${teluguHandoff}`,
    });

    await appendCaretakerAlert({
      patient_id: patient.id,
      patient_name: patient.patient_name,
      recipient_role: "HEALTH_WORKER",
      recipient_phone: patient.health_worker_phone,
      channel: workerSend.channel,
      severity: "INFO",
      title: `No-Mobile Fallback → ASHA / ANM Visit Prompt`,
      message: `Local Health Worker assigned for ${patient.patient_name} (${patient.diagnosis}). Tap OK or ISSUE after visit.`,
      telugu_message: teluguHandoff,
      action_required: true,
      resolved_status: "PENDING",
    });

    return { mode: "NO_PHONE_ROUTED", patient: updatedPatient };
  }

  const callResult = await placeOutboundVoiceCall({
    to: patient.patient_phone,
    patientId: patient.id,
    teluguPrompt: protocol.telugu_voice_prompt,
  });

  const activeCall: ActiveCallSession = {
    call_id: `call-${Date.now().toString(36)}`,
    patient_id: patient.id,
    patient_name: patient.patient_name,
    age: patient.age,
    village_area: patient.village_area,
    track: patient.condition_track,
    diagnosis: patient.diagnosis,
    telugu_prompt: protocol.telugu_voice_prompt,
    step: "RINGING",
    started_at: new Date().toISOString(),
  };

  await setActiveCallSession(activeCall);

  await appendCheckInLog({
    patient_id: patient.id,
    patient_name: patient.patient_name,
    track: patient.condition_track,
    event_type: "CHECKIN_TRIGGERED",
    summary: `Automated Telugu voice check-in (${protocol.label}) ringing on patient phone (${callResult.channel}).`,
  });

  return {
    mode: "VOICE_CALL_RINGING",
    patient,
    callChannel: callResult.channel,
    activeCall,
  };
}
