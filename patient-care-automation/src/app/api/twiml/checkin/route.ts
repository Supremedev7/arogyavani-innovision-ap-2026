import { NextRequest, NextResponse } from "next/server";
import { getProtocol } from "@/lib/gemini";
import { findPatientById } from "@/lib/store";
import {
  buildTwimlGather,
  getAppBaseUrl,
  validateTwilioSignature,
} from "@/lib/telecom";
import type { ConditionTrack } from "@/lib/types";

export const dynamic = "force-dynamic";

const VALID_TRACKS = new Set<ConditionTrack>([
  "DAILY_MEDICINE",
  "POST_DISCHARGE",
  "LONG_TERM_CANCER",
]);

function parseTrackParam(raw: string | null): ConditionTrack | null {
  if (!raw) return null;
  const value = raw.trim() as ConditionTrack;
  return VALID_TRACKS.has(value) ? value : null;
}

async function handleTwimlCheckin(
  req: NextRequest,
  formParams: Record<string, string>
): Promise<NextResponse> {
  const expectedUrl = `${getAppBaseUrl()}${req.nextUrl.pathname}${req.nextUrl.search}`;
  const signature = req.headers.get("x-twilio-signature");
  if (
    !validateTwilioSignature({
      url: expectedUrl,
      signature,
      formParams,
    })
  ) {
    return NextResponse.json(
      { error: "Invalid Twilio webhook signature" },
      { status: 403 }
    );
  }

  const patientId = (req.nextUrl.searchParams.get("patientId") ?? "").trim();
  const trackParam = parseTrackParam(req.nextUrl.searchParams.get("track"));

  if (!patientId) {
    return NextResponse.json(
      { error: "patientId query parameter is required" },
      { status: 400 }
    );
  }

  const patient = await findPatientById(patientId);
  const track: ConditionTrack =
    patient?.condition_track ?? trackParam ?? "DAILY_MEDICINE";
  const protocol = getProtocol(track);
  const actionUrl = `${getAppBaseUrl()}/api/handle-key?patientId=${encodeURIComponent(
    patientId
  )}`;

  const xml = buildTwimlGather({
    teluguPrompt: protocol.telugu_voice_prompt,
    actionUrl,
  });

  return new NextResponse(xml, {
    status: 200,
    headers: {
      "Content-Type": "text/xml; charset=utf-8",
      "Cache-Control": "no-store, no-cache, must-revalidate",
    },
  });
}

export async function POST(req: NextRequest) {
  try {
    const contentType = req.headers.get("content-type") ?? "";
    const formParams: Record<string, string> = {};
    if (
      contentType.includes("application/x-www-form-urlencoded") ||
      contentType.includes("multipart/form-data")
    ) {
      const form = await req.formData();
      form.forEach((value, key) => {
        if (typeof value === "string") {
          formParams[key] = value;
        }
      });
    }
    return await handleTwimlCheckin(req, formParams);
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to generate check-in TwiML";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function GET(req: NextRequest) {
  try {
    return await handleTwimlCheckin(req, {});
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to generate check-in TwiML";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
