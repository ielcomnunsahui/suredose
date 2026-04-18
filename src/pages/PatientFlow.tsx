import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { CheckCircle2, MessageSquare, Phone, AlarmClock, MessageCircle, Clock, Calendar } from "lucide-react";
import ShellHeader from "@/components/ShellHeader";
import BigButton from "@/components/BigButton";
import ChoiceCard from "@/components/ChoiceCard";
import StatusBadge from "@/components/StatusBadge";
import { lookupCode } from "@/lib/mockData";
import { buildSchedule, formatTime } from "@/lib/scheduling";
import { useTreatment } from "@/lib/treatmentStore";
import type { Drug, Language, ReminderMode, Treatment } from "@/lib/types";
import { toast } from "sonner";

type Step = 1 | 2 | 3 | 4 | 5 | 6 | 7;

const LANGS: { id: Language; label: string }[] = [
  { id: "english", label: "English" },
  { id: "pidgin", label: "Pidgin" },
  { id: "yoruba", label: "Yorùbá" },
  { id: "hausa", label: "Hausa" },
  { id: "igbo", label: "Igbo" },
];

const REMINDERS: { id: ReminderMode; label: string; desc: string; icon: any }[] = [
  { id: "sms", label: "SMS", desc: "Text reminders to your phone", icon: MessageSquare },
  { id: "whatsapp", label: "WhatsApp", desc: "Messages on WhatsApp", icon: MessageCircle },
  { id: "voice", label: "Voice calls", desc: "Automated voice reminder", icon: Phone },
  { id: "alarm", label: "Alarm", desc: "App alarm notifications", icon: AlarmClock },
];

