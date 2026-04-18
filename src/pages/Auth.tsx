import { useState } from "react";
import { useNavigate, Link, useSearchParams } from "react-router-dom";
import { ShieldCheck } from "lucide-react";
import { useTranslation } from "react-i18next";
import ShellHeader from "@/components/ShellHeader";
import BigButton from "@/components/BigButton";
import ChoiceCard from "@/components/ChoiceCard";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

export default function Auth() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [role, setRole] = useState<"pharmacist" | "doctor">(
    (params.get("role") as "pharmacist" | "doctor") || "pharmacist"
  );
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    if (!/^\S+@\S+\.\S+$/.test(email)) return toast.error(t("auth.invalidEmail"));
    if (password.length < 8) return toast.error(t("auth.weakPassword"));
    setBusy(true);
    try {
      if (mode === "signup") {
        const redirectUrl = `${window.location.origin}/`;
        const { error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            emailRedirectTo: redirectUrl,
            data: { full_name: fullName, role },
          },
        });
        if (error) throw error;
        toast.success(t("auth.signedIn"));
        navigate(role === "doctor" ? "/doctor" : "/pharmacist");
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        toast.success(t("auth.signedIn"));
        const redirect = params.get("redirect") || "/pharmacist";
        navigate(redirect);
      }
    } catch (e: any) {
      toast.error(e.message ?? t("common.error"));
    } finally {
      setBusy(false);
    }
  };

  return (
    <ShellHeader title={mode === "signin" ? t("auth.title") : t("auth.signupTitle")} subtitle={t("auth.subtitle")}>
      <div className="sd-card space-y-3">
        {mode === "signup" && (
          <>
            <div>
              <label className="text-sm font-medium">{t("auth.fullName")}</label>
              <input value={fullName} onChange={(e) => setFullName(e.target.value)} className="mt-1.5 h-12 w-full rounded-xl border border-input bg-background px-3 text-base focus:border-primary focus:outline-none" />
            </div>
            <div>
              <label className="text-sm font-medium">{t("auth.role")}</label>
              <div className="mt-2 grid grid-cols-2 gap-2.5">
                <ChoiceCard title={t("auth.rolePharmacist")} selected={role === "pharmacist"} onClick={() => setRole("pharmacist")} />
                <ChoiceCard title={t("auth.roleDoctor")} selected={role === "doctor"} onClick={() => setRole("doctor")} />
              </div>
            </div>
          </>
        )}
        <div>
          <label className="text-sm font-medium">{t("auth.email")}</label>
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="mt-1.5 h-12 w-full rounded-xl border border-input bg-background px-3 text-base focus:border-primary focus:outline-none" />
        </div>
        <div>
          <label className="text-sm font-medium">{t("auth.password")}</label>
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="mt-1.5 h-12 w-full rounded-xl border border-input bg-background px-3 text-base focus:border-primary focus:outline-none" />
        </div>
      </div>
      <div className="mt-6">
        <BigButton onClick={submit} disabled={busy}>
          <ShieldCheck className="mr-2 h-5 w-5" />
          {mode === "signin" ? t("auth.signIn") : t("auth.signUp")}
        </BigButton>
      </div>
      <button onClick={() => setMode(mode === "signin" ? "signup" : "signin")} className="mt-4 block w-full text-center text-sm font-medium text-primary">
        {mode === "signin" ? t("auth.noAccount") : t("auth.haveAccount")}
      </button>
      <Link to="/" className="mt-4 block text-center text-xs text-muted-foreground">← {t("common.exit")}</Link>
    </ShellHeader>
  );
}
