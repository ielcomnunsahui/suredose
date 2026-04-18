import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  CheckCircle2, Bell, MessageSquare, Phone, AlarmClock, MessageCircle,
  HelpCircle, AlertTriangle, ArrowRight, Sparkles, Heart, RefreshCw,
} from "lucide-react";
import ShellHeader from "@/components/ShellHeader";
import BigButton from "@/components/BigButton";
import ChoiceCard from "@/components/ChoiceCard";
import ProgressBar from "@/components/ProgressBar";
import StatusBadge from "@/components/StatusBadge";
import { useTreatment } from "@/lib/treatmentStore";
import { formatTime } from "@/lib/scheduling";
import type { Language, ReminderMode } from "@/lib/types";
import { toast } from "sonner";

type View = "dashboard" | "missed" | "help" | "complete" | "continuation";

const LANGS: { id: Language; label: string }[] = [
  { id: "english", label: "English" }, { id: "pidgin", label: "Pidgin" },
  { id: "yoruba", label: "Yorùbá" }, { id: "hausa", label: "Hausa" }, { id: "igbo", label: "Igbo" },
];
const REMINDERS: { id: ReminderMode; label: string; icon: any }[] = [
  { id: "sms", label: "SMS", icon: MessageSquare },
  { id: "whatsapp", label: "WhatsApp", icon: MessageCircle },
  { id: "voice", label: "Voice", icon: Phone },
  { id: "alarm", label: "Alarm", icon: AlarmClock },
];

const HELP_ISSUES = [
  { id: "forgot", title: "I forgot what to take", body: "Open SureDose at your next reminder. Take your prescribed dose with food and water. Do not double up — continue your regular schedule." },
  { id: "vomit", title: "I vomited after taking it", body: "If vomiting happened within 30 minutes of taking the dose, take the same dose again. If after 30 minutes, no need to repeat — continue with your next scheduled dose. If vomiting persists, contact a pharmacist." },
  { id: "side", title: "I have side effects", body: "Mild nausea, headache, or dizziness can occur. Drink water, rest, and take with food. If you have severe symptoms (rash, swelling, difficulty breathing), seek medical help immediately.", escalate: true },
  { id: "still-sick", title: "I still feel sick", body: "Complete all doses even if you feel better. If symptoms worsen or persist after 48 hours of starting treatment, please visit a pharmacist or hospital.", escalate: true },
  { id: "speak", title: "Speak to a pharmacist or doctor", body: "We will connect you to a healthcare professional. In the prototype this is a simulated handover.", escalate: true },
];

