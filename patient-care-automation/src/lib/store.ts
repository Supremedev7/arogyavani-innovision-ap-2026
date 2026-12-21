import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { get, put } from "@vercel/blob";
import { initializeApp, getApps, type FirebaseApp } from "firebase/app";
import { doc, getDoc, getFirestore, setDoc, type Firestore } from "firebase/firestore";
import type {
  ActiveCallSession,
  CaretakerAlert,
  CentralState,
  CheckInLog,
  HelplineTransfer,
  PatientRecord,
  VoiceIntakeRecord,
  WebhookDiagnostic,
} from "./types";

const STATE_FILE = path.join(os.tmpdir(), "patient-care-automation-state.json");
const BLOB_STATE_PATH = "arogyavani/state.json";
const MAX_LOGS = 100;
const MAX_ALERTS = 100;
const MAX_PATIENTS = 200;
const MAX_TRANSFERS = 200;
const MAX_VOICE_INTAKES = 100;

function makeId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random()
    .toString(36)
    .slice(2, 6)}`;
}

interface StorePayload {
  patients: PatientRecord[];
  checkInLogs: CheckInLog[];
  caretakerAlerts: CaretakerAlert[];
  helplineTransfers: HelplineTransfer[];
  voiceIntakes: VoiceIntakeRecord[];
  activeCall: ActiveCallSession | null;
  lastWebhookEvent?: WebhookDiagnostic | null;
  updatedAt: string;
}

declare global {
  var __patientCareStore: StorePayload | undefined;
}

function createInitialStore(): StorePayload {
  return {
    patients: [],
    checkInLogs: [],
    caretakerAlerts: [],
    helplineTransfers: [],
    voiceIntakes: [],
    activeCall: null,
    lastWebhookEvent: null,
    updatedAt: new Date().toISOString(),
  };
}

function hasVercelBlob(): boolean {
  return Boolean(process.env.BLOB_READ_WRITE_TOKEN?.trim());
}

function normalizeRemoteStore(remote: unknown): StorePayload | null {
  if (!remote || typeof remote !== "object") return null;
  const data = remote as Partial<StorePayload>;
  if (!Array.isArray(data.patients)) return null;
  return {
    patients: data.patients,
    checkInLogs: Array.isArray(data.checkInLogs) ? data.checkInLogs : [],
    caretakerAlerts: Array.isArray(data.caretakerAlerts)
      ? data.caretakerAlerts
      : [],
    helplineTransfers: Array.isArray(data.helplineTransfers)
      ? data.helplineTransfers
      : [],
    voiceIntakes: Array.isArray(data.voiceIntakes) ? data.voiceIntakes : [],
    activeCall: data.activeCall ?? null,
    lastWebhookEvent: data.lastWebhookEvent ?? null,
    updatedAt:
      typeof data.updatedAt === "string"
        ? data.updatedAt
        : new Date().toISOString(),
  };
}

function getFirestoreDb(): Firestore | null {
  const raw = process.env.NEXT_PUBLIC_FIREBASE_CONFIG?.trim();
  if (!raw) return null;
  try {
    const config = JSON.parse(raw) as Record<string, string>;
    if (!config.projectId) return null;
    const app: FirebaseApp =
      getApps().length > 0 ? getApps()[0] : initializeApp(config);
    return getFirestore(app);
  } catch {
    return null;
  }
}

function loadLocalStore(): StorePayload {
  if (globalThis.__patientCareStore) {
    return globalThis.__patientCareStore;
  }
  try {
    if (fs.existsSync(STATE_FILE)) {
      const raw = fs.readFileSync(STATE_FILE, "utf-8");
      const parsed = JSON.parse(raw) as StorePayload;
      if (parsed && Array.isArray(parsed.patients)) {
        globalThis.__patientCareStore = parsed;
        return parsed;
      }
    }
  } catch {
    // Initialize fresh store if temp file cannot be parsed
  }
  const fresh = createInitialStore();
  globalThis.__patientCareStore = fresh;
  return fresh;
}

async function saveStore(store: StorePayload): Promise<void> {
  store.updatedAt = new Date().toISOString();
  globalThis.__patientCareStore = store;

  try {
    const tmpFile = `${STATE_FILE}.${process.pid}.${Math.random()
      .toString(36)
      .slice(2, 6)}.tmp`;
    fs.writeFileSync(tmpFile, JSON.stringify(store), "utf-8");
    fs.renameSync(tmpFile, STATE_FILE);
  } catch {
    // Non-fatal in read-only environments
  }

  if (hasVercelBlob()) {
    try {
      await put(BLOB_STATE_PATH, JSON.stringify(store), {
        access: "private",
        addRandomSuffix: false,
        allowOverwrite: true,
        contentType: "application/json",
      });
    } catch (err) {
      console.error("[store] Vercel Blob write failed:", err);
      // Keep local fallback active if Vercel Blob write fails
    }
    return;
  }

  const db = getFirestoreDb();
  if (db) {
    try {
      await setDoc(doc(db, "patient_care_central", "live"), store);
    } catch (err) {
      console.error("[store] Firestore write failed:", err);
      // Keep local fallback active if Firestore write fails
    }
  }
}

async function readStore(): Promise<{
  store: StorePayload;
  storageMode: CentralState["storageMode"];
}> {
  let store = loadLocalStore();

  if (hasVercelBlob()) {
    try {
      const result = await get(BLOB_STATE_PATH, {
        access: "private",
        useCache: false,
      });
      if (result?.statusCode === 200 && result.stream) {
        const remote = await new Response(result.stream).json();
        const normalized = normalizeRemoteStore(remote);
        if (normalized) {
          store = normalized;
          globalThis.__patientCareStore = store;
        }
      }
      return { store, storageMode: "VERCEL_BLOB" };
    } catch (err) {
      console.error("[store] Vercel Blob read failed:", err);
      // Fall through to local store if Vercel Blob read fails
    }
  }

  const db = getFirestoreDb();
  if (db) {
    try {
      const snap = await getDoc(doc(db, "patient_care_central", "live"));
      if (snap.exists()) {
        const normalized = normalizeRemoteStore(snap.data());
        if (normalized) {
          store = normalized;
          globalThis.__patientCareStore = store;
        }
      }
      return { store, storageMode: "FIRESTORE" };
    } catch (err) {
      console.error("[store] Firestore read failed:", err);
      // Use local store if Firestore read fails
    }
  }

  return { store, storageMode: "LOCAL_STORE" };
}

export async function mutateStore<T>(
  mutator: (store: StorePayload) => T
): Promise<T> {
  const { store } = await readStore();
  const result = mutator(store);
  store.patients = store.patients.slice(0, MAX_PATIENTS);
  store.checkInLogs = store.checkInLogs.slice(0, MAX_LOGS);
  store.caretakerAlerts = store.caretakerAlerts.slice(0, MAX_ALERTS);
  store.helplineTransfers = store.helplineTransfers.slice(0, MAX_TRANSFERS);
  store.voiceIntakes = (store.voiceIntakes ?? []).slice(0, MAX_VOICE_INTAKES);
  await saveStore(store);
  return result;
}

export async function getCentralState(): Promise<CentralState> {
  const { store, storageMode } = await readStore();

  return {
    patients: [...store.patients],
    checkInLogs: [...store.checkInLogs],
    caretakerAlerts: [...store.caretakerAlerts],
    helplineTransfers: [...store.helplineTransfers],
    voiceIntakes: [...(store.voiceIntakes ?? [])],
    activeCall: store.activeCall ? { ...store.activeCall } : null,
    lastWebhookEvent: store.lastWebhookEvent
      ? { ...store.lastWebhookEvent }
      : null,
    updatedAt: store.updatedAt,
    storageMode,
  };
}

export async function saveVoiceIntakeRecord(
  record: Omit<VoiceIntakeRecord, "id" | "created_at">
): Promise<VoiceIntakeRecord> {
  const now = new Date().toISOString();
  const entry: VoiceIntakeRecord = {
    ...record,
    id: makeId("vi"),
    created_at: now,
  };
  await mutateStore((store) => {
    store.voiceIntakes = [entry, ...(store.voiceIntakes ?? [])].slice(
      0,
      MAX_VOICE_INTAKES
    );
    const track =
      entry.scenario === "CHRONIC_RECOVERY"
        ? "POST_DISCHARGE"
        : entry.scenario === "AI_HELPLINE_AGENT"
          ? "LONG_TERM_CANCER"
          : "DAILY_MEDICINE";
    const eventType =
      entry.triage === "CRITICAL"
        ? "HELPLINE_FORWARDED"
        : entry.triage === "MILD_ISSUE"
          ? "MILD_ISSUE"
          : "NORMAL";
    const symText =
      entry.symptoms.length > 0 ? entry.symptoms.join(", ") : "None reported";
    const medText =
      entry.medications.length > 0
        ? entry.medications.map((m) => `${m.name} (${m.status})`).join(", ")
        : "No medicine updates";

    store.checkInLogs.unshift({
      id: makeId("log"),
      patient_id: entry.id,
      patient_name: entry.patient_name,
      track,
      event_type: eventType,
      spoken_text: entry.transcript,
      triage_level: entry.triage,
      summary: `[${entry.scenario} · ${entry.language.toUpperCase()}] Symptoms: ${symText} · Meds: ${medText}`,
      timestamp: now,
    });

    if (entry.triage === "CRITICAL" || entry.triage === "MILD_ISSUE") {
      store.caretakerAlerts.unshift({
        id: makeId("alert"),
        patient_id: entry.id,
        patient_name: entry.patient_name,
        recipient_role:
          entry.triage === "CRITICAL" ? "HEALTH_WORKER" : "CARETAKER",
        recipient_phone: entry.dialed_number || "104 / 108",
        channel: "SIMULATED_LOG",
        severity: entry.triage === "CRITICAL" ? "RED" : "YELLOW",
        title:
          entry.triage === "CRITICAL"
            ? `URGENT Voice Intake: ${symText}`
            : `Voice Follow-Up Needed: ${entry.patient_name}`,
        message: `${entry.summary} Next step: ${entry.recommended_action}`,
        timestamp: now,
      });
    }
  });
  return entry;
}

export async function recordWebhookDiagnostic(
  event: Omit<WebhookDiagnostic, "timestamp">
): Promise<void> {
  await mutateStore((store) => {
    store.lastWebhookEvent = {
      ...event,
      timestamp: new Date().toISOString(),
    };
  });
}

export async function savePatientRecord(
  record: PatientRecord
): Promise<PatientRecord> {
  const { store } = await readStore();
  const idx = store.patients.findIndex((p) => p.id === record.id);
  if (idx >= 0) {
    store.patients[idx] = record;
  } else {
    store.patients.unshift(record);
    store.patients = store.patients.slice(0, MAX_PATIENTS);
  }
  await saveStore(store);
  return record;
}

export async function findPatientById(
  patientId: string
): Promise<PatientRecord | undefined> {
  const { store } = await readStore();
  return store.patients.find((p) => p.id === patientId);
}

export async function appendCheckInLog(
  log: Omit<CheckInLog, "id" | "timestamp">
): Promise<CheckInLog> {
  const { store } = await readStore();
  const entry: CheckInLog = {
    ...log,
    id: makeId("log"),
    timestamp: new Date().toISOString(),
  };
  store.checkInLogs.unshift(entry);
  store.checkInLogs = store.checkInLogs.slice(0, MAX_LOGS);
  await saveStore(store);
  return entry;
}

export async function appendCaretakerAlert(
  alert: Omit<CaretakerAlert, "id" | "timestamp">
): Promise<CaretakerAlert> {
  const { store } = await readStore();
  const entry: CaretakerAlert = {
    ...alert,
    id: makeId("alert"),
    timestamp: new Date().toISOString(),
  };
  store.caretakerAlerts.unshift(entry);
  store.caretakerAlerts = store.caretakerAlerts.slice(0, MAX_ALERTS);
  await saveStore(store);
  return entry;
}

export async function resolveNoPhoneAlert(
  alertId: string,
  outcome: "OK" | "ISSUE"
): Promise<CaretakerAlert | null> {
  const { store } = await readStore();
  const idx = store.caretakerAlerts.findIndex((a) => a.id === alertId);
  if (idx < 0) return null;

  const updatedAlert: CaretakerAlert = {
    ...store.caretakerAlerts[idx],
    resolved_status: outcome,
    action_required: false,
  };
  store.caretakerAlerts[idx] = updatedAlert;

  const pIdx = store.patients.findIndex(
    (p) => p.id === updatedAlert.patient_id
  );
  if (pIdx >= 0) {
    store.patients[pIdx] = {
      ...store.patients[pIdx],
      status: outcome === "OK" ? "NORMAL" : "MILD_ISSUE",
      last_checkin_at: new Date().toISOString(),
    };
  }

  store.checkInLogs.unshift({
    id: makeId("log"),
    patient_id: updatedAlert.patient_id,
    patient_name: updatedAlert.patient_name,
    track: pIdx >= 0 ? store.patients[pIdx].condition_track : "POST_DISCHARGE",
    event_type: outcome === "OK" ? "NORMAL" : "MILD_ISSUE",
    summary:
      outcome === "OK"
        ? `No-Phone Handoff Verified OK by ${updatedAlert.recipient_role}`
        : `No-Phone Handoff Reported ISSUE by ${updatedAlert.recipient_role}`,
    timestamp: new Date().toISOString(),
  });
  store.checkInLogs = store.checkInLogs.slice(0, MAX_LOGS);

  await saveStore(store);
  return updatedAlert;
}

export async function appendHelplineTransfer(
  transfer: Omit<HelplineTransfer, "id" | "created_at">
): Promise<HelplineTransfer> {
  const { store } = await readStore();
  const entry: HelplineTransfer = {
    ...transfer,
    id: makeId("hl"),
    created_at: new Date().toISOString(),
  };
  store.helplineTransfers.unshift(entry);
  store.helplineTransfers = store.helplineTransfers.slice(0, MAX_TRANSFERS);
  store.voiceIntakes = (store.voiceIntakes ?? []).slice(0, MAX_VOICE_INTAKES);
  await saveStore(store);
  return entry;
}

export async function markHelplineConnected(
  transferId: string
): Promise<HelplineTransfer | null> {
  const { store } = await readStore();
  const idx = store.helplineTransfers.findIndex((t) => t.id === transferId);
  if (idx < 0) return null;

  store.helplineTransfers[idx] = {
    ...store.helplineTransfers[idx],
    status: "CONNECTED",
    connected_at: new Date().toISOString(),
  };
  await saveStore(store);
  return store.helplineTransfers[idx];
}

export async function setActiveCallSession(
  call: ActiveCallSession | null
): Promise<void> {
  const { store } = await readStore();
  store.activeCall = call;
  await saveStore(store);
}

export { makeId };
export type { StorePayload };
export async function resetCentralState(): Promise<CentralState> {
  const fresh = createInitialStore();
  await saveStore(fresh);
  return getCentralState();
}
