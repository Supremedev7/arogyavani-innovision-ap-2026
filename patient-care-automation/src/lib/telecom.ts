import fs from "node:fs";
import path from "node:path";
import twilio from "twilio";
import {
  getAudioPath,
  getLocalizedPromptText,
  LANG_MENU_AUDIO_PATH,
  LANGUAGE_BCP47,
  resolveLocalAudioPath,
} from "./audio";
import { getProtocol } from "./gemini";
import { makeId, mutateStore } from "./store";
import type {
  ActiveCallSession,
  ConditionTrack,
  PatientRecord,
  SupportedLanguage,
} from "./types";

export function getAppBaseUrl(): string {
  const configured = process.env.NEXT_PUBLIC_APP_URL?.trim();
  if (configured) {
    return configured.replace(/\/+$/, "");
  }
  const vercelProd = process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim();
  if (vercelProd) {
    return `https://${vercelProd.replace(/^https?:\/\//, "").replace(/\/+$/, "")}`;
  }
  const vercelUrl = process.env.VERCEL_URL?.trim();
  if (vercelUrl) {
    return `https://${vercelUrl.replace(/^https?:\/\//, "").replace(/\/+$/, "")}`;
  }
  return "http://localhost:3000";
}

export function getCandidateTwilioUrls(req: Request & {
  nextUrl: { pathname: string; search: string };
}): string[] {
  const candidates = new Set<string>();
  const pathAndSearch = `${req.nextUrl.pathname}${req.nextUrl.search}`;

  candidates.add(`${getAppBaseUrl()}${pathAndSearch}`);

  const forwardedHost = (
    req.headers.get("x-forwarded-host") ||
    req.headers.get("host") ||
    ""
  )
    .split(",")[0]
    ?.trim();
  const forwardedProto = (
    req.headers.get("x-forwarded-proto") ||
    "https"
  )
    .split(",")[0]
    ?.trim();

  if (forwardedHost) {
    candidates.add(`${forwardedProto}://${forwardedHost}${pathAndSearch}`);
    candidates.add(`https://${forwardedHost}${pathAndSearch}`);
  }

  if (req.url) {
    candidates.add(req.url);
    if (req.url.startsWith("http://")) {
      candidates.add(`https://${req.url.slice("http://".length)}`);
    }
  }

  return [...candidates];
}

export async function parseTwilioFormParams(
  req: Request
): Promise<Record<string, string>> {
  const contentType = req.headers.get("content-type") ?? "";
  const formParams: Record<string, string> = {};

  if (contentType.includes("application/x-www-form-urlencoded")) {
    const rawBody = await req.text();
    const searchParams = new URLSearchParams(rawBody);
    searchParams.forEach((value, key) => {
      formParams[key] = value;
    });
    return formParams;
  }

  if (contentType.includes("multipart/form-data")) {
    const form = await req.formData();
    form.forEach((value, key) => {
      if (typeof value === "string") {
        formParams[key] = value;
      }
    });
  }

  return formParams;
}

export function validateTwilioSignature(params: {
  url: string | string[];
  signature: string | null;
  formParams: Record<string, string>;
  algorithm?: string;
}): boolean {
  const authToken = process.env.TWILIO_AUTH_TOKEN?.trim();
  if (!authToken) return true;
  if (!params.signature) return false;
  const urls = Array.isArray(params.url) ? params.url : [params.url];
  return urls.some((candidate) =>
    twilio.validateRequest(
      authToken,
      params.signature!,
      candidate,
      params.formParams,
      params.algorithm
    )
  );
}