export default function Dashboard() {
  const navigate = useNavigate();
  const { treatment, setTreatment, patch } = useTreatment();
  const [view, setView] = useState<View>("dashboard");
  const [selectedHelp, setSelectedHelp] = useState<typeof HELP_ISSUES[number] | null>(null);
  const [feedback, setFeedback] = useState<"yes" | "no" | "unsure" | null>(null);

  // If patient came from pharmacist/doctor and hasn't picked language yet, run continuation.
  const needsContinuation = treatment && !treatment.language;
  const [contStep, setContStep] = useState<1 | 2>(1);
  const [language, setLanguage] = useState<Language>("english");
  const [reminder, setReminder] = useState<ReminderMode>("sms");

  const dosesTaken = useMemo(
    () => treatment?.schedule.filter((d) => d.status === "taken" || d.status === "late").length ?? 0,
    [treatment]
  );
  const currentDose = useMemo(
    () => treatment?.schedule.find((d) => d.status === "pending"),
    [treatment]
  );

  if (!treatment) {
    return (
      <ShellHeader title="No active treatment">
        <div className="sd-card text-center">
          <p className="text-sm text-muted-foreground">Start a treatment to see your dashboard.</p>
        </div>
        <div className="mt-6"><BigButton onClick={() => navigate("/")}>Go home</BigButton></div>
      </ShellHeader>
    );
  }

  // Continuation flow for pharmacist/doctor activations
  if (needsContinuation) {
    if (contStep === 1)
      return (
        <ShellHeader title="Choose your language" subtitle="Treatment was activated for you. A few last steps." step={{ current: 1, total: 2 }}>
          <div className="space-y-2.5">
            {LANGS.map((l) => (
              <ChoiceCard key={l.id} title={l.label} selected={language === l.id} onClick={() => setLanguage(l.id)} />
            ))}
          </div>
          <div className="mt-6"><BigButton onClick={() => setContStep(2)}>Continue</BigButton></div>
        </ShellHeader>
      );
    return (
      <ShellHeader title="How should we remind you?" step={{ current: 2, total: 2 }} onBack={() => setContStep(1)}>
        <div className="space-y-2.5">
          {REMINDERS.map((r) => (
            <ChoiceCard key={r.id} title={r.label} icon={<r.icon className="h-5 w-5" />} selected={reminder === r.id} onClick={() => setReminder(r.id)} />
          ))}
        </div>
        <div className="mt-6">
          <BigButton onClick={() => { patch({ language, reminderMode: reminder }); toast.success("You're all set"); }}>
            Open dashboard
          </BigButton>
        </div>
      </ShellHeader>
    );
  }

  const total = treatment.totalDoses;
  const remaining = total - dosesTaken;
  const isComplete = dosesTaken >= total;

  // ===== Completion =====
  if (view === "complete" || isComplete) {
    return (
      <ShellHeader title="Treatment completed" subtitle="Well done — you finished your treatment.">
        <div className="sd-card sd-soft text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-primary text-primary-foreground">
            <Sparkles className="h-8 w-8" />
          </div>
          <p className="mt-3 text-base font-semibold">You completed all {total} doses of {treatment.drug.name}.</p>
        </div>

        <div className="sd-card mt-4">
          <h3 className="text-sm font-semibold">Post-care advice</h3>
          <ul className="mt-2 space-y-2 text-sm text-muted-foreground">
            <li>• Monitor your symptoms for the next few days.</li>
            <li>• If you still feel unwell, visit a pharmacist or hospital.</li>
            <li>• Do not stop treatment early in future.</li>
          </ul>
        </div>

        <div className="sd-card mt-4">
          <h3 className="text-sm font-semibold">Are you feeling better?</h3>
          <div className="mt-3 grid grid-cols-3 gap-2.5">
            <ChoiceCard title="Yes" selected={feedback === "yes"} onClick={() => { setFeedback("yes"); toast.success("Thanks for sharing"); }} />
            <ChoiceCard title="No" selected={feedback === "no"} onClick={() => { setFeedback("no"); toast.info("Please consult a healthcare provider"); }} />
            <ChoiceCard title="Not sure" selected={feedback === "unsure"} onClick={() => setFeedback("unsure")} />
          </div>
        </div>

        <div className="mt-6 space-y-3">
          <BigButton onClick={() => { setTreatment(null); navigate("/"); }}>Done</BigButton>
        </div>
      </ShellHeader>
    );
  }

  // ===== Missed dose flow =====
  if (view === "missed") {
    return (
      <ShellHeader title="What happened?" subtitle="Tell us so we can adjust safely." onBack={() => setView("dashboard")}>
        <div className="space-y-2.5">
          <ChoiceCard title="I took it late" description="Mark dose as taken and shift schedule" onClick={() => {
            if (!currentDose) return;
            const now = new Date().toISOString();
            const updated = treatment.schedule.map((d) =>
              d.index === currentDose.index ? { ...d, status: "late" as const, takenAt: now } : d
            );
            patch({ schedule: updated });
            toast.success("Dose recorded as late");
            setView("dashboard");
          }} />
          <ChoiceCard title="I skipped it" description="We will adjust your next dose timing" onClick={() => {
            if (!currentDose) return;
            const skipIdx = currentDose.index;
            const shifted = treatment.schedule.map((d) => {
              if (d.index === skipIdx) return { ...d, status: "skipped" as const };
              if (d.index > skipIdx && d.status === "pending") {
                const t = new Date(d.scheduledAt);
                t.setHours(t.getHours() + Math.round(treatment.frequencyHours / 2));
                return { ...d, scheduledAt: t.toISOString() };
              }
              return d;
            });
            patch({ schedule: shifted });
            toast.warning("Skipped dose recorded. Schedule adjusted.");
            setView("dashboard");
          }} />
          <ChoiceCard title="I'm not sure" description="Get safe guidance" onClick={() => {
            toast.info("If unsure, take your next dose at the scheduled time. Do not double up.");
            setView("dashboard");
          }} />
        </div>
      </ShellHeader>
    );
  }

  // ===== Help flow =====
  if (view === "help") {
    if (selectedHelp) {
      return (
        <ShellHeader title={selectedHelp.title} onBack={() => setSelectedHelp(null)}>
          <div className="sd-card">
            <p className="text-sm leading-relaxed">{selectedHelp.body}</p>
            {selectedHelp.escalate && (
              <div className="mt-4 flex items-start gap-2 rounded-xl bg-[hsl(var(--warning-soft))] p-3 text-[hsl(var(--warning-strong))]">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                <p className="text-xs font-medium">If symptoms are severe, seek medical care now.</p>
              </div>
            )}
          </div>
          <div className="mt-6 space-y-3">
            {selectedHelp.escalate && <BigButton variant="primary" onClick={() => toast.success("Connecting you to a healthcare professional (demo)")}>Speak to a pharmacist or doctor</BigButton>}
            <BigButton variant="outline" onClick={() => { setSelectedHelp(null); setView("dashboard"); }}>Back to treatment</BigButton>
          </div>
        </ShellHeader>
      );
    }
    return (
      <ShellHeader title="How can we help?" subtitle="Pick what's happening" onBack={() => setView("dashboard")}>
        <div className="space-y-2.5">
          {HELP_ISSUES.map((h) => (
            <ChoiceCard key={h.id} title={h.title} icon={<HelpCircle className="h-5 w-5" />} onClick={() => setSelectedHelp(h)} />
          ))}
        </div>
      </ShellHeader>
    );
  }

  // ===== Dashboard (Step 8) =====
  const reminderInfo = REMINDERS.find((r) => r.id === treatment.reminderMode);
  const langLabel = LANGS.find((l) => l.id === treatment.language)?.label ?? "English";
  const wasMissed = treatment.schedule.some((d) => d.status === "skipped");

  const markTaken = () => {
    if (!currentDose) return;
    const now = new Date().toISOString();
    const updated = treatment.schedule.map((d) =>
      d.index === currentDose.index ? { ...d, status: "taken" as const, takenAt: now } : d
    );
    patch({ schedule: updated });
    const nowTaken = updated.filter((d) => d.status === "taken" || d.status === "late").length;
    const next = updated.find((d) => d.status === "pending");
    if (nowTaken >= total) {
      toast.success("Final dose recorded! Treatment complete.");
      setView("complete");
    } else {
      toast.success(`Dose ${currentDose.index} recorded${next ? `. Next at ${formatTime(next.scheduledAt)}` : ""}`);
    }
  };

  return (
    <ShellHeader title="Your treatment">
      {wasMissed && (
        <div className="mb-4 flex items-start gap-2 rounded-xl bg-[hsl(var(--warning-soft))] p-3 text-[hsl(var(--warning-strong))]">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          <p className="text-xs font-medium">A missed dose was recorded. Your schedule has been safely adjusted.</p>
        </div>
      )}

      <div className="sd-card">
        <div className="flex items-start justify-between">
          <div>
            <div className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Condition</div>
            <div className="text-lg font-semibold">Malaria</div>
            <div className="mt-0.5 text-sm text-muted-foreground">{treatment.drug.name}</div>
          </div>
          <StatusBadge tone="success">Active</StatusBadge>
        </div>

        <div className="mt-5">
          <div className="flex items-baseline justify-between">
            <span className="text-sm text-muted-foreground">Progress</span>
            <span className="text-sm font-semibold">Dose {Math.min(dosesTaken + (currentDose ? 1 : 0), total)} of {total}</span>
          </div>
          <div className="mt-2"><ProgressBar value={dosesTaken} max={total} /></div>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-3 text-sm">
          <div className="rounded-xl bg-muted p-3">
            <div className="text-xs text-muted-foreground">Next dose</div>
            <div className="mt-0.5 font-semibold">
              {currentDose ? formatTime(currentDose.scheduledAt) : "—"}
            </div>
          </div>
          <div className="rounded-xl bg-muted p-3">
            <div className="text-xs text-muted-foreground">Remaining</div>
            <div className="mt-0.5 font-semibold">{remaining} dose{remaining === 1 ? "" : "s"}</div>
          </div>
        </div>
      </div>

      <div className="mt-4 space-y-3">
        <BigButton onClick={markTaken} disabled={!currentDose}>
          <CheckCircle2 className="mr-2 h-5 w-5" /> I have taken this dose
        </BigButton>
        <BigButton variant="outline" onClick={() => setView("missed")} disabled={!currentDose}>
          <RefreshCw className="mr-2 h-5 w-5" /> I missed this dose
        </BigButton>
        <BigButton variant="ghost" onClick={() => setView("help")}>
          <HelpCircle className="mr-2 h-5 w-5" /> I need help
        </BigButton>
      </div>

      <div className="sd-card mt-6">
        <h3 className="text-sm font-semibold">Settings</h3>
        <div className="mt-3 space-y-2 text-sm">
          <div className="flex items-center justify-between">
            <span className="text-muted-foreground">Language</span>
            <span className="font-semibold">{langLabel}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-muted-foreground">Reminder</span>
            <span className="inline-flex items-center gap-1.5 font-semibold">
              {reminderInfo ? <reminderInfo.icon className="h-3.5 w-3.5" /> : <Bell className="h-3.5 w-3.5" />}
              {reminderInfo?.label ?? "—"}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-muted-foreground">Code</span>
            <span className="font-semibold">{treatment.code}</span>
          </div>
        </div>
      </div>

      <div className="sd-card mt-4">
        <h3 className="flex items-center gap-2 text-sm font-semibold">
          <Heart className="h-4 w-4 text-primary" /> Treatment tips
        </h3>
        <ul className="mt-2 space-y-1.5 text-sm text-muted-foreground">
          <li>• Take with food and water.</li>
          <li>• Stay hydrated throughout the day.</li>
          <li>• Complete all doses even if you feel better.</li>
        </ul>
      </div>

      <div className="mt-6">
        <button
          onClick={() => { setTreatment(null); navigate("/"); }}
          className="flex w-full items-center justify-center gap-1 text-sm font-medium text-muted-foreground hover:text-foreground"
        >
          End treatment <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>
    </ShellHeader>
  );
}
