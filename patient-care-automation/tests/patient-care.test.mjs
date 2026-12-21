import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { after, before, describe, it } from "node:test";
import { fileURLToPath } from "node:url";
import { createJiti } from "jiti";
import { NextRequest } from "next/server.js";
import twilio from "twilio";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const STATE_FILE = path.join(os.tmpdir(), "patient-care-automation-state.json");

const jiti = createJiti(import.meta.url, {
  alias: {
    "@": path.resolve(__dirname, "../src"),
  },
});

const gemini = await jiti.import("../src/lib/gemini.ts");
const audio = await jiti.import("../src/lib/audio.ts");
const store = await jiti.import("../src/lib/store.ts");
const telecom = await jiti.import("../src/lib/telecom.ts");
const handleKeyRoute = await jiti.import("../src/app/api/handle-key/route.ts");
const hospitalEntryRoute = await jiti.import(
  "../src/app/api/hospital-entry/route.ts"
);
const stateRoute = await jiti.import("../src/app/api/state/route.ts");
const triggerCheckinRoute = await jiti.import(
  "../src/app/api/trigger-checkin/route.ts"
);
const twimlCheckinRoute = await jiti.import(
  "../src/app/api/twiml/checkin/route.ts"
);
const voiceDemoRoute = await jiti.import(
  "../src/app/api/voice-demo/route.ts"
);

const SAVED_ENV = {
  GEMINI_API_KEY: process.env.GEMINI_API_KEY,
  SARVAM_API_KEY: process.env.SARVAM_API_KEY,
  TWILIO_ACCOUNT_SID: process.env.TWILIO_ACCOUNT_SID,
  TWILIO_AUTH_TOKEN: process.env.TWILIO_AUTH_TOKEN,
  TWILIO_PHONE_NUMBER: process.env.TWILIO_PHONE_NUMBER,
  HELPLINE_PHONE: process.env.HELPLINE_PHONE,
  NEXT_PUBLIC_APP_URL: process.env.NEXT_PUBLIC_APP_URL,
  NEXT_PUBLIC_FIREBASE_CONFIG: process.env.NEXT_PUBLIC_FIREBASE_CONFIG,
};

let previousStateFile = null;

function clearExternalEnv() {
  delete process.env.GEMINI_API_KEY;
  delete process.env.SARVAM_API_KEY;
  delete process.env.TWILIO_ACCOUNT_SID;
  delete process.env.TWILIO_AUTH_TOKEN;
  delete process.env.TWILIO_PHONE_NUMBER;
  delete process.env.HELPLINE_PHONE;
  delete process.env.NEXT_PUBLIC_FIREBASE_CONFIG;
  process.env.NEXT_PUBLIC_APP_URL = "https://example.test";
}

function makePatient(track = "LONG_TERM_CANCER") {
  return {
    id: "pat-test-1",
    patient_name: "Test Patient",
    age: 62,
    village_area: "Kakinada Rural",
    condition_track: track,
    diagnosis: "Follow-up test",
    medicines: [{ name: "Paracetamol 650mg", timing: "Morning" }],
    phone_status: "HAS_PHONE",
    patient_phone: "+91-90000-00001",
    caretaker_phone: "+91-90000-00002",
    health_worker_phone: "+91-90000-00003",
    checkin_schedule_days: [1, 3, 7],
    status: "SCHEDULED",
    created_at: new Date().toISOString(),
  };
}

function makeJsonReq(url, body) {
  return new NextRequest(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: typeof body === "string" ? body : JSON.stringify(body),
  });
}

function makeFormReq(url, params, extraHeaders = {}) {
  return new NextRequest(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
      ...extraHeaders,
    },
    body: new URLSearchParams(params).toString(),
  });
}

before(async () => {
  if (fs.existsSync(STATE_FILE)) {
    previousStateFile = fs.readFileSync(STATE_FILE, "utf-8");
  }
  clearExternalEnv();
  await store.resetCentralState();
});

after(() => {
  for (const [key, value] of Object.entries(SAVED_ENV)) {
    if (value === undefined) {
      delete process.env[key];
    } else {
      process.env[key] = value;
    }
  }
  if (previousStateFile !== null) {
    fs.writeFileSync(STATE_FILE, previousStateFile, "utf-8");
  } else if (fs.existsSync(STATE_FILE)) {
    fs.unlinkSync(STATE_FILE);
  }
});

