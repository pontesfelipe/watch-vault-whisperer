// Country settings, never the browser timezone, select the holiday calendar.
export function specialDateName(date: string, country = ""): string | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return null;
  const [year, month, day] = date.split("-").map(Number);
  const parsed = new Date(Date.UTC(year, month - 1, day));
  if (parsed.toISOString().slice(0, 10) !== date) return null;
  const named: Record<string, string> = {
    "01-01": "New Year's Day", "02-14": "Valentine's Day", "10-31": "Halloween",
    "12-24": "Christmas Eve", "12-25": "Christmas Day", "12-31": "New Year's Eve",
  };
  if (named[date.slice(5)]) return named[date.slice(5)];
  if (!["us", "usa", "u.s.", "u.s.a.", "united states", "united states of america"].includes(country.trim().toLowerCase())) return null;
  const weekday = parsed.getUTCDay();
  if (weekday === 1) {
    if (month === 1 && day >= 15 && day <= 21) return "Martin Luther King Jr. Day";
    if (month === 2 && day >= 15 && day <= 21) return "Presidents' Day";
    if (month === 5 && day >= 25) return "Memorial Day";
    if (month === 9 && day <= 7) return "Labor Day";
    if (month === 10 && day >= 8 && day <= 14) return "Columbus Day";
  }
  if (month === 11 && weekday === 4 && day >= 22 && day <= 28) return "Thanksgiving";
  const fixed: [number, number, number, string][] = [
    [year, 1, 1, "New Year's Day"], [year, 6, 19, "Juneteenth"],
    [year, 7, 4, "Independence Day"], [year, 11, 11, "Veterans Day"],
    [year, 12, 25, "Christmas Day"], [year + 1, 1, 1, "New Year's Day"],
  ];
  for (const [y, m, d, name] of fixed) {
    if (name === "Juneteenth" && year < 2021) continue;
    const actual = new Date(Date.UTC(y, m - 1, d));
    if (actual.getTime() === parsed.getTime()) return name;
    const shift = actual.getUTCDay() === 6 ? -1 : actual.getUTCDay() === 0 ? 1 : 0;
    if (shift && actual.getTime() + shift * 86400000 === parsed.getTime()) return `${name} (Observed)`;
  }
  return null;
}

export function eventLinks(entry: { event_id?: string | null; special_event_id?: string | null }): string[] {
  return [...new Set([entry.event_id, entry.special_event_id].filter((id): id is string => Boolean(id)))];
}