"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Mail, MapPin, Phone, ShieldCheck } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { pickText } from "@/lib/i18n";

export function SiteFooter({
  settings,
}: {
  settings?: Record<string, { bn: string; en: string }>;
}) {
  const pathname = usePathname();
  const { locale, t } = useLanguage();

  if (pathname?.startsWith("/admin")) {
    return null;
  }

  const orgName =
    pickText(locale, settings?.organization_name?.bn, settings?.organization_name?.en) ||
    t("খিদমাতুল উম্মাহ", "Khidmatul Ummah");
  const slogan =
    pickText(locale, settings?.slogan?.bn, settings?.slogan?.en) ||
    t("এসো ইনসাফের সমাজ গড়ি", "Let Us Build a Just Society");
  const address =
    pickText(locale, settings?.contact_address?.bn, settings?.contact_address?.en) ||
    t(
      "গ্রামঃ চালা, ডাকঘরঃ চালা, থানাঃ হরিরামপুর, জেলাঃ মানিকগঞ্জ",
      "Village: Chala, Post: Chala, Thana: Harirampur, District: Manikganj"
    );
  const phone =
    pickText(locale, settings?.contact_phone?.bn, settings?.contact_phone?.en) ||
    "01814175662";
  const email =
    pickText(locale, settings?.contact_email?.bn, settings?.contact_email?.en) ||
    "abdullahyz018@gmail.com";
  const facebookUrl =
    settings?.facebook_url?.bn || "https://www.facebook.com/share/1BSDgkgpYw/";
  const messengerUrl =
    settings?.messenger_url?.bn ||
    "https://m.me/j/AbZQ4gKHfIC8Ln7o/?send_source=gc%3Acopy_invite_link_t";

  return (
    <footer className="border-t border-emerald-950/10 bg-emerald-950 text-emerald-100">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-2 lg:grid-cols-4 lg:px-8">
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <img
              src="/images/logo.png"
              alt="Khidmatul Ummah"
              className="h-12 w-12 rounded-full bg-white p-1"
            />
            <div>
              <h3 className="text-lg font-bold text-white">{orgName}</h3>
              <p className="text-xs text-emerald-300">{slogan}</p>
            </div>
          </div>
          <p className="text-sm leading-relaxed text-emerald-200/90">
            {t(
              "একটি অরাজনৈতিক, অলাভজনক ও ইসলামি দাতব্য ফাউন্ডেশন। শূরাভিত্তিক সিদ্ধান্ত ও পূর্ণ আর্থিক স্বচ্ছতার মাধ্যমে মানবকল্যাণ ও টেকসই সমাজ উন্নয়নে নিবেদিত।",
              "A non-political, non-profit Islamic charity foundation dedicated to humanitarian relief, education, and sustainable community welfare through Shura governance."
            )}
          </p>
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-800 bg-emerald-900/60 px-3 py-1 text-xs font-medium text-emerald-200">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
            <span>{t("১০০% আমানত ও শূরা জবাবদিহিতা", "100% Amanah & Shura Accountability")}</span>
          </div>
        </div>

        <div>
          <h4 className="mb-4 text-sm font-bold uppercase tracking-wider text-white">
            {t("গুরুত্বপূর্ণ পেজ", "Quick Links")}
          </h4>
          <ul className="space-y-2.5 text-sm text-emerald-200">
            <li>
              <Link href="/about" className="hover:text-white hover:underline">
                {t("পরিচিতি, শূরা ও নীতিমালা", "About, Shura & Constitution")}
              </Link>
            </li>
            <li>
              <Link href="/campaigns" className="hover:text-white hover:underline">
                {t("চলমান ও সম্পন্ন প্রকল্প", "Ongoing & Completed Projects")}
              </Link>
            </li>
            <li>
              <Link href="/news" className="hover:text-white hover:underline">
                {t("সংবাদ ও প্রকল্প আপডেট", "News & Field Updates")}
              </Link>
            </li>
            <li>
              <Link href="/transparency" className="hover:text-white hover:underline">
                {t("স্বচ্ছতা ও আর্থিক প্রতিবেদন", "Transparency & Audit Reports")}
              </Link>
            </li>
            <li>
              <Link href="/donate" className="hover:text-white hover:underline">
                {t("অনলাইন দান ও রসিদ যাচাই", "Donate & Verify Receipt")}
              </Link>
            </li>
            <li>
              <Link href="/contact" className="hover:text-white hover:underline">
                {t("স্বেচ্ছাসেবক নিবন্ধন ও যোগাযোগ", "Volunteer & Contact")}
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h4 className="mb-4 text-sm font-bold uppercase tracking-wider text-white">
            {t("ক্যাশ ফান্ড ও ইসলামিক টুলস", "Cash Funds & Tools")}
          </h4>
          <ul className="space-y-2.5 text-sm text-emerald-200">
            <li>
              <Link href="/donate?fund=zakat" className="hover:text-white hover:underline">
                {t("১. যাকাত ফান্ড (পৃথক হিসাব)", "1. Zakat Fund (Segregated)")}
              </Link>
            </li>
            <li>
              <Link href="/donate?fund=general" className="hover:text-white hover:underline">
                {t("২. সাধারণ ফান্ড", "2. General Welfare Fund")}
              </Link>
            </li>
            <li>
              <Link href="/members" className="hover:text-white hover:underline">
                {t("সদস্য ফর্ম ও মাসিক হাদিয়া", "Member Form & Monthly Hadiya")}
              </Link>
            </li>
            <li>
              <Link href="/tools#zakat" className="hover:text-white hover:underline">
                {t("যাকাত ক্যালকুলেটর (২.৫%)", "Zakat Calculator (2.5%)")}
              </Link>
            </li>
            <li>
              <Link href="/tools#calendar" className="hover:text-white hover:underline">
                {t("হিজরি ও ইংরেজি ক্যালেন্ডার", "Hijri & Gregorian Calendar")}
              </Link>
            </li>
            <li>
              <Link href="/tools#library" className="hover:text-white hover:underline">
                {t("ইসলামি ডিজিটাল লাইব্রেরি", "Islamic Community Library")}
              </Link>
            </li>
          </ul>
        </div>

        <div className="space-y-3">
          <h4 className="mb-4 text-sm font-bold uppercase tracking-wider text-white">
            {t("যোগাযোগ ও কমিউনিটি", "Contact & Community")}
          </h4>
          <p className="flex items-start gap-2.5 text-sm leading-relaxed text-emerald-200">
            <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
            <span>{address}</span>
          </p>
          <p className="flex items-center gap-2.5 text-sm text-emerald-200">
            <Phone className="h-4 w-4 shrink-0 text-emerald-400" />
            <a href={`tel:${phone}`} className="hover:text-white hover:underline">
              {phone}
            </a>
          </p>
          <p className="flex items-center gap-2.5 text-sm text-emerald-200">
            <Mail className="h-4 w-4 shrink-0 text-emerald-400" />
            <a href={`mailto:${email}`} className="hover:text-white hover:underline">
              {email}
            </a>
          </p>
          <div className="flex flex-wrap gap-2 pt-2">
            <a
              href={facebookUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-lg border border-emerald-700 bg-emerald-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-800"
            >
              Facebook Page
            </a>
            <a
              href={messengerUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-lg border border-emerald-700 bg-emerald-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-800"
            >
              Messenger Group
            </a>
          </div>
        </div>
      </div>

      <div className="border-t border-emerald-900/80 bg-emerald-950/90">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-4 py-5 text-xs text-emerald-300 sm:flex-row sm:px-6 lg:px-8">
          <p>
            © {new Date().getFullYear()} {t("খিদমাতুল উম্মাহ ফাউন্ডেশন। সর্বস্বত্ব সংরক্ষিত।", "Khidmatul Ummah Foundation. All rights reserved.")}
          </p>
          <div className="flex items-center gap-4">
            <Link href="/transparency" className="hover:text-white">
              {t("আর্থিক নীতিমালা", "Financial Policy")}
            </Link>
            <Link href="/admin/login" className="text-emerald-400/80 hover:text-emerald-200">
              {t("স্টাফ পোর্টাল", "Staff Portal")}
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
