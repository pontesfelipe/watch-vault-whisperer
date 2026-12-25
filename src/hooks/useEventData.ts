import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { eventLinks } from "@/lib/specialDateEvents";

interface EventWatch {
  watchId: string;
  brand: string;
  model: string;
  days: number;
}

interface Event {
  id: string;
  start_date: string;
  location: string;
  days: number;
  purpose: string;
  linkedWatches: EventWatch[];
}

export const useEventData = () => {
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const { user, isAdmin } = useAuth();

  const fetchData = async () => {
    if (!user) {
      setEvents([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      // Fetch events
      const eventRows = [];
      for (let offset = 0; ; ) {
        let query = supabase.from('events').select('*');
        if (!isAdmin) query = query.eq('user_id', user.id);
        const { data, error } = await query.order('start_date', { ascending: false }).order('id').range(offset, offset + 499);
        if (error) throw error;
        if (!data?.length) break;
        eventRows.push(...data);
        offset += data.length;
      }

      // Fetch wear entries with watch info for all events
      const wearData = [];
      if (eventRows.length) {
        for (let offset = 0; ; ) {
          let query = supabase.from('wear_entries')
            .select('event_id, special_event_id, watch_id, days, watches(id, brand, model)')
            .or('event_id.not.is.null,special_event_id.not.is.null');
          if (!isAdmin) query = query.eq('user_id', user.id);
          const { data, error } = await query.order('id').range(offset, offset + 499);
          if (error) throw error;
          if (!data?.length) break;
          wearData.push(...data);
          offset += data.length;
        }
      }

      // Group wear entries by event
      const wearByEvent: Record<string, EventWatch[]> = {};
      wearData?.forEach((entry: any) => {
        if (entry.watches) {
          for (const eventId of eventLinks(entry)) {
            if (!wearByEvent[eventId]) wearByEvent[eventId] = [];
            wearByEvent[eventId].push({
              watchId: entry.watches.id,
              brand: entry.watches.brand,
              model: entry.watches.model,
              days: entry.days,
            });
          }
        }
      });

      // Combine events with their linked watches
      const eventsWithWatches: Event[] = eventRows.map(event => ({
        id: event.id,
        start_date: event.start_date,
        location: event.location,
        days: event.days,
        purpose: event.purpose,
        linkedWatches: wearByEvent[event.id] || [],
      }));

      setEvents(eventsWithWatches);
    } catch (error) {
      console.error("Error fetching event data:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [user, isAdmin]);

  return { events, loading, refetch: fetchData };
};
