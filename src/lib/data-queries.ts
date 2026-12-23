import { createAdminClient } from "@/lib/supabase/server";
import type {
  AccountItem,
  BlogPostItem,
  ShowcaseConfig,
  TestimonialItem,
} from "@/lib/types";

export const DEFAULT_SHOWCASE_CONFIG: ShowcaseConfig = {
  enabled: true,
  limit: 5,
};

export async function fetchShowcaseConfig(): Promise<ShowcaseConfig> {
  const db = createAdminClient();
  const { data, error } = await db
    .from("store_settings")
    .select("value")
    .eq("key", "hero_showcase")
    .maybeSingle();

  if (error || !data?.value) return DEFAULT_SHOWCASE_CONFIG;
  const val = data.value as Partial<ShowcaseConfig>;
  return {
    enabled: typeof val.enabled === "boolean" ? val.enabled : true,
    limit:
      typeof val.limit === "number" && val.limit >= 1 && val.limit <= 20
        ? Math.floor(val.limit)
        : 5,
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
