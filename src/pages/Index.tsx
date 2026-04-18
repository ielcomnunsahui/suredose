import { Link } from "react-router-dom";
import { ShieldCheck, KeyRound, Stethoscope, Pill, Info, ArrowRight, HeartPulse, MessageCircle, Globe } from "lucide-react";
import BigButton from "@/components/BigButton";

const actions = [
  { to: "/patient", icon: KeyRound, title: "Start with your code", desc: "I have a SureDose treatment code" },
  { to: "/pharmacist", icon: Pill, title: "Pharmacist activation", desc: "For chemists and PPMVs" },
  { to: "/doctor", icon: Stethoscope, title: "Doctor activation", desc: "Clinical and hospital use" },
  { to: "/learn", icon: Info, title: "Learn about SureDose", desc: "How guided treatment works" },
];

const features = [
  { icon: HeartPulse, title: "Dose-by-dose guidance", desc: "We walk patients through every dose until treatment is complete." },
  { icon: KeyRound, title: "Coded or non-coded packs", desc: "Works with treatment codes or pharmacist/doctor activation." },
  { icon: MessageCircle, title: "Low-friction reminders", desc: "SMS, WhatsApp, voice, or alarm — patient chooses what works." },
  { icon: Globe, title: "Built for Nigeria, ready to expand", desc: "Starting with malaria. Designed to scale to TB, antibiotics, and more." },
];

export default function Index() {
  return (
    <div className="min-h-screen sd-gradient">
      <header className="mx-auto flex w-full max-w-md items-center justify-between px-5 pt-6">
        <div className="flex items-center gap-1.5">
          <ShieldCheck className="h-6 w-6 text-primary" />
          <span className="text-base font-semibold">SureDose</span>
        </div>
        <Link to="/learn" className="text-sm font-medium text-primary">Learn</Link>
      </header>

      <main className="mx-auto w-full max-w-md px-5 pb-20 pt-8">
        <section className="sd-fade-in">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[hsl(var(--primary-soft))] px-3 py-1 text-xs font-semibold text-primary">
            <ShieldCheck className="h-3.5 w-3.5" /> MVP — Malaria treatment
          </span>
          <h1 className="mt-4 text-4xl font-semibold leading-[1.1] tracking-tight">
            SureDose
          </h1>
          <p className="mt-3 text-lg font-medium text-foreground">
            Helping patients complete treatment correctly and completely.
          </p>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            Treatment doesn't fail only at the point of prescription. It often fails at home. SureDose guides patients through every dose, in their language, until treatment is complete.
          </p>
        </section>

        <section className="mt-8 space-y-3">
          {actions.map((a) => (
            <Link key={a.to} to={a.to} className="block">
              <div className="sd-card flex items-center gap-4 transition-all hover:border-primary/40">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[hsl(var(--primary-soft))] text-primary">
                  <a.icon className="h-6 w-6" />
                </div>
                <div className="flex-1">
                  <div className="text-base font-semibold">{a.title}</div>
                  <div className="text-sm text-muted-foreground">{a.desc}</div>
                </div>
                <ArrowRight className="h-5 w-5 text-muted-foreground" />
              </div>
            </Link>
          ))}
        </section>

        <section className="mt-10">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
            Why SureDose
          </h2>
          <div className="mt-3 grid gap-3">
            {features.map((f) => (
              <div key={f.title} className="sd-card">
                <div className="flex items-start gap-3">
                  <f.icon className="mt-0.5 h-5 w-5 text-primary" />
                  <div>
                    <div className="font-semibold">{f.title}</div>
                    <div className="mt-0.5 text-sm text-muted-foreground">{f.desc}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="mt-10">
          <Link to="/patient">
            <BigButton variant="primary">Start treatment</BigButton>
          </Link>
          <p className="mt-3 text-center text-xs text-muted-foreground">
            SureDose is a prototype. Demo codes: <span className="font-semibold">SD-MAL-2024</span>, <span className="font-semibold">SD-CHILD-01</span>
          </p>
        </section>
      </main>
    </div>
  );
}
