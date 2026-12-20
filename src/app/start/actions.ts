"use server";

import { niceName } from "@/lib/social";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { MAX_COLLECT_DAYS, newGiftSlug } from "@/lib/gifts";
import { clampGuests, priceForGuests } from "@/lib/catalog";

export type StartState = { error?: string };

// Creates the group gift and its options, then sends the organizer to the share screen.
export async function createGift(_prev: StartState, form: FormData): Promise<StartState> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "Please sign in first." };

  const recipient = niceName(String(form.get("recipient") ?? "").trim());
  const occasion = String(form.get("occasion") ?? "").trim() || null;
  const mode = form.get("mode") === "all_together" ? "all_together" : "for_recipient";
  const deadline = String(form.get("deadline") ?? "");
  const people = Number(form.get("people") ?? 10);
  const optionIds = form.getAll("options").map(String).filter(Boolean).slice(0, 3);

  // "I'll give them the link myself": no email now; the recipient adds their own and the organizer confirms it
  const handDeliver = form.get("hand_deliver") === "1";
  const recipientEmail = handDeliver ? null : String(form.get("recipient_email") ?? "").trim().toLowerCase() || null;
  const revealOn = String(form.get("reveal_on") ?? "") || null;
  if (!recipient) return { error: "Who is the gift for?" };
  const confirmEmail = String(form.get("recipient_email_confirm") ?? "").trim().toLowerCase();
  if (!handDeliver) {
    if (!recipientEmail || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(recipientEmail)) return { error: "Add the email where Salut will send the surprise." };
    if (recipientEmail !== confirmEmail) return { error: "The two emails don't match." };
  }
  if (!deadline || new Date(deadline) < new Date(new Date().toDateString())) return { error: "Pick a date in the future." };
  if (new Date(deadline).getTime() > Date.now() + MAX_COLLECT_DAYS * 86_400_000) return { error: `Collect for ${MAX_COLLECT_DAYS} days at most, so friends' money isn't held for long.` };
  if (revealOn && new Date(revealOn) < new Date(new Date().toDateString())) return { error: "The surprise date can't be in the past." };
  if (!Number.isInteger(people) || people < 2 || people > 100) return { error: "Friends must be between 2 and 100." };
  if (optionIds.length === 0) return { error: "Choose at least one gift." };

  // Prices come from the database, never from the form, so nobody can change them in the browser
  const { data: items } = await supabase.from("catalog_items").select("id, kind, price_cents, guests, price_per_person_cents, min_guests, max_guests").in("id", optionIds).eq("active", true);
  if (!items || items.length !== optionIds.length) return { error: "One of the gifts is no longer available." };
  // How many people will enjoy it (the selector). Each option is priced for that many people.
  const main = items.find((i) => i.id === optionIds[0])!;
  const guests = clampGuests(main, Number(form.get("guests") ?? main.guests));
  const goal = Math.max(...items.map((i) => priceForGuests(i, guests))); // enough for whichever option wins

  const slug = newGiftSlug();
  const { data: gift, error } = await supabase
    .from("group_gifts")
    .insert({ slug, organizer_id: user.id, recipient_name: recipient, occasion, mode, deadline, goal_cents: goal, expected_people: people, guests, recipient_email: recipientEmail, reveal_on: handDeliver ? null : revealOn })
    .select("id")
    .single();
  if (error || !gift) return { error: "We couldn't create the gift. Please try again." };

  const { error: optErr } = await supabase
    .from("gift_options")
    .insert(optionIds.map((item_id, i) => ({ gift_id: gift.id, item_id, position: i + 1 })));
  if (optErr) return { error: "We couldn't save the gift options. Please try again." };

  redirect(`/g/${slug}/manage?new=1`);
}
