import { Link } from "react-router-dom";
import { Check, ShieldCheck } from "lucide-react";
import { useTranslation } from "react-i18next";
import ShellHeader from "@/components/ShellHeader";
import BigButton from "@/components/BigButton";

export default function Learn() {
  const { t } = useTranslation();

  const sections = [
    { h: t("learn.s1h"), p: t("learn.s1p") },
    { h: t("learn.s2h"), p: t("learn.s2p") },
    { h: t("learn.s3h"), p: t("learn.s3p") },
    { h: t("learn.s4h"), p: t("learn.s4p") },
    { h: t("learn.s5h"), p: t("learn.s5p") },
    { h: t("learn.s6h"), p: t("learn.s6p") },
    { h: t("learn.s7h"), p: t("learn.s7p") },
  ];

  return (
    <ShellHeader title={t("learn.title")} subtitle={t("learn.subtitle")}>
      <div className="rounded-2xl bg-[hsl(var(--primary-soft))] p-5">
        <ShieldCheck className="h-7 w-7 text-primary" />
        <p className="mt-3 text-sm leading-relaxed text-foreground">{t("learn.pitch")}</p>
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
        <Link to="/patient"><BigButton variant="primary">{t("learn.startTreatment")}</BigButton></Link>
        <a href="mailto:partners@suredose.app"><BigButton variant="outline">{t("learn.partner")}</BigButton></a>
      </div>
    </ShellHeader>
  );
}