export default function PatientFlow() {
  const navigate = useNavigate();
  const { setTreatment } = useTreatment();
  const [step, setStep] = useState<Step>(1);

  const [code, setCode] = useState("");
  const [drug, setDrug] = useState<Drug | null>(null);
  const [verifiedCode, setVerifiedCode] = useState("");
  const [language, setLanguage] = useState<Language>("english");
  const [reminder, setReminder] = useState<ReminderMode>("sms");
  const [firstDoseChoice, setFirstDoseChoice] = useState<"taken" | "now" | "schedule" | null>(null);
  const [firstDoseTime, setFirstDoseTime] = useState<string>(() => {
    const d = new Date();
    d.setMinutes(0, 0, 0);
    return d.toISOString().slice(0, 16);
  });

  const back = () => (step === 1 ? navigate("/") : setStep((s) => (s - 1) as Step));

  const onValidate = () => {
    const found = lookupCode(code);
    if (!found) {
      toast.error("Code not recognized. Try SD-MAL-2024 or SD-CHILD-01.");
      return;
    }
    setDrug(found.drug);
    setVerifiedCode(found.code);
    setStep(2);
  };

  const finalize = () => {
    if (!drug) return;
    let firstAt = new Date();
    if (firstDoseChoice === "taken" || firstDoseChoice === "schedule") {
      firstAt = new Date(firstDoseTime);
    }
    const t: Treatment = {
      code: verifiedCode,
      condition: drug.condition,
      drug,
      dosePerIntake: drug.defaultDosePerIntake,
      frequencyHours: drug.defaultFrequencyHours,
      durationDays: drug.defaultDurationDays,
      totalDoses: drug.totalDoses,
      language,
      reminderMode: reminder,
      firstDoseAt: firstAt.toISOString(),
      schedule: buildSchedule(drug.totalDoses, drug.defaultFrequencyHours, firstAt),
      startedVia: "patient",
      createdAt: new Date().toISOString(),
    };
    if (firstDoseChoice === "taken") {
      t.schedule[0] = { ...t.schedule[0], status: "taken", takenAt: firstAt.toISOString() };
    }
    setTreatment(t);
    toast.success("Treatment activated");
    navigate("/dashboard");
  };

  // Step 1
  if (step === 1)
    return (
      <ShellHeader title="Start your treatment" subtitle="Enter your treatment code to begin guided treatment" onBack={back} step={{ current: 1, total: 7 }}>
        <div className="sd-card">
          <label className="text-sm font-medium">Treatment code</label>
          <input
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="e.g. SD-MAL-2024"
            className="mt-2 h-14 w-full rounded-xl border border-input bg-background px-4 text-lg font-semibold uppercase tracking-wide focus:border-primary focus:outline-none"
            autoFocus
          />
          <p className="mt-2 text-xs text-muted-foreground">
            Find it on your drug pack, pharmacist receipt, or doctor's prescription.
          </p>
        </div>
        <div className="mt-6">
          <BigButton onClick={onValidate} disabled={!code.trim()}>Continue</BigButton>
        </div>
      </ShellHeader>
    );

  // Step 2
  if (step === 2 && drug)
    return (
      <ShellHeader title="Treatment summary" subtitle="Please confirm this is correct" onBack={back} step={{ current: 2, total: 7 }}>
        <StatusBadge tone="success"><CheckCircle2 className="h-3.5 w-3.5" /> Code verified</StatusBadge>
        <div className="sd-card mt-4 space-y-3">
          <Row label="Condition" value="Malaria" />
          <Row label="Drug" value={drug.name} />
          <Row label="Strength" value={drug.strength} />
          <Row label="Duration" value={`${drug.defaultDurationDays} days`} />
          <Row label="Total doses" value={`${drug.totalDoses}`} />
          <Row label="Code" value={verifiedCode} />
        </div>
        <div className="mt-6"><BigButton onClick={() => setStep(3)}>Continue</BigButton></div>
      </ShellHeader>
    );

  // Step 3
  if (step === 3 && drug)
    return (
      <ShellHeader title="You're set up for guided treatment" subtitle="We will guide you dose by dose until your treatment is complete." onBack={back} step={{ current: 3, total: 7 }}>
        <div className="sd-card space-y-3">
          <Row label="Condition" value="Malaria" />
          <Row label="Total doses" value={`${drug.totalDoses}`} />
          <Row label="Duration" value={`${drug.defaultDurationDays} days`} />
          <Row label="Status" value="Ready to start" />
        </div>
        <div className="mt-6"><BigButton onClick={() => setStep(4)}>Set up treatment</BigButton></div>
      </ShellHeader>
    );

  // Step 4
  if (step === 4)
    return (
      <ShellHeader title="Choose your language" subtitle="We'll send reminders and guidance in this language" onBack={back} step={{ current: 4, total: 7 }}>
        <div className="space-y-2.5">
          {LANGS.map((l) => (
            <ChoiceCard key={l.id} title={l.label} selected={language === l.id} onClick={() => setLanguage(l.id)} />
          ))}
        </div>
        <div className="mt-6"><BigButton onClick={() => setStep(5)}>Continue</BigButton></div>
      </ShellHeader>
    );

  // Step 5
  if (step === 5)
    return (
      <ShellHeader title="How should we remind you?" subtitle="Pick the channel that works best for you" onBack={back} step={{ current: 5, total: 7 }}>
        <div className="space-y-2.5">
          {REMINDERS.map((r) => (
            <ChoiceCard key={r.id} title={r.label} description={r.desc} icon={<r.icon className="h-5 w-5" />} selected={reminder === r.id} onClick={() => setReminder(r.id)} />
          ))}
        </div>
        <div className="mt-6"><BigButton onClick={() => setStep(6)}>Continue</BigButton></div>
      </ShellHeader>
    );

  // Step 6
  if (step === 6)
    return (
      <ShellHeader title="Have you taken your first dose?" onBack={back} step={{ current: 6, total: 7 }}>
        <div className="space-y-2.5">
          <ChoiceCard title="Yes, I already took it" description="Tell us when" icon={<CheckCircle2 className="h-5 w-5" />} selected={firstDoseChoice === "taken"} onClick={() => setFirstDoseChoice("taken")} />
          <ChoiceCard title="No, I'm starting now" description="We'll begin immediately" icon={<Clock className="h-5 w-5" />} selected={firstDoseChoice === "now"} onClick={() => setFirstDoseChoice("now")} />
          <ChoiceCard title="Schedule a start time" description="Pick a time later today" icon={<Calendar className="h-5 w-5" />} selected={firstDoseChoice === "schedule"} onClick={() => setFirstDoseChoice("schedule")} />
        </div>

        {(firstDoseChoice === "taken" || firstDoseChoice === "schedule") && (
          <div className="sd-card mt-4">
            <label className="text-sm font-medium">
              {firstDoseChoice === "taken" ? "When did you take it?" : "Start time"}
            </label>
            <input
              type="datetime-local"
              value={firstDoseTime}
              onChange={(e) => setFirstDoseTime(e.target.value)}
              className="mt-2 h-12 w-full rounded-xl border border-input bg-background px-3 text-base focus:border-primary focus:outline-none"
            />
          </div>
        )}
        <div className="mt-6"><BigButton onClick={() => setStep(7)} disabled={!firstDoseChoice}>Continue</BigButton></div>
      </ShellHeader>
    );

  // Step 7
  if (step === 7 && drug) {
    let firstAt = new Date();
    if (firstDoseChoice === "taken" || firstDoseChoice === "schedule") firstAt = new Date(firstDoseTime);
    const schedule = buildSchedule(drug.totalDoses, drug.defaultFrequencyHours, firstAt);
    const endDate = new Date(schedule[schedule.length - 1].scheduledAt);
    const nextDose = firstDoseChoice === "taken" ? schedule[1] : schedule[0];

    return (
      <ShellHeader title="Confirm your schedule" subtitle="Here is your full treatment plan" onBack={back} step={{ current: 7, total: 7 }}>
        <div className="sd-card space-y-3">
          <Row label="Condition" value="Malaria" />
          <Row label="Drug" value={drug.name} />
          <Row label="Dose per intake" value={drug.defaultDosePerIntake} />
          <Row label="Frequency" value={`Every ${drug.defaultFrequencyHours} hours`} />
          <Row label="Total doses" value={`${drug.totalDoses}`} />
          <Row label="First dose" value={formatTime(schedule[0].scheduledAt)} />
          {nextDose && <Row label="Next dose" value={formatTime(nextDose.scheduledAt)} />}
          <Row label="Treatment ends" value={endDate.toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" })} />
        </div>

        <div className="sd-card mt-4">
          <h3 className="text-sm font-semibold">Your schedule</h3>
          <ol className="mt-3 space-y-2.5">
            {schedule.map((d) => (
              <li key={d.index} className="flex items-center justify-between text-sm">
                <span className="font-medium">Dose {d.index}</span>
                <span className="text-muted-foreground">{formatTime(d.scheduledAt)}</span>
              </li>
            ))}
          </ol>
        </div>
        <div className="mt-6"><BigButton onClick={finalize}>Confirm schedule</BigButton></div>
      </ShellHeader>
    );
  }

  return null;
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-baseline justify-between gap-3">
      <span className="text-sm text-muted-foreground">{label}</span>
      <span className="text-right text-sm font-semibold">{value}</span>
    </div>
  );
}
