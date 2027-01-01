import { createClient } from "npm:@supabase/supabase-js@2";
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { z } from "npm:zod@3.23.8";
import { GatewayError, streamResponse } from "npm:@lovable.dev/ai-gateway@0.4.1";
import type {} from "../_shared/ai-gateway/models.d.ts";
import { verifyUser, unauthorizedResponse } from "../_shared/auth.ts";

// Looks up the factory specifications of one of the caller's watches and,
// when asked, saves them into the fields that are still empty.

const inputSchema = z.object({
  watchId: z.string().uuid(),
  save: z.boolean().optional(),
});

const TEXT_FIELDS = [
  "case_size",
  "lug_to_lug",
  "movement",
  "power_reserve",
  "crystal",
  "case_material",
  "water_resistance",
  "caseback",
  "caseback_material",
  "band",
] as const;
type TextField = (typeof TEXT_FIELDS)[number];

const nullableString = (description: string) => ({ type: ["string", "null"], description });

const specsSchema = {
  type: "object",
  properties: {
    case_size: nullableString("Case diameter with units, e.g. 39mm"),
    lug_to_lug: nullableString("Lug-to-lug length with units, e.g. 46.8mm"),
    movement: nullableString("Movement type and calibre, e.g. Automatic, Calibre L844.4"),
    power_reserve: nullableString("Power reserve, e.g. 72 hours"),
    crystal: nullableString("Crystal, e.g. Sapphire with anti-reflective coating"),
    case_material: nullableString("Case material, e.g. Stainless steel with 18k gold-capped bezel"),
    water_resistance: nullableString("Water resistance, e.g. 100m (10 bar)"),
    caseback: nullableString("Caseback type, e.g. Screw-down solid, Exhibition"),
    caseback_material: nullableString("Caseback material, e.g. Stainless steel, Sapphire crystal"),
    band: nullableString("Bracelet or strap as sold, e.g. Stainless steel bracelet with folding clasp"),
    has_sapphire: { type: ["boolean", "null"], description: "Whether the front crystal is sapphire" },
  },
  required: [...TEXT_FIELDS, "has_sapphire"],
  additionalProperties: false,
};

const SYSTEM_PROMPT = `You are a watch specification researcher. Find the factory specifications of the exact watch described, using the manufacturer's official website first and reputable retailers or reviews second.
Rules:
- Match the exact reference when one is given; otherwise the exact model and dial colour.
- Return null for any detail you cannot confirm from a source. Never guess.
- Keep each value short (under 80 characters), plain text, with units. Never put links, citations or source names inside a value.`;

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });

const clean = (value: unknown): string | null => {
  if (typeof value !== "string") return null;
  // Web search can append source links to a value; keep only the value itself.
  const v = value
    .replace(/\s*\(?\[[^\]]*\]\([^)\s]*\)?\)?/g, "")
    .replace(/https?:\/\/\S+/g, "")
    .replace(/[\s;,(]+$/, "")
    .trim()
    .slice(0, 120);
  return v && !/^(unknown|n\/a|null|none)$/i.test(v) ? v : null;
};

