CREATE TABLE public.watch_identification_feedback (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid(),
  suggested jsonb NOT NULL,
  correct_aspects text[] NOT NULL DEFAULT '{}',
  hint text,
  corrected jsonb NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT watch_identification_feedback_suggested_size CHECK (pg_column_size(suggested) <= 4000),
  CONSTRAINT watch_identification_feedback_corrected_size CHECK (pg_column_size(corrected) <= 4000),
  CONSTRAINT watch_identification_feedback_hint_length CHECK (hint IS NULL OR char_length(hint) <= 300),
  CONSTRAINT watch_identification_feedback_aspects_count CHECK (cardinality(correct_aspects) <= 12)
);

CREATE INDEX watch_identification_feedback_user_created_idx
  ON public.watch_identification_feedback (user_id, created_at DESC);

GRANT SELECT, INSERT, DELETE ON public.watch_identification_feedback TO authenticated;
GRANT ALL ON public.watch_identification_feedback TO service_role;

ALTER TABLE public.watch_identification_feedback ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own identification feedback"
  ON public.watch_identification_feedback FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can add their own identification feedback"
  ON public.watch_identification_feedback FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete their own identification feedback"
  ON public.watch_identification_feedback FOR DELETE TO authenticated
  USING (auth.uid() = user_id);

CREATE OR REPLACE FUNCTION public.handle_user_deletion()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
BEGIN
  -- Delete messaging data
  DELETE FROM public.messages WHERE sender_id = OLD.id;
  DELETE FROM public.conversations WHERE user1_id = OLD.id OR user2_id = OLD.id;
  DELETE FROM public.friendships WHERE user_id = OLD.id OR friend_id = OLD.id;
  DELETE FROM public.friend_requests WHERE from_user_id = OLD.id OR to_user_id = OLD.id;
  DELETE FROM public.trade_match_notifications WHERE user_id = OLD.id OR trade_owner_id = OLD.id;
  
  -- Existing deletions
  DELETE FROM public.watch_identification_feedback WHERE user_id = OLD.id;
  DELETE FROM public.wear_entries WHERE user_id = OLD.id;
  DELETE FROM public.water_usage WHERE user_id = OLD.id;
  DELETE FROM public.watch_specs WHERE user_id = OLD.id;
  DELETE FROM public.watches WHERE user_id = OLD.id;
  DELETE FROM public.trips WHERE user_id = OLD.id;
  DELETE FROM public.events WHERE user_id = OLD.id;
  DELETE FROM public.wishlist WHERE user_id = OLD.id;
  DELETE FROM public.collection_insights WHERE user_id = OLD.id;
  DELETE FROM public.collection_gap_suggestions WHERE user_id = OLD.id;
  DELETE FROM public.user_preferences WHERE user_id = OLD.id;
  DELETE FROM public.ai_feature_usage WHERE user_id = OLD.id;
  DELETE FROM public.user_collections WHERE user_id = OLD.id;
  DELETE FROM public.collections WHERE created_by = OLD.id;
  DELETE FROM public.user_roles WHERE user_id = OLD.id;
  DELETE FROM public.profiles WHERE id = OLD.id;
  DELETE FROM public.allowed_users WHERE lower(email) = lower(OLD.email);
  
  RETURN OLD;
END;
$function$;