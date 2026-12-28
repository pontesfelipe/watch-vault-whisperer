// Turns a collector's earlier "Not my watch" corrections into prompt context.
// Everything here is user-supplied text, so it is cleaned and length-limited
// and presented to the model as records, never as instructions.

export const ASPECT_LABELS: Record<string, string> = {
  brand: "brand",
  model: "model line",
  dial_color: "dial color",
  case_material: "case material",
  bezel_type: "bezel",
  strap_type: "bracelet/strap",
  case_size: "case size",
};

export function clean(value: unknown, max = 120): string {
  if (typeof value !== "string") return "";
  return value
    .replace(/[\u0000-\u001f\u007f`<>{}\[\]]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, max);
}

export function describeWatch(w: Record<string, unknown> | null | undefined): string {
  if (!w) return "";
  const name = [clean(w.brand, 60), clean(w.model, 120)].filter(Boolean).join(" ");
  const ref = clean(w.reference, 40);
  const extras = [
    clean(w.dial_color, 40) && `dial ${clean(w.dial_color, 40)}`,
    clean(w.case_material, 80) && `case ${clean(w.case_material, 80)}`,
    clean(w.bezel_type, 60) && `bezel ${clean(w.bezel_type, 60)}`,
    clean(w.strap_type, 60) && `strap ${clean(w.strap_type, 60)}`,
  ].filter(Boolean);
  return [name, ref && `ref. ${ref}`, ...extras].filter(Boolean).join(", ");
}

export interface FeedbackRow {
  suggested: Record<string, unknown> | null;
  corrected: Record<string, unknown> | null;
  correct_aspects: string[] | null;
}

export function buildLessons(rows: FeedbackRow[]): string {
  const lines: string[] = [];
  const seen = new Set<string>();
  for (const row of rows) {
    const wrong = describeWatch(row.suggested);
    const right = describeWatch(row.corrected);
    if (!wrong || !right || wrong === right) continue;
    const key = `${wrong}=>${right}`;
    if (seen.has(key)) continue;
    seen.add(key);
    const ok = (row.correct_aspects ?? [])
      .map((a) => ASPECT_LABELS[a])
      .filter(Boolean);
    const missed = Object.keys(ASPECT_LABELS)
      .filter((a) => !(row.correct_aspects ?? []).includes(a))
      .map((a) => ASPECT_LABELS[a]);
    lines.push(
      `- Guessed: ${wrong}. Actually: ${right}.` +
        (ok.length ? ` Guess was right about: ${ok.join(", ")}.` : "") +
        (ok.length && missed.length ? ` Guess was wrong or unconfirmed on: ${missed.join(", ")}.` : ""),
    );
    if (lines.length >= 12) break;
  }
  return lines.join("\n");
}