const isEmpty = (value: unknown) => value === null || value === undefined || String(value).trim() === "";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  try {
    const auth = await verifyUser(req);
    if (!auth.user) return unauthorizedResponse(corsHeaders, auth.error);

    const parsedInput = inputSchema.safeParse(await req.json().catch(() => null));
    if (!parsedInput.success) {
      return json({ error: "Invalid input", fields: parsedInput.error.flatten().fieldErrors }, 400);
    }
    const { watchId, save } = parsedInput.data;

    // Runs as the caller, so row-level security decides what they can touch.
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_ANON_KEY") ?? "",
      { global: { headers: { Authorization: req.headers.get("Authorization") ?? "" } } },
    );

    const { data: watch, error: watchError } = await supabase
      .from("watches")
      .select("id, user_id, brand, model, reference, year, dial_color, type, case_size, lug_to_lug_size, caseback_material, movement, has_sapphire")
      .eq("id", watchId)
      .maybeSingle();
    if (watchError) throw watchError;
    if (!watch || watch.user_id !== auth.user.id) return json({ error: "Watch not found" }, 404);

    const description = [
      `Brand: ${watch.brand}`,
      `Model: ${watch.model}`,
      watch.reference ? `Reference: ${watch.reference}` : null,
      watch.year ? `Year: ${watch.year}` : null,
      `Dial colour: ${watch.dial_color}`,
      `Type: ${watch.type}`,
      watch.case_size ? `Case size (known): ${watch.case_size}` : null,
      watch.movement ? `Movement (known): ${watch.movement}` : null,
    ].filter(Boolean).join("\n");

    console.log(`Looking up specs for ${watch.brand} ${watch.model} ${watch.reference ?? ""}`);

    const stream = await streamResponse({
      model: "openai/gpt-6.1-sol",
      instructions: SYSTEM_PROMPT,
      input: [{ role: "user", content: `Find the specifications of this watch:\n${description}` }],
      tools: [{ type: "web_search" }],
      text: {
        format: { type: "json_schema", name: "watch_specs", strict: true, schema: specsSchema },
      },
    });

    let text = "";
    let completed = false;
    for await (const event of stream) {
      if (event.type === "response.output_text.delta") {
        text += event.delta;
      } else if (event.type === "response.completed") {
        completed = true;
      } else if (event.type === "response.incomplete" || event.type === "response.failed") {
        throw new Error(`Specification lookup did not finish (${event.type})`);
      }
    }
    if (!completed || !text) throw new Error("Specification lookup did not finish");

    const raw = JSON.parse(text) as Record<string, unknown>;
    const specs: Record<TextField, string | null> & { has_sapphire: boolean | null } = {
      ...(Object.fromEntries(TEXT_FIELDS.map((f) => [f, clean(raw[f])])) as Record<TextField, string | null>),
      has_sapphire: typeof raw.has_sapphire === "boolean" ? raw.has_sapphire : null,
    };

    const filled: string[] = [];
    if (save) {
      // The lookup takes a while: read the watch again so anything the collector
      // saved meanwhile counts as filled.
      const { data: fresh, error: freshError } = await supabase
        .from("watches")
        .select("case_size, lug_to_lug_size, caseback_material, movement, has_sapphire")
        .eq("id", watch.id)
        .maybeSingle();
      if (freshError) throw freshError;
      if (!fresh) return json({ error: "Watch not found" }, 404);
      Object.assign(watch, fresh);

      // Only fill what is still empty; never overwrite what the collector entered.
      const watchUpdate: Record<string, unknown> = {};
      if (specs.case_size && isEmpty(watch.case_size)) watchUpdate.case_size = specs.case_size;
      if (specs.lug_to_lug && isEmpty(watch.lug_to_lug_size)) watchUpdate.lug_to_lug_size = specs.lug_to_lug;
      if (specs.caseback_material && isEmpty(watch.caseback_material)) watchUpdate.caseback_material = specs.caseback_material;
      if (specs.movement && isEmpty(watch.movement)) watchUpdate.movement = specs.movement;
      if (specs.has_sapphire !== null && watch.has_sapphire === null) watchUpdate.has_sapphire = specs.has_sapphire;
      // One guarded write per column: it only lands while that column is still empty.
      for (const [column, value] of Object.entries(watchUpdate)) {
        const base = supabase.from("watches").update({ [column]: value }).eq("id", watch.id);
        const guarded = column === "has_sapphire"
          ? base.is(column, null)
          : base.or(`${column}.is.null,${column}.eq.`);
        const { data: written, error } = await guarded.select("id");
        if (error) throw error;
        if (written && written.length > 0) {
          filled.push(column);
        } else {
          // The collector filled it meanwhile; mirror their value instead.
          const { data: current } = await supabase.from("watches").select(column).eq("id", watch.id).maybeSingle();
          if (current) Object.assign(watch, current);
          continue;
        }
        (watch as Record<string, unknown>)[column] = value;
      }

      const { data: existing, error: specReadError } = await supabase
        .from("watch_specs")
        .select("id, movement, case_size, lug_to_lug, power_reserve, crystal, case_material, water_resistance, caseback, band")
        .eq("watch_id", watch.id)
        .order("created_at", { ascending: true })
        .limit(1)
        .maybeSingle();
      if (specReadError) throw specReadError;

      // The specifications table mirrors movement and sizes from the watch itself.
      const wanted: Record<string, string | null> = {
        movement: (watch.movement as string | null) || specs.movement,
        case_size: (watch.case_size as string | null) || specs.case_size,
        lug_to_lug: (watch.lug_to_lug_size as string | null) || specs.lug_to_lug,
        power_reserve: specs.power_reserve,
        crystal: specs.crystal,
        case_material: specs.case_material,
        water_resistance: specs.water_resistance,
        caseback: specs.caseback,
        band: specs.band,
      };
      const specUpdate: Record<string, string> = {};
      for (const [key, value] of Object.entries(wanted)) {
        if (value && isEmpty(existing?.[key as keyof typeof existing])) specUpdate[key] = value;
      }
      if (Object.keys(specUpdate).length > 0) {
        const { error } = existing
          ? await supabase.from("watch_specs").update(specUpdate).eq("id", existing.id)
          : await supabase.from("watch_specs").insert({ watch_id: watch.id, user_id: auth.user.id, ...specUpdate });
        if (error) throw error;
        filled.push(...Object.keys(specUpdate).map((k) => `specs.${k}`));
      }
    }

    return json({ specs, filled });
  } catch (error) {
    if (error instanceof GatewayError) {
      console.error("AI Gateway error:", JSON.stringify(error.toJSON()));
      if (error.httpStatus === 429) return json({ error: "Rate limit exceeded. Please try again later." }, 429);
      if (error.httpStatus === 402) return json({ error: "AI usage quota exceeded. Please add credits to your workspace." }, 402);
      return json({ error: "The specification lookup is unavailable right now. Please try again." }, 502);
    }
    console.error("Error looking up watch specs:", error);
    return json({ error: "Could not look up the specifications" }, 500);
  }
});
