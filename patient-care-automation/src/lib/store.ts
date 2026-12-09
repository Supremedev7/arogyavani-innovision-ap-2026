import fs from "node:fs";
import path from "node:path";
import { initializeApp, getApps, type FirebaseApp } from "firebase/app";
import { doc, getDoc, getFirestore, setDoc, type Firestore } from "firebase/firestore";
import type {
  ActiveCallSession,
  CaretakerAlert,
  CentralState,
  CheckInLog,
  HelplineTransfer,
  PatientRecord,
} from "./types";

const STATE_FILE = path.join("/tmp", "patient-care-automation-state.json");

interface StorePayload {
  patients: PatientRecord[];
  checkInLogs: CheckInLog[];
  caretakerAlerts: CaretakerAlert[];
  helplineTransfers: HelplineTransfer[];
  activeCall: ActiveCallSession | null;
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
    activeCall: null,
    updatedAt: new Date().toISOString(),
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
    fs.writeFileSync(STATE_FILE, JSON.stringify(store), "utf-8");
  } catch {
    // Non-fatal in read-only environments
  }

  const db = getFirestoreDb();
  if (db) {
    try {
      await setDoc(doc(db, "patient_care_central", "live"), store);
    } catch {
      // Keep local fallback active if Firestore write fails
    }
  }
}

export async function getCentralState(): Promise<CentralState> {
  const db = getFirestoreDb();
  let store = loadLocalStore();

  if (db && store.patients.length === 0) {
    try {
      const snap = await getDoc(doc(db, "patient_care_central", "live"));
      if (snap.exists()) {
        const remote = snap.data() as StorePayload;
        if (remote && Array.isArray(remote.patients)) {
          store = remote;
          globalThis.__patientCareStore = store;
        }
      }
    } catch {
      // Use local store
    }
  }

  return {
    ...store,
    storageMode: db ? "FIRESTORE" : "LOCAL_STORE",
  };
}

export async function savePatientRecord(
  record: PatientRecord
): Promise<PatientRecord> {
  const store = loadLocalStore();
  const idx = store.patients.findIndex((p) => p.id === record.id);
  if (idx >= 0) {
    store.patients[idx] = record;
  } else {
    store.patients.unshift(record);
  }
  await saveStore(store);
  return record;
}

export async function findPatientById(
  patientId: string
): Promise<PatientRecord | undefined> {
  const store = loadLocalStore();
  return store.patients.find((p) => p.id === patientId);
}

export async function appendCheckInLog(
  log: Omit<CheckInLog, "id" | "timestamp">
): Promise<CheckInLog> {
  const store = loadLocalStore();
  const entry: CheckInLog = {
    ...log,
    id: `log-${Date.now().toString(36)}-${Math.random()
      .toString(36)
      .slice(2, 6)}`,
    timestamp: new Date().toISOString(),
  };
  store.checkInLogs.unshift(entry);
  store.checkInLogs = store.checkInLogs.slice(0, 100);
  await saveStore(store);
  return entry;
}

export async function appendCaretakerAlert(
  alert: Omit<CaretakerAlert, "id" | "timestamp">
): Promise<CaretakerAlert> {
  const store = loadLocalStore();
  const entry: CaretakerAlert = {
    ...alert,
    id: `alert-${Date.now().toString(36)}-${Math.random()
      .toString(36)
      .slice(2, 6)}`,
    timestamp: new Date().toISOString(),
  };
  store.caretakerAlerts.unshift(entry);
  store.caretakerAlerts = store.caretakerAlerts.slice(0, 100);
  await saveStore(store);
  return entry;
}

export async function resolveNoPhoneAlert(
  alertId: string,
  outcome: "OK" | "ISSUE"
): Promise<CaretakerAlert | null> {
  const store = loadLocalStore();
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
    id: `log-${Date.now().toString(36)}`,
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

  await saveStore(store);
  return updatedAlert;
}

export async function appendHelplineTransfer(
  transfer: Omit<HelplineTransfer, "id" | "created_at">
): Promise<HelplineTransfer> {
  const store = loadLocalStore();
  const entry: HelplineTransfer = {
    ...transfer,
    id: `hl-${Date.now().toString(36)}-${Math.random()
      .toString(36)
      .slice(2, 6)}`,
    created_at: new Date().toISOString(),
  };
  store.helplineTransfers.unshift(entry);
  await saveStore(store);
  return entry;
}

export async function markHelplineConnected(
  transferId: string
): Promise<HelplineTransfer | null> {
  const store = loadLocalStore();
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
  const store = loadLocalStore();
  store.activeCall = call;
  await saveStore(store);
}

export async function resetCentralState(): Promise<CentralState> {
  const fresh = createInitialStore();
  await saveStore(fresh);
  return getCentralState();
}
