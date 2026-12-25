import { describe, expect, it } from "vitest";
import { eventLinks, specialDateName } from "./specialDateEvents";

describe("automatic special-date events", () => {
  it.each([
    ["2026-01-01", "New Year's Day"], ["2026-02-14", "Valentine's Day"],
    ["2026-10-31", "Halloween"], ["2026-12-24", "Christmas Eve"],
    ["2026-12-25", "Christmas Day"], ["2026-12-31", "New Year's Eve"],
  ])("recognizes %s without requiring a manual event", (date, name) => {
    expect(specialDateName(date)).toBe(name);
  });
  it.each([
    ["2026-01-19", "Martin Luther King Jr. Day"], ["2026-02-16", "Presidents' Day"],
    ["2026-05-25", "Memorial Day"], ["2026-06-19", "Juneteenth"],
    ["2026-07-04", "Independence Day"], ["2026-07-03", "Independence Day (Observed)"],
    ["2026-09-07", "Labor Day"], ["2026-10-12", "Columbus Day"],
    ["2026-11-11", "Veterans Day"], ["2026-11-26", "Thanksgiving"],
    ["2027-07-05", "Independence Day (Observed)"], ["2027-11-25", "Thanksgiving"],
  ])("uses US settings for %s", (date, name) => {
    expect(specialDateName(date, "United States")).toBe(name);
  });
  it("does not apply US holidays to another country's settings", () => {
    expect(specialDateName("2026-07-04", "Brazil")).toBeNull();
  });
  it("ignores ordinary and invalid dates", () => {
    expect(specialDateName("2026-07-06", "US")).toBeNull();
    expect(specialDateName("2026-02-30", "US")).toBeNull();
    expect(specialDateName("")).toBeNull();
  });
  it("preserves a personal event alongside the holiday", () => {
    expect(eventLinks({ event_id: "birthday", special_event_id: "valentine" })).toEqual(["birthday", "valentine"]);
  });
  it("counts an existing holiday link only once", () => {
    expect(eventLinks({ event_id: "christmas", special_event_id: "christmas" })).toEqual(["christmas"]);
  });
});