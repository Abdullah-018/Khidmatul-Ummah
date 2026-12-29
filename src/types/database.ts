export type Locale = "bn" | "en";

export interface ProjectItem {
  id: string;
  slug: string;
  type: "completed" | "upcoming";
  status: "published" | "draft";
  title_bn: string;
  title_en: string;
  short_bn: string;
  short_en: string;
  details_bn: string;
  details_en: string;
  date: string;
  location_bn: string;
  location_en: string;
  expense: number;
  target: number;
  raised: number;
  jimmadar_bn: string;
  jimmadar_en: string;
  featured_image: string;
  video_url: string;
  beneficiaries_count: number;
  created_at?: string;
}

export interface DonationAccount {
  id: string;
  type: "bkash" | "nagad" | "bank" | "card";
  label_bn: string;
  label_en: string;
  account_number: string;
  holder_bn: string;
  holder_en: string;
  instruction_bn: string;
  instruction_en: string;
  gateway_url: string;
  qr_image: string;
  active: boolean;
  display_order: number;
}

export interface BookItem {
  id: string;
  name_bn: string;
  name_en: string;
  author_bn: string;
  author_en: string;
  category_bn: string;
  category_en: string;
  language: string;
  quantity: number;
  status: "available" | "unavailable";
  cover_url: string;
  pdf_url: string;
  description_bn: string;
  description_en: string;
}

export interface ShuraMember {
  id: string;
  name_bn: string;
  name_en: string;
  position_bn: string;
  position_en: string;
  role_bn: string;
  role_en: string;
  session_label: string;
  display_order: number;
  active: boolean;
  is_featured?: boolean;
  phone?: string;
  facebook_url?: string;
  photo_url: string;
  bio_bn: string;
  bio_en: string;
}

export interface FinancialReport {
  id: string;
  title_bn: string;
  title_en: string;
  report_type: "monthly" | "annual" | "audit" | "project";
  period_label: string;
  total_income: number;
  total_expense: number;
  summary_bn: string;
  summary_en: string;
  pdf_url: string;
  published: boolean;
  published_at: string;
}

export interface ReminderItem {
  id: string;
  type_bn: string;
  type_en: string;
  category_bn: string;
  category_en: string;
  reference_bn: string;
  reference_en: string;
  text_bn: string;
  text_en: string;
  active: boolean;
}

export interface DonationRecord {
  id: string;
  receipt_no: string;
  project_id?: string | null;
  donor_name: string;
  mobile: string;
  email: string;
  address: string;
  fund: string;
  frequency: "one_time" | "monthly";
  amount: number;
  payment_method: string;
  account_number: string;
  account_holder: string;
  transaction_id: string;
  status: "Pending" | "Verified" | "Approved" | "Cancelled";
  admin_note: string;
  created_at: string;
}

export interface DonorRecord {
  id: string;
  name: string;
  mobile: string;
  email: string;
  address: string;
  status: "Active" | "Inactive";
  note: string;
  source: string;
  total_amount: number;
  total_donations: number;
  last_donation_date: string | null;
}

export interface BeneficiaryRecord {
  id: string;
  name: string;
  guardian_name: string;
  mobile: string;
  area: string;
  address: string;
  category: string;
  verification_status: string;
  family_members: number;
  earning_members: number;
  monthly_income: number;
  previous_aid_count: number;
  has_debt: boolean;
  has_illness: boolean;
  has_disability: boolean;
  needs: string[];
  priority_score: number;
  notes: string;
  last_aid_date: string | null;
}

export interface ContactMessage {
  id: string;
  type: "contact" | "volunteer";
  name: string;
  mobile: string;
  email: string;
  subject: string;
  message: string;
  skills: string;
  status: "new" | "reviewed" | "resolved";
  created_at: string;
}

export interface AuditLog {
  id: string;
  actor_email: string;
  actor_role: string;
  action: string;
  entity_type: string;
  entity_id: string;
  summary: string;
  created_at: string;
}

export interface MemberRecord {
  id: string;
  member_code: string;
  name: string;
  guardian_name: string;
  mobile: string;
  email: string;
  address: string;
  profession: string;
  monthly_fee: number;
  joined_month: string;
  status: "Pending" | "Active" | "Paused" | "Inactive";
  notes: string;
  created_at: string;
}

export interface MemberPaymentRecord {
  id: string;
  member_id: string;
  receipt_no: string;
  billing_month: string;
  amount: number;
  fund: string;
  payment_method: string;
  account_number: string;
  transaction_id: string;
  status: "Pending" | "Verified" | "Cancelled";
  paid_at: string;
  note: string;
}

export interface AdminUserProfile {
  id: string;
  email: string;
  full_name: string;
  role: "super_admin" | "treasurer" | "editor";
  active: boolean;
}

export interface NewsPost {
  id: string;
  slug: string;
  category: "launch" | "completion" | "announcement" | "story";
  project_id?: string | null;
  title_bn: string;
  title_en: string;
  summary_bn: string;
  summary_en: string;
  content_bn: string;
  content_en: string;
  cover_image: string;
  facebook_post_url: string;
  author_bn: string;
  author_en: string;
  featured: boolean;
  status: "published" | "draft";
  published_at: string;
}

export interface PublicSiteData {
  source: "supabase" | "seed";
  liveBeneficiaryCount?: number;
  projects: ProjectItem[];
  news: NewsPost[];
  accounts: DonationAccount[];
  books: BookItem[];
  shura: ShuraMember[];
  reports: FinancialReport[];
  reminders: ReminderItem[];
  settings: Record<string, { bn: string; en: string }>;
}
