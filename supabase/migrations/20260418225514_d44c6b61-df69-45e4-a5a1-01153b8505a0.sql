-- ============ ROLES ============
CREATE TYPE public.app_role AS ENUM ('pharmacist', 'doctor', 'admin');

CREATE TABLE public.profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT,
  phone TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE public.user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role app_role NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (user_id, role)
);

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

-- Security definer role check (avoids recursive RLS)
CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role app_role)
RETURNS BOOLEAN LANGUAGE SQL STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role)
$$;

CREATE OR REPLACE FUNCTION public.get_user_role(_user_id UUID)
RETURNS app_role LANGUAGE SQL STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT role FROM public.user_roles WHERE user_id = _user_id LIMIT 1
$$;

-- ============ TREATMENTS ============
CREATE TABLE public.treatments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  activated_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  activator_role app_role,
  condition TEXT NOT NULL DEFAULT 'malaria',
  drug_name TEXT NOT NULL,
  drug_strength TEXT,
  dose_per_intake TEXT NOT NULL,
  frequency_hours INTEGER NOT NULL,
  total_doses INTEGER NOT NULL,
  duration_days INTEGER NOT NULL,
  patient_type TEXT,
  patient_age INTEGER,
  patient_weight NUMERIC,
  patient_phone TEXT,
  caregiver_phone TEXT,
  language TEXT,
  reminder_mode TEXT,
  schedule JSONB NOT NULL DEFAULT '[]'::jsonb,
  first_dose_at TIMESTAMPTZ,
  status TEXT NOT NULL DEFAULT 'active',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE public.treatment_codes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code TEXT NOT NULL UNIQUE,
  treatment_id UUID NOT NULL REFERENCES public.treatments(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE public.dose_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  treatment_id UUID NOT NULL REFERENCES public.treatments(id) ON DELETE CASCADE,
  dose_index INTEGER NOT NULL,
  status TEXT NOT NULL,
  scheduled_at TIMESTAMPTZ,
  recorded_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_treatments_activated_by ON public.treatments(activated_by);
CREATE INDEX idx_treatment_codes_code ON public.treatment_codes(code);
CREATE INDEX idx_dose_events_treatment ON public.dose_events(treatment_id);

ALTER TABLE public.treatments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.treatment_codes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.dose_events ENABLE ROW LEVEL SECURITY;

-- ============ POLICIES ============
-- Profiles: users see/update their own
CREATE POLICY "own profile read" ON public.profiles FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "own profile update" ON public.profiles FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "own profile insert" ON public.profiles FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Roles: users see their own roles only
CREATE POLICY "own roles read" ON public.user_roles FOR SELECT USING (auth.uid() = user_id);

-- Treatments: pharmacists/doctors see treatments they activated
CREATE POLICY "activator reads treatments" ON public.treatments FOR SELECT
  USING (auth.uid() = activated_by);
CREATE POLICY "activator inserts treatments" ON public.treatments FOR INSERT
  WITH CHECK (auth.uid() = activated_by);
CREATE POLICY "activator updates treatments" ON public.treatments FOR UPDATE
  USING (auth.uid() = activated_by);

-- Treatment codes: visible only to the activator
CREATE POLICY "activator reads codes" ON public.treatment_codes FOR SELECT
  USING (EXISTS (SELECT 1 FROM public.treatments t WHERE t.id = treatment_id AND t.activated_by = auth.uid()));
CREATE POLICY "activator inserts codes" ON public.treatment_codes FOR INSERT
  WITH CHECK (EXISTS (SELECT 1 FROM public.treatments t WHERE t.id = treatment_id AND t.activated_by = auth.uid()));

-- Dose events: visible to activator
CREATE POLICY "activator reads doses" ON public.dose_events FOR SELECT
  USING (EXISTS (SELECT 1 FROM public.treatments t WHERE t.id = treatment_id AND t.activated_by = auth.uid()));

-- ============ PATIENT ACCESS via SECURITY DEFINER RPCs ============
-- Patients have no auth; they identify with code + phone.

CREATE OR REPLACE FUNCTION public.claim_treatment(_code TEXT, _phone TEXT)
RETURNS public.treatments
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  t public.treatments;
BEGIN
  SELECT tr.* INTO t
  FROM public.treatments tr
  JOIN public.treatment_codes tc ON tc.treatment_id = tr.id
  WHERE tc.code = upper(trim(_code))
    AND (tr.patient_phone IS NULL OR tr.patient_phone = _phone OR _phone = '');

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Invalid code or phone' USING ERRCODE = 'P0001';
  END IF;

  -- Bind phone if not yet set
  IF t.patient_phone IS NULL AND _phone <> '' THEN
    UPDATE public.treatments SET patient_phone = _phone, updated_at = now() WHERE id = t.id;
    t.patient_phone := _phone;
  END IF;

  RETURN t;
END;
$$;

CREATE OR REPLACE FUNCTION public.patient_update_treatment(
  _code TEXT, _phone TEXT,
  _language TEXT, _reminder_mode TEXT, _schedule JSONB, _first_dose_at TIMESTAMPTZ, _status TEXT
) RETURNS public.treatments
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  t public.treatments;
BEGIN
  SELECT tr.* INTO t FROM public.treatments tr
  JOIN public.treatment_codes tc ON tc.treatment_id = tr.id
  WHERE tc.code = upper(trim(_code))
    AND (tr.patient_phone IS NULL OR tr.patient_phone = _phone);

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Invalid code or phone';
  END IF;

  UPDATE public.treatments SET
    language = COALESCE(_language, language),
    reminder_mode = COALESCE(_reminder_mode, reminder_mode),
    schedule = COALESCE(_schedule, schedule),
    first_dose_at = COALESCE(_first_dose_at, first_dose_at),
    status = COALESCE(_status, status),
    updated_at = now()
  WHERE id = t.id RETURNING * INTO t;

  RETURN t;
END;
$$;

CREATE OR REPLACE FUNCTION public.patient_record_dose(
  _code TEXT, _phone TEXT, _dose_index INTEGER, _status TEXT, _scheduled_at TIMESTAMPTZ
) RETURNS public.dose_events
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  t public.treatments;
  ev public.dose_events;
BEGIN
  SELECT tr.* INTO t FROM public.treatments tr
  JOIN public.treatment_codes tc ON tc.treatment_id = tr.id
  WHERE tc.code = upper(trim(_code))
    AND (tr.patient_phone IS NULL OR tr.patient_phone = _phone);

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Invalid code or phone';
  END IF;

  INSERT INTO public.dose_events (treatment_id, dose_index, status, scheduled_at)
  VALUES (t.id, _dose_index, _status, _scheduled_at)
  RETURNING * INTO ev;

  RETURN ev;
END;
$$;

-- ============ TRIGGERS ============
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER LANGUAGE plpgsql SET search_path = public AS $$
BEGIN NEW.updated_at = now(); RETURN NEW; END;
$$;

CREATE TRIGGER trg_profiles_updated BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER trg_treatments_updated BEFORE UPDATE ON public.treatments
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- New-user handler: create profile + default pharmacist role (signup form can override role)
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  _role app_role;
BEGIN
  INSERT INTO public.profiles (user_id, full_name, phone)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'full_name', ''),
    COALESCE(NEW.raw_user_meta_data->>'phone', '')
  );

  _role := COALESCE((NEW.raw_user_meta_data->>'role')::app_role, 'pharmacist'::app_role);
  INSERT INTO public.user_roles (user_id, role) VALUES (NEW.id, _role);

  RETURN NEW;
END;
$$;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();