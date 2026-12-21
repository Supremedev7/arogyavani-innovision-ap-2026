export type ConditionTrack =
  | "DAILY_MEDICINE"
  | "POST_DISCHARGE"
  | "LONG_TERM_CANCER";

export type SupportedLanguage = "te" | "hi" | "en";

export type PhoneStatus = "HAS_PHONE" | "NO_PHONE";

export type TriageLevel = "NORMAL" | "MILD_ISSUE" | "CRITICAL";

export type VoiceIntakeScenario =
  | "CHRONIC_RECOVERY"
  | "ROUTINE_45DAY"
  | "AI_HELPLINE_AGENT";

export interface ExtractedMedication {
  name: string;
  status: "TAKEN" | "MISSED" | "DELAYED" | "SIDE_EFFECT" | "NONE" | "UNCLEAR";
  note?: string;
}

export interface VoiceDemoTurn {
  role: "patient" | "agent";
  text: string;
  timestamp: string;
}

export interface VoiceIntakeRecord {
  id: string;
  scenario: VoiceIntakeScenario;
  patient_name: string;
  age: number;
  village_area: string;
  language: SupportedLanguage;
  diagnosis?: string;
  dialed_number?: string;
  transcript: string;
  symptoms: string[];
  medications: ExtractedMedication[];
  triage: TriageLevel;
  summary: string;
  recommended_action: string;
  used_ai: boolean;
  turns: VoiceDemoTurn[];
  created_at: string;
}

export interface MedicineScheduleItem {
  name: string;
  timing: string;
}

export interface ProtocolDefinition {
  track: ConditionTrack;
  label: string;
  schedule_label: string;
  checkin_days: number[];
  telugu_voice_prompt: string;
  key_options: Record<"1" | "2" | "3", string>;
  critical_keywords: string[];
}

export interface PatientRecord {
  id: string;
  patient_name: string;
  age: number;
  village_area: string;
  condition_track: ConditionTrack;
  diagnosis: string;
  medicines: MedicineScheduleItem[];
  phone_status: PhoneStatus;
  patient_phone?: string;
  caretaker_phone: string;
  health_worker_phone: string;
  preferred_language?: SupportedLanguage;
  checkin_schedule_days: number[];
  status:
    | "SCHEDULED"
    | "NORMAL"
    | "MILD_ISSUE"
    | "NO_PHONE_ROUTED"
    | "HELPLINE_FORWARDED";
  created_at: string;
  last_checkin_at?: string;
  preset_id?: string;
}

export interface CheckInLog {
  id: string;
  patient_id: string;
  patient_name: string;
  track: ConditionTrack;
  event_type:
    | "CHECKIN_TRIGGERED"
    | "NORMAL"
    | "MILD_ISSUE"
    | "NO_PHONE_ROUTED"
    | "HELPLINE_FORWARDED"
    | "FALSE_ALARM_CANCELLED";
  digit_pressed?: string;
  spoken_text?: string;
  triage_level?: TriageLevel;
  summary: string;
  timestamp: string;
}

export interface CaretakerAlert {
  id: string;
  patient_id: string;
  patient_name: string;
  recipient_role: "CARETAKER" | "HEALTH_WORKER";
  recipient_phone: string;
  channel: "TWILIO_SMS_WHATSAPP" | "SIMULATED_LOG";
  severity: "GREEN" | "YELLOW" | "RED" | "INFO";
  title: string;
  message: string;
  telugu_message?: string;
  action_required?: boolean;
  resolved_status?: "PENDING" | "OK" | "ISSUE";
  timestamp: string;
}

export interface HelplineTransfer {
  id: string;
  patient_id: string;
  patient_name: string;
  age: number;
  village_area: string;
  condition_track: ConditionTrack;
  diagnosis: string;
  medicines: MedicineScheduleItem[];
  reported_symptom: string;
  helpline_number: string;
  transfer_mode: "TWILIO_DIAL" | "SIMULATED_DIAL";
  status: "ACTIVE_TRANSFER" | "CONNECTED";
  created_at: string;
  connected_at?: string;
}

export interface WebhookDiagnostic {
  path: string;
  method: string;
  status: number;
  hasSignature: boolean;
  hasSettingsHeader: boolean;
  algorithm: string;
  candidateCount: number;
  matched: boolean;
  authMode?: "SIGNATURE" | "CALL_SID_MATCH" | "TWILIO_API_VERIFY" | "DEV_OPEN" | "REJECTED";
  formKeys: string[];
  timestamp: string;
}

export interface ActiveCallSession {
  call_id: string;
  twilio_call_sid?: string;
  patient_id: string;
  patient_name: string;
  age: number;
  village_area: string;
  track: ConditionTrack;
  diagnosis: string;
  telugu_prompt: string;
  language?: SupportedLanguage;
  confirm_prompt?: string;
  pending_symptom?: string;
  step:
    | "RINGING"
    | "IN_CALL"
    | "CONFIRM_CRITICAL"
    | "FORWARDED_TO_HELPLINE"
    | "COMPLETED";
  last_response_telugu?: string;
  started_at: string;
}

export interface CentralState {
  patients: PatientRecord[];
  checkInLogs: CheckInLog[];
  caretakerAlerts: CaretakerAlert[];
  helplineTransfers: HelplineTransfer[];
  voiceIntakes?: VoiceIntakeRecord[];
  activeCall: ActiveCallSession | null;
  lastWebhookEvent?: WebhookDiagnostic | null;
  storageMode: "VERCEL_BLOB" | "FIRESTORE" | "LOCAL_STORE";
  updatedAt: string;
}
