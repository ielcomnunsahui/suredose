import type { Drug, TreatmentCode } from "./types";

// Malaria-first MVP catalog. Structure stays generic for future diseases.
export const DRUGS: Drug[] = [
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
];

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

export function generateCode(condition = "MAL"): string {
  const n = Math.floor(1000 + Math.random() * 9000);
  return `SD-${condition}-${n}`;
}