export function inspectTwilioWebhookRequest(
  req: Request & { nextUrl: { pathname: string; search: string } },
  formParams: Record<string, string>
): {
  valid: boolean;
  authMode: "SIGNATURE" | "DEV_OPEN" | "REJECTED";
  path: string;
  method: string;
  hasSignature: boolean;
  hasSettingsHeader: boolean;
  algorithm: string;
  candidateCount: number;
  formKeys: string[];
} {
  const urls = getCandidateTwilioUrls(req);
  const signature = req.headers.get("x-twilio-signature");
  const settingsHeader = req.headers.get(
    twilio.SIGNATURE_SETTINGS_HEADER.toLowerCase()
  );
  const algorithm = twilio.getSignatureAlgorithm(settingsHeader);
  const formKeys = Object.keys(formParams).sort();
  const hasAuthToken = Boolean(process.env.TWILIO_AUTH_TOKEN?.trim());
  const valid = validateTwilioSignature({
    url: urls,
    signature,
    formParams,
    algorithm,
  });
  const authMode: "SIGNATURE" | "DEV_OPEN" | "REJECTED" = valid
    ? hasAuthToken
      ? "SIGNATURE"
      : "DEV_OPEN"
    : "REJECTED";
  if (!valid) {
    const headerNames: string[] = [];
    req.headers.forEach((_val, key) => {
      if (/twilio|sig|auth|forwarded|host|user-agent/i.test(key)) {
        headerNames.push(key);
      }
    });
    console.error("[twilio-sig-mismatch]", {
      path: req.nextUrl.pathname,
      search: req.nextUrl.search,
      method: req.method,
      hasSignature: Boolean(signature),
      hasSettingsHeader: Boolean(settingsHeader),
      algorithm,
      candidateUrls: urls,
      formKeys,
      headerNames: headerNames.sort(),
    });
  }
  return {
    valid,
    authMode,
    path: req.nextUrl.pathname,
    method: req.method || "POST",
    hasSignature: Boolean(signature),
    hasSettingsHeader: Boolean(settingsHeader),
    algorithm,
    candidateCount: urls.length,
    formKeys,
  };
}

/**
 * Fallback verification ONLY when a real Twilio outbound Voice webhook omits
 * X-Twilio-Signature (never bypassed if a forged signature header is present).
 * Verifies exact AccountSid + 128-bit active CallSid match (or Twilio REST API check).
 */
export async function verifyUnsignedTwilioVoiceCall(params: {
  formParams: Record<string, string>;
  hasSignature: boolean;
  knownCallSid?: string | null;
}): Promise<"CALL_SID_MATCH" | "TWILIO_API_VERIFY" | null> {
  if (params.hasSignature) return null;

  const expectedAccountSid = process.env.TWILIO_ACCOUNT_SID?.trim();
  const incomingAccountSid = params.formParams.AccountSid?.trim();
  const incomingCallSid = params.formParams.CallSid?.trim();

  if (
    !expectedAccountSid ||
    incomingAccountSid !== expectedAccountSid ||
    !incomingCallSid ||
    !/^CA[0-9a-fA-F]{32}$/.test(incomingCallSid)
  ) {
    return null;
  }

  if (params.knownCallSid && params.knownCallSid === incomingCallSid) {
    return "CALL_SID_MATCH";
  }

  const client = getTwilioClient();
  if (!client) return null;

  try {
    const call = await client.calls(incomingCallSid).fetch();
    const isActiveOutbound =
      call.accountSid === expectedAccountSid &&
      (call.direction ?? "").startsWith("outbound") &&
      (call.status === "queued" ||
        call.status === "ringing" ||
        call.status === "in-progress");
    return isActiveOutbound ? "TWILIO_API_VERIFY" : null;
  } catch {
    return null;
  }
}

export function verifyTwilioWebhookRequest(
  req: Request & { nextUrl: { pathname: string; search: string } },
  formParams: Record<string, string>
): boolean {
  return inspectTwilioWebhookRequest(req, formParams).valid;
}

