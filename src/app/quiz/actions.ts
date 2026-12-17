"use server";

import { CITIES, placeLabel } from "@/lib/catalog";

import { createClient } from "@/lib/supabase/server";
import { getOpenAI, OPENAI_MODEL } from "@/lib/openai";
import { createAdminClient } from "@/lib/supabase/admin";
import type { Tier } from "@/lib/catalog";

export type Pick = {
  slug: string;
  title: string;
  city: string;
  tier: Tier;
  price_cents: number;
  photo_url: string | null;
  reason: string;
};
export type QuizState = { picks?: Pick[]; error?: string; intro?: string };

const BUDGETS: Record<string, [number, number]> = {
  low: [0, 3000],     // up to US$30 each
  mid: [3000, 6000],  // US$30-60 each
  high: [6000, 15000],
  top: [15000, 1e9],
};

// The AI feature: the organizer answers a few questions, we send the answers + OUR real catalog
// to OpenAI, and it returns the 3 best gifts with one sentence each. Anything not in the catalog is thrown away.
export async function recommend(_prev: QuizState, form: FormData): Promise<QuizState> {
  const relation = String(form.get("relation") ?? "friend");
  const OCCASION_TEXT: Record<string, string> = { birthday: "birthday", wedding: "wedding", anniversary: "anniversary", farewell: "farewell or retirement", baby: "baby shower", thanks: "thank-you gift", team: "gift from a work team", other: "just because" };
  const occasionId = String(form.get("occasion") ?? "birthday");
  const occasion = OCCASION_TEXT[occasionId] ?? "birthday";
  const name = String(form.get("name") ?? "").trim().slice(0, 40) || (occasionId === "birthday" ? "the birthday person" : "them");
  const loves = form.getAll("loves").map(String).slice(0, 6);
  const details = String(form.get("details") ?? "").trim().slice(0, 300);
  // Where they'll enjoy it: experiences must be in that area; pieces to keep ship countrywide.
  const region = CITIES.find((c) => c.id === form.get("region")) ?? CITIES[0];
  const country = region.country;
  const people = Math.min(Math.max(Number(form.get("people") ?? 10), 2), 100);
  const budget = BUDGETS[String(form.get("budget"))] ?? BUDGETS.mid;

  // 1. Real catalog for that country (only what can actually be bought)
  const supabase = await createClient();
  const { data: items } = await supabase
    .from("catalog_items")
    .select("slug, kind, tier, title, description, includes, city, price_cents, guests, photo_url, occasions")
    .eq("active", true)
    .eq("country", country);
  const nearby = (items ?? []).filter((i) => i.kind === "product" || region.cities.includes(i.city));
  if (!nearby.length) return { error: "No gifts available there yet." };

  const catalog = nearby.map((i) => ({
    slug: i.slug,
    kind: i.kind,
    title: i.title,
    description: i.description,
    includes: i.includes,
    city: i.city,
    total_usd: i.price_cents / 100,
    per_person_usd: Math.ceil(i.price_cents / people / 100),
    for_people: i.guests,
    good_for: i.occasions ?? [],
  }));

  // 2. Ask OpenAI for exactly 3 picks, as structured JSON
  let parsed: { intro: string; unmet_wish: string; picks: { slug: string; reason: string }[] };
  try {
    const openai = getOpenAI();
    const response = await openai.responses.create({
      model: OPENAI_MODEL,
      instructions:
        "You are Salut's gift concierge. Salut sells accessible-luxury experiences and premium gifts that a group of friends pays for together. " +
        "Choose the 3 best gifts ONLY from the catalog provided, using the exact slug. Respect the group's budget per person when possible " +
        "(if nothing fits, choose the closest). Write each reason in one warm, specific sentence (max 25 words) addressed to the organizer, " +
        "mentioning the recipient's name and why it fits what they love and the occasion (prefer items whose good_for includes it). No prices in the text. English only. " +
        "If the organizer asks for something Salut does not offer (for example a specific activity not in the catalog), be honest: " +
        "say so briefly in the intro (e.g. \"We don't offer skydiving yet, but these share the same thrill\") and put that wish, in 2-5 words, in unmet_wish. " +
        "Otherwise unmet_wish is an empty string.",
      input: JSON.stringify({
        recipient: { name, relation_to_organizer: relation, occasion, occasion_id: occasionId, loves, details },
        group: { people_chipping_in: people, budget_per_person_usd: { min: budget[0] / 100, max: budget[1] >= 1e9 ? null : budget[1] / 100 } },
        catalog,
      }),
      text: {
        format: {
          type: "json_schema",
          name: "gift_picks",
          strict: true,
          schema: {
            type: "object",
            additionalProperties: false,
            required: ["intro", "unmet_wish", "picks"],
            properties: {
              intro: { type: "string", description: "One short sentence introducing the picks" },
              unmet_wish: { type: "string", description: "What they asked for that the catalog lacks, or empty" },
              picks: {
                type: "array",
                minItems: 3,
                maxItems: 3,
                items: {
                  type: "object",
                  additionalProperties: false,
                  required: ["slug", "reason"],
                  properties: { slug: { type: "string" }, reason: { type: "string" } },
                },
              },
            },
          },
        },
      },
    });
    parsed = JSON.parse(response.output_text);
  } catch (e) {
    console.error("OpenAI error", e);
    return { error: "Our gift concierge is busy right now. Please try again in a moment." };
  }

  // Save wishes we can't serve yet: real demand data to decide which venues to add next
  const wish = parsed.unmet_wish?.trim().slice(0, 80);
  if (wish) {
    try {
      await createAdminClient().from("unmet_wishes").insert({ wish, country });
    } catch (e) {
      console.error("Could not save unmet wish", e);
    }
  }

  // 3. Safety check: keep only real catalog items, no duplicates
  const bySlug = new Map(nearby.map((i) => [i.slug, i]));
  const seen = new Set<string>();
  const picks: Pick[] = [];
  for (const p of parsed.picks ?? []) {
    const item = bySlug.get(p.slug);
    if (!item || seen.has(p.slug)) continue;
    seen.add(p.slug);
    picks.push({ slug: item.slug, title: item.title, city: item.kind === "product" ? placeLabel({ kind: item.kind, city: item.city, country }) : item.city, tier: item.tier as Tier, price_cents: item.price_cents, photo_url: item.photo_url, reason: p.reason });
  }
  if (picks.length === 0) return { error: "We couldn't find a good match. Try changing the answers." };
  return { picks, intro: parsed.intro };
}
