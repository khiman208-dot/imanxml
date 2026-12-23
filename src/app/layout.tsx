import type { Metadata } from "next";
import { Inter, Barlow_Condensed } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const barlow = Barlow_Condensed({
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  variable: "--font-barlow",
  display: "swap",
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://imanxml.store";

export const metadata: Metadata = {
  title: {
    default: "IMANNNXML • Jual Beli Akun, Jasa Posting & Joki MLBB",
    template: "%s | IMANNNXML",
  },
  description:
    "Official Store IMANNNXML (imanxml.store) sejak 2022. Jual beli akun Mobile Legends aman bergaransi, jasa posting akun Rp10.000, jasa joki ranked 24 jam, dan panduan MLBB.",
  metadataBase: new URL(siteUrl),
  openGraph: {
    siteName: "IMANNNXML • imanxml.store",
    type: "website",
    locale: "id_ID",
    url: siteUrl,
  },
  twitter: {
    card: "summary_large_image",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className={`${inter.variable} ${barlow.variable}`}>
      <body className="min-h-screen bg-[#08090d] text-[#f7f7fa] antialiased">
        {children}
      </body>
    </html>
  );
}
