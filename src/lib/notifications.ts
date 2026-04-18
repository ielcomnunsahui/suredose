// Reminder system: in-app (works in preview) + service worker push (works on published HTTPS domain).
import type { DoseEntry } from "./types";

const isInIframe = (() => {
  try {
    return window.self !== window.top;
  } catch {
    return true;
  }
})();

const isPreviewHost = () =>
  typeof window !== "undefined" &&
  (window.location.hostname.includes("id-preview--") ||
    window.location.hostname.includes("lovableproject.com") ||
    window.location.hostname.includes("lovable.app") === false &&
      window.location.hostname.includes("localhost"));

export const reminderEnvironment = {
  /** SW + persistent push only work outside iframe and not on Lovable preview host */
  canUseServiceWorker:
    typeof window !== "undefined" &&
    "serviceWorker" in navigator &&
    !isInIframe &&
    !window.location.hostname.includes("id-preview--") &&
    !window.location.hostname.includes("lovableproject.com"),
  isPreview: isInIframe || isPreviewHost(),
};

export async function ensureServiceWorker(): Promise<ServiceWorkerRegistration | null> {
  if (!reminderEnvironment.canUseServiceWorker) return null;
  try {
    const reg = await navigator.serviceWorker.register("/sw.js");
    await navigator.serviceWorker.ready;
    return reg;
  } catch (e) {
    console.warn("Service worker registration failed:", e);
    return null;
  }
}

export async function unregisterPreviewServiceWorkers() {
  if (!("serviceWorker" in navigator)) return;
  if (!reminderEnvironment.canUseServiceWorker) {
    const regs = await navigator.serviceWorker.getRegistrations();
    regs.forEach((r) => r.unregister().catch(() => undefined));
  }
}

export async function requestNotificationPermission(): Promise<NotificationPermission> {
  if (typeof Notification === "undefined") return "denied";
  if (Notification.permission === "granted" || Notification.permission === "denied") {
    return Notification.permission;
  }
  return Notification.requestPermission();
}

const SCHEDULED_KEY = "suredose:scheduled-reminders";

interface ScheduledReminder {
  doseIndex: number;
  scheduledAt: number; // ms
  body: string;
}

const inMemoryTimers = new Map<number, number>();

export function clearAllReminders() {
  inMemoryTimers.forEach((id) => window.clearTimeout(id));
  inMemoryTimers.clear();
  localStorage.removeItem(SCHEDULED_KEY);
}

export interface ScheduleArgs {
  schedule: DoseEntry[];
  drugName: string;
  doseLabel: string; // localized "Dose {n}" formatter applied by caller
  // localized title/body from caller
  title: string;
  bodyTemplate: (n: number, drug: string) => string;
}

export function scheduleAllReminders({ schedule, drugName, title, bodyTemplate }: ScheduleArgs) {
  clearAllReminders();
  const now = Date.now();
  const upcoming: ScheduledReminder[] = [];

  schedule
    .filter((d) => d.status === "pending")
    .forEach((d) => {
      const t = new Date(d.scheduledAt).getTime();
      const delay = t - now;
      const body = bodyTemplate(d.index, drugName);
      upcoming.push({ doseIndex: d.index, scheduledAt: t, body });

      if (delay > 0 && delay < 2_147_000_000) {
        const id = window.setTimeout(() => fire(title, body), delay);
        inMemoryTimers.set(d.index, id);
      }
    });

  localStorage.setItem(SCHEDULED_KEY, JSON.stringify(upcoming));

  // If SW is available, post the schedule to it for background firing.
  if (reminderEnvironment.canUseServiceWorker && navigator.serviceWorker.controller) {
    navigator.serviceWorker.controller.postMessage({
      type: "SUREDOSE_SCHEDULE",
      title,
      reminders: upcoming,
    });
  }
}

function fire(title: string, body: string) {
  // Audio beep
  try {
    const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.connect(g);
    g.connect(ctx.destination);
    o.frequency.value = 880;
    o.start();
    g.gain.setValueAtTime(0.001, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.2, ctx.currentTime + 0.05);
    g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.6);
    o.stop(ctx.currentTime + 0.7);
  } catch {
    // Audio may be blocked — silent fallback.
  }

  // Browser notification (works only when permission granted)
  if (typeof Notification !== "undefined" && Notification.permission === "granted") {
    try {
      new Notification(title, { body, icon: "/favicon.ico", tag: "suredose-dose" });
    } catch {
      // ignore
    }
  }

  // Custom in-app event for the dashboard to show a toast even if no permission.
  window.dispatchEvent(new CustomEvent("suredose:reminder", { detail: { title, body } }));
}
