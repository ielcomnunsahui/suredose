-- reminder_jobs writes
CREATE POLICY "activator inserts reminder jobs" ON public.reminder_jobs
  FOR INSERT WITH CHECK (EXISTS (SELECT 1 FROM public.treatments t WHERE t.id = reminder_jobs.treatment_id AND t.activated_by = auth.uid()));
CREATE POLICY "activator updates reminder jobs" ON public.reminder_jobs
  FOR UPDATE USING (EXISTS (SELECT 1 FROM public.treatments t WHERE t.id = reminder_jobs.treatment_id AND t.activated_by = auth.uid()));
CREATE POLICY "activator deletes reminder jobs" ON public.reminder_jobs
  FOR DELETE USING (EXISTS (SELECT 1 FROM public.treatments t WHERE t.id = reminder_jobs.treatment_id AND t.activated_by = auth.uid()));

-- dose_events writes
CREATE POLICY "activator inserts dose events" ON public.dose_events
  FOR INSERT WITH CHECK (EXISTS (SELECT 1 FROM public.treatments t WHERE t.id = dose_events.treatment_id AND t.activated_by = auth.uid()));
CREATE POLICY "activator updates dose events" ON public.dose_events
  FOR UPDATE USING (EXISTS (SELECT 1 FROM public.treatments t WHERE t.id = dose_events.treatment_id AND t.activated_by = auth.uid()));
CREATE POLICY "activator deletes dose events" ON public.dose_events
  FOR DELETE USING (EXISTS (SELECT 1 FROM public.treatments t WHERE t.id = dose_events.treatment_id AND t.activated_by = auth.uid()));

-- treatment_codes update/delete
CREATE POLICY "activator updates codes" ON public.treatment_codes
  FOR UPDATE USING (EXISTS (SELECT 1 FROM public.treatments t WHERE t.id = treatment_codes.treatment_id AND t.activated_by = auth.uid()));
CREATE POLICY "activator deletes codes" ON public.treatment_codes
  FOR DELETE USING (EXISTS (SELECT 1 FROM public.treatments t WHERE t.id = treatment_codes.treatment_id AND t.activated_by = auth.uid()));

-- user_roles: deny all client writes (admin-only via service role/triggers)
CREATE POLICY "no client role inserts" ON public.user_roles FOR INSERT WITH CHECK (false);
CREATE POLICY "no client role updates" ON public.user_roles FOR UPDATE USING (false);
CREATE POLICY "no client role deletes" ON public.user_roles FOR DELETE USING (false);