describe("classifySpokenSymptom (deterministic & negation-aware)", () => {
  it("handles keypad digits 1, 2, 3 accurately", async () => {
    const patient = makePatient("DAILY_MEDICINE");
    assert.equal(
      (await gemini.classifySpokenSymptom({ patient, digit: "1" })).triage,
      "NORMAL"
    );
    assert.equal(
      (await gemini.classifySpokenSymptom({ patient, digit: "2" })).triage,
      "MILD_ISSUE"
    );
    assert.equal(
      (await gemini.classifySpokenSymptom({ patient, digit: "3" })).triage,
      "CRITICAL"
    );
  });

  it("detects critical English and Telugu symptoms including unstoppable vomiting", async () => {
    const cancer = makePatient("LONG_TERM_CANCER");
    const medicine = makePatient("DAILY_MEDICINE");
    const recovery = makePatient("POST_DISCHARGE");

    const chills = await gemini.classifySpokenSymptom({
      patient: cancer,
      spokenText: "చలి జ్వరం (Chills & High Fever)",
    });
    assert.equal(chills.triage, "CRITICAL");
    assert.equal(chills.matchedSymptom, "high fever");

    const chillsTeluguOnly = await gemini.classifySpokenSymptom({
      patient: cancer,
      spokenText: "చలి జ్వరం",
    });
    assert.equal(chillsTeluguOnly.triage, "CRITICAL");
    assert.equal(chillsTeluguOnly.matchedSymptom, "చలి జ్వరం");

    const vomiting = await gemini.classifySpokenSymptom({
      patient: cancer,
      spokenText: "నాకు వాంతులు ఆగడం లేదు (Unstoppable Vomiting)",
    });
    assert.equal(vomiting.triage, "CRITICAL");

    const chest = await gemini.classifySpokenSymptom({
      patient: medicine,
      spokenText: "chest pain",
    });
    assert.equal(chest.triage, "CRITICAL");

    const pus = await gemini.classifySpokenSymptom({
      patient: recovery,
      spokenText: "కుట్ల దగ్గర చీము (Wound Pus)",
    });
    assert.equal(pus.triage, "CRITICAL");
  });

  it("does not flag negated symptoms as CRITICAL", async () => {
    const recovery = makePatient("POST_DISCHARGE");
    const medicine = makePatient("DAILY_MEDICINE");

    for (const sample of [
      "no fever",
      "without chest pain",
      "don't have fever",
      "fever free",
      "జ్వరం లేదు",
      "నొప్పి లేదు",
    ]) {
      const target = sample.includes("chest") ? medicine : recovery;
      const result = await gemini.classifySpokenSymptom({
        patient: target,
        spokenText: sample,
      });
      assert.notEqual(
        result.triage,
        "CRITICAL",
        `Expected "${sample}" not to be CRITICAL`
      );
    }
  });

  it("handles mixed clauses where one symptom is negated and another is persistent", async () => {
    const cancer = makePatient("LONG_TERM_CANCER");
    const mixedTelugu = await gemini.classifySpokenSymptom({
      patient: cancer,
      spokenText: "జ్వరం లేదు మరియు వాంతులు ఆగడం లేదు",
    });
    assert.equal(mixedTelugu.triage, "CRITICAL");
    assert.equal(mixedTelugu.matchedSymptom, "వాంతులు");

    const medicine = makePatient("DAILY_MEDICINE");
    const mixedEnglish = await gemini.classifySpokenSymptom({
      patient: medicine,
      spokenText: "no fever, but chest pain",
    });
    assert.equal(mixedEnglish.triage, "CRITICAL");
    assert.equal(mixedEnglish.matchedSymptom, "chest pain");
  });

  it("handles normal hints with negation and word boundaries safely", async () => {
    const patient = makePatient("DAILY_MEDICINE");
    assert.equal(
      (await gemini.classifySpokenSymptom({ patient, spokenText: "taken" }))
        .triage,
      "NORMAL"
    );
    assert.equal(
      (
        await gemini.classifySpokenSymptom({
          patient,
          spokenText: "వేసుకున్నాను",
        })
      ).triage,
      "NORMAL"
    );
    assert.equal(
      (
        await gemini.classifySpokenSymptom({
          patient,
          spokenText: "feeling fine, no fever",
        })
      ).triage,
      "NORMAL"
    );

    for (const nonNormal of [
      "not ok",
      "not feeling good",
      "broken arm",
      "వేసుకోలేదు",
    ]) {
      const result = await gemini.classifySpokenSymptom({
        patient,
        spokenText: nonNormal,
      });
      assert.equal(
        result.triage,
        "MILD_ISSUE",
        `Expected "${nonNormal}" to be MILD_ISSUE`
      );
    }
  });
});

