import type { Metadata } from "next";
import { Hind_Siliguri, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { LanguageProvider } from "@/context/LanguageContext";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { getPublicSiteData } from "@/lib/data-service";

export const dynamic = "force-dynamic";

const hindSiliguri = Hind_Siliguri({
  subsets: ["bengali", "latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-hind",
  display: "swap",
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-jakarta",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL || "https://khidmatul-ummah.vercel.app"
  ),
  title: {
    default: "খিদমাতুল উম্মাহ | Khidmatul Ummah Foundation",
    template: "%s | খিদমাতুল উম্মাহ",
  },
  description:
    "খিদমাতুল উম্মাহ একটি অরাজনৈতিক, অলাভজনক ইসলামি চ্যারিটি ফাউন্ডেশন। শূরাভিত্তিক পরিচালনা ও পূর্ণ আর্থিক স্বচ্ছতার মাধ্যমে মানবকল্যাণে নিবেদিত।",
  openGraph: {
    title: "খিদমাতুল উম্মাহ | Khidmatul Ummah Foundation",
    description: "Let Us Build a Just & Compassionate Society — Islamic Charity & Community Development.",
    type: "website",
    images: ["/images/logo.png"],
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const siteData = await getPublicSiteData();

  return (
    <html lang="bn" className={`${hindSiliguri.variable} ${plusJakarta.variable}`}>
      <body className="flex min-h-screen flex-col antialiased">
        <LanguageProvider>
          <SiteHeader />
          <div className="flex-1">{children}</div>
          <SiteFooter settings={siteData.settings} />
        </LanguageProvider>
      </body>
    </html>
  );
}
