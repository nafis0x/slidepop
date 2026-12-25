import type { Metadata, Viewport } from "next";
import "./style.css";

const title = "Slidepop | Sliding Block Puzzles";
const description =
  "Swipe colorful blocks through matching gates in 30 levels. Play in your browser and save progress on this device.";
const host =
  process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL;
const site = process.env.SITE_URL || (host ? "https://" + host : undefined);

export const viewport: Viewport = { themeColor: "#fff9ec" };

export const metadata: Metadata = {
  title,
  description,
  applicationName: "Slidepop",
  manifest: "/site.webmanifest",
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "16x16 32x32 48x48" },
      { url: "/icon.svg", type: "image/svg+xml", sizes: "any" },
    ],
    apple: { url: "/apple-touch-icon.png", sizes: "180x180" },
  },
  ...(site && {
    metadataBase: new URL(site),
    alternates: { canonical: "/" },
    openGraph: {
      title,
      description,
      siteName: "Slidepop",
      url: "/",
      images: [
        {
          url: "/share.png",
          width: 1200,
          height: 630,
          alt: "Slidepop - 30 sliding block puzzles",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: ["/share.png"],
    },
  }),
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
