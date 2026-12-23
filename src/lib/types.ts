export type AccountStatus = "available" | "booked" | "sold";

export interface AccountItem {
  id: string;
  code: string;
  title: string;
  price: number;
  discount_percent: number;
  lane_category: string;
  negotiable: boolean;
  rank: string;
  total_skins: number;
  bind_status: string;
  description: string;
  heroes: string[];
  skins: string[];
  skin_tiers: string[];
  images: string[];
  status: AccountStatus;
  featured: boolean;
  created_at: string;
  updated_at: string;
}

export interface TestimonialItem {
  id: string;
  image_url: string;
  caption: string;
  customer_name: string;
  category: string;
  is_active: boolean;
  sort_order: number;
  created_at: string;
}

export interface BlogPostItem {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content_html: string;
  thumbnail_url: string;
  category: string;
  tags: string[];
  reading_minutes: number;
  published: boolean;
  created_at: string;
  updated_at: string;
}

export interface SellOfferItem {
  id: string;
  seller_name: string;
  highest_rank: string;
  total_skins: number;
  asking_price: number;
  bind_status: string;
  platform_status?: string;
  notes: string;
  service_type: "jual_akun" | "jasa_posting";
  images: string[];
  created_at: string;
}

export interface FaqItem {
  id: string;
  q: string;
  a: string;
}

export interface FlashSaleConfig {
  enabled: boolean;
  percent: number;
}

export interface MlbbSkinEntry {
  name: string;
  tier: string;
  tag: string;
}

export interface MlbbHeroEntry {
  name: string;
  role: string;
  lanes: string[];
  portrait: string;
  skins: MlbbSkinEntry[];
}

export interface MlbbDataset {
  generatedAt: string;
  heroCount: number;
  skinCount: number;
  categories: string[];
  detectedTiers: string[];
  detectedTags: string[];
  heroes: MlbbHeroEntry[];
  skins: {
    id: string;
    hero: string;
    skin: string;
    tier: string;
    tag: string;
  }[];
}
