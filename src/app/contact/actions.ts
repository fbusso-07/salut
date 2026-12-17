"use server";

import { createAdminClient } from "@/lib/supabase/admin";
import { emailLayout, sendEmail } from "@/lib/email";

export type ContactState = { done: boolean; message: string; errors?: Record<string, string> } | null;

const TOPICS = ["gift", "teams", "venue", "other"] as const;
const TOPIC_LABEL: Record<(typeof TOPICS)[number], string> = { gift: "A gift", teams: "Teams & invoices", venue: "Venues", other: "Something else" };
const text = (form: FormData, key: string) => String(form.get(key) ?? "").trim();

// Contact form: saved in contact_messages (server only) and emailed to the Salut team.
export async function sendContact(_: ContactState, form: FormData): Promise<ContactState> {
  if (text(form, "company_url")) return { done: true, message: "Thanks! We'll reply by email." }; // honeypot

  const data = { topic: text(form, "topic"), name: text(form, "name"), email: text(form, "email").toLowerCase(), message: text(form, "message") };
  const errors: Record<string, string> = {};
  if (!TOPICS.includes(data.topic as (typeof TOPICS)[number])) errors.topic = "Choose a topic.";
  if (data.name.length < 2 || data.name.length > 120) errors.name = "Add your name.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email) || data.email.length > 200) errors.email = "Add a valid email so we can reply.";
  if (data.message.length < 5) errors.message = "Tell us a little more.";
  if (data.message.length > 2000) errors.message = "Please keep it under 2,000 characters.";
  if (Object.keys(errors).length) return { done: false, message: "Please check the highlighted fields.", errors };

  const db = createAdminClient();
  // Max 3 messages per email per hour (stops double sends and spam)
  const since = new Date(Date.now() - 3600_000).toISOString();
  const { count } = await db.from("contact_messages").select("id", { count: "exact", head: true }).eq("email", data.email).gte("created_at", since);
  if ((count ?? 0) >= 3) return { done: true, message: "We already have your messages. We'll reply by email soon." };

  const { error } = await db.from("contact_messages").insert(data);
  if (error) return { done: false, message: "Something went wrong. Please try again in a minute." };

  const to = process.env.ADMIN_EMAIL ?? process.env.ERROR_ALERT_EMAIL;
  if (to) {
    await sendEmail(
      to,
      `Salut contact · ${TOPIC_LABEL[data.topic as (typeof TOPICS)[number]]} · ${data.name}`,
      emailLayout("New message from the website", [`From ${data.name} (${data.email})`, `Topic: ${TOPIC_LABEL[data.topic as (typeof TOPICS)[number]]}`, data.message, "Reply directly to their email address."]),
    );
  }
  return { done: true, message: "Your message is in. We reply by email, usually within a day." };
}
