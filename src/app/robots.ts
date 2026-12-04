import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      // Game rooms carry unguessable ids and private state; keep crawlers
      // out of them. Public mode pages stay crawlable.
      disallow: ["/api/", "/game/local/*", "/game/remote/join/*"],
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
