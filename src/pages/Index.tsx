import { Link } from "react-router-dom";
import { ShieldCheck, KeyRound, Stethoscope, Pill, Info, ArrowRight, HeartPulse, MessageCircle, Globe } from "lucide-react";
import { useTranslation } from "react-i18next";
import BigButton from "@/components/BigButton";
import LanguageSwitcher from "@/components/LanguageSwitcher";

export default function Index() {
  const { t } = useTranslation();

  const actions = [
    { to: "/patient", icon: KeyRound, title: t("home.actionPatient"), desc: t("home.actionPatientDesc") },
    { to: "/pharmacist", icon: Pill, title: t("home.actionPharmacist"), desc: t("home.actionPharmacistDesc") },
    { to: "/doctor", icon: Stethoscope, title: t("home.actionDoctor"), desc: t("home.actionDoctorDesc") },
    { to: "/learn", icon: Info, title: t("home.actionLearn"), desc: t("home.actionLearnDesc") },
  ];

  const features = [
    { icon: HeartPulse, title: t("home.f1Title"), desc: t("home.f1Desc") },
    { icon: KeyRound, title: t("home.f2Title"), desc: t("home.f2Desc") },
    { icon: MessageCircle, title: t("home.f3Title"), desc: t("home.f3Desc") },
    { icon: Globe, title: t("home.f4Title"), desc: t("home.f4Desc") },
  ];

  return (
    <div className="min-h-screen sd-gradient">
      <header className="mx-auto flex w-full max-w-md items-center justify-between px-5 pt-6">
        <div className="flex items-center gap-1.5">
          <ShieldCheck className="h-6 w-6 text-primary" />
          <span className="text-base font-semibold">{t("common.appName")}</span>
        </div>
        <div className="flex items-center gap-2">
          <LanguageSwitcher compact />
          <Link to="/learn" className="text-sm font-medium text-primary">{t("common.learn")}</Link>
        </div>
      </header>

      <main className="mx-auto w-full max-w-md px-5 pb-20 pt-8">
        <section className="sd-fade-in">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[hsl(var(--primary-soft))] px-3 py-1 text-xs font-semibold text-primary">
            <ShieldCheck className="h-3.5 w-3.5" /> {t("home.badge")}
          </span>
          <h1 className="mt-4 text-4xl font-semibold leading-[1.1] tracking-tight">{t("home.title")}</h1>
          <p className="mt-3 text-lg font-medium text-foreground">{t("home.subtitle")}</p>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{t("home.intro")}</p>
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
          <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">{t("home.whyTitle")}</h2>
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
            <BigButton variant="primary">{t("home.startCta")}</BigButton>
          </Link>
          <p className="mt-3 text-center text-xs text-muted-foreground">
            {t("home.demoNote", { code1: "SD-MAL-2024", code2: "SD-CHILD-01" })}
          </p>
        </section>
      </main>
    </div>
  );
}
