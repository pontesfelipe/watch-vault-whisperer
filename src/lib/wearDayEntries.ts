import { supabase } from "@/integrations/supabase/client";
import type { WearDayAdjustment, WearDayEntry } from "@/lib/wearDayPlanner";

export async function fetchSameDayWearEntries(userId: string, wearDate: string): Promise<WearDayEntry[]> {
  const { data: entries, error } = await supabase
    .from("wear_entries")
    .select("id, watch_id, days")
    .eq("user_id", userId)
    .eq("wear_date", wearDate);

  if (error) throw error;
  if (!entries?.length) return [];

  const watchIds = [...new Set(entries.map((entry) => entry.watch_id))];
  const { data: watches, error: watchesError } = await supabase
    .from("watches")
    .select("id, brand, model")
    .in("id", watchIds);

  if (watchesError) throw watchesError;
  const watchNames = new Map((watches ?? []).map((watch) => [watch.id, watch]));

  return entries.map((entry) => ({
    ...entry,
    days: Number(entry.days),
    brand: watchNames.get(entry.watch_id)?.brand,
    model: watchNames.get(entry.watch_id)?.model,
  }));
}

async function restoreAdjustments(adjustments: WearDayAdjustment[], userId: string) {
  for (const adjustment of [...adjustments].reverse()) {
    await supabase
      .from("wear_entries")
      .update({ days: adjustment.fromDays })
      .eq("id", adjustment.id)
      .eq("user_id", userId);
  }
}

export async function applyWearDayAdjustments(adjustments: WearDayAdjustment[], userId: string) {
  if (adjustments.length === 0) return;

  try {
    for (const adjustment of adjustments) {
      const { data, error } = await supabase
        .from("wear_entries")
        .update({ days: adjustment.toDays })
        .eq("id", adjustment.id)
        .eq("user_id", userId)
        .select("id")
        .maybeSingle();

      if (error) throw error;
      if (!data) throw new Error("An existing wrist check could not be updated.");
    }
  } catch (error) {
    await restoreAdjustments(adjustments, userId);
    throw error;
  }
}

export async function rollbackWearDayAdjustments(adjustments: WearDayAdjustment[], userId: string) {
  await restoreAdjustments(adjustments, userId);
}
