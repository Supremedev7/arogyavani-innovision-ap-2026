import { after, NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import {
  getAudioKeyForTrack,
  getLocalizedPromptText,
  parseSupportedLanguage,
} from "@/lib/audio";
import { classifySpokenSymptom } from "@/lib/gemini";
import {
  getCentralState,
  makeId,
  mutateStore,
  recordWebhookDiagnostic,
} from "@/lib/store";
import {
  buildTwimlGather,
  buildTwimlHelplineDial,
  buildTwimlLanguageMenu,
  buildTwimlSay,
  getAppBaseUrl,
  inspectTwilioWebhookRequest,
  parseTwilioFormParams,
  sendCaretakerMessage,
  verifyUnsignedTwilioVoiceCall,
} from "@/lib/telecom";
import type { SupportedLanguage, WebhookDiagnostic } from "@/lib/types";

export const dynamic = "force-dynamic";

const HandleKeySchema = z.object({
  patientId: z.string().trim().min(1).max(120),
  digit: z.string().trim().max(8).optional(),
  spokenText: z.string().trim().max(500).optional(),
  confirmed: z.boolean().optional(),
  step: z.enum(["lang", "confirm"]).optional(),
  lang: z.enum(["te", "hi", "en"]).optional(),
});

function scheduleDiagnostic(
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
    // Skip outside Next.js request scope
  }
}

