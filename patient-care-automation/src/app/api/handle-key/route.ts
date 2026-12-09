import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { classifySpokenSymptom } from "@/lib/gemini";
import {
  appendCaretakerAlert,
  appendCheckInLog,
  appendHelplineTransfer,
  findPatientById,
  getCentralState,
  savePatientRecord,
  setActiveCallSession,
} from "@/lib/store";
import {
  buildTwimlGather,
  buildTwimlHelplineDial,
  sendCaretakerMessage,
} from "@/lib/telecom";

export const dynamic = "force-dynamic";

const HandleKeySchema = z.object({
  patientId: z.string().min(1),
  digit: z.string().optional(),
  spokenText: z.string().optional(),
  confirmed: z.boolean().optional(),
});

const CONFIRM_CRITICAL_TELUGU =
  "తీవ్రమైన సమస్య ఉందా? హెల్ప్‌లైన్‌కు కలపడానికి మళ్ళీ 1 నొక్కండి. పొరపాటున నొక్కితే 2 నొక్కండి.";

export async function POST(req: NextRequest) {
  try {
    const contentType = req.headers.get("content-type") ?? "";
    const isTwilioForm = contentType.includes(
      "application/x-www-form-urlencoded"
    );

    let patientId = req.nextUrl.searchParams.get("patientId") ?? "";
    let digit: string | undefined;
    let spokenText: string | undefined;
    let confirmed = req.nextUrl.searchParams.get("confirmed") === "true";

    if (isTwilioForm) {
      const form = await req.formData();
      const d = form.get("Digits");
      const s = form.get("SpeechResult");
      digit = typeof d === "string" ? d.trim() : undefined;
      spokenText = typeof s === "string" ? s.trim() : undefined;
    } else {
      const raw = await req.json();
      const parsed = HandleKeySchema.safeParse(raw);
      if (!parsed.success) {
        return NextResponse.json(
          { error: "Invalid handle-key request", details: parsed.error.flatten() },
          { status: 400 }
        );
      }
      patientId = parsed.data.patientId;
      digit = parsed.data.digit?.trim();
      spokenText = parsed.data.spokenText?.trim();
      confirmed = Boolean(parsed.data.confirmed);
    }

    const patient = await findPatientById(patientId);
    if (!patient) {
      return NextResponse.json(
        { error: "Patient record not found" },
        { status: 404 }
      );
    }

    const state = await getCentralState();
    const activeCall = state.activeCall;
    const isInConfirmStep =
      activeCall?.patient_id === patient.id &&
      activeCall.step === "CONFIRM_CRITICAL";

    // Handle false alarm cancellation during 2-step confirmation
    if (isInConfirmStep && digit === "2" && !confirmed) {
      const cancelMsg =
        "సరే అండీ, హెల్ప్‌లైన్ కాల్ రద్దు చేయబడింది. జాగ్రత్తగా ఉండండి.";
      await savePatientRecord({
        ...patient,
        status: "NORMAL",
        last_checkin_at: new Date().toISOString(),
      });
      await appendCheckInLog({
        patient_id: patient.id,
        patient_name: patient.patient_name,
        track: patient.condition_track,
        event_type: "FALSE_ALARM_CANCELLED",
        digit_pressed: "2",
        triage_level: "NORMAL",
        summary: "Patient pressed 2 to cancel 2-step emergency confirmation.",
      });
      if (activeCall) {
        await setActiveCallSession({
          ...activeCall,
          step: "COMPLETED",
          last_response_telugu: cancelMsg,
        });
      }
      if (isTwilioForm) {
        return new NextResponse(
          `<?xml version="1.0" encoding="UTF-8"?><Response><Say language="te-IN">${cancelMsg}</Say></Response>`,
          { headers: { "Content-Type": "text/xml" } }
        );
      }
      return NextResponse.json({
        ok: true,
        step: "COMPLETED",
        triage: "NORMAL",
        teluguPrompt: cancelMsg,
      });
    }

    const isConfirmedCritical =
      confirmed || (isInConfirmStep && digit === "1");

    const triage = await classifySpokenSymptom({
      patient,
      digit: isConfirmedCritical ? "3" : digit,
      spokenText,
    });

    // CRITICAL -> 2-step confirmation first, then <Dial> Helpline Forwarding
    if (triage.triage === "CRITICAL" || isConfirmedCritical) {
      if (!isConfirmedCritical) {
        if (activeCall && activeCall.patient_id === patient.id) {
          await setActiveCallSession({
            ...activeCall,
            step: "CONFIRM_CRITICAL",
            confirm_prompt: CONFIRM_CRITICAL_TELUGU,
            last_response_telugu: CONFIRM_CRITICAL_TELUGU,
          });
        }

        if (isTwilioForm) {
          const baseUrl =
            process.env.NEXT_PUBLIC_APP_URL?.trim() || "http://localhost:3000";
          const actionUrl = `${baseUrl}/api/handle-key?patientId=${encodeURIComponent(
            patient.id
          )}&confirmed=true`;
          return new NextResponse(
            buildTwimlGather({
              teluguPrompt: CONFIRM_CRITICAL_TELUGU,
              actionUrl,
            }),
            { headers: { "Content-Type": "text/xml" } }
          );
        }

        return NextResponse.json({
          ok: true,
          step: "CONFIRM_CRITICAL",
          triage: "CRITICAL",
          reason: triage.reason,
          teluguPrompt: CONFIRM_CRITICAL_TELUGU,
        });
      }

      // Confirmed Critical -> Forward live call to Medical Helpline (104/108)
      const helplineNumber =
        process.env.HELPLINE_PHONE?.trim() || "104 / 108 Medical Helpline";
      const hasTwilioDial = Boolean(
        process.env.HELPLINE_PHONE?.trim() &&
          process.env.TWILIO_ACCOUNT_SID?.trim()
      );
      const symptomSummary =
        triage.matchedSymptom ||
        spokenText ||
        "Critical symptom confirmed (Pressed 3 -> 1)";

      const bridgeMsg =
        "మీ కాల్‌ను వెంటనే 104 / 108 మెడికల్ హెల్ప్‌లైన్ డాక్టర్‌కు కలుపుతున్నాము. దయచేసి లైన్‌లో ఉండండి.";

      await savePatientRecord({
        ...patient,
        status: "HELPLINE_FORWARDED",
        last_checkin_at: new Date().toISOString(),
      });

      await appendCheckInLog({
        patient_id: patient.id,
        patient_name: patient.patient_name,
        track: patient.condition_track,
        event_type: "HELPLINE_FORWARDED",
        digit_pressed: digit ?? "1",
        spoken_text: spokenText,
        triage_level: "CRITICAL",
        summary: `HELPLINE_FORWARDED (${helplineNumber}): ${symptomSummary}`,
      });

      const transfer = await appendHelplineTransfer({
        patient_id: patient.id,
        patient_name: patient.patient_name,
        age: patient.age,
        village_area: patient.village_area,
        condition_track: patient.condition_track,
        diagnosis: patient.diagnosis,
        medicines: patient.medicines,
        reported_symptom: symptomSummary,
        helpline_number: helplineNumber,
        transfer_mode: hasTwilioDial ? "TWILIO_DIAL" : "SIMULATED_DIAL",
        status: "ACTIVE_TRANSFER",
      });

      const urgentBody = `URGENT HELPLINE TRANSFER: ${patient.patient_name} (${patient.age}y, ${patient.village_area}) reported "${symptomSummary}". Diagnosis: ${patient.diagnosis}. Live call forwarded to ${helplineNumber}.`;
      const caretakerSend = await sendCaretakerMessage({
        to: patient.caretaker_phone,
        body: urgentBody,
      });

      await appendCaretakerAlert({
        patient_id: patient.id,
        patient_name: patient.patient_name,
        recipient_role: "CARETAKER",
        recipient_phone: patient.caretaker_phone,
        channel: caretakerSend.channel,
        severity: "RED",
        title: `URGENT: Call Forwarded to ${helplineNumber}`,
        message: urgentBody,
        telugu_message: `${patient.patient_name} గారికి తీవ్రమైన లక్షణం ("${symptomSummary}") ఉన్నందున 104/108 హెల్ప్‌లైన్‌కు కాల్ కలపబడింది. వెంటనే సంప్రదించండి.`,
      });

      if (activeCall && activeCall.patient_id === patient.id) {
        await setActiveCallSession({
          ...activeCall,
          step: "FORWARDED_TO_HELPLINE",
          last_response_telugu: bridgeMsg,
        });
      }

      if (isTwilioForm) {
        return new NextResponse(
          buildTwimlHelplineDial({ teluguBridgeMessage: bridgeMsg }),
          { headers: { "Content-Type": "text/xml" } }
        );
      }

      return NextResponse.json({
        ok: true,
        step: "FORWARDED_TO_HELPLINE",
        triage: "CRITICAL",
        transfer,
        teluguPrompt: bridgeMsg,
      });
    }

    // NORMAL (Digit 1 or NORMAL spoken)
    if (triage.triage === "NORMAL") {
      const okTelugu =
        "ధన్యవాదాలు! మీరు మందులు వేసుకుని ఆరోగ్యంగా ఉన్నందుకు సంతోషం. జాగ్రత్తగా ఉండండి.";

      await savePatientRecord({
        ...patient,
        status: "NORMAL",
        last_checkin_at: new Date().toISOString(),
      });

      await appendCheckInLog({
        patient_id: patient.id,
        patient_name: patient.patient_name,
        track: patient.condition_track,
        event_type: "NORMAL",
        digit_pressed: digit,
        spoken_text: spokenText,
        triage_level: "NORMAL",
        summary: `Check-in completed (${patient.condition_track}): Medicine taken / feeling fine.`,
      });

      const greenBody = `OK Update: ${patient.patient_name} (${patient.village_area}) completed ${patient.condition_track} voice check-in (Status: NORMAL).`;
      const caretakerSend = await sendCaretakerMessage({
        to: patient.caretaker_phone,
        body: greenBody,
      });

      await appendCaretakerAlert({
        patient_id: patient.id,
        patient_name: patient.patient_name,
        recipient_role: "CARETAKER",
        recipient_phone: patient.caretaker_phone,
        channel: caretakerSend.channel,
        severity: "GREEN",
        title: "Medicine / Recovery Check-In Completed (OK)",
        message: greenBody,
        telugu_message: `${patient.patient_name} గారు సమయానికి మందులు వేసుకున్నారు / ఆరోగ్యంగా ఉన్నారు.`,
      });

      if (activeCall && activeCall.patient_id === patient.id) {
        await setActiveCallSession({
          ...activeCall,
          step: "COMPLETED",
          last_response_telugu: okTelugu,
        });
      }

      if (isTwilioForm) {
        return new NextResponse(
          `<?xml version="1.0" encoding="UTF-8"?><Response><Say language="te-IN">${okTelugu}</Say></Response>`,
          { headers: { "Content-Type": "text/xml" } }
        );
      }

      return NextResponse.json({
        ok: true,
        step: "COMPLETED",
        triage: "NORMAL",
        teluguPrompt: okTelugu,
      });
    }

    // MILD_ISSUE (Digit 2 or mild discomfort / missed dose)
    const mildTelugu =
      "సరే అండీ, మేము మీ కుటుంబ సంరక్షకులకు సమాచారం పంపాము. రెండు గంటల్లో మళ్ళీ గుర్తు చేస్తాము.";
    const mildNote =
      triage.matchedSymptom || spokenText || "Missed dose / mild discomfort";

    await savePatientRecord({
      ...patient,
      status: "MILD_ISSUE",
      last_checkin_at: new Date().toISOString(),
    });

    await appendCheckInLog({
      patient_id: patient.id,
      patient_name: patient.patient_name,
      track: patient.condition_track,
      event_type: "MILD_ISSUE",
      digit_pressed: digit,
      spoken_text: spokenText,
      triage_level: "MILD_ISSUE",
      summary: `Missed dose / mild side effect reported: ${mildNote}`,
    });

    const yellowBody = `Follow-Up Needed: ${patient.patient_name} (${patient.village_area}) reported "${mildNote}" during ${patient.condition_track} check-in. Please assist.`;
    const caretakerSend = await sendCaretakerMessage({
      to: patient.caretaker_phone,
      body: yellowBody,
    });

    await appendCaretakerAlert({
      patient_id: patient.id,
      patient_name: patient.patient_name,
      recipient_role: "CARETAKER",
      recipient_phone: patient.caretaker_phone,
      channel: caretakerSend.channel,
      severity: "YELLOW",
      title: "Missed Dose / Mild Side-Effect Follow-Up Alert",
      message: yellowBody,
      telugu_message: `${patient.patient_name} గారికి చిన్న అసౌకర్యం లేదా మందులు ఆలస్యమయ్యాయి (${mildNote}). దయచేసి పలకరించండి.`,
    });

    if (activeCall && activeCall.patient_id === patient.id) {
      await setActiveCallSession({
        ...activeCall,
        step: "COMPLETED",
        last_response_telugu: mildTelugu,
      });
    }

    if (isTwilioForm) {
      return new NextResponse(
        `<?xml version="1.0" encoding="UTF-8"?><Response><Say language="te-IN">${mildTelugu}</Say></Response>`,
        { headers: { "Content-Type": "text/xml" } }
      );
    }

    return NextResponse.json({
      ok: true,
      step: "COMPLETED",
      triage: "MILD_ISSUE",
      teluguPrompt: mildTelugu,
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to handle keypad/voice reply";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
