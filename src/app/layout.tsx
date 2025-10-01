import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";
import "leaflet/dist/leaflet.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Heavy Metal Pollution Index Calculator",
  description: "Comprehensive groundwater quality assessment tool for calculating Heavy Metal Pollution Indices (HPI, HEI, CD, NPI) with interactive maps and data visualization.",
  keywords: ["Heavy Metal", "Pollution Index", "Groundwater", "Environmental Assessment", "HPI", "HEI", "CD", "NPI", "Water Quality"],
  authors: [{ name: "Environmental Science Team" }],
  openGraph: {
    title: "Heavy Metal Pollution Index Calculator",
    description: "Advanced tool for groundwater quality analysis and pollution assessment",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Heavy Metal Pollution Index Calculator",
    description: "Comprehensive groundwater quality assessment tool",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-background text-foreground`}
      >
        {children}
        <Toaster />
      </body>
    </html>
  );
}