export async function fetchTwilioCallDiagnostics(callSid: string): Promise<{
  ok: boolean;
  status?: string;
  duration?: string | null;
  direction?: string;
  notifications?: Array<{
    errorCode: string;
    messageText: string;
    dateCreated: string | null;
  }>;
  error?: string;
}> {
  const client = getTwilioClient();
  if (!client) {
    return { ok: false, error: "Twilio credentials are not configured." };
  }
  try {
    const [call, alerts] = await Promise.all([
      client.calls(callSid).fetch(),
      client.calls(callSid).notifications.list({ limit: 5 }),
    ]);
    return {
      ok: true,
      status: call.status,
      duration: call.duration,
      direction: call.direction,
      notifications: alerts.map((a) => ({
        errorCode: a.errorCode,
        messageText: a.messageText,
        dateCreated: a.messageDate ? a.messageDate.toISOString() : null,
      })),
    };
  } catch (err) {
    const rawMsg =
      err instanceof Error
        ? err.message
        : "Failed to fetch Twilio call diagnostics.";
    return {
      ok: false,
      error: rawMsg.replace(/AC[0-9a-fA-F]{32}/g, "AC***"),
    };
  }
}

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
      signal: AbortSignal.timeout(8000),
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
  track?: ConditionTrack;
}): Promise<{
  channel: "TWILIO_VOICE" | "SIMULATED_KEYPAD";
  sid?: string;
  error?: string;
  errorCode?: string | number;
  callMode?: "WEBHOOK_URL" | "INLINE_TWIML";
}> {
  const client = getTwilioClient();
  const from = process.env.TWILIO_PHONE_NUMBER?.trim();
  const to = params.to?.trim();
  const baseUrl = getAppBaseUrl();

  if (!client || !from || !to) {
    return {
      channel: "SIMULATED_KEYPAD",
      error: !client
        ? "Twilio Account SID or Auth Token is not configured."
        : !from
          ? "TWILIO_PHONE_NUMBER is not configured."
          : "Destination phone number is empty.",
    };
  }

  try {
    const isHttps = baseUrl.startsWith("https://");
    if (isHttps) {
      const trackQuery = params.track
        ? `&track=${encodeURIComponent(params.track)}`
        : "";
      const twimlUrl = `${baseUrl}/api/twiml/checkin?patientId=${encodeURIComponent(
        params.patientId
      )}${trackQuery}&step=lang`;
      const call = await client.calls.create({
        from,
        to,
        url: twimlUrl,
      });
      return { channel: "TWILIO_VOICE", sid: call.sid, callMode: "WEBHOOK_URL" };
    }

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
    return { channel: "TWILIO_VOICE", sid: call.sid, callMode: "INLINE_TWIML" };
  } catch (err) {
    const twilioErr = err as { code?: string | number; message?: string };
    const rawMessage =
      twilioErr?.message || "Twilio rejected the outbound voice call request.";
    const isTrialParamError =
      /limited parameter access|trial account/i.test(rawMessage);
    const helpfulMessage = isTrialParamError
      ? `${rawMessage} — Check that the destination number is verified in Twilio Console (Verified Caller IDs) and Geographic Permissions allow its country (e.g. India +91). Note: some Twilio trial accounts restrict custom Voice parameters/URLs until upgraded or pointed to a Twilio TwiML Bin.`
      : rawMessage;
    return {
      channel: "SIMULATED_KEYPAD",
      errorCode: twilioErr?.code,
      error: helpfulMessage,
    };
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

export function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function resolvePublicAudioUrl(
  text: string,
  lang?: SupportedLanguage
): string | null {
  const relPath = resolveLocalAudioPath(text, lang);
  if (!relPath) return null;
  const diskPath = path.join(process.cwd(), "public", relPath.replace(/^\//, ""));
  if (!fs.existsSync(diskPath)) return null;
  const baseUrl = getAppBaseUrl();
  if (!baseUrl.startsWith("https://")) return null;
  return `${baseUrl}${relPath}`;
}

export function buildTwimlLanguageMenu(
  actionUrl: string,
  retry = false
): string {
  const baseUrl = getAppBaseUrl();
  const menuDisk = path.join(
    process.cwd(),
    "public",
    LANG_MENU_AUDIO_PATH.replace(/^\//, "")
  );
  const canPlayMenu =
    baseUrl.startsWith("https://") && fs.existsSync(menuDisk);
  const menuPromptNode = canPlayMenu
    ? `<Play>${escapeXml(`${baseUrl}${LANG_MENU_AUDIO_PATH}`)}</Play>`
    : `<Say language="te-IN">నమస్కారం! తెలుగు కోసం 1 నొక్కండి.</Say><Say language="hi-IN">नमस्ते! हिंदी के लिए 2 दबाएँ।</Say><Say language="en-IN">Hello! For English, press 3.</Say>`;
  const fallbackUrl = retry
    ? `${actionUrl}${actionUrl.includes("?") ? "&" : "?"}defaultLang=te`
    : `${actionUrl}${actionUrl.includes("?") ? "&" : "?"}retry=1`;

  return `<?xml version="1.0" encoding="UTF-8"?>
<Response>
  <Gather input="dtmf" numDigits="1" action="${escapeXml(
    actionUrl
  )}" method="POST" timeout="10">
    ${menuPromptNode}
  </Gather>
  <Redirect method="POST">${escapeXml(fallbackUrl)}</Redirect>
</Response>`;
}

export function buildTwimlSay(
  message: string,
  language: SupportedLanguage = "te"
): string {
  const audioUrl = resolvePublicAudioUrl(message, language);
  if (audioUrl) {
    return `<?xml version="1.0" encoding="UTF-8"?><Response><Play>${escapeXml(
      audioUrl
    )}</Play></Response>`;
  }
  return `<?xml version="1.0" encoding="UTF-8"?><Response><Say language="${
    LANGUAGE_BCP47[language]
  }">${escapeXml(message)}</Say></Response>`;
}

export function buildTwimlGather(params: {
  teluguPrompt: string;
  actionUrl: string;
  language?: SupportedLanguage;
  input?: "dtmf" | "dtmf speech";
  timeout?: number;
  speechTimeout?: "auto" | number;
  preferSay?: boolean;
}): string {
  const lang: SupportedLanguage = params.language ?? "te";
  const bcp47 = LANGUAGE_BCP47[lang];
  const gatherInput = params.input ?? "dtmf speech";
  const gatherTimeout = params.timeout ?? 12;

  const promptAudio = params.preferSay
    ? null
    : resolvePublicAudioUrl(params.teluguPrompt, lang);
  const noAnswerText = getLocalizedPromptText("no_answer", lang);
  const noAnswerRel = getAudioPath("no_answer", lang);
  const noAnswerDisk = path.join(
    process.cwd(),
    "public",
    noAnswerRel.replace(/^\//, "")
  );
  const baseUrl = getAppBaseUrl();
  const noAnswerAudio =
    baseUrl.startsWith("https://") && fs.existsSync(noAnswerDisk)
      ? `${baseUrl}${noAnswerRel}`
      : resolvePublicAudioUrl(noAnswerText, lang);

  const promptNode = promptAudio
    ? `<Play>${escapeXml(promptAudio)}</Play>`
    : `<Say language="${bcp47}">${escapeXml(params.teluguPrompt)}</Say>`;
  const fallbackNode = noAnswerAudio
    ? `<Play>${escapeXml(noAnswerAudio)}</Play>`
    : `<Say language="${bcp47}">${escapeXml(noAnswerText)}</Say>`;

  const langAttr = gatherInput.includes("speech") ? ` language="${bcp47}"` : "";
  const speechTimeoutAttr =
    gatherInput.includes("speech") && params.speechTimeout !== undefined
      ? ` speechTimeout="${params.speechTimeout}"`
      : "";

  return `<?xml version="1.0" encoding="UTF-8"?>
<Response>
  <Gather input="${gatherInput}"${langAttr}${speechTimeoutAttr} numDigits="1" action="${escapeXml(
    params.actionUrl
  )}" method="POST" timeout="${gatherTimeout}">
    ${promptNode}
  </Gather>
  ${fallbackNode}
</Response>`;
}

export function buildTwimlHelplineDial(params: {
  teluguBridgeMessage: string;
  helplinePhone?: string;
  language?: SupportedLanguage;
}): string {
  const lang: SupportedLanguage = params.language ?? "te";
  const target =
    params.helplinePhone?.trim() || process.env.HELPLINE_PHONE?.trim() || "";
  const bridgeAudio = resolvePublicAudioUrl(params.teluguBridgeMessage, lang);
  const bridgeNode = bridgeAudio
    ? `<Play>${escapeXml(bridgeAudio)}</Play>`
    : `<Say language="${LANGUAGE_BCP47[lang]}">${escapeXml(
        params.teluguBridgeMessage
      )}</Say>`;

  if (!target) {
    return `<?xml version="1.0" encoding="UTF-8"?>
<Response>
  ${bridgeNode}
</Response>`;
  }
  return `<?xml version="1.0" encoding="UTF-8"?>
<Response>
  ${bridgeNode}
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
      callMode?: "WEBHOOK_URL" | "INLINE_TWIML";
      callSid?: string;
      callError?: string;
      callErrorCode?: string | number;
      activeCall: ActiveCallSession;
    }
> {
  const protocol = getProtocol(patient.condition_track);

  if (patient.phone_status === "NO_PHONE") {
    const now = new Date().toISOString();
    const updatedPatient: PatientRecord = {
      ...patient,
      status: "NO_PHONE_ROUTED",
      last_checkin_at: now,
    };

    const teluguHandoff = `${patient.patient_name} (${patient.age} సం., ${patient.village_area}) గారికి ఫోన్ లేదు. దయచేసి ${protocol.label} కోసం నేరుగా ఇంటికి వెళ్లి లేదా పలకరించి OK లేదా ISSUE అని నిర్ధారించండి.`;

    const [caretakerSend, workerSend] = await Promise.all([
      sendCaretakerMessage({
        to: patient.caretaker_phone,
        body: `[Patient Care Fallback] ${teluguHandoff}`,
      }),
      sendCaretakerMessage({
        to: patient.health_worker_phone,
        body: `[ASHA/ANM Home Visit Alert] ${teluguHandoff}`,
      }),
    ]);

    await mutateStore((store) => {
      const pIdx = store.patients.findIndex((p) => p.id === updatedPatient.id);
      if (pIdx >= 0) {
        store.patients[pIdx] = updatedPatient;
      } else {
        store.patients.unshift(updatedPatient);
      }
      store.checkInLogs.unshift({
        id: makeId("log"),
        patient_id: patient.id,
        patient_name: patient.patient_name,
        track: patient.condition_track,
        event_type: "NO_PHONE_ROUTED",
        summary: `Patient has NO_PHONE — check-in automatically routed to Caretaker (${patient.caretaker_phone}) & ASHA/ANM (${patient.health_worker_phone}).`,
        timestamp: now,
      });
      store.caretakerAlerts.unshift(
        {
          id: makeId("alert"),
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
          timestamp: now,
        },
        {
          id: makeId("alert"),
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
          timestamp: now,
        }
      );
    });

    return { mode: "NO_PHONE_ROUTED", patient: updatedPatient };
  }

  const callResult = await placeOutboundVoiceCall({
    to: patient.patient_phone,
    patientId: patient.id,
    teluguPrompt: protocol.telugu_voice_prompt,
    track: patient.condition_track,
  });

  const now = new Date().toISOString();
  const activeCall: ActiveCallSession = {
    call_id: `call-${Date.now().toString(36)}`,
    twilio_call_sid: callResult.sid,
    patient_id: patient.id,
    patient_name: patient.patient_name,
    age: patient.age,
    village_area: patient.village_area,
    track: patient.condition_track,
    diagnosis: patient.diagnosis,
    telugu_prompt: protocol.telugu_voice_prompt,
    language: patient.preferred_language ?? "te",
    step: "RINGING",
    started_at: now,
  };

  await mutateStore((store) => {
    store.activeCall = activeCall;
    store.checkInLogs.unshift({
      id: makeId("log"),
      patient_id: patient.id,
      patient_name: patient.patient_name,
      track: patient.condition_track,
      event_type: "CHECKIN_TRIGGERED",
      summary: `Automated Telugu voice check-in (${protocol.label}) ringing on patient phone (${callResult.channel}).`,
      timestamp: now,
    });
  });

  return {
    mode: "VOICE_CALL_RINGING",
    patient,
    callChannel: callResult.channel,
    callMode: callResult.callMode,
    callSid: callResult.sid,
    callError: callResult.error,
    callErrorCode: callResult.errorCode,
    activeCall,
  };
}
