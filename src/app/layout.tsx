import type { Metadata } from "next";
import { Libre_Franklin } from "next/font/google";
import ThemeRegistry from "./theme-provider";
import "./globals.css";

// Libre Franklin carries headlines and UI alike, so both variables point at
// the same instance's family through the display variable below.
const franklin = Libre_Franklin({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-sans",
  display: "swap",
});



export const metadata: Metadata = {
  metadataBase: new URL("https://replacle.app"),
  title: "Replacle, a four-letter word ladder",
  description:
    "Change one letter, make a real four-letter word, and keep the ladder going. Play solo or against a friend.",
  icons: {
    icon: [
      { url: "/logo.png", type: "image/png" },
      { url: "/favicon.ico" },
    ],
    shortcut: "/logo.png",
    apple: "/logo.png",
  },
  openGraph: {
    title: "Replacle",
    description:
      "Change one letter, make a real four-letter word, and keep the ladder going.",
    images: [{ url: "/logo.png" }],
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={franklin.variable}>
      <body>
        <ThemeRegistry>{children}</ThemeRegistry>
      </body>
    </html>
  );
}