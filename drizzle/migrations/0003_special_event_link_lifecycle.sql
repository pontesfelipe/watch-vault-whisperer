CREATE OR REPLACE FUNCTION public.link_wear_special_date() RETURNS trigger LANGUAGE plpgsql SECURITY INVOKER SET search_path = public AS $$
DECLARE holiday text; linked_id uuid; previous_location text; country_name text;
BEGIN
 -- A deleted event's foreign key becomes null; do not recreate it during deletion.
 IF TG_OP = 'UPDATE' AND NEW.wear_date IS NOT DISTINCT FROM OLD.wear_date AND NEW.user_id IS NOT DISTINCT FROM OLD.user_id AND NEW.special_event_id IS NULL THEN RETURN NEW; END IF;
 SELECT p.country INTO country_name FROM public.profiles p WHERE p.id = NEW.user_id;
 holiday := public.special_date_name(NEW.wear_date, country_name);
 NEW.special_event_id := NULL;
 IF holiday IS NULL OR NEW.user_id IS NULL THEN RETURN NEW; END IF;
 PERFORM pg_advisory_xact_lock(hashtextextended(NEW.user_id::text || ':' || NEW.wear_date::text, 0));
 SELECT e.id INTO linked_id FROM public.events e
 WHERE e.user_id = NEW.user_id AND e.start_date = NEW.wear_date
 AND (e.special_date_key = holiday OR lower(replace(replace(e.purpose, '’', ''''), 'Christmas Day', 'Christmas')) = lower(replace(holiday, 'Christmas Day', 'Christmas')))
 ORDER BY (e.special_date_key IS NOT NULL) DESC, e.created_at, e.id LIMIT 1;
 IF linked_id IS NULL THEN
  SELECT e.location INTO previous_location FROM public.events e WHERE e.id = NEW.event_id AND e.user_id = NEW.user_id;
  INSERT INTO public.events(user_id, start_date, location, days, purpose, special_date_key)
  VALUES(NEW.user_id, NEW.wear_date, coalesce(previous_location, ''), 1, holiday, holiday)
  ON CONFLICT (user_id, start_date, special_date_key) WHERE special_date_key IS NOT NULL
  DO UPDATE SET special_date_key = EXCLUDED.special_date_key RETURNING id INTO linked_id;
 END IF;
 NEW.special_event_id := linked_id;
 RETURN NEW;
END $$;
CREATE OR REPLACE FUNCTION public.cleanup_empty_special_event() RETURNS trigger LANGUAGE plpgsql SECURITY INVOKER SET search_path = public AS $$
BEGIN
 IF TG_OP = 'UPDATE' AND NEW.special_event_id IS NOT DISTINCT FROM OLD.special_event_id THEN RETURN NULL; END IF;
 IF OLD.special_event_id IS NOT NULL THEN
  DELETE FROM public.events e WHERE e.id = OLD.special_event_id AND e.user_id=OLD.user_id AND e.special_date_key IS NOT NULL
  AND NOT EXISTS (SELECT 1 FROM public.wear_entries w WHERE w.special_event_id=e.id OR w.event_id=e.id);
 END IF;
 RETURN NULL;
END $$;
REVOKE ALL ON FUNCTION public.cleanup_empty_special_event() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.cleanup_empty_special_event() TO authenticated, service_role;
CREATE TRIGGER cleanup_empty_special_event AFTER UPDATE OF wear_date, user_id, special_event_id OR DELETE ON public.wear_entries FOR EACH ROW EXECUTE FUNCTION public.cleanup_empty_special_event();