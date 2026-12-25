CREATE OR REPLACE FUNCTION public.special_date_name(_date date, _country text) RETURNS text LANGUAGE plpgsql IMMUTABLE SET search_path = public AS $$
DECLARE base_name text; month_num integer := extract(month FROM _date); day_num integer := extract(day FROM _date); weekday integer := extract(dow FROM _date); yr integer := extract(year FROM _date); fixed_date date; fixed_name text; observed_date date;
BEGIN
 base_name := public.special_date_name(_date);
 IF base_name IS NOT NULL THEN RETURN base_name; END IF;
 IF lower(trim(coalesce(_country, ''))) NOT IN ('us','usa','u.s.','u.s.a.','united states','united states of america') THEN RETURN NULL; END IF;
 -- US federal calendar: https://www.opm.gov/policy-data-oversight/pay-leave/federal-holidays
 IF weekday = 1 THEN
  IF month_num = 1 AND day_num BETWEEN 15 AND 21 THEN RETURN 'Martin Luther King Jr. Day'; END IF;
  IF month_num = 2 AND day_num BETWEEN 15 AND 21 THEN RETURN 'Presidents'' Day'; END IF;
  IF month_num = 5 AND day_num >= 25 THEN RETURN 'Memorial Day'; END IF;
  IF month_num = 9 AND day_num <= 7 THEN RETURN 'Labor Day'; END IF;
  IF month_num = 10 AND day_num BETWEEN 8 AND 14 THEN RETURN 'Columbus Day'; END IF;
 END IF;
 IF month_num = 11 AND weekday = 4 AND day_num BETWEEN 22 AND 28 THEN RETURN 'Thanksgiving'; END IF;
 FOR fixed_date, fixed_name IN
 SELECT d, n FROM (VALUES
 (make_date(yr,1,1), 'New Year''s Day'),
 (make_date(yr,6,19), 'Juneteenth'),
 (make_date(yr,7,4), 'Independence Day'),
 (make_date(yr,11,11), 'Veterans Day'),
 (make_date(yr,12,25), 'Christmas Day'),
 (make_date(yr+1,1,1), 'New Year''s Day')) AS dates(d,n)
 LOOP
  IF fixed_name = 'Juneteenth' AND yr < 2021 THEN CONTINUE; END IF;
  IF _date = fixed_date THEN RETURN fixed_name; END IF;
  observed_date := fixed_date + CASE extract(dow FROM fixed_date) WHEN 6 THEN -1 WHEN 0 THEN 1 ELSE 0 END;
  IF _date = observed_date AND observed_date <> fixed_date THEN RETURN fixed_name || ' (Observed)'; END IF;
 END LOOP;
 RETURN NULL;
END $$;
REVOKE ALL ON FUNCTION public.special_date_name(date,text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.special_date_name(date,text) TO authenticated, service_role;
CREATE OR REPLACE FUNCTION public.link_wear_special_date() RETURNS trigger LANGUAGE plpgsql SECURITY INVOKER SET search_path = public AS $$
DECLARE holiday text; linked_id uuid; previous_location text; country_name text;
BEGIN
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