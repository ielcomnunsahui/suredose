-- Reminder jobs queue: one row per scheduled SMS/WhatsApp send
CREATE TABLE public.reminder_jobs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  treatment_id uuid NOT NULL REFERENCES public.treatments(id) ON DELETE CASCADE,
  dose_index integer NOT NULL,
  scheduled_at timestamptz NOT NULL,
  channel text NOT NULL CHECK (channel IN ('sms','whatsapp')),
  to_phone text NOT NULL,
  body text NOT NULL,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','sent','failed','cancelled')),
  attempts integer NOT NULL DEFAULT 0,
  last_error text,
  provider_sid text,
  sent_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_reminder_jobs_due ON public.reminder_jobs (status, scheduled_at);
CREATE INDEX idx_reminder_jobs_treatment ON public.reminder_jobs (treatment_id);
CREATE UNIQUE INDEX idx_reminder_jobs_unique ON public.reminder_jobs (treatment_id, dose_index, channel);

ALTER TABLE public.reminder_jobs ENABLE ROW LEVEL SECURITY;

-- Activator (pharmacist/doctor who created the treatment) can read their reminder jobs
CREATE POLICY "activator reads reminder jobs"
ON public.reminder_jobs FOR SELECT
USING (EXISTS (
  SELECT 1 FROM public.treatments t
  WHERE t.id = reminder_jobs.treatment_id AND t.activated_by = auth.uid()
));

-- Trigger for updated_at
CREATE TRIGGER update_reminder_jobs_updated_at
BEFORE UPDATE ON public.reminder_jobs
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Allow patient (via code+phone) to enqueue reminder jobs through SECURITY DEFINER RPC
CREATE OR REPLACE FUNCTION public.patient_schedule_reminders(
  _code text,
  _phone text,
  _channel text,
  _to_phone text,
  _items jsonb  -- [{dose_index:int, scheduled_at:timestamptz, body:text}, ...]
) RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  t public.treatments;
  inserted integer := 0;
  item jsonb;
BEGIN
  IF _channel NOT IN ('sms','whatsapp') THEN
    RAISE EXCEPTION 'Invalid channel';
  END IF;

  SELECT tr.* INTO t FROM public.treatments tr
  JOIN public.treatment_codes tc ON tc.treatment_id = tr.id
  WHERE tc.code = upper(trim(_code))
    AND (tr.patient_phone IS NULL OR tr.patient_phone = _phone);

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Invalid code or phone';
  END IF;

  -- Cancel any existing pending jobs for this treatment+channel to avoid duplicates
  UPDATE public.reminder_jobs
  SET status = 'cancelled', updated_at = now()
  WHERE treatment_id = t.id AND channel = _channel AND status = 'pending';

  FOR item IN SELECT * FROM jsonb_array_elements(_items)
  LOOP
    INSERT INTO public.reminder_jobs (treatment_id, dose_index, scheduled_at, channel, to_phone, body)
    VALUES (
      t.id,
      (item->>'dose_index')::int,
      (item->>'scheduled_at')::timestamptz,
      _channel,
      _to_phone,
      item->>'body'
    )
    ON CONFLICT (treatment_id, dose_index, channel) DO UPDATE
      SET scheduled_at = EXCLUDED.scheduled_at,
          to_phone = EXCLUDED.to_phone,
          body = EXCLUDED.body,
          status = 'pending',
          attempts = 0,
          last_error = NULL,
          updated_at = now();
    inserted := inserted + 1;
  END LOOP;

  RETURN inserted;
END;
$$;