// SureDose service worker. Activates only on installed/published app; the registration
// guard in src/lib/notifications.ts prevents this from registering inside the Lovable preview iframe.

const CACHE_NAME = "suredose-v1";
const REMINDERS = new Map(); // doseIndex -> timeoutId

self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));

self.addEventListener("message", (event) => {
  const data = event.data;
  if (!data || data.type !== "SUREDOSE_SCHEDULE") return;

  // Clear previous timers
  REMINDERS.forEach((id) => clearTimeout(id));
  REMINDERS.clear();

  const now = Date.now();
  for (const r of data.reminders || []) {
    const delay = r.scheduledAt - now;
    if (delay <= 0 || delay > 2_147_000_000) continue;
    const id = setTimeout(() => {
      self.registration.showNotification(data.title || "SureDose", {
        body: r.body,
        icon: "/favicon.ico",
        badge: "/favicon.ico",
        tag: `suredose-dose-${r.doseIndex}`,
        requireInteraction: false,
      });
    }, delay);
    REMINDERS.set(r.doseIndex, id);
  }
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  event.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((clientList) => {
      for (const client of clientList) {
        if (client.url.includes("/dashboard") && "focus" in client) return client.focus();
      }
      if (self.clients.openWindow) return self.clients.openWindow("/dashboard");
    })
  );
});
