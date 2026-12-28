// Shared shapes and helpers for photo identification and its
// "Not my watch" correction flow.

export interface WatchInfo {
  brand: string;
  model: string;
  reference?: string | null;
  dial_color: string;
  type: string;
  case_size?: string | null;
  movement?: string | null;
  case_material?: string | null;
  bezel_type?: string | null;
  strap_type?: string | null;
  confidence: "high" | "medium" | "low";
  notes?: string;
}

export interface IdentificationResult extends WatchInfo {
  alternatives?: WatchInfo[];
}

export type IdentificationAspect =
  | "brand"
  | "model"
  | "dial_color"
  | "case_material"
  | "bezel_type"
  | "strap_type"
  | "case_size";

export const IDENTIFICATION_ASPECTS: { key: IdentificationAspect; label: string }[] = [
  { key: "brand", label: "Brand" },
  { key: "model", label: "Model line" },
  { key: "dial_color", label: "Dial color" },
  { key: "case_material", label: "Case material" },
  { key: "bezel_type", label: "Bezel" },
  { key: "strap_type", label: "Bracelet / strap" },
  { key: "case_size", label: "Case size" },
];

/** One suggestion the collector said was not their watch. */
export interface RejectedIdentification {
  suggested: WatchInfo;
  correctAspects: IdentificationAspect[];
  hint: string;
}

/** The details of a rejected suggestion the collector confirmed as right. */
export function confirmedDetails(
  info: WatchInfo,
  aspects: IdentificationAspect[],
): Partial<Record<IdentificationAspect, string>> {
  const out: Partial<Record<IdentificationAspect, string>> = {};
  for (const aspect of aspects) {
    const value = info[aspect];
    if (typeof value === "string" && value.trim()) out[aspect] = value.trim().slice(0, 120);
  }
  return out;
}

const trimmed = (value: string | null | undefined, max: number) =>
  typeof value === "string" && value.trim() ? value.trim().slice(0, max) : null;

function compactWatch(info: Partial<WatchInfo>) {
  return {
    brand: trimmed(info.brand, 100),
    model: trimmed(info.model, 200),
    reference: trimmed(info.reference, 60),
    dial_color: trimmed(info.dial_color, 60),
    case_material: trimmed(info.case_material, 120),
    bezel_type: trimmed(info.bezel_type, 120),
    strap_type: trimmed(info.strap_type, 120),
    case_size: trimmed(info.case_size, 20),
  };
}

/** Rows to store once the collector saves the watch it really was. */
export function feedbackRows(rejected: RejectedIdentification[], corrected: Partial<WatchInfo>) {
  const correctedWatch = compactWatch(corrected);
  if (!correctedWatch.brand || !correctedWatch.model) return [];
  return rejected.map((entry) => ({
    suggested: compactWatch(entry.suggested),
    correct_aspects: entry.correctAspects,
    hint: trimmed(entry.hint, 300),
    corrected: correctedWatch,
  }));
}
