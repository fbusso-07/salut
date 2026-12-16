import "server-only";
import { createAdminClient } from "@/lib/supabase/admin";
import { emailLayout, sendEmail } from "@/lib/email";
import { safePath } from "@/lib/safePath";


type Ctx = { routePath?: string; routeType?: string };

// Saves the error and, if no alert went out in the last hour, emails ERROR_ALERT_EMAIL (if set).
export async function logServerError(err: unknown, path: string, ctx: Ctx) {
  try {
    const message = (err instanceof Error ? err.message : String(err)).slice(0, 1000) || "Unknown error";
    const digest = typeof err === "object" && err !== null && "digest" in err ? String((err as { digest: unknown }).digest) : null;
    const db = createAdminClient();
    const since = new Date(Date.now() - 3600_000).toISOString();
    const { count } = await db.from("error_log").select("id", { count: "exact", head: true }).eq("emailed", true).gte("created_at", since);
    const to = process.env.ERROR_ALERT_EMAIL;
    const shouldEmail = !!to && !count;
    const clean = safePath(path);
    await db.from("error_log").insert({ message, digest, path: clean, route_path: ctx.routePath ?? null, route_type: ctx.routeType ?? null, emailed: shouldEmail });
    if (shouldEmail) {
      await sendEmail(to, `Salut error on ${clean}`, emailLayout("Something failed on Salut", [`Page: ${clean}`, `Error: ${message}`, "More errors in the next hour are saved in Supabase (table error_log) without another email."]));
    }
  } catch {
    // Monitoring must never break the site
  }
}
