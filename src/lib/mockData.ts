import type { Drug, TreatmentCode } from "./types";

// Production catalog: malaria + antibiotics + TB + hypertension + diabetes.
export const DRUGS: Drug[] = [
  // ===== Malaria =====
  {
    id: "act-al-adult",
    condition: "malaria",
    name: "Artemether/Lumefantrine (ACT)",
    strength: "20/120 mg",
    form: "tablet",
    packSizes: ["24 tablets (adult)"],
    defaultDosePerIntake: "4 tablets",
    defaultFrequencyHours: 12,
    defaultDurationDays: 3,
    totalDoses: 6,
  },
  {
    id: "act-al-child",
    condition: "malaria",
    name: "Artemether/Lumefantrine (ACT) — Pediatric",
    strength: "20/120 mg",
    form: "tablet",
    packSizes: ["12 tablets (child)"],
    defaultDosePerIntake: "2 tablets",
    defaultFrequencyHours: 12,
    defaultDurationDays: 3,
    totalDoses: 6,
  },
  {
    id: "act-asaq-adult",
    condition: "malaria",
    name: "Artesunate/Amodiaquine",
    strength: "100/270 mg",
    form: "tablet",
    packSizes: ["3 tablets (adult)"],
    defaultDosePerIntake: "1 tablet",
    defaultFrequencyHours: 24,
    defaultDurationDays: 3,
    totalDoses: 3,
  },

  // ===== Antibiotics =====
  {
    id: "amox-500",
    condition: "antibiotics",
    name: "Amoxicillin",
    strength: "500 mg",
    form: "tablet",
    packSizes: ["21 capsules"],
    defaultDosePerIntake: "1 capsule",
    defaultFrequencyHours: 8,
    defaultDurationDays: 7,
    totalDoses: 21,
  },
  {
    id: "azith-500",
    condition: "antibiotics",
    name: "Azithromycin",
    strength: "500 mg",
    form: "tablet",
    packSizes: ["3 tablets"],
    defaultDosePerIntake: "1 tablet",
    defaultFrequencyHours: 24,
    defaultDurationDays: 3,
    totalDoses: 3,
  },
  {
    id: "cipro-500",
    condition: "antibiotics",
    name: "Ciprofloxacin",
    strength: "500 mg",
    form: "tablet",
    packSizes: ["14 tablets"],
    defaultDosePerIntake: "1 tablet",
    defaultFrequencyHours: 12,
    defaultDurationDays: 7,
    totalDoses: 14,
  },

  // ===== Tuberculosis =====
  {
    id: "tb-rhze",
    condition: "tb",
    name: "Rifampicin/Isoniazid/Pyrazinamide/Ethambutol (RHZE)",
    strength: "150/75/400/275 mg",
    form: "tablet",
    packSizes: ["56-day pack"],
    defaultDosePerIntake: "4 tablets",
    defaultFrequencyHours: 24,
    defaultDurationDays: 56,
    totalDoses: 56,
  },
  {
    id: "tb-rh",
    condition: "tb",
    name: "Rifampicin/Isoniazid (RH continuation)",
    strength: "150/75 mg",
    form: "tablet",
    packSizes: ["112-day pack"],
    defaultDosePerIntake: "4 tablets",
    defaultFrequencyHours: 24,
    defaultDurationDays: 112,
    totalDoses: 112,
  },

  // ===== Hypertension =====
  {
    id: "amlo-5",
    condition: "hypertension",
    name: "Amlodipine",
    strength: "5 mg",
    form: "tablet",
    packSizes: ["30 tablets"],
    defaultDosePerIntake: "1 tablet",
    defaultFrequencyHours: 24,
    defaultDurationDays: 30,
    totalDoses: 30,
  },
  {
    id: "losartan-50",
    condition: "hypertension",
    name: "Losartan",
    strength: "50 mg",
    form: "tablet",
    packSizes: ["30 tablets"],
    defaultDosePerIntake: "1 tablet",
    defaultFrequencyHours: 24,
    defaultDurationDays: 30,
    totalDoses: 30,
  },

  // ===== Diabetes =====
  {
    id: "metformin-500",
    condition: "diabetes",
    name: "Metformin",
    strength: "500 mg",
    form: "tablet",
    packSizes: ["60 tablets"],
    defaultDosePerIntake: "1 tablet",
    defaultFrequencyHours: 12,
    defaultDurationDays: 30,
    totalDoses: 60,
  },
  {
    id: "glic-80",
    condition: "diabetes",
    name: "Gliclazide",
    strength: "80 mg",
    form: "tablet",
    packSizes: ["30 tablets"],
    defaultDosePerIntake: "1 tablet",
    defaultFrequencyHours: 24,
    defaultDurationDays: 30,
    totalDoses: 30,
  },
];

export const CONDITION_LABELS: Record<string, string> = {
  malaria: "Malaria",
  antibiotics: "Antibiotics / Infections",
  tb: "Tuberculosis",
  hypertension: "Hypertension",
  diabetes: "Diabetes",
};

export const CONDITION_PREFIX: Record<string, string> = {
  malaria: "MAL",
  antibiotics: "ABX",
  tb: "TB",
  hypertension: "HTN",
  diabetes: "DM",
};

export const VALID_CODES: TreatmentCode[] = [
  { code: "SD-MAL-2024", drugId: "act-al-adult", condition: "malaria" },
  { code: "SD-CHILD-01", drugId: "act-al-child", condition: "malaria" },
  { code: "SD-ASAQ-99", drugId: "act-asaq-adult", condition: "malaria" },
];

export function lookupCode(raw: string): { drug: Drug; code: string } | null {
  const code = raw.trim().toUpperCase();
  const tc = VALID_CODES.find((c) => c.code === code);
  if (!tc) return null;
  const drug = DRUGS.find((d) => d.id === tc.drugId);
  if (!drug) return null;
  return { drug, code: tc.code };
}

export function generateCode(prefix = "MAL"): string {
  const n = Math.floor(1000 + Math.random() * 9000);
  return `SD-${prefix}-${n}`;
}
