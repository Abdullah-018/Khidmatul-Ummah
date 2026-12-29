"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Calendar,
  Check,
  Copy,
  ExternalLink,
  HeartHandshake,
  Share2,
  User,
} from "lucide-react";
import type { NewsPost, ProjectItem } from "@/types/database";
import { useLanguage } from "@/context/LanguageContext";
import { pickText } from "@/lib/i18n";
import { formatDate } from "@/lib/format";

export function NewsDetailClient({
  post,
  linkedProject,
}: {
  post: NewsPost;
  linkedProject: ProjectItem | null;
}) {
  const { locale, t } = useLanguage();
  const [copied, setCopied] = useState(false);

  const title = pickText(locale, post.title_bn, post.title_en);
  const summary = pickText(locale, post.summary_bn, post.summary_en);
  const content = pickText(locale, post.content_bn, post.content_en);
  const author = pickText(locale, post.author_bn, post.author_en);

  const categoryLabel =
    post.category === "launch"
      ? t("নতুন প্রকল্প ঘোষণা", "New Project Launch")
      : post.category === "completion"
        ? t("প্রকল্প সমাপ্তি প্রতিবেদন", "Project Completion Report")
        : post.category === "story"
          ? t("মাঠ পর্যায়ের গল্প", "Field Update")
          : t("ঘোষণা", "Announcement");

  const shareUrl =
    typeof window !== "undefined" ? window.location.href : `https://khidmatul-ummah.vercel.app/news/${post.slug}`;

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard failure
    }
  };

  return (
    <main className="mx-auto max-w-4xl space-y-8 px-4 py-12 sm:px-6 lg:px-8">
      <Link
        href="/news"
        className="inline-flex items-center gap-2 text-sm font-semibold text-emerald-700 hover:text-emerald-950"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>{t("সকল সংবাদে ফিরে যান", "Back to All News")}</span>
      </Link>

      <article className="overflow-hidden rounded-3xl border border-emerald-950/10 bg-white shadow-sm">
        <div className="islamic-pattern p-8 text-white sm:p-10">
          <span className="inline-block rounded-full bg-[#4ec424] px-3.5 py-1 text-xs font-bold text-emerald-950">
            {categoryLabel}
          </span>
          <h1 className="mt-4 text-2xl font-bold leading-snug sm:text-4xl">{title}</h1>
          <div className="mt-5 flex flex-wrap items-center gap-5 text-xs text-emerald-200">
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="h-4 w-4 text-[#4ec424]" />
              {formatDate(post.published_at, locale)}
            </span>
            {author && (
              <span className="inline-flex items-center gap-1.5">
                <User className="h-4 w-4 text-[#4ec424]" />
                {author}
              </span>
            )}
          </div>
        </div>

        {post.cover_image && (
          <img
            src={post.cover_image}
            alt={title}
            className="max-h-96 w-full object-cover"
          />
        )}

        <div className="space-y-6 p-7 sm:p-10">
          {summary && (
            <p className="rounded-2xl border-l-4 border-emerald-600 bg-emerald-50/70 p-4 text-sm font-semibold leading-relaxed text-emerald-950 sm:text-base">
              {summary}
            </p>
          )}

          <div className="whitespace-pre-line text-base leading-relaxed text-slate-700">
            {content || summary}
          </div>

          {/* Linked Project Callout */}
          {linkedProject && (
            <div className="flex flex-col justify-between gap-4 rounded-2xl border border-emerald-200 bg-emerald-50/60 p-5 sm:flex-row sm:items-center">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-emerald-700">
                  {t("সংশ্লিষ্ট প্রকল্প", "Linked Campaign")}
                </p>
                <p className="mt-1 text-base font-bold text-emerald-950">
                  {pickText(locale, linkedProject.title_bn, linkedProject.title_en)}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Link
                  href={`/campaigns/${linkedProject.slug}`}
                  className="rounded-full border border-emerald-300 bg-white px-4 py-2 text-xs font-bold text-emerald-900 hover:bg-emerald-50"
                >
                  {t("প্রকল্পের বিবরণ", "View Project")}
                </Link>
                {linkedProject.type === "upcoming" && (
                  <Link
                    href={`/donate?project=${encodeURIComponent(linkedProject.title_bn)}`}
                    className="inline-flex items-center gap-1.5 rounded-full bg-emerald-700 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-800"
                  >
                    <HeartHandshake className="h-3.5 w-3.5" />
                    <span>{t("এই প্রকল্পে দান করুন", "Donate Now")}</span>
                  </Link>
                )}
              </div>
            </div>
          )}

          {/* Share & Facebook Sync Bar */}
          <div className="flex flex-col justify-between gap-4 border-t border-slate-100 pt-6 sm:flex-row sm:items-center">
            <div className="flex items-center gap-2 text-xs font-bold text-slate-600">
              <Share2 className="h-4 w-4 text-emerald-700" />
              <span>{t("সংবাদটি শেয়ার করুন:", "Share This Update:")}</span>
            </div>

            <div className="flex flex-wrap gap-2">
              {post.facebook_post_url && (
                <a
                  href={post.facebook_post_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full bg-blue-600 px-4 py-2 text-xs font-bold text-white hover:bg-blue-700"
                >
                  <span>{t("মূল ফেসবুক পোস্ট দেখুন", "View Facebook Post")}</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              )}
              <a
                href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-full border border-blue-200 bg-blue-50 px-4 py-2 text-xs font-bold text-blue-800 hover:bg-blue-100"
              >
                {t("ফেসবুকে শেয়ার", "Share on Facebook")}
              </a>
              <button
                type="button"
                onClick={handleCopyLink}
                className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100"
              >
                {copied ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
                <span>{copied ? t("লিংক কপি হয়েছে", "Link Copied") : t("লিংক কপি", "Copy Link")}</span>
              </button>
            </div>
          </div>
        </div>
      </article>
    </main>
  );
}