describe("telecom TwiML and signature helpers", () => {
  it("normalizes app base URL without trailing slashes", () => {
    process.env.NEXT_PUBLIC_APP_URL = "https://arogyavani.test///";
    assert.equal(telecom.getAppBaseUrl(), "https://arogyavani.test");
    process.env.NEXT_PUBLIC_APP_URL = "https://example.test";
  });

  it("escapes XML special characters in TwiML helpers", () => {
    const xml = telecom.buildTwimlSay(`A & B <tag> "q" 's'`);
    assert.ok(xml.includes("A &amp; B &lt;tag&gt; &quot;q&quot; &apos;s&apos;"));
    assert.ok(!xml.includes("<tag>"));

    const gather = telecom.buildTwimlGather({
      teluguPrompt: "Test <prompt>",
      actionUrl: "https://example.test/api/handle-key?a=1&step=confirm",
    });
    assert.ok(gather.includes("Test &lt;prompt&gt;"));
    assert.ok(gather.includes("a=1&amp;step=confirm"));
  });

  it("emits <Dial> only when HELPLINE_PHONE is configured", () => {
    delete process.env.HELPLINE_PHONE;
    const noDial = telecom.buildTwimlHelplineDial({
      teluguBridgeMessage: "Connecting",
    });
    assert.ok(!noDial.includes("<Dial>"));

    process.env.HELPLINE_PHONE = "+91108";
    const withDial = telecom.buildTwimlHelplineDial({
      teluguBridgeMessage: "Connecting",
    });
    assert.ok(withDial.includes("<Dial>+91108</Dial>"));
    delete process.env.HELPLINE_PHONE;
  });

  it("enforces Twilio signature validation when TWILIO_AUTH_TOKEN is set", () => {
    delete process.env.TWILIO_AUTH_TOKEN;
    assert.equal(
      telecom.validateTwilioSignature({
        url: "https://example.test/api/handle-key?patientId=1",
        signature: null,
        formParams: { Digits: "1" },
      }),
      true
    );

    process.env.TWILIO_AUTH_TOKEN = "test-secret-token";
    const url = "https://example.test/api/handle-key?patientId=1";
    const formParams = { Digits: "1" };
    assert.equal(
      telecom.validateTwilioSignature({ url, signature: null, formParams }),
      false
    );
    assert.equal(
      telecom.validateTwilioSignature({
        url,
        signature: "bad-sig",
        formParams,
      }),
      false
    );
    const validSig = twilio.getExpectedTwilioSignature(
      "test-secret-token",
      url,
      formParams
    );
    assert.equal(
      telecom.validateTwilioSignature({ url, signature: validSig, formParams }),
      true
    );
    assert.equal(
      telecom.validateTwilioSignature({
        url: ["https://wrong.test/api/handle-key?patientId=1", url],
        signature: validSig,
        formParams,
      }),
      true
    );
    const sha256Sig = twilio.getExpectedTwilioSignature(
      "test-secret-token",
      url,
      formParams,
      "HMAC_SHA256"
    );
    assert.equal(
      telecom.validateTwilioSignature({
        url,
        signature: sha256Sig,
        formParams,
        algorithm: "HMAC_SHA256",
      }),
      true
    );
    delete process.env.TWILIO_AUTH_TOKEN;
  });

  it("ships clean RIFF/WAVE audio files across TE, HI, EN, and lang_menu without trailing metadata chunks", () => {
    const audioDir = path.resolve(__dirname, "../public/audio");
    const expectedFiles = [
      "lang_menu.wav",
      "daily_medicine.wav",
      "post_discharge.wav",
      "long_term_cancer.wav",
      "confirm_critical.wav",
      "helpline_bridge.wav",
      "cancel_false_alarm.wav",
      "normal_ok.wav",
      "mild_issue.wav",
      "no_answer.wav",
    ];
    for (const rel of expectedFiles) {
      const checkTargets =
        rel === "lang_menu.wav"
          ? [rel]
          : [rel, path.join("hi", rel), path.join("en", rel)];
      for (const target of checkTargets) {
        const fullPath = path.join(audioDir, target);
        assert.ok(fs.existsSync(fullPath), `Missing audio file: ${target}`);
        const buf = fs.readFileSync(fullPath);
        assert.equal(buf.toString("ascii", 0, 4), "RIFF", target);
        assert.equal(buf.toString("ascii", 8, 12), "WAVE", target);
        assert.equal(buf.readUInt32LE(4), buf.length - 8, `${target} RIFF size`);
        let off = 12;
        const chunkIds = [];
        while (off + 8 <= buf.length) {
          const id = buf.toString("ascii", off, off + 4);
          const sz = buf.readUInt32LE(off + 4);
          chunkIds.push(id);
          off += 8 + sz + (sz % 2);
        }
        assert.deepEqual(chunkIds, ["fmt ", "data"], `${target} chunks`);
      }
    }
  });

  it("resolves localized audio paths and handles Hindi negation accurately", async () => {
    assert.equal(audio.getAudioPath("lang_menu"), "/audio/lang_menu.wav");
    assert.equal(
      audio.getAudioPath("daily_medicine", "hi"),
      "/audio/hi/daily_medicine.wav"
    );
    assert.equal(
      audio.getAudioPath("post_discharge", "en"),
      "/audio/en/post_discharge.wav"
    );

    const recovery = makePatient("POST_DISCHARGE");
    const hindiNegated = await gemini.classifySpokenSymptom({
      patient: recovery,
      spokenText: "बुखार नहीं है",
    });
    assert.notEqual(hindiNegated.triage, "CRITICAL");

    const cancer = makePatient("LONG_TERM_CANCER");
    const hindiPersistent = await gemini.classifySpokenSymptom({
      patient: cancer,
      spokenText: "मुझे लगातार उल्टी रुक नहीं रही",
    });
    assert.equal(hindiPersistent.triage, "CRITICAL");
  });

  it("parses urlencoded Twilio form parameters faithfully including empty values", async () => {
    const req = makeFormReq("https://example.test/api/twiml/checkin?patientId=1", {
      CallSid: "CA123",
      To: "+919876543210",
      CalledZip: "",
    });
    const parsed = await telecom.parseTwilioFormParams(req);
    assert.deepEqual(parsed, {
      CallSid: "CA123",
      To: "+919876543210",
      CalledZip: "",
    });
  });
});

