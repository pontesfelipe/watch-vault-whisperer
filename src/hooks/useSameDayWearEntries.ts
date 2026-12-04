import { useEffect, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { fetchSameDayWearEntries } from "@/lib/wearDayEntries";
import type { WearDayEntry } from "@/lib/wearDayPlanner";

export function useSameDayWearEntries(open: boolean, wearDate: string, watchId?: string) {
  const { user } = useAuth();
  const [entries, setEntries] = useState<WearDayEntry[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let cancelled = false;

    if (!open || !wearDate || !watchId || !user) {
      setEntries([]);
      setLoading(false);
      return () => { cancelled = true; };
    }

    setLoading(true);
    fetchSameDayWearEntries(user.id, wearDate)
      .then((data) => {
        if (!cancelled) setEntries(data);
      })
      .catch((error) => {
        console.error("Error checking same-day wrist checks:", error);
        if (!cancelled) setEntries([]);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => { cancelled = true; };
  }, [open, wearDate, watchId, user]);

  return { entries, loading };
}
