// SureDose data models — extensible across diseases. Malaria active for MVP.

export type Condition = "malaria" | "antibiotics" | "tb" | "hypertension" | "diabetes";

export type ReminderMode = "sms" | "whatsapp" | "voice" | "alarm";
export type Language = "en" | "pcm" | "yo" | "ha" | "ig" | "english" | "pidgin" | "yoruba" | "hausa" | "igbo" | string;
export type PatientType = "adult" | "child";
export type Severity = "uncomplicated" | "severe";

export interface Drug {
  id: string;
  condition: Condition;
  name: string;
  strength: string;
  form: "tablet" | "suspension" | "iv";
  packSizes: string[];
  defaultDosePerIntake: string;      // e.g. "4 tablets"
  defaultFrequencyHours: number;     // e.g. 12
  defaultDurationDays: number;       // e.g. 3
  totalDoses: number;                // e.g. 6
}

export interface TreatmentCode {
  code: string;
  drugId: string;
  condition: Condition;
}

export interface DoseEntry {
  index: number;            // 1-based
  scheduledAt: string;      // ISO
  status: "pending" | "taken" | "late" | "skipped";
  takenAt?: string;
}

export interface Treatment {
  code: string;
  condition: Condition;
  drug: Drug;
  dosePerIntake: string;
  frequencyHours: number;
  durationDays: number;
  totalDoses: number;
  language?: Language;
  reminderMode?: ReminderMode;
  patientType?: PatientType;
  age?: number;
  weightKg?: number;
  contactPhone?: string;
  whatsappPhone?: string;
  caregiverPhone?: string;
  severity?: Severity;
  firstDoseAt?: string;     // ISO
  schedule: DoseEntry[];
  startedVia: "patient" | "pharmacist" | "doctor";
  createdAt: string;
}
