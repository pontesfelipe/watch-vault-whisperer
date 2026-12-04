import { AlertCircle } from "lucide-react";
import { formatWearDuration, type WearDayPlan } from "@/lib/wearDayPlanner";

const entryName = (entry: { brand?: string; model?: string }) =>
  [entry.brand, entry.model].filter(Boolean).join(" ") || "Existing watch";

export function SameDayWearWarning({ plan, loading }: { plan: WearDayPlan; loading: boolean }) {
  if (loading) {
    return <p className="text-xs text-textMuted">Checking this date’s existing wrist checks…</p>;
  }

  if (plan.otherEntries.length === 0) return null;

  return (
    <div role="alert" className="rounded-lg border border-accent/40 bg-accent/10 p-3 space-y-2">
      <div className="flex items-start gap-2">
        <AlertCircle className="h-4 w-4 mt-0.5 shrink-0 text-accent" />
        <div className="space-y-1 text-sm">
          <p className="font-medium text-textMain">Already logged on this date</p>
          <p className="text-textMuted">
            {plan.otherEntries.map((entry) => `${entryName(entry)} (${formatWearDuration(entry.days)})`).join(", ")}
          </p>
        </div>
      </div>

      {!plan.canSave ? (
        <p className="text-sm text-textMain">{plan.reason}</p>
      ) : plan.adjustments.length > 0 ? (
        <p className="text-sm text-textMain">
          Saving as {formatWearDuration(plan.requestedDays)} will update {plan.adjustments.map((adjustment) =>
            `${entryName(adjustment)} to ${formatWearDuration(adjustment.toDays)}`
          ).join(", ")}. The date will total one day.
        </p>
      ) : (
        <p className="text-sm text-textMuted">
          {formatWearDuration(plan.requestedDays)} fits without changing the existing entries. The date will total {plan.totalAfter} day{plan.totalAfter === 1 ? "" : "s"}.
        </p>
      )}
    </div>
  );
}
