ALTER TABLE public.events ADD COLUMN special_date_key text;
CREATE UNIQUE INDEX events_user_special_date_unique ON public.events(user_id, start_date, special_date_key) WHERE special_date_key IS NOT NULL;
ALTER TABLE public.wear_entries ADD COLUMN special_event_id uuid REFERENCES public.events(id) ON DELETE SET NULL;
CREATE INDEX wear_entries_special_event_id_idx ON public.wear_entries(special_event_id);
CREATE OR REPLACE FUNCTION public.special_date_name(_date date) RETURNS text LANGUAGE sql IMMUTABLE SET search_path = public AS $$
 SELECT CASE to_char(_date, 'MM-DD')
 WHEN '01-01' THEN 'New Year''s Day' WHEN '02-14' THEN 'Valentine''s Day'
 WHEN '10-31' THEN 'Halloween' WHEN '12-24' THEN 'Christmas Eve'
 WHEN '12-25' THEN 'Christmas Day' WHEN '12-31' THEN 'New Year''s Eve' END
$$;
REVOKE ALL ON FUNCTION public.special_date_name(date) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.special_date_name(date) TO authenticated, service_role;
CREATE OR REPLACE FUNCTION public.link_wear_special_date() RETURNS trigger LANGUAGE plpgsql SECURITY INVOKER SET search_path = public AS $$
DECLARE holiday text; linked_id uuid; previous_location text;
BEGIN
 holiday := public.special_date_name(NEW.wear_date);
 NEW.special_event_id := NULL;
 IF holiday IS NULL OR NEW.user_id IS NULL THEN RETURN NEW; END IF;
 -- Serialize same-person/date saves, including simultaneous half-day checks.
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
REVOKE ALL ON FUNCTION public.link_wear_special_date() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.link_wear_special_date() TO authenticated, service_role;
CREATE TRIGGER link_wear_special_date BEFORE INSERT OR UPDATE OF wear_date, user_id, special_event_id ON public.wear_entries FOR EACH ROW EXECUTE FUNCTION public.link_wear_special_date();