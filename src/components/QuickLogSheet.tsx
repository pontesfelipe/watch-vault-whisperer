import { useEffect, useMemo, useState } from "react";
import { Drawer, DrawerContent, DrawerHeader, DrawerTitle } from "@/components/ui/drawer";
import { Button } from "@/components/ui/button";
import { Check, Loader2, Watch } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";
import { WearTagSelector } from "@/components/WearTagSelector";
import { syncWearEntryTags } from "@/utils/wearEntryTags";
import { formatWearDuration, NEW_WEAR_DURATIONS, planWearDay, type NewWearDuration } from "@/lib/wearDayPlanner";
import { applyWearDayAdjustments, fetchSameDayWearEntries, rollbackWearDayAdjustments } from "@/lib/wearDayEntries";
import { useSameDayWearEntries } from "@/hooks/useSameDayWearEntries";
import { SameDayWearWarning } from "@/components/SameDayWearWarning";
import { SpecialDateWearNotice } from "@/components/SpecialDateWearNotice";

interface QuickLogSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  watch: { id: string; brand: string; model: string; ai_image_url?: string } | null;
  onSuccess: () => void;
}

export function QuickLogSheet({ open, onOpenChange, watch, onSuccess }: QuickLogSheetProps) {
  const [loading, setLoading] = useState(false);
  const [selectedTagIds, setSelectedTagIds] = useState<string[]>([]);
  const [duration, setDuration] = useState<NewWearDuration>(1);
  const { user } = useAuth();
  const { toast } = useToast();
  const today = format(new Date(), "yyyy-MM-dd");
  const { entries: sameDayEntries, loading: sameDayLoading } = useSameDayWearEntries(open, today, watch?.id);
  const dayPlan = useMemo(
    () => planWearDay(sameDayEntries, watch?.id ?? "", duration),
    [sameDayEntries, watch?.id, duration],
  );

  useEffect(() => {
    if (open) setDuration(1);
  }, [open, watch?.id]);

  const handleLogToday = async () => {
    if (!watch || !user) return;
    setLoading(true);

    try {
      const freshSameDayEntries = await fetchSameDayWearEntries(user.id, today);
      const existing = freshSameDayEntries.find((entry) => entry.watch_id === watch.id);

      if (existing) {
        if (selectedTagIds.length > 0) {
          await syncWearEntryTags(existing.id, selectedTagIds);
        }
        toast({ title: "Already logged", description: `${watch.brand} ${watch.model} is already logged for today.` });
        onOpenChange(false);
        return;
      }

      const freshDayPlan = planWearDay(freshSameDayEntries, watch.id, duration);
      if (!freshDayPlan.canSave) {
        toast({ title: "Choose a partial day", description: freshDayPlan.reason, variant: "destructive" });
        return;
      }

      await applyWearDayAdjustments(freshDayPlan.adjustments, user.id);

      const { data: inserted, error } = await supabase.from("wear_entries").insert({
        watch_id: watch.id,
        wear_date: today,
        days: duration,
        user_id: user.id,
      }).select("id").single();

      if (error) {
        await rollbackWearDayAdjustments(freshDayPlan.adjustments, user.id);
        throw error;
      }

      if (inserted?.id && selectedTagIds.length > 0) {
        await syncWearEntryTags(inserted.id, selectedTagIds);
      }

      const adjustmentSummary = freshDayPlan.adjustments.map((adjustment) =>
        `${[adjustment.brand, adjustment.model].filter(Boolean).join(" ") || "Existing watch"} changed to ${formatWearDuration(adjustment.toDays)}`
      ).join(", ");

      toast({
        title: freshDayPlan.adjustments.length > 0 ? "Same-day entries updated" : "Wrist check logged!",
        description: `${watch.brand} ${watch.model} — ${formatWearDuration(duration)}.${adjustmentSummary ? ` ${adjustmentSummary}.` : ""}`,
      });
      setSelectedTagIds([]);
      onSuccess();
      onOpenChange(false);
    } catch {
      toast({ title: "Error", description: "Failed to log wear entry", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  if (!watch) return null;

  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent className="px-4 pb-8">
        <DrawerHeader className="text-center pb-2">
          <DrawerTitle className="text-lg">Quick Log</DrawerTitle>
        </DrawerHeader>

        <div className="flex flex-col items-center gap-4">
          <div className="h-20 w-20 rounded-2xl bg-surfaceMuted overflow-hidden">
            {watch.ai_image_url ? (
              <img src={watch.ai_image_url} alt={`${watch.brand} ${watch.model}`} className="h-full w-full object-cover" />
            ) : (
              <div className="h-full w-full flex items-center justify-center">
                <Watch className="h-8 w-8 text-textMuted" />
              </div>
            )}
          </div>

          <div className="text-center">
            <p className="font-semibold text-textMain">{watch.brand}</p>
            <p className="text-sm text-textMuted">{watch.model}</p>
          </div>

          <p className="text-sm text-textMuted">
            {format(new Date(), "EEEE, MMMM d")}
          </p>
          <SpecialDateWearNotice date={today} />

          <div className="w-full space-y-2 text-left">
            <p className="text-sm font-medium text-textMain">Wear Duration</p>
            <div className="flex gap-3 flex-wrap">
              {NEW_WEAR_DURATIONS.map((option) => (
                <label key={option} className="flex items-center gap-2 cursor-pointer min-h-[44px]">
                  <input
                    type="radio"
                    name="quickLogDuration"
                    value={option}
                    checked={duration === option}
                    onChange={() => setDuration(option)}
                    className="w-4 h-4"
                  />
                  <span className="text-sm">{formatWearDuration(option)}</span>
                </label>
              ))}
            </div>
            <SameDayWearWarning plan={dayPlan} loading={sameDayLoading} />
          </div>

          <div className="w-full">
            <WearTagSelector
              selectedTagIds={selectedTagIds}
              onChange={setSelectedTagIds}
            />
          </div>

          <Button
            onClick={handleLogToday}
            disabled={loading || !dayPlan.canSave}
            className="w-full h-14 rounded-2xl text-base font-semibold gap-2"
            size="lg"
          >
            {loading ? (
              <Loader2 className="h-5 w-5 animate-spin" />
            ) : (
              <Check className="h-5 w-5" />
            )}
            Log Today
          </Button>
        </div>
      </DrawerContent>
    </Drawer>
  );
}
