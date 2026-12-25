import { useEffect, useMemo, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Calendar, Plus, Dumbbell, Check } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { z } from "zod";
import { useAuth } from "@/contexts/AuthContext";
import { useCollection } from "@/contexts/CollectionContext";
import { CollectionType, getCollectionConfig, isWatchCollection } from "@/types/collection";
import { ResponsiveDialog } from "@/components/ResponsiveDialog";
import { WearTagSelector } from "@/components/WearTagSelector";
import { syncWearEntryTags } from "@/utils/wearEntryTags";
import { format, parseISO, subDays } from "date-fns";
import { tripEventPrefill } from "@/lib/tripEventPrefill";
import { formatWearDuration, NEW_WEAR_DURATIONS, planWearDay, type NewWearDuration } from "@/lib/wearDayPlanner";
import { applyWearDayAdjustments, fetchSameDayWearEntries, rollbackWearDayAdjustments } from "@/lib/wearDayEntries";
import { useSameDayWearEntries } from "@/hooks/useSameDayWearEntries";
import { SameDayWearWarning } from "@/components/SameDayWearWarning";
import { SpecialDateWearNotice } from "@/components/SpecialDateWearNotice";

const wearSchema = z.object({
  watchId: z.string().uuid(),
  wearDate: z.string().min(1, "Date is required"),
  duration: z.enum(["1", "0.5", "0.25"]),
});

interface QuickAddWearDialogProps {
  watches: Array<{ id: string; brand: string; model: string }>;
  onSuccess: () => void;
  collectionType?: CollectionType;
  externalOpen?: boolean;
  onExternalOpenChange?: (open: boolean) => void;
}

