import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/gifts";

// Search engines may read the public pages, never the private ones (gift panels, surprises, accounts, admin).
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/g/", "/surprise/", "/account", "/venue", "/admin", "/api/", "/auth/", "/start", "/my-gifts", "/reminders/"] },
    sitemap: `${siteUrl()}/sitemap.xml`,
  };
}
