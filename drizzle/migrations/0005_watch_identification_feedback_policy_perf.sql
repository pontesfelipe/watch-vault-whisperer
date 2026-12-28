ALTER POLICY "Users can view their own identification feedback"
  ON public.watch_identification_feedback USING ((select auth.uid()) = user_id);
ALTER POLICY "Users can add their own identification feedback"
  ON public.watch_identification_feedback WITH CHECK ((select auth.uid()) = user_id);
ALTER POLICY "Users can delete their own identification feedback"
  ON public.watch_identification_feedback USING ((select auth.uid()) = user_id);