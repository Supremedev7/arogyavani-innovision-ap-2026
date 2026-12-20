import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getProtocol } from "@/lib/gemini";
import { savePatientRecord } from "@/lib/store";
import { dispatchCheckinForPatient } from "@/lib/telecom";
import type { ConditionTrack, PatientRecord, PhoneStatus } from "@/lib/types";

export const dynamic = "force-dynamic";

const HospitalEntrySchema = z.object({
  presetId: z.string().trim().max(80).optional(),
  patient_name: z.string().trim().min(1).max(120).optional(),
  age: z.coerce.number().int().min(1).max(120).optional(),
  village_area: z.string().trim().min(1).max(120).optional(),
  condition_track: z
    .enum(["DAILY_MEDICINE", "POST_DISCHARGE", "LONG_TERM_CANCER"])
    .optional(),
  diagnosis: z.string().trim().min(1).max(300).optional(),
  medicines: z
    .array(
      z.object({
        name: z.string().trim().min(1).max(120),
        timing: z.string().trim().min(1).max(120),
      })
    )
    .max(30)
    .optional(),
  phone_status: z.enum(["HAS_PHONE", "NO_PHONE"]).optional(),
  patient_phone: z.string().trim().max(40).optional(),
  caretaker_phone: z.string().trim().max(40).optional(),
  health_worker_phone: z.string().trim().max(40).optional(),
});

interface PresetTemplate {
  patient_name: string;
  age: number;
  village_area: string;
  condition_track: ConditionTrack;
  diagnosis: string;
  medicines: Array<{ name: string; timing: string }>;
  phone_status: PhoneStatus;
  patient_phone?: string;
  caretaker_phone: string;
  health_worker_phone: string;
}

const HOSPITAL_PRESETS: Record<string, PresetTemplate> = {
  preset_1_medicine: {
    patient_name: "Smt. Satyavati Devi",
    age: 68,
    village_area: "Mummidivaram",
    condition_track: "DAILY_MEDICINE",
    diagnosis: "Hypertension & Type 2 Diabetes (Daily Maintenance)",
    medicines: [
      { name: "Amlodipine 5mg", timing: "Morning after breakfast" },
      { name: "Metformin 500mg", timing: "Morning & Night after meals" },
      { name: "Atorvastatin 10mg", timing: "Night before sleep" },
    ],
    phone_status: "HAS_PHONE",
    patient_phone: "+91-98480-11223",
    caretaker_phone: "+91-98480-44556",
    health_worker_phone: "+91-94401-77889",
  },
  preset_2_nophone: {
    patient_name: "Sri Subba Rao Garu",
    age: 72,
    village_area: "Amalapuram Ward 3",
    condition_track: "POST_DISCHARGE",
    diagnosis: "Post-Hernia Surgery Discharge (Day 3 Recovery)",
    medicines: [
      { name: "Amoxicillin + Clavulanate 625mg", timing: "Morning & Night" },
      { name: "Paracetamol 650mg", timing: "Morning, Afternoon, Night" },
      { name: "Pantoprazole 40mg", timing: "Morning empty stomach" },
    ],
    phone_status: "NO_PHONE",
    caretaker_phone: "+91-99890-22334",
    health_worker_phone: "+91-94402-55667",
  },
  preset_3_cancer: {
    patient_name: "Sri Venkata Ramana",
    age: 54,
    village_area: "Kakinada Rural",
    condition_track: "LONG_TERM_CANCER",
    diagnosis: "Post-Chemotherapy Cycle 2 (CA Stomach — Day 5 Watch)",
    medicines: [
      { name: "Ondansetron 4mg", timing: "Morning & Night before meals" },
      { name: "Pantoprazole 40mg", timing: "Morning empty stomach" },
      { name: "Dexamethasone 4mg", timing: "Morning after breakfast" },
    ],
    phone_status: "HAS_PHONE",
    patient_phone: "+91-97012-33445",
    caretaker_phone: "+91-97012-99887",
    health_worker_phone: "+91-94403-66778",
  },
};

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
    const parsed = HospitalEntrySchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid hospital record input", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const preset = data.presetId ? HOSPITAL_PRESETS[data.presetId] : undefined;

    if (!preset && !data.patient_name) {
      return NextResponse.json(
        { error: "Provide a valid presetId or patient_name" },
        { status: 400 }
      );
    }

    const track: ConditionTrack =
      preset?.condition_track ?? data.condition_track ?? "DAILY_MEDICINE";
    const protocol = getProtocol(track);
    const phoneStatus: PhoneStatus =
      preset?.phone_status ?? data.phone_status ?? "HAS_PHONE";

    const patient: PatientRecord = {
      id: `pat-${Date.now().toString(36)}-${Math.random()
        .toString(36)
        .slice(2, 6)}`,
      patient_name: preset?.patient_name ?? data.patient_name ?? "Patient",
      age: preset?.age ?? data.age ?? 65,
      village_area:
        preset?.village_area ?? data.village_area ?? "Rural Mandal",
      condition_track: track,
      diagnosis:
        preset?.diagnosis ?? data.diagnosis ?? "Outpatient Care Follow-up",
      medicines:
        preset?.medicines ??
        (data.medicines && data.medicines.length > 0
          ? data.medicines
          : [{ name: "Prescribed Tablet", timing: "Morning & Night" }]),
      phone_status: phoneStatus,
      patient_phone:
        phoneStatus === "HAS_PHONE"
          ? data.patient_phone?.trim() || preset?.patient_phone
          : undefined,
      caretaker_phone:
        data.caretaker_phone?.trim() ||
        preset?.caretaker_phone ||
        "+91-98480-00001",
      health_worker_phone:
        data.health_worker_phone?.trim() ||
        preset?.health_worker_phone ||
        "+91-94400-00002",
      checkin_schedule_days: protocol.checkin_days,
      status: "SCHEDULED",
      created_at: new Date().toISOString(),
      preset_id: data.presetId,
    };

    await savePatientRecord(patient);
    const dispatch = await dispatchCheckinForPatient(patient);

    return NextResponse.json({
      ok: true,
      patient: dispatch.patient,
      dispatch,
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to save hospital entry";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
