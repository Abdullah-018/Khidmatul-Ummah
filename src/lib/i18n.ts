import type { Locale } from "@/types/database";

export function pickText(locale: Locale, bn?: string | null, en?: string | null): string {
  if (locale === "en") {
    return (en && en.trim()) || (bn && bn.trim()) || "";
  }
  return (bn && bn.trim()) || (en && en.trim()) || "";
}

export const UI_DICT = {
  nav: {
    home: { bn: "হোম", en: "Home" },
    about: { bn: "পরিচিতি", en: "About Us" },
    campaigns: { bn: "প্রকল্পসমূহ", en: "Campaigns" },
    members: { bn: "সদস্য ফর্ম", en: "Membership" },
    news: { bn: "সংবাদ", en: "News" },
    transparency: { bn: "স্বচ্ছতা", en: "Transparency" },
    tools: { bn: "টুলস", en: "Tools" },
    contact: { bn: "যোগাযোগ", en: "Contact" },
    donateNow: { bn: "এখনই দান করুন", en: "Donate Now" },
  },
  hero: {
    donateBtn: { bn: "সহায়তা করুন", en: "Donate Now" },
    projectsBtn: { bn: "প্রকল্প দেখুন", en: "Explore Projects" },
    impactTitle: { bn: "সেবার অগ্রগতি ও প্রভাব", en: "Live Impact Overview" },
    welfareTotal: { bn: "মোট জনকল্যাণমূলক ব্যয়", en: "Total Welfare Disbursed" },
    completedCount: { bn: "সম্পন্ন প্রকল্প", en: "Completed Initiatives" },
    familiesHelped: { bn: "উপকারভোগী পরিবার", en: "Families Supported" },
    activeFunds: { bn: "সক্রিয় তহবিল", en: "Dedicated Funds" },
    trustBadge1: { bn: "১০০% আমানতদারিতা", en: "100% Amanah Policy" },
    trustBadge2: { bn: "শূরাভিত্তিক পরিচালনা", en: "Shura Governed" },
    trustBadge3: { bn: "পৃথক যাকাত ফান্ড", en: "Segregated Zakat Ledger" },
  },
  common: {
    learnMore: { bn: "বিস্তারিত দেখুন", en: "Learn More" },
    donateToProject: { bn: "এই প্রকল্পে দান করুন", en: "Donate to This Project" },
    viewAll: { bn: "সবগুলো দেখুন", en: "View All" },
    custodian: { bn: "জিম্মাদার", en: "Custodian" },
    location: { bn: "অবস্থান", en: "Location" },
    target: { bn: "লক্ষ্যমাত্রা", en: "Target" },
    raised: { bn: "সংগৃহীত", en: "Raised" },
    expense: { bn: "প্রকল্প ব্যয়", en: "Project Expense" },
    completed: { bn: "সম্পন্ন প্রকল্প", en: "Completed" },
    upcoming: { bn: "চলমান / পরবর্তী প্রকল্প", en: "Active / Upcoming" },
    searchPlaceholder: { bn: "খুঁজুন...", en: "Search..." },
  },
};
