export const NEW_WEAR_DURATIONS = [1, 0.5, 0.25] as const;
export type NewWearDuration = (typeof NEW_WEAR_DURATIONS)[number];

export interface WearDayEntry {
  id: string;
  watch_id: string;
  days: number;
  brand?: string;
  model?: string;
}

export interface WearDayAdjustment {
  id: string;
  watch_id: string;
  fromDays: number;
  toDays: number;
  brand?: string;
  model?: string;
}

export interface WearDayPlan {
  requestedDays: NewWearDuration;
  otherEntries: WearDayEntry[];
  otherTotal: number;
  adjustments: WearDayAdjustment[];
  totalAfter: number;
  canSave: boolean;
  reason?: string;
}

const toUnits = (days: number) => Math.round(days * 4);
const fromUnits = (units: number) => units / 4;

export const formatWearDuration = (days: number): string => {
  if (days === 1) return "Full Day";
  if (days === 0.75) return "Three-Quarter Day";
  if (days === 0.5) return "Half Day";
  if (days === 0.25) return "Quarter Day";
  return `${days} Day${days === 1 ? "" : "s"}`;
};

export function planWearDay(
  entries: WearDayEntry[],
  selectedWatchId: string,
  requestedDays: NewWearDuration,
): WearDayPlan {
  const otherEntries = entries.filter((entry) => entry.watch_id !== selectedWatchId);
  const otherTotal = otherEntries.reduce((sum, entry) => sum + Number(entry.days || 0), 0);

  if (otherEntries.length === 0) {
    return {
      requestedDays,
      otherEntries,
      otherTotal,
      adjustments: [],
      totalAfter: requestedDays,
      canSave: true,
    };
  }

  if (requestedDays === 1) {
    return {
      requestedDays,
      otherEntries,
      otherTotal,
      adjustments: [],
      totalAfter: otherTotal + 1,
      canSave: false,
      reason: "Choose Half Day or Quarter Day so every watch can share this date.",
    };
  }

  const requestedUnits = toUnits(requestedDays);
  const targetOtherUnits = 4 - requestedUnits;
  const currentOtherUnits = otherEntries.reduce((sum, entry) => sum + toUnits(entry.days), 0);

  if (currentOtherUnits <= targetOtherUnits) {
    return {
      requestedDays,
      otherEntries,
      otherTotal,
      adjustments: [],
      totalAfter: fromUnits(currentOtherUnits + requestedUnits),
      canSave: true,
    };
  }

  // Every existing watch keeps at least a quarter day. If that is impossible,
  // the user must edit the date manually rather than silently deleting history.
  if (otherEntries.length > targetOtherUnits) {
    return {
      requestedDays,
      otherEntries,
      otherTotal,
      adjustments: [],
      totalAfter: otherTotal + requestedDays,
      canSave: false,
      reason: "This date has too many watches to split automatically without removing one.",
    };
  }

  const allocatedUnits = otherEntries.map((entry) => toUnits(entry.days));
  let allocatedTotal = currentOtherUnits;

  // Reduce the largest entries one quarter at a time. This keeps the split
  // balanced and deterministic while preserving every existing watch.
  while (allocatedTotal > targetOtherUnits) {
    let largestIndex = -1;
    let largestValue = 1;

    allocatedUnits.forEach((units, index) => {
      if (units > largestValue) {
        largestValue = units;
        largestIndex = index;
      }
    });

    if (largestIndex === -1) break;
    allocatedUnits[largestIndex] -= 1;
    allocatedTotal -= 1;
  }

  const adjustments = otherEntries.flatMap((entry, index) => {
    const toDays = fromUnits(allocatedUnits[index]);
    if (toDays === entry.days) return [];
    return [{
      id: entry.id,
      watch_id: entry.watch_id,
      fromDays: entry.days,
      toDays,
      brand: entry.brand,
      model: entry.model,
    }];
  });

  return {
    requestedDays,
    otherEntries,
    otherTotal,
    adjustments,
    totalAfter: fromUnits(allocatedTotal + requestedUnits),
    canSave: allocatedTotal === targetOtherUnits,
    reason: allocatedTotal === targetOtherUnits
      ? undefined
      : "This date could not be split automatically. Please edit its existing entries.",
  };
}
