import type { Metadata } from "next";
import type { ReactNode } from "react";
import ghostLogo from "../../Ghogo.jpg";
import PwaRegister from "@/components/pwa-register";
import "./globals.css";

export const metadata: Metadata = {
  title: "G.H.O.S.T. | Your meetings end. Their decisions don't.",
  description:
    "Turn leadership meetings into structured records of confirmed decisions, accountable owners, deadlines and unresolved issues.",

  applicationName: "G.H.O.S.T.",
  manifest: "/manifest.webmanifest",

  keywords: [
    "meeting intelligence",
    "meeting summaries",
    "conversation intelligence",
    "meeting notes",
    "action items",
    "meeting follow-ups",
    "decision register",
    "leadership meeting records",
    "decision accountability",
  ],

  icons: {
    icon: [
      { url: "/ghost-icon-192.png", type: "image/png", sizes: "192x192" },
      { url: "/ghost-icon.svg", type: "image/svg+xml" },
    ],
    shortcut: "/ghost-icon-192.png",
    apple: [
      { url: "/ghost-icon-180.png", type: "image/png", sizes: "180x180" },
    ],
  },

  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "G.H.O.S.T.",
  },

  openGraph: {
    title: "G.H.O.S.T. | Your meetings end. Their decisions don't.",
    description:
      "Gather. Highlight. Organize. Summarize. Track. Turn leadership conversations into decision records, owners, deadlines and unresolved issues.",
    siteName: "G.H.O.S.T.",
    type: "website",
    images: [
      {
        url: ghostLogo.src,
        alt: "G.H.O.S.T. logo",
      },
    ],
  },

  twitter: {
    card: "summary",
    title: "G.H.O.S.T. | Your meetings end. Their decisions don't.",
    description: "Your meetings end. Their decisions don't.",
    images: [ghostLogo.src],
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en">
      <body><PwaRegister />{children}</body>
    </html>
  );
}
