"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Globe, HeartHandshake, Menu, X } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { UI_DICT } from "@/lib/i18n";

export function SiteHeader() {
  const pathname = usePathname();
  const { locale, toggleLocale, t } = useLanguage();
  const [mobileOpen, setMobileOpen] = useState(false);

  // Do not show public site header inside /admin routes
  if (pathname?.startsWith("/admin")) {
    return null;
  }

  const navItems = [
    { href: "/", label: t(UI_DICT.nav.home.bn, UI_DICT.nav.home.en) },
    { href: "/about", label: t(UI_DICT.nav.about.bn, UI_DICT.nav.about.en) },
    { href: "/campaigns", label: t(UI_DICT.nav.campaigns.bn, UI_DICT.nav.campaigns.en) },
    { href: "/members", label: t(UI_DICT.nav.members.bn, UI_DICT.nav.members.en) },
    { href: "/news", label: t(UI_DICT.nav.news.bn, UI_DICT.nav.news.en) },
    { href: "/transparency", label: t(UI_DICT.nav.transparency.bn, UI_DICT.nav.transparency.en) },
    { href: "/tools", label: t(UI_DICT.nav.tools.bn, UI_DICT.nav.tools.en) },
    { href: "/contact", label: t(UI_DICT.nav.contact.bn, UI_DICT.nav.contact.en) },
  ];

  return (
    <header className="sticky top-0 z-50 border-b border-emerald-950/10 bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="flex items-center gap-3 transition-opacity hover:opacity-90"
          onClick={() => setMobileOpen(false)}
        >
          <img
            src="/images/logo.png"
            alt="Khidmatul Ummah Official Logo"
            className="h-11 w-11 rounded-full border border-emerald-200 bg-white object-contain p-0.5 shadow-xs"
          />
          <div className="flex flex-col">
            <span className="text-base font-bold leading-tight text-emerald-950 sm:text-lg">
              {t("খিদমাতুল উম্মাহ", "Khidmatul Ummah")}
            </span>
            <span className="text-xs font-medium text-emerald-700">
              {t("এসো ইনসাফের সমাজ গড়ি", "Let Us Build a Just Society")}
            </span>
          </div>
        </Link>

        <nav className="hidden items-center gap-1 lg:flex" aria-label="Main Navigation">
          {navItems.map((item) => {
            const active =
              item.href === "/" ? pathname === "/" : pathname?.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`rounded-full px-3.5 py-2 text-sm font-semibold transition-colors ${
                  active
                    ? "bg-emerald-50 text-emerald-800"
                    : "text-slate-700 hover:bg-emerald-50/70 hover:text-emerald-900"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={toggleLocale}
            aria-label="Toggle Language"
            className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50/70 px-3 py-1.5 text-xs font-bold text-emerald-900 transition-colors hover:bg-emerald-100"
          >
            <Globe className="h-3.5 w-3.5 text-emerald-700" />
            <span>{locale === "bn" ? "EN" : "বাংলা"}</span>
          </button>

          <Link
            href="/donate"
            className="hidden items-center gap-2 rounded-full bg-emerald-700 px-5 py-2.5 text-sm font-bold text-white shadow-sm transition-all hover:bg-emerald-800 hover:shadow sm:inline-flex"
          >
            <HeartHandshake className="h-4 w-4" />
            <span>{t(UI_DICT.nav.donateNow.bn, UI_DICT.nav.donateNow.en)}</span>
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label="Toggle Menu"
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-emerald-200 bg-emerald-50 text-emerald-900 lg:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-t border-emerald-100 bg-white px-4 py-4 shadow-lg lg:hidden">
          <nav className="flex flex-col gap-1.5" aria-label="Mobile Navigation">
            {navItems.map((item) => {
              const active =
                item.href === "/" ? pathname === "/" : pathname?.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={`rounded-xl px-4 py-2.5 text-sm font-semibold ${
                    active
                      ? "bg-emerald-50 text-emerald-800"
                      : "text-slate-700 hover:bg-emerald-50/60"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
            <Link
              href="/donate"
              onClick={() => setMobileOpen(false)}
              className="mt-2 inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-700 px-4 py-3 text-sm font-bold text-white"
            >
              <HeartHandshake className="h-4 w-4" />
              <span>{t(UI_DICT.nav.donateNow.bn, UI_DICT.nav.donateNow.en)}</span>
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}
