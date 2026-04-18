import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { CheckCircle2, Clock, Calendar, KeyRound, QrCode, Smartphone } from "lucide-react";
import ShellHeader from "@/components/ShellHeader";
import BigButton from "@/components/BigButton";
import ChoiceCard from "@/components/ChoiceCard";
import StatusBadge from "@/components/StatusBadge";
import { DRUGS, generateCode, lookupCode } from "@/lib/mockData";
import { buildSchedule, recommendDose, validateDose } from "@/lib/scheduling";
import { useTreatment } from "@/lib/treatmentStore";
import type { Drug, PatientType, Treatment } from "@/lib/types";
import { toast } from "sonner";

type Step = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9;

export default function PharmacistFlow() {
  const navigate = useNavigate();
  const { setTreatment } = useTreatment();
  const [step, setStep] = useState<Step>(1);

  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [drug, setDrug] = useState<Drug>(DRUGS[0]);
  const [codeMode, setCodeMode] = useState<"existing" | "generate" | null>(null);
  const [existingCode, setExistingCode] = useState("");
  const [generatedCode, setGeneratedCode] = useState("");
  const [patientType, setPatientType] = useState<PatientType>("adult");
  const [age, setAge] = useState<string>("");
  const [weight, setWeight] = useState<string>("");
  const [dose, setDose] = useState<string>(drug.defaultDosePerIntake);
  const [frequency, setFrequency] = useState<number>(drug.defaultFrequencyHours);
  const [duration, setDuration] = useState<number>(drug.defaultDurationDays);
  const [doseError, setDoseError] = useState<string | null>(null);
  const [firstDoseChoice, setFirstDoseChoice] = useState<"taken" | "now" | "schedule" | null>(null);
  const [firstDoseTime, setFirstDoseTime] = useState<string>(() => {
    const d = new Date(); d.setMinutes(0, 0, 0); return d.toISOString().slice(0, 16);
  });
  const [contactPhone, setContactPhone] = useState("");
  const [whatsapp, setWhatsapp] = useState("");

  const back = () => (step === 1 ? navigate("/") : setStep((s) => (s - 1) as Step));

  const onSelectDrug = (d: Drug) => {
    setDrug(d);
    setDose(d.defaultDosePerIntake);
    setFrequency(d.defaultFrequencyHours);
    setDuration(d.defaultDurationDays);
  };

  const onApplyRecommendation = () => {
    const rec = recommendDose({ drug, patientType, weightKg: weight ? Number(weight) : undefined, age: age ? Number(age) : undefined });
    setDose(rec.dosePerIntake);
    setFrequency(rec.frequencyHours);
    setDuration(rec.durationDays);
    setDoseError(null);
    toast.success("Recommended dose applied");
  };

  const onChangeDose = (v: string) => {
    setDose(v);
    setDoseError(validateDose(v, drug));
  };

  const onCodeStep = () => {
    if (codeMode === "existing") {
      const found = lookupCode(existingCode);
      if (!found) { toast.error("Code not recognized."); return; }
      setDrug(found.drug); setStep(4);
    } else {
      if (!generatedCode) setGeneratedCode(generateCode("MAL"));
      setStep(4);
    }
  };

  const activate = () => {
    let firstAt = new Date();
    if (firstDoseChoice === "taken" || firstDoseChoice === "schedule") firstAt = new Date(firstDoseTime);
    const totalDoses = Math.max(1, Math.round((duration * 24) / frequency));
    const t: Treatment = {
      code: codeMode === "existing" ? existingCode.toUpperCase() : generatedCode,
      condition: drug.condition, drug,
      dosePerIntake: dose, frequencyHours: frequency, durationDays: duration, totalDoses,
      patientType, age: age ? Number(age) : undefined, weightKg: weight ? Number(weight) : undefined,
      contactPhone, whatsappPhone: whatsapp,
      firstDoseAt: firstAt.toISOString(),
      schedule: buildSchedule(totalDoses, frequency, firstAt),
      startedVia: "pharmacist", createdAt: new Date().toISOString(),
    };
    if (firstDoseChoice === "taken") t.schedule[0] = { ...t.schedule[0], status: "taken", takenAt: firstAt.toISOString() };
    setTreatment(t);
    setStep(9);
  };

  if (step === 1)
    return (
      <ShellHeader title="Pharmacist sign in" subtitle="Activate guided treatment in under a minute" onBack={back} step={{ current: 1, total: 8 }}>
        <div className="sd-card space-y-4">
          <div>
            <label className="text-sm font-medium">Phone number</label>
            <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="080..." className="mt-2 h-12 w-full rounded-xl border border-input bg-background px-3 text-base focus:border-primary focus:outline-none" />
          </div>
          <div>
            <label className="text-sm font-medium">OTP</label>
            <div className="mt-2 flex gap-2">
              <input value={otp} onChange={(e) => setOtp(e.target.value)} placeholder="Enter code" className="h-12 flex-1 rounded-xl border border-input bg-background px-3 text-base focus:border-primary focus:outline-none" />
              <button type="button" onClick={() => toast.success("OTP sent (demo)")} className="rounded-xl border border-primary px-4 text-sm font-semibold text-primary">Send OTP</button>
            </div>
          </div>
        </div>
        <div className="mt-6"><BigButton onClick={() => setStep(2)} disabled={!phone}>Continue</BigButton></div>
      </ShellHeader>
    );

  if (step === 2)
    return (
      <ShellHeader title="Select condition and drug" subtitle="Malaria is preselected for this MVP" onBack={back} step={{ current: 2, total: 8 }}>
        <StatusBadge tone="success">Condition: Malaria</StatusBadge>
        <div className="mt-4 space-y-2.5">
          {DRUGS.map((d) => (
            <ChoiceCard key={d.id} title={d.name} description={`${d.strength} • ${d.packSizes[0]}`} selected={drug.id === d.id} onClick={() => onSelectDrug(d)} />
          ))}
        </div>
        <div className="mt-6"><BigButton onClick={() => setStep(3)}>Continue</BigButton></div>
      </ShellHeader>
    );

  if (step === 3)
    return (
      <ShellHeader title="Treatment code" subtitle="Use existing or generate a new SureDose code" onBack={back} step={{ current: 3, total: 8 }}>
        <div className="space-y-2.5">
          <ChoiceCard title="Enter existing code" description="Code printed on the pack" icon={<KeyRound className="h-5 w-5" />} selected={codeMode === "existing"} onClick={() => setCodeMode("existing")} />
          <ChoiceCard title="Generate new code" description="Create a new SureDose code" icon={<QrCode className="h-5 w-5" />} selected={codeMode === "generate"} onClick={() => { setCodeMode("generate"); if (!generatedCode) setGeneratedCode(generateCode("MAL")); }} />
        </div>

        {codeMode === "existing" && (
          <div className="sd-card mt-4">
            <label className="text-sm font-medium">Treatment code</label>
            <input value={existingCode} onChange={(e) => setExistingCode(e.target.value)} placeholder="SD-MAL-2024" className="mt-2 h-12 w-full rounded-xl border border-input bg-background px-3 text-base uppercase focus:border-primary focus:outline-none" />
          </div>
        )}
        {codeMode === "generate" && generatedCode && (
          <div className="sd-card sd-soft mt-4 text-center">
            <QrCode className="mx-auto h-16 w-16 text-primary" />
            <div className="mt-2 text-xs uppercase tracking-wide text-muted-foreground">New treatment code</div>
            <div className="mt-1 text-2xl font-bold tracking-wide text-primary">{generatedCode}</div>
            <p className="mt-2 text-xs text-muted-foreground">Patient can scan or enter this code to begin</p>
          </div>
        )}
        <div className="mt-6"><BigButton onClick={onCodeStep} disabled={!codeMode || (codeMode === "existing" && !existingCode)}>Continue</BigButton></div>
      </ShellHeader>
    );

  if (step === 4)
    return (
      <ShellHeader title="Patient information" subtitle="Keep it minimal" onBack={back} step={{ current: 4, total: 8 }}>
        <div className="grid grid-cols-2 gap-2.5">
          <ChoiceCard title="Adult" selected={patientType === "adult"} onClick={() => setPatientType("adult")} />
          <ChoiceCard title="Child" selected={patientType === "child"} onClick={() => setPatientType("child")} />
        </div>
        <div className="sd-card mt-4 space-y-3">
          <div>
            <label className="text-sm font-medium">Age (optional)</label>
            <input value={age} onChange={(e) => setAge(e.target.value)} inputMode="numeric" className="mt-1.5 h-12 w-full rounded-xl border border-input bg-background px-3 text-base focus:border-primary focus:outline-none" />
          </div>
          <div>
            <label className="text-sm font-medium">Weight in kg (optional)</label>
            <input value={weight} onChange={(e) => setWeight(e.target.value)} inputMode="decimal" className="mt-1.5 h-12 w-full rounded-xl border border-input bg-background px-3 text-base focus:border-primary focus:outline-none" />
          </div>
        </div>
        <div className="mt-6"><BigButton onClick={() => setStep(5)}>Continue</BigButton></div>
      </ShellHeader>
    );

  if (step === 5)
    return (
      <ShellHeader title="Dosage" subtitle="Standard malaria ACT dosing" onBack={back} step={{ current: 5, total: 8 }}>
        <div className="sd-card sd-soft">
          <div className="text-xs font-semibold uppercase text-primary">Recommended</div>
          <div className="mt-1 text-base font-semibold">{drug.defaultDosePerIntake}, every {drug.defaultFrequencyHours} hours, for {drug.defaultDurationDays} days</div>
          <button onClick={onApplyRecommendation} className="mt-3 text-sm font-semibold text-primary underline">Apply recommendation</button>
        </div>

        <div className="sd-card mt-4 space-y-3">
          <div>
            <label className="text-sm font-medium">Dose per intake</label>
            <input value={dose} onChange={(e) => onChangeDose(e.target.value)} className="mt-1.5 h-12 w-full rounded-xl border border-input bg-background px-3 text-base focus:border-primary focus:outline-none" />
            {doseError && <p className="mt-2 text-xs font-medium text-destructive">⚠ {doseError}</p>}
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-sm font-medium">Every (hrs)</label>
              <input type="number" value={frequency} onChange={(e) => setFrequency(Number(e.target.value))} className="mt-1.5 h-12 w-full rounded-xl border border-input bg-background px-3 text-base focus:border-primary focus:outline-none" />
            </div>
            <div>
              <label className="text-sm font-medium">Duration (days)</label>
              <input type="number" value={duration} onChange={(e) => setDuration(Number(e.target.value))} className="mt-1.5 h-12 w-full rounded-xl border border-input bg-background px-3 text-base focus:border-primary focus:outline-none" />
            </div>
          </div>
        </div>
        <div className="mt-6"><BigButton onClick={() => setStep(6)} disabled={!!doseError}>Continue</BigButton></div>
      </ShellHeader>
    );

  if (step === 6)
    return (
      <ShellHeader title="First dose timing" onBack={back} step={{ current: 6, total: 8 }}>
        <div className="space-y-2.5">
          <ChoiceCard title="First dose already taken" icon={<CheckCircle2 className="h-5 w-5" />} selected={firstDoseChoice === "taken"} onClick={() => setFirstDoseChoice("taken")} />
          <ChoiceCard title="Start now" icon={<Clock className="h-5 w-5" />} selected={firstDoseChoice === "now"} onClick={() => setFirstDoseChoice("now")} />
          <ChoiceCard title="Schedule later" icon={<Calendar className="h-5 w-5" />} selected={firstDoseChoice === "schedule"} onClick={() => setFirstDoseChoice("schedule")} />
        </div>
        {(firstDoseChoice === "taken" || firstDoseChoice === "schedule") && (
          <div className="sd-card mt-4">
            <label className="text-sm font-medium">{firstDoseChoice === "taken" ? "Time taken" : "Start time"}</label>
            <input type="datetime-local" value={firstDoseTime} onChange={(e) => setFirstDoseTime(e.target.value)} className="mt-2 h-12 w-full rounded-xl border border-input bg-background px-3 text-base focus:border-primary focus:outline-none" />
          </div>
        )}
        <div className="mt-6"><BigButton onClick={() => setStep(7)} disabled={!firstDoseChoice}>Continue</BigButton></div>
      </ShellHeader>
    );

  if (step === 7)
    return (
      <ShellHeader title="Patient contact" subtitle="So we can send guidance" onBack={back} step={{ current: 7, total: 8 }}>
        <div className="sd-card space-y-3">
          <div>
            <label className="text-sm font-medium">Phone number</label>
            <input value={contactPhone} onChange={(e) => setContactPhone(e.target.value)} placeholder="080..." className="mt-1.5 h-12 w-full rounded-xl border border-input bg-background px-3 text-base focus:border-primary focus:outline-none" />
          </div>
          <div>
            <label className="text-sm font-medium">WhatsApp number (optional)</label>
            <input value={whatsapp} onChange={(e) => setWhatsapp(e.target.value)} className="mt-1.5 h-12 w-full rounded-xl border border-input bg-background px-3 text-base focus:border-primary focus:outline-none" />
          </div>
        </div>
        <div className="mt-6"><BigButton onClick={() => setStep(8)} disabled={!contactPhone}>Continue</BigButton></div>
      </ShellHeader>
    );

  if (step === 8) {
    const code = codeMode === "existing" ? existingCode.toUpperCase() : generatedCode;
    return (
      <ShellHeader title="Review and activate" onBack={back} step={{ current: 8, total: 8 }}>
        <div className="sd-card space-y-3">
          <Row label="Condition" value="Malaria" />
          <Row label="Drug" value={drug.name} />
          <Row label="Strength" value={drug.strength} />
          <Row label="Patient type" value={patientType === "adult" ? "Adult" : "Child"} />
          <Row label="Dose" value={dose} />
          <Row label="Frequency" value={`Every ${frequency} hrs`} />
          <Row label="Duration" value={`${duration} days`} />
          <Row label="First dose" value={firstDoseChoice === "now" ? "Now" : firstDoseChoice === "taken" ? "Already taken" : "Scheduled"} />
          <Row label="Contact" value={contactPhone} />
          <Row label="Code" value={code} />
        </div>
        <div className="mt-6"><BigButton onClick={activate}>Activate treatment</BigButton></div>
      </ShellHeader>
    );
  }

  // Success
  const code = codeMode === "existing" ? existingCode.toUpperCase() : generatedCode;
  return (
    <ShellHeader title="Treatment activated">
      <div className="sd-card sd-soft text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-primary text-primary-foreground">
          <CheckCircle2 className="h-7 w-7" />
        </div>
        <h2 className="mt-3 text-lg font-semibold">Guidance is live</h2>
        <p className="mt-1 text-sm text-muted-foreground">SMS sent to {contactPhone} with onboarding instructions.</p>
        <div className="mt-4 rounded-xl bg-card p-3">
          <div className="text-xs text-muted-foreground">Treatment code</div>
          <div className="text-xl font-bold tracking-wide text-primary">{code}</div>
        </div>
      </div>
      <div className="mt-6 space-y-3">
        <BigButton onClick={() => navigate("/dashboard")} variant="primary">
          <Smartphone className="mr-2 h-5 w-5" /> Continue patient setup on this device
        </BigButton>
        <BigButton onClick={() => navigate("/")} variant="outline">Done</BigButton>
      </div>
    </ShellHeader>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-baseline justify-between gap-3">
      <span className="text-sm text-muted-foreground">{label}</span>
      <span className="text-right text-sm font-semibold">{value}</span>
    </div>
  );
}
