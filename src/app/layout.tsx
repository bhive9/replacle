import type { Metadata, Viewport } from "next";
import { Analytics } from "@vercel/analytics/react";
import { Libre_Franklin } from "next/font/google";
import ThemeRegistry from "./theme-provider";
import { SITE_NAME, SITE_URL } from "@/lib/site";
import "./globals.css";

// Display copy for this layout: browser-tab title and search/social descriptions.
const copy = {
  defaultTitle: "Replacle, a four-letter word ladder game",
  description:
    "Change one letter, make a real four-letter word, and keep the ladder going. Play solo or against a friend.",
  socialDescription:
    "Change one letter, make a real four-letter word, and keep the ladder going.",
} as const;

// Social card image: 1200x630 share card at /og.png.
const ogImage = { url: "/og.png", width: 1200, height: 630 } as const;

// Libre Franklin carries headlines and UI alike, so both variables point at
// the same instance's family through the display variable below.
const franklin = Libre_Franklin({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-sans",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: copy.defaultTitle,
    template: "%s — Replacle",
  },
  description: copy.description,
  alternates: { canonical: "/" },
  icons: {
    icon: [
      { url: "/icon-192.png", type: "image/png", sizes: "192x192" },
      { url: "/icon-512.png", type: "image/png", sizes: "512x512" },
      { url: "/favicon.ico" },
    ],
    shortcut: "/icon-192.png",
    apple: "/apple-touch-icon.png",
  },
  openGraph: {
    title: SITE_NAME,
    description: copy.socialDescription,
    images: [ogImage],
  },
};

// Light-only app: the browser/OS chrome matches the paper background.
export const viewport: Viewport = {
  themeColor: "#ffffff",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={franklin.variable}>
      <body>
        <ThemeRegistry>{children}</ThemeRegistry>
        <Analytics />
      </body>
    </html>
  );
}
