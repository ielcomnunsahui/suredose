import { createContext, useContext, useEffect, useState, ReactNode, useCallback } from "react";
import type { Treatment } from "./types";

const KEY = "suredose:treatment";

interface Ctx {
  treatment: Treatment | null;
  setTreatment: (t: Treatment | null) => void;
  patch: (p: Partial<Treatment>) => void;
}

const TreatmentCtx = createContext<Ctx | null>(null);

export function TreatmentProvider({ children }: { children: ReactNode }) {
  const [treatment, setTreatmentState] = useState<Treatment | null>(() => {
    try {
      const raw = localStorage.getItem(KEY);
      return raw ? (JSON.parse(raw) as Treatment) : null;
    } catch {
      return null;
    }
  });

  useEffect(() => {
    if (treatment) localStorage.setItem(KEY, JSON.stringify(treatment));
    else localStorage.removeItem(KEY);
  }, [treatment]);

  const setTreatment = useCallback((t: Treatment | null) => setTreatmentState(t), []);
  const patch = useCallback(
    (p: Partial<Treatment>) =>
      setTreatmentState((prev) => (prev ? { ...prev, ...p } : prev)),
    []
  );

  return (
    <TreatmentCtx.Provider value={{ treatment, setTreatment, patch }}>
      {children}
    </TreatmentCtx.Provider>
  );
}

export function useTreatment() {
  const ctx = useContext(TreatmentCtx);
  if (!ctx) throw new Error("useTreatment must be used within TreatmentProvider");
  return ctx;
}
