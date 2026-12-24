import { createAdminClient } from "@/lib/supabase/server";
import {
  DEFAULT_FAQ_ITEMS,
  DEFAULT_JOKI_CONFIG,
  DEFAULT_SITE_CONTENT,
  normalizeFaqList,
  normalizeJokiConfig,
  normalizeSiteContent,
} from "@/lib/constants";
import type {
  AccountItem,
  BlogPostItem,
  FaqItem,
  FlashSaleConfig,
  JokiConfig,
  SiteContentConfig,
  TestimonialItem,
} from "@/lib/types";

export async function fetchSiteContent(): Promise<SiteContentConfig> {
  const db = createAdminClient();
  const { data, error } = await db
    .from("store_settings")
    .select("value")
    .eq("key", "site_content")
    .maybeSingle();

  if (error || !data?.value) return DEFAULT_SITE_CONTENT;
  return normalizeSiteContent(data.value);
}

export async function fetchJokiConfig(): Promise<JokiConfig> {
  const db = createAdminClient();
  const { data, error } = await db
    .from("store_settings")
    .select("value")
    .eq("key", "joki_config")
    .maybeSingle();

  if (error || !data?.value) return DEFAULT_JOKI_CONFIG;
  return normalizeJokiConfig(data.value);
}

export async function fetchFaqItems(): Promise<FaqItem[]> {
  const db = createAdminClient();
  const { data, error } = await db
    .from("store_settings")
    .select("value")
    .eq("key", "faq_items")
    .maybeSingle();

  if (error || !data) return DEFAULT_FAQ_ITEMS;
  return normalizeFaqList(data.value);
}

export const DEFAULT_FLASH_SALE_CONFIG: FlashSaleConfig = {
  enabled: false,
  percent: 15,
};

export async function fetchFlashSaleConfig(): Promise<FlashSaleConfig> {
  const db = createAdminClient();
  const { data, error } = await db
    .from("store_settings")
    .select("value")
    .eq("key", "flash_sale")
    .maybeSingle();

  if (error || !data?.value) return DEFAULT_FLASH_SALE_CONFIG;
  const val = data.value as Partial<FlashSaleConfig>;
  return {
    enabled: Boolean(val.enabled),
    percent:
      typeof val.percent === "number" && val.percent >= 1 && val.percent <= 95
        ? Math.round(val.percent * 10) / 10
        : 15,
  };
}

export async function fetchAccounts(): Promise<AccountItem[]> {
  const db = createAdminClient();
  const { data, error } = await db
    .from("accounts")
    .select("*")
    .order("featured", { ascending: false })
    .order("created_at", { ascending: false });
  if (error || !data) return [];
  return data as AccountItem[];
}

export async function fetchTestimonials(includeInactive = false): Promise<TestimonialItem[]> {
  const db = createAdminClient();
  let query = db
    .from("testimonials")
    .select("*")
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: false });
  if (!includeInactive) {
    query = query.eq("is_active", true);
  }
  const { data, error } = await query;
  if (error || !data) return [];
  return data as TestimonialItem[];
}

export async function fetchBlogPosts(includeDrafts = false): Promise<BlogPostItem[]> {
  const db = createAdminClient();
  let query = db
    .from("blog_posts")
    .select("*")
    .order("created_at", { ascending: false });
  if (!includeDrafts) {
    query = query.eq("published", true);
  }
  const { data, error } = await query;
  if (error || !data) return [];
  return data as BlogPostItem[];
}

export async function fetchBlogPostBySlug(slug: string): Promise<BlogPostItem | null> {
  const db = createAdminClient();
  const { data, error } = await db
    .from("blog_posts")
    .select("*")
    .eq("slug", slug)
    .eq("published", true)
    .maybeSingle();
  if (error || !data) return null;
  return data as BlogPostItem;
}