export async function POST(req: NextRequest) {
  try {
    const contentType = req.headers.get("content-type") ?? "";
    const isTwilioForm = contentType.includes(
      "application/x-www-form-urlencoded"
    );

    let patientId = (req.nextUrl.searchParams.get("patientId") ?? "").trim();
    const stepParam = req.nextUrl.searchParams.get("step");
    const langParam = req.nextUrl.searchParams.get("lang");
    const retryParam = req.nextUrl.searchParams.get("retry") === "1";
    const defaultLangParam = req.nextUrl.searchParams.get("defaultLang");

    let digit: string | undefined;
    let spokenText: string | undefined;
    let confirmed = req.nextUrl.searchParams.get("confirmed") === "true";
    let step: "lang" | "confirm" | null =
      stepParam === "lang" || stepParam === "confirm" ? stepParam : null;
    let explicitLang: SupportedLanguage | null = langParam
      ? parseSupportedLanguage(langParam)
      : null;

    let cachedState: Awaited<ReturnType<typeof getCentralState>> | null = null;
    let twilioAuthMode: WebhookDiagnostic["authMode"] | null = null;

    if (isTwilioForm) {
      const formParams = await parseTwilioFormParams(req);
      const inspection = inspectTwilioWebhookRequest(req, formParams);
      twilioAuthMode = inspection.authMode;

      if (!inspection.valid) {
        if (
          !inspection.hasSignature &&
          formParams.CallSid &&
          formParams.AccountSid
        ) {
          cachedState = await getCentralState();
          const verifiedMode = await verifyUnsignedTwilioVoiceCall({
            formParams,
            hasSignature: inspection.hasSignature,
            knownCallSid: cachedState.activeCall?.twilio_call_sid,
          });
          if (verifiedMode) {
            twilioAuthMode = verifiedMode;
          }
        }
        if (twilioAuthMode === "REJECTED") {
          scheduleDiagnostic(inspection, 403, "REJECTED");
          return NextResponse.json(
            { error: "Invalid Twilio webhook signature" },
            { status: 403 }
          );
        }
      }

      if (!patientId) {
        return NextResponse.json(
          { error: "patientId query parameter is required" },
          { status: 400 }
        );
      }

      const d = formParams.Digits;
      const s = formParams.SpeechResult;
      digit = typeof d === "string" ? d.trim() : undefined;
      spokenText =
        typeof s === "string" ? s.trim().slice(0, 500) : undefined;

      scheduleDiagnostic(inspection, 200, twilioAuthMode ?? "SIGNATURE");
    } else {
      let raw: unknown;
      try {
        raw = await req.json();
      } catch {
        return NextResponse.json(
          { error: "Invalid JSON request body" },
          { status: 400 }
        );
      }
      const parsed = HandleKeySchema.safeParse(raw);
      if (!parsed.success) {
        return NextResponse.json(
          {
            error: "Invalid handle-key request",
            details: parsed.error.flatten(),
          },
          { status: 400 }
        );
      }
      patientId = parsed.data.patientId;
      digit = parsed.data.digit;
      spokenText = parsed.data.spokenText;
      confirmed = Boolean(parsed.data.confirmed);
      if (parsed.data.step) step = parsed.data.step;
      if (parsed.data.lang) explicitLang = parsed.data.lang;
    }

    const state = cachedState ?? (await getCentralState());
    const patient = state.patients.find((p) => p.id === patientId);
    if (!patient) {
      return NextResponse.json(
        { error: "Patient record not found" },
        { status: 404 }
      );
    }

    const activeCall = state.activeCall;
    let language: SupportedLanguage =
      explicitLang ??
      (activeCall?.patient_id === patient.id
        ? activeCall.language
        : undefined) ??
      patient.preferred_language ??
      "te";

    // STEP: Trilingual Language Menu (1 Telugu, 2 Hindi, 3 English)
    if (step === "lang") {
      const validDigit = digit === "1" || digit === "2" || digit === "3";
      if (!validDigit && !defaultLangParam) {
        if (!retryParam) {
          const retryActionUrl = `${getAppBaseUrl()}/api/handle-key?patientId=${encodeURIComponent(
            patient.id
          )}&step=lang&retry=1`;
          if (isTwilioForm) {
            return new NextResponse(
              buildTwimlLanguageMenu(retryActionUrl, true),
              { headers: { "Content-Type": "text/xml; charset=utf-8" } }
            );
          }
          return NextResponse.json({
            ok: true,
            step: "LANGUAGE_MENU",
            teluguPrompt: getLocalizedPromptText("lang_menu", "te"),
          });
        }
        language = "te";
      } else if (validDigit) {
        language = parseSupportedLanguage(digit);
      } else {
        language = parseSupportedLanguage(defaultLangParam);
      }

      const trackPrompt = getLocalizedPromptText(
        getAudioKeyForTrack(patient.condition_track),
        language
      );

      await mutateStore((store) => {
        const pIdx = store.patients.findIndex((p) => p.id === patient.id);
        if (pIdx >= 0) {
          store.patients[pIdx] = {
            ...store.patients[pIdx],
            preferred_language: language,
          };
        }
        if (store.activeCall && store.activeCall.patient_id === patient.id) {
          store.activeCall = {
            ...store.activeCall,
            language,
            telugu_prompt: trackPrompt,
            step: "IN_CALL",
          };
        }
      });

      const allowSpeech = patient.condition_track !== "DAILY_MEDICINE";
      const nextActionUrl = `${getAppBaseUrl()}/api/handle-key?patientId=${encodeURIComponent(
        patient.id
      )}&lang=${language}`;

      if (isTwilioForm) {
        return new NextResponse(
          buildTwimlGather({
            teluguPrompt: trackPrompt,
            actionUrl: nextActionUrl,
            language,
            input: allowSpeech ? "dtmf speech" : "dtmf",
            speechTimeout: allowSpeech ? "auto" : undefined,
          }),
          { headers: { "Content-Type": "text/xml; charset=utf-8" } }
        );
      }

      return NextResponse.json({
        ok: true,
        step: "IN_CALL",
        language,
        teluguPrompt: trackPrompt,
      });
    }

    const confirmMsg = getLocalizedPromptText("confirm_critical", language);
    const isInConfirmStep =
      step === "confirm" ||
      (activeCall?.patient_id === patient.id &&
        activeCall.step === "CONFIRM_CRITICAL");

    // Handle false alarm cancellation during 2-step confirmation
    if (isInConfirmStep && digit === "2") {
      const cancelMsg = getLocalizedPromptText("cancel_false_alarm", language);
      const now = new Date().toISOString();
      await mutateStore((store) => {
        const pIdx = store.patients.findIndex((p) => p.id === patient.id);
        if (pIdx >= 0) {
          store.patients[pIdx] = {
            ...store.patients[pIdx],
            status: "NORMAL",
            last_checkin_at: now,
          };
        }
        store.checkInLogs.unshift({
          id: makeId("log"),
          patient_id: patient.id,
          patient_name: patient.patient_name,
          track: patient.condition_track,
          event_type: "FALSE_ALARM_CANCELLED",
          digit_pressed: "2",
          triage_level: "NORMAL",
          summary: `Patient pressed 2 to cancel 2-step emergency confirmation (${language.toUpperCase()}).`,
          timestamp: now,
        });
        if (store.activeCall && store.activeCall.patient_id === patient.id) {
          store.activeCall = {
            ...store.activeCall,
            step: "COMPLETED",
            pending_symptom: undefined,
            last_response_telugu: cancelMsg,
          };
        }
      });
      if (isTwilioForm) {
        return new NextResponse(buildTwimlSay(cancelMsg, language), {
          headers: { "Content-Type": "text/xml; charset=utf-8" },
        });
      }
      return NextResponse.json({
        ok: true,
        step: "COMPLETED",
        language,
        triage: "NORMAL",
        teluguPrompt: cancelMsg,
      });
    }

    // Re-prompt cleanly if caller presses another key or stays silent during 2-step confirmation
    if (isInConfirmStep && digit !== "1" && !confirmed && !spokenText) {
      if (isTwilioForm) {
        const actionUrl = `${getAppBaseUrl()}/api/handle-key?patientId=${encodeURIComponent(
          patient.id
        )}&step=confirm&lang=${language}`;
        return new NextResponse(
          buildTwimlGather({
            teluguPrompt: confirmMsg,
            actionUrl,
            language,
            input: "dtmf",
          }),
          { headers: { "Content-Type": "text/xml; charset=utf-8" } }
        );
      }
      return NextResponse.json({
        ok: true,
        step: "CONFIRM_CRITICAL",
        language,
        triage: "CRITICAL",
        teluguPrompt: confirmMsg,
      });
    }

    const isConfirmedCritical =
      (confirmed && digit !== "2") || (isInConfirmStep && digit === "1");

    const triage = await classifySpokenSymptom({
      patient,
      digit: isConfirmedCritical ? "3" : digit,
      spokenText,
    });

    // CRITICAL -> 2-step confirmation first, then <Dial> Helpline Forwarding
    if (triage.triage === "CRITICAL" || isConfirmedCritical) {
      if (!isConfirmedCritical) {
        const detectedSymptom =
          triage.matchedSymptom || spokenText || "Serious symptom reported";
        if (activeCall && activeCall.patient_id === patient.id) {
          await mutateStore((store) => {
            if (store.activeCall && store.activeCall.patient_id === patient.id) {
              store.activeCall = {
                ...store.activeCall,
                language,
                step: "CONFIRM_CRITICAL",
                confirm_prompt: confirmMsg,
                pending_symptom: detectedSymptom,
                last_response_telugu: confirmMsg,
              };
            }
          });
        }

        if (isTwilioForm) {
          const actionUrl = `${getAppBaseUrl()}/api/handle-key?patientId=${encodeURIComponent(
            patient.id
          )}&step=confirm&lang=${language}`;
          return new NextResponse(
            buildTwimlGather({
              teluguPrompt: confirmMsg,
              actionUrl,
              language,
              input: "dtmf",
            }),
            { headers: { "Content-Type": "text/xml; charset=utf-8" } }
          );
        }

        return NextResponse.json({
          ok: true,
          step: "CONFIRM_CRITICAL",
          language,
          triage: "CRITICAL",
          reason: triage.reason,
          teluguPrompt: confirmMsg,
        });
      }

      // Confirmed Critical -> Forward live call to Medical Helpline (104/108)
      const helplineNumber =
        process.env.HELPLINE_PHONE?.trim() || "104 / 108 Medical Helpline";
      const hasTwilioDial = Boolean(
        isTwilioForm &&
          process.env.HELPLINE_PHONE?.trim() &&
          process.env.TWILIO_ACCOUNT_SID?.trim() &&
          process.env.TWILIO_AUTH_TOKEN?.trim()
      );
      const savedPendingSymptom =
        activeCall?.patient_id === patient.id
          ? activeCall.pending_symptom
          : undefined;
      const symptomSummary =
        savedPendingSymptom ||
        triage.matchedSymptom ||
        spokenText ||
        "Critical symptom confirmed (Pressed 3 -> 1)";

      const bridgeMsg = getLocalizedPromptText("helpline_bridge", language);

      const urgentBody = `URGENT HELPLINE TRANSFER (${language.toUpperCase()}): ${patient.patient_name} (${patient.age}y, ${patient.village_area}) reported "${symptomSummary}". Diagnosis: ${patient.diagnosis}. Live call forwarded to ${helplineNumber}.`;
      const caretakerSend = await sendCaretakerMessage({
        to: patient.caretaker_phone,
        body: urgentBody,
      });

      const now = new Date().toISOString();
      const transfer = await mutateStore((store) => {
        const pIdx = store.patients.findIndex((p) => p.id === patient.id);
        if (pIdx >= 0) {
          store.patients[pIdx] = {
            ...store.patients[pIdx],
            status: "HELPLINE_FORWARDED",
            last_checkin_at: now,
          };
        }
        store.checkInLogs.unshift({
          id: makeId("log"),
          patient_id: patient.id,
          patient_name: patient.patient_name,
          track: patient.condition_track,
          event_type: "HELPLINE_FORWARDED",
          digit_pressed: digit ?? "1",
          spoken_text: spokenText || savedPendingSymptom,
          triage_level: "CRITICAL",
          summary: `HELPLINE_FORWARDED (${helplineNumber}, ${language.toUpperCase()}): ${symptomSummary}`,
          timestamp: now,
        });
        const newTransfer = {
          id: makeId("hl"),
          patient_id: patient.id,
          patient_name: patient.patient_name,
          age: patient.age,
          village_area: patient.village_area,
          condition_track: patient.condition_track,
          diagnosis: patient.diagnosis,
          medicines: patient.medicines,
          reported_symptom: symptomSummary,
          helpline_number: helplineNumber,
          transfer_mode: hasTwilioDial
            ? ("TWILIO_DIAL" as const)
            : ("SIMULATED_DIAL" as const),
          status: "ACTIVE_TRANSFER" as const,
          created_at: now,
        };
        store.helplineTransfers.unshift(newTransfer);
        store.caretakerAlerts.unshift({
          id: makeId("alert"),
          patient_id: patient.id,
          patient_name: patient.patient_name,
          recipient_role: "CARETAKER",
          recipient_phone: patient.caretaker_phone,
          channel: caretakerSend.channel,
          severity: "RED",
          title: `URGENT: Call Forwarded to ${helplineNumber}`,
          message: urgentBody,
          telugu_message: `${patient.patient_name} గారికి తీవ్రమైన లక్షణం ("${symptomSummary}") ఉన్నందున 104/108 హెల్ప్‌లైన్‌కు కాల్ కలపబడింది. వెంటనే సంప్రదించండి.`,
          timestamp: now,
        });
        if (store.activeCall && store.activeCall.patient_id === patient.id) {
          store.activeCall = {
            ...store.activeCall,
            step: "FORWARDED_TO_HELPLINE",
            pending_symptom: undefined,
            last_response_telugu: bridgeMsg,
          };
        }
        return newTransfer;
      });

      if (isTwilioForm) {
        return new NextResponse(
          buildTwimlHelplineDial({
            teluguBridgeMessage: bridgeMsg,
            language,
          }),
          { headers: { "Content-Type": "text/xml; charset=utf-8" } }
        );
      }

      return NextResponse.json({
        ok: true,
        step: "FORWARDED_TO_HELPLINE",
        language,
        triage: "CRITICAL",
        transfer,
        teluguPrompt: bridgeMsg,
      });
    }

    // NORMAL (Digit 1 or NORMAL spoken)
    if (triage.triage === "NORMAL") {
      const okMsg = getLocalizedPromptText("normal_ok", language);
      const greenBody = `OK Update (${language.toUpperCase()}): ${patient.patient_name} (${patient.village_area}) completed ${patient.condition_track} voice check-in (Status: NORMAL).`;
      const caretakerSend = await sendCaretakerMessage({
        to: patient.caretaker_phone,
        body: greenBody,
      });

      const now = new Date().toISOString();
      await mutateStore((store) => {
        const pIdx = store.patients.findIndex((p) => p.id === patient.id);
        if (pIdx >= 0) {
          store.patients[pIdx] = {
            ...store.patients[pIdx],
            status: "NORMAL",
            last_checkin_at: now,
          };
        }
        store.checkInLogs.unshift({
          id: makeId("log"),
          patient_id: patient.id,
          patient_name: patient.patient_name,
          track: patient.condition_track,
          event_type: "NORMAL",
          digit_pressed: digit,
          spoken_text: spokenText,
          triage_level: "NORMAL",
          summary: `Check-in completed (${patient.condition_track}, ${language.toUpperCase()}): Medicine taken / feeling fine.`,
          timestamp: now,
        });
        store.caretakerAlerts.unshift({
          id: makeId("alert"),
          patient_id: patient.id,
          patient_name: patient.patient_name,
          recipient_role: "CARETAKER",
          recipient_phone: patient.caretaker_phone,
          channel: caretakerSend.channel,
          severity: "GREEN",
          title: "Medicine / Recovery Check-In Completed (OK)",
          message: greenBody,
          telugu_message: `${patient.patient_name} గారు సమయానికి మందులు వేసుకున్నారు / ఆరోగ్యంగా ఉన్నారు.`,
          timestamp: now,
        });
        if (store.activeCall && store.activeCall.patient_id === patient.id) {
          store.activeCall = {
            ...store.activeCall,
            step: "COMPLETED",
            pending_symptom: undefined,
            last_response_telugu: okMsg,
          };
        }
      });

      if (isTwilioForm) {
        return new NextResponse(buildTwimlSay(okMsg, language), {
          headers: { "Content-Type": "text/xml; charset=utf-8" },
        });
      }

      return NextResponse.json({
        ok: true,
        step: "COMPLETED",
        language,
        triage: "NORMAL",
        teluguPrompt: okMsg,
      });
    }

    // MILD_ISSUE (Digit 2 or mild discomfort / missed dose)
    const mildMsg = getLocalizedPromptText("mild_issue", language);
    const mildNote =
      triage.matchedSymptom || spokenText || "Missed dose / mild discomfort";

    const yellowBody = `Follow-Up Needed (${language.toUpperCase()}): ${patient.patient_name} (${patient.village_area}) reported "${mildNote}" during ${patient.condition_track} check-in. Please assist.`;
    const caretakerSend = await sendCaretakerMessage({
      to: patient.caretaker_phone,
      body: yellowBody,
    });

    const now = new Date().toISOString();
    await mutateStore((store) => {
      const pIdx = store.patients.findIndex((p) => p.id === patient.id);
      if (pIdx >= 0) {
        store.patients[pIdx] = {
          ...store.patients[pIdx],
          status: "MILD_ISSUE",
          last_checkin_at: now,
        };
      }
      store.checkInLogs.unshift({
        id: makeId("log"),
        patient_id: patient.id,
        patient_name: patient.patient_name,
        track: patient.condition_track,
        event_type: "MILD_ISSUE",
        digit_pressed: digit,
        spoken_text: spokenText,
        triage_level: "MILD_ISSUE",
        summary: `Missed dose / mild side effect reported (${language.toUpperCase()}): ${mildNote}`,
        timestamp: now,
      });
      store.caretakerAlerts.unshift({
        id: makeId("alert"),
        patient_id: patient.id,
        patient_name: patient.patient_name,
        recipient_role: "CARETAKER",
        recipient_phone: patient.caretaker_phone,
        channel: caretakerSend.channel,
        severity: "YELLOW",
        title: "Missed Dose / Mild Side-Effect Follow-Up Alert",
        message: yellowBody,
        telugu_message: `${patient.patient_name} గారికి చిన్న అసౌకర్యం లేదా మందులు ఆలస్యమయ్యాయి (${mildNote}). దయచేసి పలకరించండి.`,
        timestamp: now,
      });
      if (store.activeCall && store.activeCall.patient_id === patient.id) {
        store.activeCall = {
          ...store.activeCall,
          step: "COMPLETED",
          pending_symptom: undefined,
          last_response_telugu: mildMsg,
        };
      }
    });

    if (isTwilioForm) {
      return new NextResponse(buildTwimlSay(mildMsg, language), {
        headers: { "Content-Type": "text/xml; charset=utf-8" },
      });
    }

    return NextResponse.json({
      ok: true,
      step: "COMPLETED",
      language,
      triage: "MILD_ISSUE",
      teluguPrompt: mildMsg,
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to handle keypad/voice reply";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
