import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { CheckCircle2, AlertTriangle, Stethoscope, Smartphone, Pill, Syringe, Beaker } from "lucide-react";
import ShellHeader from "@/components/ShellHeader";
import BigButton from "@/components/BigButton";
import ChoiceCard from "@/components/ChoiceCard";
import { DRUGS, generateCode } from "@/lib/mockData";
import { buildSchedule, recommendDose, validateDose } from "@/lib/scheduling";
import { useTreatment } from "@/lib/treatmentStore";
import type { Drug, Severity, Treatment } from "@/lib/types";
import { toast } from "sonner";

type Step = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9;

export default function DoctorFlow() {
  const navigate = useNavigate();
  const { setTreatment } = useTreatment();
  const [step, setStep] = useState<Step>(1);

  const [doctorId, setDoctorId] = useState("");
  const [otp, setOtp] = useState("");

  const [age, setAge] = useState("");
  const [weight, setWeight] = useState("");
  const [sex, setSex] = useState<"male" | "female" | null>(null);
  const [pregnant, setPregnant] = useState<boolean | null>(null);
  const [severity, setSeverity] = useState<Severity>("uncomplicated");

  const [prescriptionType, setPrescriptionType] = useState<"standard" | "custom" | null>(null);

  const [drug, setDrug] = useState<Drug>(DRUGS[0]);
  const [form, setForm] = useState<Drug["form"]>("tablet");

  const [dose, setDose] = useState(drug.defaultDosePerIntake);
  const [frequency, setFrequency] = useState(drug.defaultFrequencyHours);
  const [duration, setDuration] = useState(drug.defaultDurationDays);
  const [doseError, setDoseError] = useState<string | null>(null);
  const [reconfirm, setReconfirm] = useState(false);

  const [firstDoseStatus, setFirstDoseStatus] = useState<"clinic" | "home" | "later" | null>(null);
  const [firstDoseTime, setFirstDoseTime] = useState<string>(() => {
    const d = new Date(); d.setMinutes(0, 0, 0); return d.toISOString().slice(0, 16);
  });
  const [contactPhone, setContactPhone] = useState("");
  const [caregiverPhone, setCaregiverPhone] = useState("");

  const back = () => (step === 1 ? navigate("/") : setStep((s) => (s - 1) as Step));

  const runEngine = () => {
    const rec = recommendDose({
      drug,
      patientType: age && Number(age) < 12 ? "child" : "adult",
      weightKg: weight ? Number(weight) : undefined,
      age: age ? Number(age) : undefined,
      severity,
    });
    setDose(rec.dosePerIntake);
    setFrequency(rec.frequencyHours);
    setDuration(rec.durationDays);
    setDoseError(null);
    setReconfirm(false);
    if (rec.warning) toast.warning(rec.warning);
    return rec;
  };

  const onChangeDose = (v: string) => {
    setDose(v);
    const err = validateDose(v, drug);
    setDoseError(err);
    setReconfirm(!!err);
  };

  const activate = () => {
    let firstAt = new Date();
    if (firstDoseStatus === "later") firstAt = new Date(firstDoseTime);
    if (firstDoseStatus === "clinic") firstAt = new Date(firstDoseTime);
    const totalDoses = Math.max(1, Math.round((duration * 24) / frequency));
    const code = generateCode("DOC");
    const t: Treatment = {
      code, condition: drug.condition, drug,
      dosePerIntake: dose, frequencyHours: frequency, durationDays: duration, totalDoses,
      patientType: age && Number(age) < 12 ? "child" : "adult",
      age: age ? Number(age) : undefined,
      weightKg: weight ? Number(weight) : undefined,
      severity,
      contactPhone, caregiverPhone,
      firstDoseAt: firstAt.toISOString(),
      schedule: buildSchedule(totalDoses, frequency, firstAt),
      startedVia: "doctor", createdAt: new Date().toISOString(),
    };
    if (firstDoseStatus === "clinic") {
      t.schedule[0] = { ...t.schedule[0], status: "taken", takenAt: firstAt.toISOString() };
    }
    setTreatment(t);
    setStep(9);
  };

  if (step === 1)
    return (
      <ShellHeader title="Doctor sign in" subtitle="Clinical activation" onBack={back} step={{ current: 1, total: 8 }}>
        <div className="sd-card space-y-3">
          <div>
            <label className="text-sm font-medium">Doctor ID or phone</label>
            <input value={doctorId} onChange={(e) => setDoctorId(e.target.value)} className="mt-1.5 h-12 w-full rounded-xl border border-input bg-background px-3 text-base focus:border-primary focus:outline-none" />
          </div>
          <div>
            <label className="text-sm font-medium">Verification code</label>
            <input value={otp} onChange={(e) => setOtp(e.target.value)} className="mt-1.5 h-12 w-full rounded-xl border border-input bg-background px-3 text-base focus:border-primary focus:outline-none" />
          </div>
        </div>
        <div className="mt-6"><BigButton onClick={() => setStep(2)} disabled={!doctorId}>Continue</BigButton></div>
      </ShellHeader>
    );

  if (step === 2)
    return (
      <ShellHeader title="Patient profile" onBack={back} step={{ current: 2, total: 8 }}>
        <div className="sd-card space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-sm font-medium">Age</label>
              <input value={age} onChange={(e) => setAge(e.target.value)} inputMode="numeric" className="mt-1.5 h-12 w-full rounded-xl border border-input bg-background px-3 text-base focus:border-primary focus:outline-none" />
            </div>
            <div>
              <label className="text-sm font-medium">Weight (kg)</label>
              <input value={weight} onChange={(e) => setWeight(e.target.value)} inputMode="decimal" className="mt-1.5 h-12 w-full rounded-xl border border-input bg-background px-3 text-base focus:border-primary focus:outline-none" />
            </div>
          </div>
          <div>
            <label className="text-sm font-medium">Sex</label>
            <div className="mt-2 grid grid-cols-2 gap-2.5">
              <ChoiceCard title="Male" selected={sex === "male"} onClick={() => setSex("male")} />
              <ChoiceCard title="Female" selected={sex === "female"} onClick={() => setSex("female")} />
            </div>
          </div>
          {sex === "female" && (
            <div>
              <label className="text-sm font-medium">Pregnancy status</label>
              <div className="mt-2 grid grid-cols-2 gap-2.5">
                <ChoiceCard title="Not pregnant" selected={pregnant === false} onClick={() => setPregnant(false)} />
                <ChoiceCard title="Pregnant" selected={pregnant === true} onClick={() => setPregnant(true)} />
              </div>
            </div>
          )}
          <div>
            <label className="text-sm font-medium">Severity</label>
            <div className="mt-2 space-y-2.5">
              <ChoiceCard title="Uncomplicated malaria" selected={severity === "uncomplicated"} onClick={() => setSeverity("uncomplicated")} />
              <ChoiceCard title="Severe malaria" description="May require inpatient injectable treatment" selected={severity === "severe"} onClick={() => setSeverity("severe")} />
            </div>
          </div>
        </div>
        <div className="mt-6"><BigButton onClick={() => setStep(3)} disabled={!age || !weight || !sex}>Continue</BigButton></div>
      </ShellHeader>
    );

  if (step === 3)
    return (
      <ShellHeader title="Prescription type" onBack={back} step={{ current: 3, total: 8 }}>
        <div className="space-y-2.5">
          <ChoiceCard title="Standard malaria treatment (ACT)" description="Use protocol-based dosing" icon={<Stethoscope className="h-5 w-5" />} selected={prescriptionType === "standard"} onClick={() => setPrescriptionType("standard")} />
          <ChoiceCard title="Custom prescription" description="I will set dose manually" icon={<Pill className="h-5 w-5" />} selected={prescriptionType === "custom"} onClick={() => setPrescriptionType("custom")} />
        </div>
        <div className="mt-6"><BigButton onClick={() => setStep(4)} disabled={!prescriptionType}>Continue</BigButton></div>
      </ShellHeader>
    );

  if (step === 4)
    return (
      <ShellHeader title="Drug selection" subtitle="Condition: Malaria" onBack={back} step={{ current: 4, total: 8 }}>
        <div className="space-y-2.5">
          {DRUGS.map((d) => (
            <ChoiceCard key={d.id} title={d.name} description={d.strength} selected={drug.id === d.id} onClick={() => { setDrug(d); setDose(d.defaultDosePerIntake); setFrequency(d.defaultFrequencyHours); setDuration(d.defaultDurationDays); }} />
          ))}
        </div>
        <div className="mt-5">
          <label className="text-sm font-medium">Form</label>
          <div className="mt-2 grid grid-cols-3 gap-2.5">
            <ChoiceCard title="Tablet" icon={<Pill className="h-5 w-5" />} selected={form === "tablet"} onClick={() => setForm("tablet")} />
            <ChoiceCard title="Suspension" icon={<Beaker className="h-5 w-5" />} selected={form === "suspension"} onClick={() => setForm("suspension")} />
            <ChoiceCard title="IV" icon={<Syringe className="h-5 w-5" />} selected={form === "iv"} onClick={() => setForm("iv")} />
          </div>
        </div>
        <div className="mt-6"><BigButton onClick={() => { runEngine(); setStep(5); }}>Continue</BigButton></div>
      </ShellHeader>
    );

  if (step === 5)
    return (
      <ShellHeader title="Dosage engine" subtitle="Recommendation based on age, weight & severity" onBack={back} step={{ current: 5, total: 8 }}>
        <div className="sd-card sd-soft">
          <div className="text-xs font-semibold uppercase text-primary">Recommended</div>
          <div className="mt-1 text-base font-semibold">{dose}, every {frequency}h, for {duration} days</div>
          <div className="mt-1 text-sm text-muted-foreground">Total doses: {Math.round((duration * 24) / frequency)}</div>
          <button onClick={runEngine} className="mt-3 text-sm font-semibold text-primary underline">Recalculate</button>
        </div>
        <div className="sd-card mt-4 space-y-3">
          <div>
            <label className="text-sm font-medium">Dose per intake</label>
            <input value={dose} onChange={(e) => onChangeDose(e.target.value)} className="mt-1.5 h-12 w-full rounded-xl border border-input bg-background px-3 text-base focus:border-primary focus:outline-none" />
            {doseError && (
              <div className="mt-2 flex items-start gap-2 rounded-lg bg-[hsl(var(--warning-soft))] p-2.5 text-[hsl(var(--warning-strong))]">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                <p className="text-xs font-medium">{doseError} Re-confirm before proceeding.</p>
              </div>
            )}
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
          {doseError && (
            <label className="flex items-center gap-2 text-sm font-medium">
              <input type="checkbox" checked={reconfirm} onChange={(e) => setReconfirm(e.target.checked)} className="h-4 w-4 accent-[hsl(var(--primary))]" />
              I confirm this out-of-range dose is intentional
            </label>
          )}
        </div>
        <div className="mt-6"><BigButton onClick={() => setStep(6)} disabled={!!doseError && !reconfirm}>Continue</BigButton></div>
      </ShellHeader>
    );

  if (step === 6)
    return (
      <ShellHeader title="Confirm treatment plan" onBack={back} step={{ current: 6, total: 8 }}>
        <div className="sd-card space-y-3">
          <Row label="Condition" value="Malaria" />
          <Row label="Drug" value={drug.name} />
          <Row label="Form" value={form} />
          <Row label="Dose" value={dose} />
          <Row label="Frequency" value={`Every ${frequency} hrs`} />
          <Row label="Duration" value={`${duration} days`} />
          <Row label="Total doses" value={`${Math.round((duration * 24) / frequency)}`} />
          <Row label="Patient" value={`${age}y, ${weight}kg, ${sex}${pregnant ? ", pregnant" : ""}`} />
          <Row label="Severity" value={severity} />
        </div>
        <div className="mt-6"><BigButton onClick={() => setStep(7)}>Confirm treatment plan</BigButton></div>
      </ShellHeader>
    );

  if (step === 7)
    return (
      <ShellHeader title="First dose status" onBack={back} step={{ current: 7, total: 8 }}>
        <div className="space-y-2.5">
          <ChoiceCard title="Administered in clinic" description="Recorded as first dose taken now" selected={firstDoseStatus === "clinic"} onClick={() => setFirstDoseStatus("clinic")} />
          <ChoiceCard title="To be taken at home" description="Patient takes first dose now" selected={firstDoseStatus === "home"} onClick={() => setFirstDoseStatus("home")} />
          <ChoiceCard title="Scheduled to start later" selected={firstDoseStatus === "later"} onClick={() => setFirstDoseStatus("later")} />
        </div>
        {(firstDoseStatus === "clinic" || firstDoseStatus === "later") && (
          <div className="sd-card mt-4">
            <label className="text-sm font-medium">Time</label>
            <input type="datetime-local" value={firstDoseTime} onChange={(e) => setFirstDoseTime(e.target.value)} className="mt-2 h-12 w-full rounded-xl border border-input bg-background px-3 text-base focus:border-primary focus:outline-none" />
          </div>
        )}
        <div className="mt-6"><BigButton onClick={() => setStep(8)} disabled={!firstDoseStatus}>Continue</BigButton></div>
      </ShellHeader>
    );

  if (step === 8)
    return (
      <ShellHeader title="Patient contact" onBack={back} step={{ current: 8, total: 8 }}>
        <div className="sd-card space-y-3">
          <div>
            <label className="text-sm font-medium">Patient phone</label>
            <input value={contactPhone} onChange={(e) => setContactPhone(e.target.value)} className="mt-1.5 h-12 w-full rounded-xl border border-input bg-background px-3 text-base focus:border-primary focus:outline-none" />
          </div>
          <div>
            <label className="text-sm font-medium">Caregiver phone (optional)</label>
            <input value={caregiverPhone} onChange={(e) => setCaregiverPhone(e.target.value)} className="mt-1.5 h-12 w-full rounded-xl border border-input bg-background px-3 text-base focus:border-primary focus:outline-none" />
          </div>
        </div>
        <div className="mt-6"><BigButton onClick={activate} disabled={!contactPhone}>Activate SureDose guidance</BigButton></div>
      </ShellHeader>
    );

  return (
    <ShellHeader title="Guidance activated">
      <div className="sd-card sd-soft text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-primary text-primary-foreground">
          <CheckCircle2 className="h-7 w-7" />
        </div>
        <h2 className="mt-3 text-lg font-semibold">Onboarding link sent</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          {contactPhone} has been notified. Patient can continue setup on their device.
        </p>
      </div>
      <div className="mt-6 space-y-3">
        <BigButton onClick={() => navigate("/dashboard")} variant="primary">
          <Smartphone className="mr-2 h-5 w-5" /> Open patient dashboard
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
      <span className="text-right text-sm font-semibold capitalize">{value}</span>
    </div>
  );
}
