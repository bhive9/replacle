import type { MetadataRoute } from "next";

/**
 * Web app manifest: makes Replacle installable ("Add to Home Screen").
 * The daily streak only works if coming back tomorrow is one tap away,
 * so a home-screen icon is retention, not decoration.
 */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: copy.appName,
    short_name: copy.shortName,
    description: copy.description,
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#ffffff",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}

// Display copy for this file: every string the platform surfaces to the player.
const copy = {
  appName: "Replacle — word ladders",
  shortName: "Replacle",
  description:
    "Change one letter, make a real four-letter word, and keep the ladder going. Play solo or against a friend.",
} as const;
