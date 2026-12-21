import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getProtocol } from "@/lib/gemini";
import { savePatientRecord } from "@/lib/store";
import {
  dispatchCheckinForPatient,
  fetchTwilioCallDiagnostics,
  getAppBaseUrl,
} from "@/lib/telecom";
import type { PatientRecord } from "@/lib/types";

export const dynamic = "force-dynamic";

const LiveCallSchema = z.object({
  phone: z
    .string()
    .trim()
    .regex(/^\+[1-9]\d{7,14}$/, "Use E.164 format with country code, e.g. +9198XXXXXXXX"),
  patient_name: z.string().trim().min(1).max(120).optional(),
  age: z.coerce.number().int().min(1).max(120).optional(),
  village_area: z.string().trim().min(1).max(120).optional(),
  condition_track: z
    .enum(["DAILY_MEDICINE", "POST_DISCHARGE", "LONG_TERM_CANCER"])
    .optional(),
  diagnosis: z.string().trim().min(1).max(240).optional(),
});

export async function GET(req: NextRequest) {
  const callSid = (req.nextUrl.searchParams.get("callSid") ?? "").trim();
  if (callSid) {
    if (!/^CA[0-9a-fA-F]{32}$/.test(callSid)) {
      return NextResponse.json(
        { ok: false, error: "Invalid Twilio Call SID format" },
        { status: 400 }
      );
    }
    const diagnostics = await fetchTwilioCallDiagnostics(callSid);
    return NextResponse.json(diagnostics, {
      status: diagnostics.ok ? 200 : 502,
      headers: { "Cache-Control": "no-store, no-cache, must-revalidate" },
    });
  }

  const appUrl = getAppBaseUrl();
  const hasTwilioCreds = Boolean(
    process.env.TWILIO_ACCOUNT_SID?.trim() &&
      process.env.TWILIO_AUTH_TOKEN?.trim()
  );
  const hasFromNumber = Boolean(process.env.TWILIO_PHONE_NUMBER?.trim());
  const helplineConfigured = Boolean(process.env.HELPLINE_PHONE?.trim());
  const blobConfigured = Boolean(process.env.BLOB_READ_WRITE_TOKEN?.trim());
  const firebaseConfigured = Boolean(
    process.env.NEXT_PUBLIC_FIREBASE_CONFIG?.trim()
  );
  const geminiConfigured = Boolean(process.env.GEMINI_API_KEY?.trim());

  return NextResponse.json(
    {
      twilioReady: hasTwilioCreds && hasFromNumber,
      hasTwilioCreds,
      hasFromNumber,
      helplineConfigured,
      blobConfigured,
      firebaseConfigured,
      geminiConfigured,
      appUrl,
      isHttps: appUrl.startsWith("https://"),
      twimlWebhookUrl: `${appUrl}/api/twiml/checkin`,
    },
    {
      headers: { "Cache-Control": "no-store, no-cache, must-revalidate" },
    }
  );
}

export async function POST(req: NextRequest) {
  try {
    let raw: unknown;
    try {
      raw = await req.json();
    } catch {
      return NextResponse.json(
        { error: "Invalid JSON request body" },
        { status: 400 }
      );
    }

    const parsed = LiveCallSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error:
            parsed.error.issues[0]?.message ||
            "Invalid phone number or call details",
          details: parsed.error.flatten(),
        },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const track = data.condition_track ?? "DAILY_MEDICINE";
    const protocol = getProtocol(track);
    const appUrl = getAppBaseUrl();

    const patient: PatientRecord = {
      id: `live-${Date.now().toString(36)}-${Math.random()
        .toString(36)
        .slice(2, 6)}`,
      patient_name: data.patient_name || "Live Test Patient",
      age: data.age ?? 65,
      village_area: data.village_area || "Andhra Pradesh",
      condition_track: track,
      diagnosis:
        data.diagnosis ||
        (track === "LONG_TERM_CANCER"
          ? "Post-Chemo Symptom Watch"
          : track === "POST_DISCHARGE"
            ? "Post-Discharge Recovery Follow-Up"
            : "Daily Medicine Adherence Check-In"),
      medicines:
        track === "LONG_TERM_CANCER"
          ? [{ name: "Ondansetron 4mg", timing: "Morning & Night" }]
          : track === "POST_DISCHARGE"
            ? [{ name: "Paracetamol 650mg", timing: "Morning & Night" }]
            : [
                { name: "Amlodipine 5mg", timing: "Morning after breakfast" },
                { name: "Metformin 500mg", timing: "Morning & Night" },
              ],
      phone_status: "HAS_PHONE",
      patient_phone: data.phone,
      caretaker_phone: data.phone,
      health_worker_phone: data.phone,
      checkin_schedule_days: protocol.checkin_days,
      status: "SCHEDULED",
      created_at: new Date().toISOString(),
    };

    await savePatientRecord(patient);
    const dispatch = await dispatchCheckinForPatient(patient);

    if (dispatch.mode !== "VOICE_CALL_RINGING") {
      return NextResponse.json(
        { error: "Unexpected routing mode for live phone call" },
        { status: 500 }
      );
    }

    const twilioPlaced = dispatch.callChannel === "TWILIO_VOICE";
    return NextResponse.json(
      {
        ok: twilioPlaced,
        callChannel: dispatch.callChannel,
        callMode: dispatch.callMode,
        callSid: dispatch.callSid,
        callError: dispatch.callError,
        callErrorCode: dispatch.callErrorCode,
        appUrl,
        isHttps: appUrl.startsWith("https://"),
        patient: dispatch.patient,
      },
      { status: twilioPlaced ? 200 : 502 }
    );
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to initiate live call";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
