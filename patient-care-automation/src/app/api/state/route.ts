import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import {
  getCentralState,
  markHelplineConnected,
  resetCentralState,
  resolveNoPhoneAlert,
  setActiveCallSession,
} from "@/lib/store";
import { synthesizeTeluguSpeech } from "@/lib/telecom";

export const dynamic = "force-dynamic";

const StateActionSchema = z.discriminatedUnion("action", [
  z.object({ action: z.literal("ANSWER_CALL") }),
  z.object({ action: z.literal("DISMISS_CALL") }),
  z.object({
    action: z.literal("MARK_HELPLINE_CONNECTED"),
    transferId: z.string().min(1),
  }),
  z.object({
    action: z.literal("RESOLVE_NO_PHONE_ALERT"),
    alertId: z.string().min(1),
    outcome: z.enum(["OK", "ISSUE"]),
  }),
  z.object({
    action: z.literal("TTS"),
    text: z.string().min(1).max(1000),
  }),
  z.object({ action: z.literal("RESET_DEMO") }),
]);

function sanitizeStateForClient(
  state: Awaited<ReturnType<typeof getCentralState>>
) {
  if (!state.activeCall) return state;
  const publicCall = { ...state.activeCall };
  delete publicCall.twilio_call_sid;
  return { ...state, activeCall: publicCall };
}

export async function GET() {
  const state = await getCentralState();
  return NextResponse.json(sanitizeStateForClient(state), {
    headers: {
      "Cache-Control": "no-store, no-cache, must-revalidate",
    },
  });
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
    const parsed = StateActionSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid state action", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const payload = parsed.data;

    if (payload.action === "TTS") {
      const speech = await synthesizeTeluguSpeech(payload.text);
      return NextResponse.json({ ok: true, ...speech });
    }

    if (payload.action === "ANSWER_CALL") {
      const state = await getCentralState();
      if (state.activeCall && state.activeCall.step === "RINGING") {
        await setActiveCallSession({
          ...state.activeCall,
          step: "IN_CALL",
        });
      }
      return NextResponse.json({
        ok: true,
        state: sanitizeStateForClient(await getCentralState()),
      });
    }

    if (payload.action === "DISMISS_CALL") {
      await setActiveCallSession(null);
      return NextResponse.json({
        ok: true,
        state: sanitizeStateForClient(await getCentralState()),
      });
    }

    if (payload.action === "MARK_HELPLINE_CONNECTED") {
      const updated = await markHelplineConnected(payload.transferId);
      if (!updated) {
        return NextResponse.json(
          { error: "Helpline transfer not found" },
          { status: 404 }
        );
      }
      return NextResponse.json({
        ok: true,
        transfer: updated,
        state: sanitizeStateForClient(await getCentralState()),
      });
    }

    if (payload.action === "RESOLVE_NO_PHONE_ALERT") {
      const updated = await resolveNoPhoneAlert(
        payload.alertId,
        payload.outcome
      );
      if (!updated) {
        return NextResponse.json(
          { error: "Alert not found" },
          { status: 404 }
        );
      }
      return NextResponse.json({
        ok: true,
        alert: updated,
        state: sanitizeStateForClient(await getCentralState()),
      });
    }

    if (payload.action === "RESET_DEMO") {
      const fresh = await resetCentralState();
      return NextResponse.json({ ok: true, state: fresh });
    }

    return NextResponse.json({ error: "Unsupported action" }, { status: 400 });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "State action failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