const getTodayDate = () => {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, '0');
  const day = String(today.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

export const QuickAddWearDialog = ({ watches, onSuccess, collectionType: propType, externalOpen, onExternalOpenChange }: QuickAddWearDialogProps) => {
  const [internalOpen, setInternalOpen] = useState(false);
  const open = externalOpen !== undefined ? externalOpen : internalOpen;
  const setOpen = onExternalOpenChange || setInternalOpen;
  const [loading, setLoading] = useState(false);
  const [selectedWatchId, setSelectedWatchId] = useState("");
  const [isTrip, setIsTrip] = useState(false);
  const [isEvent, setIsEvent] = useState(false);
  const [isWaterActivity, setIsWaterActivity] = useState(false);
  const [isSport, setIsSport] = useState(false);
  const [wearDate, setWearDate] = useState(getTodayDate);
  const [tripLocation, setTripLocation] = useState("");
  const [tripPurpose, setTripPurpose] = useState("Business");
  const [tripNotes, setTripNotes] = useState("");
  const [eventLocation, setEventLocation] = useState("");
  const [eventPurpose, setEventPurpose] = useState("");
  const tripEditVersion = useRef(0);
  const [sportLocation, setSportLocation] = useState("");
  const [selectedTagIds, setSelectedTagIds] = useState<string[]>([]);
  const { toast } = useToast();
  const { user } = useAuth();
  const { currentCollectionType } = useCollection();
  
  const collectionType = propType || currentCollectionType || 'watches';
  const config = getCollectionConfig(collectionType);
  const isWatch = isWatchCollection(collectionType);
  const [duration, setDuration] = useState<NewWearDuration>(1);
  const { entries: sameDayEntries, loading: sameDayLoading } = useSameDayWearEntries(open, wearDate, selectedWatchId);
  const dayPlan = useMemo(
    () => planWearDay(sameDayEntries, selectedWatchId, duration),
    [sameDayEntries, selectedWatchId, duration],
  );

  useEffect(() => {
    if (!open) return;

    tripEditVersion.current++;
    setWearDate(getTodayDate());
    setDuration(1);
    setTripLocation("");
    setTripPurpose("Business");
    setTripNotes("");
    setEventLocation("");
    setEventPurpose("");
  }, [open]);

  useEffect(() => {
    const prefillTripFromPreviousDay = async () => {
      if (!open || !isTrip || !wearDate || !user || tripLocation || tripNotes) return;
      const editVersion = tripEditVersion.current;

      try {
        const previousDate = format(subDays(parseISO(wearDate), 1), 'yyyy-MM-dd');

        const { data: previousTrip } = await supabase
          .from('trips')
          .select('location, purpose, notes')
          .eq('user_id', user.id)
          .eq('start_date', previousDate)
          .maybeSingle();

        if (previousTrip && editVersion === tripEditVersion.current) {
          setTripLocation(previousTrip.location || "");
          setTripPurpose(previousTrip.purpose || "Business");
          setTripNotes(previousTrip.notes || "");
          toast({
            title: "Trip details pre-filled",
            description: "Copied from yesterday's trip.",
          });
        }
      } catch (error) {
        console.error("Error pre-filling trip from previous day:", error);
      }
    };

    prefillTripFromPreviousDay();
  }, [open, isTrip, wearDate, user]);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);

    const formData = new FormData(e.currentTarget);
    
    try {
      const data = wearSchema.parse({
        watchId: selectedWatchId,
        wearDate: formData.get("wearDate"),
        duration: formData.get("duration") as "1" | "0.5" | "0.25",
      });

      const days = parseFloat(data.duration);
      
      // Fix timezone issue: ensure the date is stored as-is without timezone conversion
      const dateObj = new Date(data.wearDate + 'T00:00:00');
      const year = dateObj.getFullYear();
      const month = String(dateObj.getMonth() + 1).padStart(2, '0');
      const day = String(dateObj.getDate()).padStart(2, '0');
      const formattedDate = `${year}-${month}-${day}`;

      if (!user) throw new Error("You must be signed in to log a wrist check.");
      const freshSameDayEntries = await fetchSameDayWearEntries(user.id, formattedDate);
      const freshDayPlan = planWearDay(freshSameDayEntries, data.watchId, days as NewWearDuration);

      if (!freshDayPlan.canSave) {
        toast({
          title: "Choose a partial day",
          description: freshDayPlan.reason,
          variant: "destructive",
        });
        return;
      }

      let tripId = null;
      let eventId = null;
      let waterUsageId = null;
      let sportId = null;

      // Create trip if checkbox is checked
      if (isTrip) {
        const tripLocationValue = tripLocation.trim();

        if (tripLocationValue && tripPurpose) {
          const { data: tripData, error: tripError } = await supabase
            .from("trips")
            .insert({
              location: tripLocationValue,
              purpose: tripPurpose,
              start_date: formattedDate,
              days: days,
              notes: tripNotes || null,
              user_id: user?.id,
            })
            .select()
            .single();

          if (tripError) throw tripError;
          tripId = tripData.id;
        }
      }

      // Create event if checkbox is checked
      if (isEvent) {
        const eventLocation = formData.get("eventLocation") as string;
        const eventPurpose = formData.get("eventPurpose") as string;

        if (eventLocation && eventPurpose) {
          const { data: eventData, error: eventError } = await supabase
            .from("events")
            .insert({
              location: eventLocation,
              purpose: eventPurpose,
              start_date: formattedDate,
              days: days,
              user_id: user?.id,
            })
            .select()
            .single();

          if (eventError) throw eventError;
          eventId = eventData.id;
        }
      }

      // Create water usage if checkbox is checked
      if (isWaterActivity) {
        const waterActivityType = formData.get("waterActivityType") as string;
        const depthMeters = formData.get("depthMeters") as string;
        const durationMinutes = formData.get("durationMinutes") as string;
        const waterNotes = formData.get("waterNotes") as string;

        if (waterActivityType) {
          const { data: waterData, error: waterError } = await supabase
            .from("water_usage")
            .insert({
              watch_id: data.watchId,
              activity_type: waterActivityType,
              activity_date: formattedDate,
              depth_meters: depthMeters ? parseFloat(depthMeters) : null,
              duration_minutes: durationMinutes ? parseFloat(durationMinutes) : null,
              notes: waterNotes || null,
              user_id: user?.id,
            })
            .select()
            .single();

          if (waterError) throw waterError;
          waterUsageId = waterData.id;
        }
      }

      // Create sport if checkbox is checked
      if (isSport) {
        const sportType = formData.get("sportType") as string;
        const sportDuration = formData.get("sportDuration") as string;
        const sportNotes = formData.get("sportNotes") as string;

        if (sportType) {
          const { data: sportData, error: sportError } = await (supabase.from("sports" as any) as any)
            .insert({
              activity_date: formattedDate,
              sport_type: sportType,
              location: sportLocation || null,
              duration_minutes: sportDuration ? parseInt(sportDuration) : null,
              notes: sportNotes || null,
              user_id: user?.id,
            })
            .select()
            .single();

          if (sportError) throw sportError;
          sportId = sportData.id;
        }
      }
      
      const existing = freshSameDayEntries.find((entry) => entry.watch_id === data.watchId);

      await applyWearDayAdjustments(freshDayPlan.adjustments, user.id);

      let error;
      let savedEntryId: string | null = null;
      if (existing) {
        // Update existing entry
        const result = await supabase
          .from("wear_entries")
          .update({
            days: days,
            trip_id: tripId,
            event_id: eventId,
            water_usage_id: waterUsageId,
            sport_id: sportId,
          } as any)
          .eq("id", existing.id)
          .select("id")
          .single();
        error = result.error;
        savedEntryId = (result.data as any)?.id ?? existing.id;
      } else {
        // Insert new entry
        const result = await supabase.from("wear_entries").insert({
          watch_id: data.watchId,
          wear_date: formattedDate,
          days: days,
          trip_id: tripId,
          event_id: eventId,
          water_usage_id: waterUsageId,
          sport_id: sportId,
          user_id: user?.id,
        } as any).select("id").single();
        error = result.error;
        savedEntryId = (result.data as any)?.id ?? null;
      }

      if (error) {
        await rollbackWearDayAdjustments(freshDayPlan.adjustments, user.id);
        throw error;
      }

      if (savedEntryId) {
        await syncWearEntryTags(savedEntryId, selectedTagIds);
      }

      const adjustmentSummary = freshDayPlan.adjustments.map((adjustment) =>
        `${[adjustment.brand, adjustment.model].filter(Boolean).join(" ") || "Existing watch"} changed to ${formatWearDuration(adjustment.toDays)}`
      ).join(", ");

      toast({
        title: freshDayPlan.adjustments.length > 0 ? "Same-day entries updated" : "Success",
        description: `${existing ? "Wear entry updated" : "Wear entry added"} as ${formatWearDuration(days)}.${adjustmentSummary ? ` ${adjustmentSummary}.` : ""}`,
      });

      setOpen(false);
      setSelectedWatchId("");
      setIsTrip(false);
      setIsEvent(false);
      setIsWaterActivity(false);
      setIsSport(false);
      setTripLocation("");
      setTripPurpose("Business");
      setTripNotes("");
      setEventLocation("");
      setEventPurpose("");
      setSportLocation("");
      setSelectedTagIds([]);
      onSuccess();
      (e.target as HTMLFormElement).reset();
    } catch (error) {
      if (error instanceof z.ZodError) {
        toast({
          title: "Validation Error",
          description: error.errors[0].message,
          variant: "destructive",
        });
      } else {
        toast({
          title: "Error",
          description: "Failed to add wear entry",
          variant: "destructive",
        });
      }
    } finally {
      setLoading(false);
    }
  };

  const sortedWatches = [...watches].sort((a, b) => {
    const brandCompare = a.brand.localeCompare(b.brand);
    if (brandCompare !== 0) return brandCompare;
    return a.model.localeCompare(b.model);
  });

  const triggerButton = (
    <Button className="gap-2">
      <Plus className="w-4 h-4" />
      Log {config.usageNoun.charAt(0).toUpperCase() + config.usageNoun.slice(1)}
    </Button>
  );

  const usageLabel = config.usageNoun.charAt(0).toUpperCase() + config.usageNoun.slice(1);

  return (
    <ResponsiveDialog
      open={open}
      onOpenChange={setOpen}
      title={`Quick Add ${usageLabel} Entry`}
      trigger={triggerButton}
    >
        <form onSubmit={handleSubmit} className="space-y-4" data-vaul-no-drag>
          <div className="space-y-2">
            <Label htmlFor="watch">Select {config.singularLabel}</Label>
            <div data-vaul-no-drag className="max-h-[200px] overflow-y-auto overscroll-contain border rounded-lg touch-pan-y">
              <div className="flex flex-col">
                {sortedWatches.map((watch) => (
                  <button
                    key={watch.id}
                    type="button"
                    data-vaul-no-drag
                    onClick={() => setSelectedWatchId(watch.id)}
                    className={`flex items-center justify-between px-4 py-3 min-h-[44px] text-sm text-left transition-colors ${
                      selectedWatchId === watch.id
                        ? "bg-primary/10 text-primary font-medium"
                        : "text-foreground hover:bg-muted"
                    }`}
                  >
                    <span>{watch.brand} - {watch.model}</span>
                    {selectedWatchId === watch.id && <Check className="h-4 w-4 text-primary flex-shrink-0" />}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="wearDate">Date</Label>
            <Input
              id="wearDate"
              name="wearDate"
              type="date"
              required
              max={getTodayDate()}
              value={wearDate}
              onChange={(e) => setWearDate(e.target.value)}
              className="bg-background border-border"
            />
            <SpecialDateWearNotice date={wearDate} />
          </div>

          <div className="space-y-2">
            <Label>{config.usageNoun.charAt(0).toUpperCase() + config.usageNoun.slice(1)} Duration</Label>
            <div className="flex gap-4 flex-wrap">
              {NEW_WEAR_DURATIONS.map((option) => (
                <label key={option} className="flex items-center gap-2 cursor-pointer min-h-[44px]">
                  <input
                    type="radio"
                    name="duration"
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

          <div className="border-t pt-4">
            <WearTagSelector
              selectedTagIds={selectedTagIds}
              onChange={setSelectedTagIds}
            />
          </div>

          <div className="space-y-4 border-t pt-4">
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="isTrip"
                checked={isTrip}
                onChange={(e) => setIsTrip(e.target.checked)}
                className="w-4 h-4"
              />
              <Label htmlFor="isTrip" className="cursor-pointer">Link to Trip</Label>
            </div>

            {isTrip && (
              <div className="space-y-2 pl-6">
                <div className="space-y-2">
                  <Label htmlFor="tripLocation">Location</Label>
                  <Input
                    id="tripLocation"
                    name="tripLocation"
                    value={tripLocation}
                    onChange={(e) => {
                      tripEditVersion.current++;
                      setTripLocation(e.target.value);
                    }}
                    placeholder="e.g., Tokyo, Japan"
                    className="bg-background border-border"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="tripPurpose">Purpose</Label>
                  <Select name="tripPurpose" value={tripPurpose} onValueChange={(value) => {
                    tripEditVersion.current++;
                    setTripPurpose(value);
                  }}>
                    <SelectTrigger className="bg-background border-border">
                      <SelectValue placeholder="Select purpose" />
                    </SelectTrigger>
                    <SelectContent className="bg-popover border-border">
                      <SelectItem value="Business">Business</SelectItem>
                      <SelectItem value="Vacation">Vacation</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="tripNotes">Notes (Optional)</Label>
                  <Textarea
                    id="tripNotes"
                    value={tripNotes}
                    onChange={(e) => {
                      tripEditVersion.current++;
                      setTripNotes(e.target.value);
                    }}
                    placeholder="Add any notes about this trip..."
                    className="bg-background border-border resize-none"
                    rows={3}
                  />
                </div>
              </div>
            )}

            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="isEvent"
                checked={isEvent}
                onChange={(e) => {
                  const enabled = e.target.checked;
                  if (enabled && isTrip) {
                    const prefilled = tripEventPrefill(
                      { location: tripLocation, notes: tripNotes },
                      { location: eventLocation, purpose: eventPurpose },
                    );
                    setEventLocation(prefilled.location);
                    setEventPurpose(prefilled.purpose);
                  }
                  setIsEvent(enabled);
                }}
                className="w-4 h-4"
              />
              <Label htmlFor="isEvent" className="cursor-pointer">Link to Event</Label>
            </div>

            {isEvent && (
              <div className="space-y-2 pl-6">
                <div className="space-y-2">
                  <Label htmlFor="eventLocation">Location</Label>
                  <Input
                    id="eventLocation"
                    name="eventLocation"
                    value={eventLocation}
                    onChange={(e) => setEventLocation(e.target.value)}
                    placeholder="e.g., Conference Center"
                    className="bg-background border-border"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="eventPurpose">Purpose</Label>
                  <Input
                    id="eventPurpose"
                    name="eventPurpose"
                    value={eventPurpose}
                    onChange={(e) => setEventPurpose(e.target.value)}
                    placeholder="e.g., Wedding, Conference"
                    className="bg-background border-border"
                  />
                </div>
              </div>
            )}

            {/* Water Activity - Only show for watches */}
            {isWatch && (
              <>
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="isWaterActivity"
                    checked={isWaterActivity}
                    onChange={(e) => setIsWaterActivity(e.target.checked)}
                    className="w-4 h-4"
                  />
                  <Label htmlFor="isWaterActivity" className="cursor-pointer">Link to Water Activity</Label>
                </div>

                {isWaterActivity && (
                  <div className="space-y-2 pl-6">
                    <div className="space-y-2">
                      <Label htmlFor="waterActivityType">Activity Type</Label>
                      <Select name="waterActivityType" defaultValue="Pool">
                        <SelectTrigger className="bg-background border-border">
                          <SelectValue placeholder="Select activity" />
                        </SelectTrigger>
                        <SelectContent className="bg-popover border-border z-50">
                          <SelectItem value="Pool">Pool</SelectItem>
                          <SelectItem value="Lake">Lake</SelectItem>
                          <SelectItem value="Beach">Beach</SelectItem>
                          <SelectItem value="Hot Tub">Hot Tub</SelectItem>
                          <SelectItem value="Diving">Diving</SelectItem>
                          <SelectItem value="Water Sports">Water Sports</SelectItem>
                          <SelectItem value="Snorkeling">Snorkeling</SelectItem>
                          <SelectItem value="Other">Other</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div className="space-y-2">
                        <Label htmlFor="depthMeters">Depth (meters)</Label>
                        <Input
                          id="depthMeters"
                          name="depthMeters"
                          type="number"
                          step="0.1"
                          placeholder="e.g., 10"
                          className="bg-background border-border"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="durationMinutes">Duration (min)</Label>
                        <Input
                          id="durationMinutes"
                          name="durationMinutes"
                          type="number"
                          placeholder="e.g., 45"
                          className="bg-background border-border"
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="waterNotes">Notes</Label>
                      <Input
                        id="waterNotes"
                        name="waterNotes"
                        placeholder="Additional details..."
                        className="bg-background border-border"
                      />
                    </div>
                  </div>
                )}
              </>
            )}

            {/* Sport Activity */}
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="isSport"
                checked={isSport}
                onChange={(e) => setIsSport(e.target.checked)}
                className="w-4 h-4"
              />
              <Label htmlFor="isSport" className="cursor-pointer flex items-center gap-2">
                <Dumbbell className="w-4 h-4" />
                Link to Sport Activity
              </Label>
            </div>

            {isSport && (
              <div className="space-y-2 pl-6">
                <div className="space-y-2">
                  <Label htmlFor="sportType">Sport Type</Label>
                  <Select name="sportType" defaultValue="Running">
                    <SelectTrigger className="bg-background border-border">
                      <SelectValue placeholder="Select sport" />
                    </SelectTrigger>
                    <SelectContent className="bg-popover border-border z-50">
                      <SelectItem value="Running">Running</SelectItem>
                      <SelectItem value="Cycling">Cycling</SelectItem>
                      <SelectItem value="Hiking">Hiking</SelectItem>
                      <SelectItem value="Golf">Golf</SelectItem>
                      <SelectItem value="Tennis">Tennis</SelectItem>
                      <SelectItem value="Basketball">Basketball</SelectItem>
                      <SelectItem value="Soccer">Soccer</SelectItem>
                      <SelectItem value="Gym">Gym</SelectItem>
                      <SelectItem value="Yoga">Yoga</SelectItem>
                      <SelectItem value="CrossFit">CrossFit</SelectItem>
                      <SelectItem value="Skiing">Skiing</SelectItem>
                      <SelectItem value="Snowboarding">Snowboarding</SelectItem>
                      <SelectItem value="Surfing">Surfing</SelectItem>
                      <SelectItem value="Climbing">Climbing</SelectItem>
                      <SelectItem value="Other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="sportLocation">Location (Optional)</Label>
                  <Input
                    id="sportLocation"
                    value={sportLocation}
                    onChange={(e) => setSportLocation(e.target.value)}
                    placeholder="e.g., Central Park, Local Gym"
                    className="bg-background border-border"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="sportDuration">Duration (minutes)</Label>
                  <Input
                    id="sportDuration"
                    name="sportDuration"
                    type="number"
                    min="1"
                    placeholder="e.g., 60"
                    className="bg-background border-border"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="sportNotes">Notes (Optional)</Label>
                  <Input
                    id="sportNotes"
                    name="sportNotes"
                    placeholder="Additional details..."
                    className="bg-background border-border"
                  />
                </div>
              </div>
            )}
          </div>

          <div className="flex gap-2">
            <Button type="submit" disabled={loading || !selectedWatchId || !dayPlan.canSave} className="flex-1">
              {loading ? "Adding..." : "Add Entry"}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
              className="flex-1"
            >
              Cancel
            </Button>
          </div>
        </form>
    </ResponsiveDialog>
  );
};
