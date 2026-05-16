// Cloud-backed treatment + dose helpers. All patient operations go through SECURITY DEFINER RPCs.
import { supabase } from "@/integrations/supabase/client";
import type { DoseEntry, Drug, Treatment } from "./types";
import { DRUGS } from "./mockData";

// ===== Pharmacist/doctor: create treatment + code =====
export interface CreateTreatmentInput {
  drug: Drug;
  code: string;
  dosePerIntake: string;
  frequencyHours: number;
  durationDays: number;
  totalDoses: number;
  patientType?: string;
  age?: number;
  weightKg?: number;
  patientPhone?: string;
  caregiverPhone?: string;
  firstDoseAt?: string;
  schedule: DoseEntry[];
  activatorRole: "pharmacist" | "doctor";
}

export async function createTreatmentCloud(input: CreateTreatmentInput) {
  const { data: userData } = await supabase.auth.getUser();
  if (!userData.user) throw new Error("Not authenticated");

  const insertRow: any = {
    activated_by: userData.user.id,
    activator_role: input.activatorRole,
    condition: input.drug.condition,
    drug_name: input.drug.name,
    drug_strength: input.drug.strength,
    dose_per_intake: input.dosePerIntake,
    frequency_hours: input.frequencyHours,
    total_doses: input.totalDoses,
    duration_days: input.durationDays,
    patient_type: input.patientType,
    patient_age: input.age,
    patient_weight: input.weightKg,
    patient_phone: input.patientPhone || null,
    caregiver_phone: input.caregiverPhone || null,
    schedule: input.schedule as any,
    first_dose_at: input.firstDoseAt,
  };
  const { data: t, error } = await supabase
    .from("treatments")
    .insert(insertRow)
    .select()
    .single();

  if (error || !t) throw error ?? new Error("Failed to create treatment");

  const { error: codeErr } = await supabase
    .from("treatment_codes")
    .insert({ code: input.code.toUpperCase(), treatment_id: t.id });

  if (codeErr) throw codeErr;
  return t;
}

// ===== Patient: claim by code+phone =====
export async function claimTreatment(code: string, phone: string): Promise<Treatment> {
  const { data, error } = await supabase.rpc("claim_treatment", {
    _code: code.trim().toUpperCase(),
    _phone: phone.trim(),
  });
  if (error || !data) throw error ?? new Error("Invalid code or phone");
  return rowToTreatment(data as any);
}

// ===== Patient: update language/reminder/schedule/status =====
export async function patientUpdate(
  code: string,
  phone: string,
  patch: { language?: string; reminderMode?: string; schedule?: DoseEntry[]; firstDoseAt?: string; status?: string }
) {
  const { data, error } = await supabase.rpc("patient_update_treatment", {
    _code: code.trim().toUpperCase(),
    _phone: phone.trim(),
    _language: patch.language ?? null,
    _reminder_mode: patch.reminderMode ?? null,
    _schedule: (patch.schedule as any) ?? null,
    _first_dose_at: patch.firstDoseAt ?? null,
    _status: patch.status ?? null,
  });
  if (error || !data) throw error ?? new Error("Update failed");
  return rowToTreatment(data as any);
}

// ===== Patient: enqueue SMS/WhatsApp reminders =====
export async function scheduleReminderJobs(args: {
  code: string;
  phone: string;
  channel: "sms" | "whatsapp";
  toPhone: string;
  schedule: DoseEntry[];
  drugName: string;
  bodyTemplate: (n: number, drug: string) => string;
}) {
  const items = args.schedule
    .filter((d) => d.status === "pending")
    .map((d) => ({
      dose_index: d.index,
      scheduled_at: d.scheduledAt,
      body: args.bodyTemplate(d.index, args.drugName),
    }));
  if (items.length === 0) return 0;
  const { data, error } = await supabase.rpc("patient_schedule_reminders", {
    _code: args.code.trim().toUpperCase(),
    _phone: args.phone.trim(),
    _channel: args.channel,
    _to_phone: args.toPhone.trim(),
    _items: items as any,
  });
  if (error) throw error;
  return (data as number) ?? 0;
}

// ===== Patient: record dose event =====
export async function recordDoseEvent(
  code: string,
  phone: string,
  doseIndex: number,
  status: "taken" | "late" | "skipped",
  scheduledAt?: string
) {
  const { error } = await supabase.rpc("patient_record_dose", {
    _code: code.trim().toUpperCase(),
    _phone: phone.trim(),
    _dose_index: doseIndex,
    _status: status,
    _scheduled_at: scheduledAt ?? null,
  });
  if (error) throw error;
}

// ===== Helpers =====
function rowToTreatment(row: any): Treatment {
  // Find a matching catalog drug by name fallback (so dashboard helpers work)
  const drug =
    DRUGS.find((d) => d.name === row.drug_name) ??
    ({
      id: "custom",
      condition: row.condition,
      name: row.drug_name,
      strength: row.drug_strength ?? "",
      form: "tablet",
      packSizes: [],
      defaultDosePerIntake: row.dose_per_intake,
      defaultFrequencyHours: row.frequency_hours,
      defaultDurationDays: row.duration_days,
      totalDoses: row.total_doses,
    } as Drug);

  return {
    code: "", // patient flow holds the code separately
    condition: row.condition,
    drug,
    dosePerIntake: row.dose_per_intake,
    frequencyHours: row.frequency_hours,
    durationDays: row.duration_days,
    totalDoses: row.total_doses,
    language: row.language ?? undefined,
    reminderMode: row.reminder_mode ?? undefined,
    patientType: row.patient_type ?? undefined,
    age: row.patient_age ?? undefined,
    weightKg: row.patient_weight ?? undefined,
    contactPhone: row.patient_phone ?? undefined,
    caregiverPhone: row.caregiver_phone ?? undefined,
    firstDoseAt: row.first_dose_at ?? undefined,
    schedule: (row.schedule ?? []) as DoseEntry[],
    startedVia: (row.activator_role as Treatment["startedVia"]) ?? "patient",
    createdAt: row.created_at,
  };
}

// ===== Bulk: generate N unbound treatment codes for clinic printing =====
export async function bulkGenerateCodes(args: {
  drug: Drug;
  count: number;
  prefix: string;
  activatorRole: "pharmacist" | "doctor";
}): Promise<string[]> {
  const { data: userData } = await supabase.auth.getUser();
  if (!userData.user) throw new Error("Not authenticated");

  const codes: string[] = [];
  for (let i = 0; i < args.count; i++) {
    const code = await generateUniqueCode(args.prefix);
    const totalDoses = args.drug.totalDoses;
    await createTreatmentCloud({
      drug: args.drug,
      code,
      dosePerIntake: args.drug.defaultDosePerIntake,
      frequencyHours: args.drug.defaultFrequencyHours,
      durationDays: args.drug.defaultDurationDays,
      totalDoses,
      schedule: [],
      activatorRole: args.activatorRole,
    });
    codes.push(code);
  }
  return codes;
}

export async function generateUniqueCode(prefix = "MAL"): Promise<string> {
  for (let i = 0; i < 5; i++) {
    const n = Math.floor(1000 + Math.random() * 9000);
    const candidate = `SD-${prefix}-${n}`;
    const { data } = await supabase
      .from("treatment_codes")
      .select("code")
      .eq("code", candidate)
      .maybeSingle();
    if (!data) return candidate;
  }
  return `SD-${prefix}-${Date.now().toString().slice(-6)}`;
}
