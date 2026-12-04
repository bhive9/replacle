/**
 * The one place the public site URL lives. Every canonical URL, the sitemap,
 * robots.txt and the OG tags derive from this, so moving the site to a new
 * domain is a one-line (or one-env-var) change.
 *
 * Set NEXT_PUBLIC_SITE_URL in the deployment environment when the final
 * domain is known; it must have no trailing slash.
 */
export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/+$/, "") || "https://replacle.vercel.app";

export const SITE_NAME = "Replacle";