describe("store caps and unique log IDs", () => {
  it("caps checkInLogs at 100 in both appendCheckInLog and resolveNoPhoneAlert", async () => {
    await store.resetCentralState();
    const patient = await store.savePatientRecord(makePatient("POST_DISCHARGE"));

    for (let i = 0; i < 105; i += 1) {
      await store.appendCheckInLog({
        patient_id: patient.id,
        patient_name: patient.patient_name,
        track: patient.condition_track,
        event_type: "NORMAL",
        summary: `Entry ${i}`,
      });
    }

    const alert = await store.appendCaretakerAlert({
      patient_id: patient.id,
      patient_name: patient.patient_name,
      recipient_role: "CARETAKER",
      recipient_phone: patient.caretaker_phone,
      channel: "SIMULATED_LOG",
      severity: "INFO",
      title: "Test",
      message: "Check",
      action_required: true,
      resolved_status: "PENDING",
    });
    await store.resolveNoPhoneAlert(alert.id, "OK");

    const state = await store.getCentralState();
    assert.equal(state.checkInLogs.length, 100);
    assert.equal(new Set(state.checkInLogs.map((l) => l.id)).size, 100);
  });
});

describe("API routes end-to-end flows", () => {
  it("returns 400 on malformed JSON instead of 500", async () => {
    for (const [route, url] of [
      [hospitalEntryRoute, "https://example.test/api/hospital-entry"],
      [triggerCheckinRoute, "https://example.test/api/trigger-checkin"],
      [handleKeyRoute, "https://example.test/api/handle-key"],
      [stateRoute, "https://example.test/api/state"],
    ]) {
      const res = await route.POST(makeJsonReq(url, "{not-json"));
      assert.equal(res.status, 400);
    }
  });

  it("handles NO_PHONE preset and resolves handoff cleanly", async () => {
    clearExternalEnv();
    await store.resetCentralState();

    const entryRes = await hospitalEntryRoute.POST(
      makeJsonReq("https://example.test/api/hospital-entry", {
        presetId: "preset_2_nophone",
      })
    );
    assert.equal(entryRes.status, 200);
    const entry = await entryRes.json();
    assert.equal(entry.dispatch.mode, "NO_PHONE_ROUTED");

    const state1 = await (await stateRoute.GET()).json();
    assert.equal(state1.caretakerAlerts.length, 2);

    const resolveRes = await stateRoute.POST(
      makeJsonReq("https://example.test/api/state", {
        action: "RESOLVE_NO_PHONE_ALERT",
        alertId: state1.caretakerAlerts[0].id,
        outcome: "OK",
      })
    );
    assert.equal(resolveRes.status, 200);
    const resolved = await resolveRes.json();
    assert.equal(resolved.alert.resolved_status, "OK");
    assert.equal(resolved.state.patients[0].status, "NORMAL");
  });

  it("preserves pending_symptom across 2-step confirmation and guards ANSWER_CALL", async () => {
    clearExternalEnv();
    await store.resetCentralState();

    const entryRes = await hospitalEntryRoute.POST(
      makeJsonReq("https://example.test/api/hospital-entry", {
        presetId: "preset_3_cancer",
      })
    );
    const { patient } = await entryRes.json();

    await stateRoute.POST(
      makeJsonReq("https://example.test/api/state", { action: "ANSWER_CALL" })
    );

    const step1 = await handleKeyRoute.POST(
      makeJsonReq("https://example.test/api/handle-key", {
        patientId: patient.id,
        spokenText: "చలి జ్వరం (Chills & High Fever)",
      })
    );
    const step1Json = await step1.json();
    assert.equal(step1Json.step, "CONFIRM_CRITICAL");

    // Calling ANSWER_CALL during CONFIRM_CRITICAL must NOT revert step to IN_CALL
    await stateRoute.POST(
      makeJsonReq("https://example.test/api/state", { action: "ANSWER_CALL" })
    );
    const midState = await store.getCentralState();
    assert.equal(midState.activeCall.step, "CONFIRM_CRITICAL");
    assert.equal(midState.activeCall.pending_symptom, "high fever");

    const step2 = await handleKeyRoute.POST(
      makeJsonReq("https://example.test/api/handle-key", {
        patientId: patient.id,
        digit: "1",
      })
    );
    const step2Json = await step2.json();
    assert.equal(step2Json.step, "FORWARDED_TO_HELPLINE");
    assert.equal(step2Json.transfer.reported_symptom, "high fever");
    assert.equal(step2Json.transfer.transfer_mode, "SIMULATED_DIAL");
  });

  it("cancels false alarms on Twilio webhook ?step=confirm with Digits=2", async () => {
    clearExternalEnv();
    await store.resetCentralState();

    const entryRes = await hospitalEntryRoute.POST(
      makeJsonReq("https://example.test/api/hospital-entry", {
        presetId: "preset_3_cancer",
      })
    );
    const { patient } = await entryRes.json();

    // Step 1: Twilio sends Digits=3 -> expects TwiML <Gather> pointing to &step=confirm
    const step1Res = await handleKeyRoute.POST(
      makeFormReq(
        `https://example.test/api/handle-key?patientId=${encodeURIComponent(patient.id)}`,
        { Digits: "3" }
      )
    );
    assert.equal(step1Res.status, 200);
    const step1Xml = await step1Res.text();
    assert.ok(step1Xml.includes("step=confirm"));
    assert.ok(!step1Xml.includes("confirmed=true"));

    // Step 2: Caller presses 9 (invalid) -> re-prompts cleanly
    const badDigitRes = await handleKeyRoute.POST(
      makeFormReq(
        `https://example.test/api/handle-key?patientId=${encodeURIComponent(patient.id)}&step=confirm`,
        { Digits: "9" }
      )
    );
    const badDigitXml = await badDigitRes.text();
    assert.ok(badDigitXml.includes("<Gather"));
    assert.ok(badDigitXml.includes("step=confirm"));

    // Step 3: Caller presses 2 -> MUST cancel false alarm and NOT forward to helpline
    const cancelRes = await handleKeyRoute.POST(
      makeFormReq(
        `https://example.test/api/handle-key?patientId=${encodeURIComponent(patient.id)}&step=confirm`,
        { Digits: "2" }
      )
    );
    assert.equal(cancelRes.status, 200);
    const cancelXml = await cancelRes.text();
    assert.ok(
      cancelXml.includes("<Play>https://example.test/audio/cancel_false_alarm.wav</Play>") ||
        cancelXml.includes("<Say")
    );
    assert.ok(!cancelXml.includes("<Dial>"));

    const finalState = await store.getCentralState();
    assert.equal(finalState.helplineTransfers.length, 0);
    assert.equal(finalState.patients[0].status, "NORMAL");
    assert.equal(finalState.checkInLogs[0].event_type, "FALSE_ALARM_CANCELLED");
  });

  it("forwards confirmed Twilio webhook ?step=confirm with Digits=1 and enforces signature", async () => {
    clearExternalEnv();
    await store.resetCentralState();
    process.env.TWILIO_ACCOUNT_SID = "AC00000000000000000000000000000000";
    process.env.TWILIO_AUTH_TOKEN = "twilio-test-auth-token";
    process.env.HELPLINE_PHONE = "+91104";

    const entryRes = await hospitalEntryRoute.POST(
      makeJsonReq("https://example.test/api/hospital-entry", {
        presetId: "preset_3_cancer",
      })
    );
    const { patient } = await entryRes.json();

    const step1Url = `https://example.test/api/handle-key?patientId=${encodeURIComponent(patient.id)}`;
    const unsignedRes = await handleKeyRoute.POST(
      makeFormReq(step1Url, { SpeechResult: "చలి జ్వరం" })
    );
    assert.equal(unsignedRes.status, 403);

    const step1Params = { SpeechResult: "చలి జ్వరం" };
    const step1Sig = twilio.getExpectedTwilioSignature(
      process.env.TWILIO_AUTH_TOKEN,
      step1Url,
      step1Params
    );
    const step1Res = await handleKeyRoute.POST(
      makeFormReq(step1Url, step1Params, { "x-twilio-signature": step1Sig })
    );
    assert.equal(step1Res.status, 200);

    const step2Url = `https://example.test/api/handle-key?patientId=${encodeURIComponent(patient.id)}&step=confirm`;
    const step2Params = { Digits: "1" };
    const step2Sig = twilio.getExpectedTwilioSignature(
      process.env.TWILIO_AUTH_TOKEN,
      step2Url,
      step2Params
    );
    const step2Res = await handleKeyRoute.POST(
      makeFormReq(step2Url, step2Params, { "x-twilio-signature": step2Sig })
    );
    assert.equal(step2Res.status, 200);
    const step2Xml = await step2Res.text();
    assert.ok(step2Xml.includes("<Dial>+91104</Dial>"));

    const finalState = await store.getCentralState();
    assert.equal(finalState.helplineTransfers.length, 1);
    assert.equal(finalState.helplineTransfers[0].reported_symptom, "చలి జ్వరం");
    assert.equal(finalState.helplineTransfers[0].transfer_mode, "TWILIO_DIAL");

    clearExternalEnv();
  });

  it("serves TwiML <Gather> via /api/twiml/checkin webhook and validates Twilio signature", async () => {
    clearExternalEnv();
    await store.resetCentralState();
    process.env.TWILIO_ACCOUNT_SID = "AC00000000000000000000000000000000";
    process.env.TWILIO_AUTH_TOKEN = "twilio-test-auth-token";

    const entryRes = await hospitalEntryRoute.POST(
      makeJsonReq("https://example.test/api/hospital-entry", {
        presetId: "preset_3_cancer",
      })
    );
    const { patient } = await entryRes.json();

    const webhookUrl = `https://example.test/api/twiml/checkin?patientId=${encodeURIComponent(patient.id)}&track=LONG_TERM_CANCER`;
    const unsignedRes = await twimlCheckinRoute.POST(
      makeFormReq(webhookUrl, { CallSid: "CA123" })
    );
    assert.equal(unsignedRes.status, 403);

    const formParams = { CallSid: "CA123" };
    const validSig = twilio.getExpectedTwilioSignature(
      process.env.TWILIO_AUTH_TOKEN,
      webhookUrl,
      formParams
    );
    const signedRes = await twimlCheckinRoute.POST(
      makeFormReq(webhookUrl, formParams, { "x-twilio-signature": validSig })
    );
    assert.equal(signedRes.status, 200);
    assert.ok(
      (signedRes.headers.get("content-type") ?? "").includes("text/xml")
    );
    const xml = await signedRes.text();
    assert.ok(xml.includes("<Gather"));
    assert.ok(
      xml.includes("<Play>https://example.test/audio/long_term_cancer.wav</Play>")
    );
    assert.ok(
      xml.includes(
        `action="https://example.test/api/handle-key?patientId=${encodeURIComponent(patient.id)}&amp;lang=te"`
      )
    );

    clearExternalEnv();
  });

  it("allows unsigned Twilio Voice webhook only when AccountSid and active CallSid match (never on forged signature)", async () => {
    clearExternalEnv();
    await store.resetCentralState();
    process.env.TWILIO_ACCOUNT_SID = "AC00000000000000000000000000000000";
    process.env.TWILIO_AUTH_TOKEN = "twilio-test-auth-token";

    const entryRes = await hospitalEntryRoute.POST(
      makeJsonReq("https://example.test/api/hospital-entry", {
        presetId: "preset_1_medicine",
      })
    );
    const { patient } = await entryRes.json();
    const activeSid = "CA11111111111111111111111111111111";

    await store.mutateStore((s) => {
      if (s.activeCall) s.activeCall.twilio_call_sid = activeSid;
    });

    const webhookUrl = `https://example.test/api/twiml/checkin?patientId=${encodeURIComponent(patient.id)}&track=DAILY_MEDICINE`;

    // Wrong AccountSid -> 403
    const badAcc = await twimlCheckinRoute.POST(
      makeFormReq(webhookUrl, {
        AccountSid: "AC99999999999999999999999999999999",
        CallSid: activeSid,
      })
    );
    assert.equal(badAcc.status, 403);

    // Forged signature header -> 403 (never falls back!)
    const forgedSig = await twimlCheckinRoute.POST(
      makeFormReq(
        webhookUrl,
        {
          AccountSid: process.env.TWILIO_ACCOUNT_SID,
          CallSid: activeSid,
        },
        { "x-twilio-signature": "forged-sig" }
      )
    );
    assert.equal(forgedSig.status, 403);

    // Real Twilio unsigned webhook matching AccountSid + active CallSid -> 200 TwiML
    const okRes = await twimlCheckinRoute.POST(
      makeFormReq(webhookUrl, {
        AccountSid: process.env.TWILIO_ACCOUNT_SID,
        CallSid: activeSid,
        Direction: "outbound-api",
        CallStatus: "in-progress",
      })
    );
    assert.equal(okRes.status, 200);
    const xml = await okRes.text();
    assert.ok(xml.includes("<Play>https://example.test/audio/daily_medicine.wav</Play>"));

    // Same CallSid-verified fallback allows keypad callback on /api/handle-key
    const keyRes = await handleKeyRoute.POST(
      makeFormReq(
        `https://example.test/api/handle-key?patientId=${encodeURIComponent(patient.id)}`,
        {
          AccountSid: process.env.TWILIO_ACCOUNT_SID,
          CallSid: activeSid,
          Digits: "1",
        }
      )
    );
    assert.equal(keyRes.status, 200);
    const keyXml = await keyRes.text();
    assert.ok(keyXml.includes("normal_ok.wav"));

    clearExternalEnv();
  });

  it("plays trilingual language menu and routes Telugu (1), Hindi (2), and English (3) audio flows", async () => {
    clearExternalEnv();
    await store.resetCentralState();

    // DAILY_MEDICINE -> opening menu -> choose Hindi (2) -> buttons-only /audio/hi/daily_medicine.wav
    const medRes = await hospitalEntryRoute.POST(
      makeJsonReq("https://example.test/api/hospital-entry", {
        presetId: "preset_1_medicine",
      })
    );
    const { patient: medPat } = await medRes.json();

    const menuRes = await twimlCheckinRoute.POST(
      makeFormReq(
        `https://example.test/api/twiml/checkin?patientId=${encodeURIComponent(medPat.id)}&track=DAILY_MEDICINE&step=lang`,
        { CallSid: "CA123" }
      )
    );
    assert.equal(menuRes.status, 200);
    const menuXml = await menuRes.text();
    assert.ok(menuXml.includes("lang_menu.wav"));
    assert.ok(menuXml.includes('input="dtmf"'));

    const medLangRes = await handleKeyRoute.POST(
      makeFormReq(
        `https://example.test/api/handle-key?patientId=${encodeURIComponent(medPat.id)}&step=lang&track=DAILY_MEDICINE`,
        { Digits: "2" }
      )
    );
    assert.equal(medLangRes.status, 200);
    const medLangXml = await medLangRes.text();
    assert.ok(medLangXml.includes("/audio/hi/daily_medicine.wav"));
    assert.ok(medLangXml.includes('input="dtmf"'));

    // Pressing 1 after choosing Hindi plays /audio/hi/normal_ok.wav
    const hiOkRes = await handleKeyRoute.POST(
      makeFormReq(
        `https://example.test/api/handle-key?patientId=${encodeURIComponent(medPat.id)}&lang=hi`,
        { Digits: "1" }
      )
    );
    assert.equal(hiOkRes.status, 200);
    assert.ok((await hiOkRes.text()).includes("/audio/hi/normal_ok.wav"));

    // LONG_TERM_CANCER -> Choose English (3) -> plays /audio/en/long_term_cancer.wav and 3 -> 2 cancels in English
    const cancerRes = await hospitalEntryRoute.POST(
      makeJsonReq("https://example.test/api/hospital-entry", {
        presetId: "preset_3_cancer",
      })
    );
    const { patient: cancerPat } = await cancerRes.json();

    const cancerLangRes = await handleKeyRoute.POST(
      makeFormReq(
        `https://example.test/api/handle-key?patientId=${encodeURIComponent(cancerPat.id)}&step=lang&track=LONG_TERM_CANCER`,
        { Digits: "3" }
      )
    );
    assert.equal(cancerLangRes.status, 200);
    const cancerLangXml = await cancerLangRes.text();
    assert.ok(cancerLangXml.includes("/audio/en/long_term_cancer.wav"));
    assert.ok(cancerLangXml.includes('input="dtmf speech"'));

    const urgentRes = await handleKeyRoute.POST(
      makeFormReq(
        `https://example.test/api/handle-key?patientId=${encodeURIComponent(cancerPat.id)}&lang=en`,
        { Digits: "3" }
      )
    );
    assert.equal(urgentRes.status, 200);
    const urgentXml = await urgentRes.text();
    assert.ok(urgentXml.includes("/audio/en/confirm_critical.wav"));
    assert.ok(urgentXml.includes("step=confirm"));

    const cancelEnRes = await handleKeyRoute.POST(
      makeFormReq(
        `https://example.test/api/handle-key?patientId=${encodeURIComponent(cancerPat.id)}&step=confirm&lang=en`,
        { Digits: "2" }
      )
    );
    assert.equal(cancelEnRes.status, 200);
    assert.ok(
      (await cancelEnRes.text()).includes("/audio/en/cancel_false_alarm.wav")
    );

    // Invalid/silent language retry defaults safely to Telugu (te)
    const fallbackLang = await handleKeyRoute.POST(
      makeFormReq(
        `https://example.test/api/handle-key?patientId=${encodeURIComponent(medPat.id)}&step=lang&retry=1`,
        { Digits: "9" }
      )
    );
    assert.equal(fallbackLang.status, 200);
    const fallbackXml = await fallbackLang.text();
    assert.ok(fallbackXml.includes("/audio/daily_medicine.wav"));
    assert.ok(!fallbackXml.includes("/audio/hi/"));

    clearExternalEnv();
  });

  it("extracts symptoms and medications from /api/voice-demo and persists them to /api/state", async () => {
    clearExternalEnv();
    await store.resetCentralState();

    const res = await voiceDemoRoute.POST(
      makeJsonReq("https://example.test/api/voice-demo", {
        mode: "extract",
        scenario: "CHRONIC_RECOVERY",
        language: "en",
        patient_name: "Sri Venkata Ramana",
        age: 59,
        village_area: "Kakinada Rural",
        prescribed_meds: "Amoxicillin 625mg, Paracetamol 650mg",
        transcript: "I took Paracetamol but have high fever and wound pus",
        finalize: true,
      })
    );
    assert.equal(res.status, 200);
    const data = await res.json();
    assert.equal(data.triage, "CRITICAL");
    assert.ok(data.symptoms.length > 0);
    assert.ok(data.medications.length > 0);
    assert.ok(data.savedRecord?.id);

    const state = await (await stateRoute.GET()).json();
    assert.equal(state.voiceIntakes.length, 1);
    assert.equal(state.voiceIntakes[0].patient_name, "Sri Venkata Ramana");
    assert.equal(state.checkInLogs.length, 1);
    assert.equal(state.caretakerAlerts.length, 1);

    clearExternalEnv();
  });
});
