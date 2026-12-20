import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { findPatientById } from "@/lib/store";
import { dispatchCheckinForPatient } from "@/lib/telecom";

export const dynamic = "force-dynamic";

const TriggerSchema = z.object({
  patientId: z.string().trim().min(1).max(120),
});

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
    const parsed = TriggerSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "patientId is required", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const patient = await findPatientById(parsed.data.patientId);
    if (!patient) {
      return NextResponse.json(
        { error: "Patient record not found in central store" },
        { status: 404 }
      );
    }

    const result = await dispatchCheckinForPatient(patient);
    return NextResponse.json({ ok: true, ...result });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to trigger check-in";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
