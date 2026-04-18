import { Link } from "react-router-dom";
import { Check, ShieldCheck } from "lucide-react";
import ShellHeader from "@/components/ShellHeader";
import BigButton from "@/components/BigButton";

const sections = [
  {
    h: "What SureDose does",
    p: "SureDose is a treatment guidance and adherence platform. We walk patients through their medication — dose by dose — until treatment is complete.",
  },
  {
    h: "Why treatment often fails at home",
    p: "Patients stop early when they feel better. They forget doses. They get confused about timing. They don't know what to do when they vomit or miss a dose. SureDose addresses each of these failure points.",
  },
  {
    h: "Why we start with malaria",
    p: "Malaria affects millions of Nigerians every year, and incomplete malaria treatment drives drug resistance. ACT regimens are short and structured — perfect for proving guided adherence works.",
  },
  {
    h: "How SureDose helps complete doses",
    p: "Patients receive reminders in their preferred language and channel (SMS, WhatsApp, voice or alarm). They confirm each dose, get safe guidance for missed doses, and can request help anytime.",
  },
  {
    h: "Why pharmacist and doctor activation matter",
    p: "Most malaria treatment in Nigeria is bought in pharmacies. Pharmacists and doctors activate guidance in under a minute, then SureDose continues with the patient on their phone.",
  },
  {
    h: "Built for low-literacy users",
    p: "Local-language support, big buttons, minimal typing, voice options, and step-by-step screens. No medical jargon.",
  },
  {
    h: "Designed to expand",
    p: "Malaria today. Antibiotics, TB, hypertension, diabetes, and maternal care next. The same guided-adherence engine works across treatments.",
  },
];

export default function Learn() {
  return (
    <ShellHeader title="About SureDose" subtitle="Guided treatment completion, designed for Nigeria">
      <div className="rounded-2xl bg-[hsl(var(--primary-soft))] p-5">
        <ShieldCheck className="h-7 w-7 text-primary" />
        <p className="mt-3 text-sm leading-relaxed text-foreground">
          SureDose is not a reminder app. It's a guided treatment completion system that supports patients from first dose to last.
        </p>
      </div>

      <div className="mt-6 space-y-4">
        {sections.map((s) => (
          <div key={s.h} className="sd-card">
            <div className="flex items-start gap-3">
              <span className="mt-1 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
                <Check className="h-3.5 w-3.5" />
              </span>
              <div>
                <h3 className="font-semibold">{s.h}</h3>
                <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{s.p}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-8 space-y-3">
        <Link to="/patient"><BigButton variant="primary">Start treatment</BigButton></Link>
        <a href="mailto:partners@suredose.app"><BigButton variant="outline">Partner with us</BigButton></a>
      </div>
    </ShellHeader>
  );
}
