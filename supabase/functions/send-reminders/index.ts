// Sends due SMS/WhatsApp dose reminders via Twilio. Triggered by cron every minute.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const GATEWAY_URL = "https://connector-gateway.lovable.dev/twilio";
const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SERVICE_ROLE = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
const TWILIO_API_KEY = Deno.env.get("TWILIO_API_KEY");

interface Job {
  id: string;
  channel: "sms" | "whatsapp";
  to_phone: string;
  body: string;
  attempts: number;
}

async function sendViaTwilio(job: Job, fromSms: string, fromWa: string) {
  const to = job.channel === "whatsapp" ? `whatsapp:${job.to_phone}` : job.to_phone;
  const from = job.channel === "whatsapp" ? `whatsapp:${fromWa}` : fromSms;
  const params = new URLSearchParams({ To: to, From: from, Body: job.body });

  const res = await fetch(`${GATEWAY_URL}/Messages.json`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${LOVABLE_API_KEY}`,
      "X-Connection-Api-Key": TWILIO_API_KEY!,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: params,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(`Twilio ${res.status}: ${JSON.stringify(data)}`);
  }
  return data.sid as string | undefined;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  if (!LOVABLE_API_KEY) {
    return new Response(JSON.stringify({ error: "LOVABLE_API_KEY not configured" }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
  if (!TWILIO_API_KEY) {
    return new Response(JSON.stringify({ error: "TWILIO_API_KEY not configured" }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  // Twilio sender numbers — set as edge-function secrets when going live.
  const fromSms = Deno.env.get("TWILIO_SMS_FROM") ?? "";
  const fromWa = Deno.env.get("TWILIO_WHATSAPP_FROM") ?? "";

  const supabase = createClient(SUPABASE_URL, SERVICE_ROLE);

  // Pull jobs due in the past minute window (and not yet fired). Limit batch.
  const { data: jobs, error } = await supabase
    .from("reminder_jobs")
    .select("id, channel, to_phone, body, attempts")
    .eq("status", "pending")
    .lte("scheduled_at", new Date().toISOString())
    .lt("attempts", 3)
    .order("scheduled_at", { ascending: true })
    .limit(50);

  if (error) {
    console.error("Failed to load jobs:", error);
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  let sent = 0, failed = 0, skipped = 0;
  for (const job of (jobs ?? []) as Job[]) {
    const fromConfigured = job.channel === "whatsapp" ? !!fromWa : !!fromSms;
    if (!fromConfigured) {
      skipped++;
      await supabase.from("reminder_jobs").update({
        status: "failed",
        last_error: `No ${job.channel.toUpperCase()} sender number configured`,
        attempts: job.attempts + 1,
      }).eq("id", job.id);
      continue;
    }
    try {
      const sid = await sendViaTwilio(job, fromSms, fromWa);
      sent++;
      await supabase.from("reminder_jobs").update({
        status: "sent",
        provider_sid: sid ?? null,
        sent_at: new Date().toISOString(),
        attempts: job.attempts + 1,
      }).eq("id", job.id);
    } catch (e) {
      failed++;
      const msg = e instanceof Error ? e.message : String(e);
      console.error("Twilio send failed", job.id, msg);
      const nextAttempts = job.attempts + 1;
      await supabase.from("reminder_jobs").update({
        status: nextAttempts >= 3 ? "failed" : "pending",
        last_error: msg,
        attempts: nextAttempts,
      }).eq("id", job.id);
    }
  }

  return new Response(JSON.stringify({ processed: jobs?.length ?? 0, sent, failed, skipped }), {
    status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
});
