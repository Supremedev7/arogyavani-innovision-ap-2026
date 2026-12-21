import { after, NextRequest, NextResponse } from "next/server";
import { getProtocol } from "@/lib/gemini";
import { getCentralState, recordWebhookDiagnostic } from "@/lib/store";
import {
  buildTwimlGather,
  getAppBaseUrl,
  inspectTwilioWebhookRequest,
  parseTwilioFormParams,
  verifyUnsignedTwilioVoiceCall,
} from "@/lib/telecom";
import type { ConditionTrack, WebhookDiagnostic } from "@/lib/types";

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

function logWebhookAsync(
  inspection: ReturnType<typeof inspectTwilioWebhookRequest>,
  status: number,
  authMode: WebhookDiagnostic["authMode"]
) {
  try {
    after(async () => {
      try {
        await recordWebhookDiagnostic({
          path: inspection.path,
          method: inspection.method,
          status,
          hasSignature: inspection.hasSignature,
          hasSettingsHeader: inspection.hasSettingsHeader,
          algorithm: inspection.algorithm,
          candidateCount: inspection.candidateCount,
          matched: authMode !== "REJECTED",
          authMode,
          formKeys: inspection.formKeys,
        });
      } catch {
        // Non-fatal diagnostic write failure
      }
    });
  } catch {
    // Skip outside Next.js request scope (e.g. unit tests)
  }
}

async function handleTwimlCheckin(
  req: NextRequest,
  formParams: Record<string, string>
): Promise<NextResponse> {
  const inspection = inspectTwilioWebhookRequest(req, formParams);
  let authMode: WebhookDiagnostic["authMode"] = inspection.authMode;

  const patientId = (req.nextUrl.searchParams.get("patientId") ?? "").trim();
  const trackParam = parseTrackParam(req.nextUrl.searchParams.get("track"));

  // Only hit the store if we need fallback CallSid verification or track lookup
  let cachedState: Awaited<ReturnType<typeof getCentralState>> | null = null;

  if (!inspection.valid) {
    if (!inspection.hasSignature && formParams.CallSid && formParams.AccountSid) {
      cachedState = await getCentralState();
      const verifiedMode = await verifyUnsignedTwilioVoiceCall({
        formParams,
        hasSignature: inspection.hasSignature,
        knownCallSid: cachedState.activeCall?.twilio_call_sid,
      });
      if (verifiedMode) {
        authMode = verifiedMode;
      }
    }
    if (authMode === "REJECTED") {
      logWebhookAsync(inspection, 403, "REJECTED");
      return NextResponse.json(
        { error: "Invalid Twilio webhook signature" },
        { status: 403 }
      );
    }
  }

  if (!patientId) {
    logWebhookAsync(inspection, 400, authMode);
    return NextResponse.json(
      { error: "patientId query parameter is required" },
      { status: 400 }
    );
  }

  // Fast path: when ?track= is present, skip remote Blob read so TwiML responds in <20ms
  let track: ConditionTrack = trackParam ?? "DAILY_MEDICINE";
  if (!trackParam) {
    const state = cachedState ?? (await getCentralState());
    const patient = state.patients.find((p) => p.id === patientId);
    if (patient?.condition_track) {
      track = patient.condition_track;
    }
  }

  const protocol = getProtocol(track);
  const actionUrl = `${getAppBaseUrl()}/api/handle-key?patientId=${encodeURIComponent(
    patientId
  )}`;

  const xml = buildTwimlGather({
    teluguPrompt: protocol.telugu_voice_prompt,
    actionUrl,
  });

  logWebhookAsync(inspection, 200, authMode);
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
    const formParams = await parseTwilioFormParams(req);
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
