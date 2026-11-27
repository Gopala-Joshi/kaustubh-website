
import type { Metadata } from "next";
import "./globals.css";
import SmoothScroll from "@/components/layout/SmoothScroll";
import { Caveat } from "next/font/google";

const caveat = Caveat({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-caveat",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://kaustubhchourey.in"),
  title: {
    default: "Kaustubh Chourey | Corporate Lawyer",
    template: "%s | Kaustubh Chourey",
  },
  description:
    "Official website and journal of Kaustubh Chourey — Corporate Lawyer advising enterprises on commercial contracts, advisory, and business structuring.",
  keywords: [
    "Kaustubh Chourey",
    "Corporate Lawyer",
    "Commercial Advisory",
    "Legal Counsel India",
    "kaustubhchourey.in",
  ],
  alternates: {
    canonical: "https://kaustubhchourey.in",
  },
  openGraph: {
    type: "website",
    url: "https://kaustubhchourey.in",
    siteName: "Kaustubh Chourey",
    title: "Kaustubh Chourey | Corporate Lawyer",
    description:
      "Corporate Lawyer — Law, Business & Perspective. Explore practice areas and The Journal.",
  },
};
export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <SmoothScroll>{children}</SmoothScroll>
      </body>
    </html>
  );
}
