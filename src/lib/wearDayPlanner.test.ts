import { describe, expect, it } from "vitest";
import { planWearDay, type WearDayEntry } from "./wearDayPlanner";

const entry = (id: string, days: number, watchId = id): WearDayEntry => ({
  id,
  watch_id: watchId,
  days,
});

describe("same-day wear planning", () => {
  it("splits a full-day watch evenly when adding a half-day watch", () => {
    const plan = planWearDay([entry("existing", 1)], "new", 0.5);
    expect(plan.canSave).toBe(true);
    expect(plan.adjustments).toMatchObject([{ id: "existing", fromDays: 1, toDays: 0.5 }]);
    expect(plan.totalAfter).toBe(1);
  });

  it("leaves three quarters for a full-day watch when adding a quarter-day watch", () => {
    const plan = planWearDay([entry("existing", 1)], "new", 0.25);
    expect(plan.canSave).toBe(true);
    expect(plan.adjustments).toMatchObject([{ id: "existing", fromDays: 1, toDays: 0.75 }]);
    expect(plan.totalAfter).toBe(1);
  });

  it("does not change an existing half day when a quarter day already fits", () => {
    const plan = planWearDay([entry("existing", 0.5)], "new", 0.25);
    expect(plan.adjustments).toEqual([]);
    expect(plan.totalAfter).toBe(0.75);
  });

  it("requires a partial duration when another watch is already logged", () => {
    const plan = planWearDay([entry("existing", 0.25)], "new", 1);
    expect(plan.canSave).toBe(false);
    expect(plan.adjustments).toEqual([]);
  });

  it("rebalances multiple existing watches without exceeding one day", () => {
    const plan = planWearDay([entry("first", 0.5), entry("second", 0.5)], "new", 0.25);
    expect(plan.canSave).toBe(true);
    expect(plan.adjustments).toHaveLength(1);
    expect(plan.totalAfter).toBe(1);
  });

  it("refuses a split that would require removing an existing watch", () => {
    const plan = planWearDay([
      entry("first", 0.25),
      entry("second", 0.25),
      entry("third", 0.25),
    ], "new", 0.5);
    expect(plan.canSave).toBe(false);
    expect(plan.adjustments).toEqual([]);
  });

  it("excludes the selected watch's existing entry from the other-watch total", () => {
    const plan = planWearDay([
      entry("selected-entry", 1, "selected"),
      entry("other-entry", 0.5, "other"),
    ], "selected", 0.25);
    expect(plan.otherTotal).toBe(0.5);
    expect(plan.adjustments).toEqual([]);
    expect(plan.totalAfter).toBe(0.75);
  });

  it("allows a full day when no other watch is logged", () => {
    const plan = planWearDay([], "new", 1);
    expect(plan.canSave).toBe(true);
    expect(plan.totalAfter).toBe(1);
  });
});
