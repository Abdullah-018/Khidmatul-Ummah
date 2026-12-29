import { createServerSupabaseClient } from "@/lib/supabase/server";
import { SEED_SITE_DATA } from "@/lib/seed-data";
import type {
  BookItem,
  DonationAccount,
  FinancialReport,
  NewsPost,
  ProjectItem,
  PublicSiteData,
  ReminderItem,
  ShuraMember,
} from "@/types/database";

export async function getPublicSiteData(): Promise<PublicSiteData> {
  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return SEED_SITE_DATA;
  }

  try {
    const [
      projectsRes,
      newsRes,
      accountsRes,
      booksRes,
      shuraRes,
      reportsRes,
      remindersRes,
      settingsRes,
      beneficiaryCountRes,
    ] = await Promise.all([
      supabase
        .from("projects")
        .select("*")
        .eq("status", "published")
        .order("date", { ascending: false }),
      supabase
        .from("news_posts")
        .select("*")
        .eq("status", "published")
        .order("published_at", { ascending: false }),
      supabase
        .from("donation_accounts")
        .select("*")
        .eq("active", true)
        .order("display_order", { ascending: true }),
      supabase.from("books").select("*").order("created_at", { ascending: false }),
      supabase
        .from("shura_members")
        .select("*")
        .eq("active", true)
        .order("display_order", { ascending: true }),
      supabase
        .from("financial_reports")
        .select("*")
        .eq("published", true)
        .order("published_at", { ascending: false }),
      supabase.from("reminders").select("*").eq("active", true),
      supabase.from("site_settings").select("*"),
      supabase.rpc("get_beneficiary_family_count"),
    ]);

    // If core table query failed (e.g., schema not yet initialized), fall back safely
    if (projectsRes.error) {
      return SEED_SITE_DATA;
    }

    const projects = (projectsRes.data as ProjectItem[] | null)?.length
      ? (projectsRes.data as ProjectItem[])
      : SEED_SITE_DATA.projects;

    const news = (newsRes.data as NewsPost[] | null)?.length
      ? (newsRes.data as NewsPost[])
      : SEED_SITE_DATA.news;

    const accounts = (accountsRes.data as DonationAccount[] | null)?.length
      ? (accountsRes.data as DonationAccount[])
      : SEED_SITE_DATA.accounts;

    const books = (booksRes.data as BookItem[] | null)?.length
      ? (booksRes.data as BookItem[])
      : SEED_SITE_DATA.books;

    const shura = (shuraRes.data as ShuraMember[] | null)?.length
      ? (shuraRes.data as ShuraMember[])
      : SEED_SITE_DATA.shura;

    const reports = (reportsRes.data as FinancialReport[] | null)?.length
      ? (reportsRes.data as FinancialReport[])
      : SEED_SITE_DATA.reports;

    const reminders = (remindersRes.data as ReminderItem[] | null)?.length
      ? (remindersRes.data as ReminderItem[])
      : SEED_SITE_DATA.reminders;

    const settings = { ...SEED_SITE_DATA.settings };
    if (Array.isArray(settingsRes.data)) {
      for (const row of settingsRes.data as {
        key: string;
        value_bn: string;
        value_en: string;
      }[]) {
        settings[row.key] = {
          bn: row.value_bn || settings[row.key]?.bn || "",
          en: row.value_en || settings[row.key]?.en || "",
        };
      }
    }

    const liveBeneficiaryCount =
      typeof beneficiaryCountRes?.data === "number" ? beneficiaryCountRes.data : 0;

    return {
      source: "supabase",
      liveBeneficiaryCount,
      projects,
      news,
      accounts,
      books,
      shura,
      reports,
      reminders,
      settings,
    };
  } catch {
    return SEED_SITE_DATA;
  }
}

export async function getProjectBySlug(slug: string): Promise<ProjectItem | null> {
  const data = await getPublicSiteData();
  return data.projects.find((p) => p.slug === slug || p.id === slug) || null;
}

export async function getNewsBySlug(slug: string): Promise<NewsPost | null> {
  const data = await getPublicSiteData();
  return data.news.find((n) => n.slug === slug || n.id === slug) || null;
}
