import type { JokiConfig, SiteContentConfig } from "@/lib/types";

export const STORE_CONFIG = {
  brandName: "IMANNNXML",
  domain: "imanxml.store",
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL || "https://imanxml.store",
  whatsappNumber: "085810572020",
  whatsappDisplay: "0858 1057 2020",
  whatsappIntl: "6285810572020",
  instagramHandle: "@aku.imannnn",
  instagramUrl: "https://www.instagram.com/aku.imannnn/",
  tiktokHandle: "@imannnxml.id",
  tiktokUrl: "https://www.tiktok.com/@imannnxml.id",
  xHandle: "@imannnxml",
  xUrl: "https://x.com/imannnxml",
  jasaPostingPrice: 10000,
  jasaPostingStoryExtra: 5000,
  sinceYear: 2022,
};

export function buildWaUrl(message: string, customWhatsappIntl?: string): string {
  const cleanDigits = (customWhatsappIntl || STORE_CONFIG.whatsappIntl).replace(/[^\d]/g, "");
  const phone = cleanDigits.startsWith("0")
    ? "62" + cleanDigits.slice(1)
    : cleanDigits || STORE_CONFIG.whatsappIntl;
  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
}

export function formatIdr(value: number): string {
  return "Rp" + new Intl.NumberFormat("id-ID", { maximumFractionDigits: 0 }).format(value);
}

export const HERO_ARTWORKS = [
  {
    id: "hayabusa",
    name: "Hayabusa",
    skin: "Shura",
    image: "/images/heroes/hayabusa.webp",
    tag: "Skin 11.11 / Limited",
    mobilePos: "44% 34%",
    desktopPos: "70% 25%",
  },
  {
    id: "lunox",
    name: "Lunox",
    skin: "Divine Goddess",
    image: "/images/heroes/lunox.webp",
    tag: "Skin Legend",
    mobilePos: "50% 8%",
    desktopPos: "66% 12%",
  },
  {
    id: "lancelot",
    name: "Lancelot",
    skin: "Swordmaster",
    image: "/images/heroes/lancelot.webp",
    tag: "Skin Dawning Stars",
    mobilePos: "24% 8%",
    desktopPos: "62% 8%",
  },
  {
    id: "ling",
    name: "Ling",
    skin: "Serene Plume",
    image: "/images/heroes/ling.webp",
    tag: "Skin Collector",
    mobilePos: "28% 8%",
    desktopPos: "64% 8%",
  },
  {
    id: "miya",
    name: "Miya",
    skin: "Moonlight Archer",
    image: "/images/heroes/miya.webp",
    tag: "Hero Klasik MLBB",
    mobilePos: "82% 16%",
    desktopPos: "74% 16%",
  },
] as const;

export const JOKI_PRICELIST = [
  { tier: "Grandmaster", rate: 4000, unit: "per bintang" },
  { tier: "Epic", rate: 6000, unit: "per bintang" },
  { tier: "Legend", rate: 8000, unit: "per bintang" },
  { tier: "Mythic", rate: 10000, unit: "per bintang" },
  { tier: "Mythic Honor", rate: 4000, unit: "per bintang" },
  { tier: "Mythic Glory", rate: 6000, unit: "per bintang" },
  { tier: "Mythic Immortal", rate: 8000, unit: "per bintang" },
];

export const DEFAULT_JOKI_CONFIG: JokiConfig = {
  badgeText: "Jasa Joki MLBB 24 Jam",
  seasonBadgeText: "EARLY SEASON",
  titlePrefix: "Kejar",
  titleHighlight: "Rank Impianmu",
  description:
    "Dikerjakan penjoki profesional berpengalaman, proses tanpa antri, dan layanan 24 jam. Hitung estimasi biaya joki langsung di kalkulator atau konsultasi dengan admin.",
  pricelistHeading: "Pricelist Joki Ranked (Per Bintang)",
  askAdminText: "Tanya Admin",
  calculatorTitle: "Kalkulator Harga Joki",
  calculatorNote:
    "*Dihitung otomatis sesuai tarif masing-masing tier yang dilewati. Konfirmasi harga final dengan admin.",
  orderButtonText: "Order Joki via WhatsApp",
  earlyRankRate: 4000,
  tiers: [
    { id: "grandmaster", label: "Grandmaster", rate: 4000 },
    { id: "epic", label: "Epic", rate: 6000 },
    { id: "legend", label: "Legend", rate: 8000 },
    { id: "mythic", label: "Mythic", rate: 10000 },
    { id: "honor", label: "Mythic Honor", rate: 4000 },
    { id: "glory", label: "Mythic Glory", rate: 6000 },
    { id: "immortal", label: "Mythic Immortal", rate: 8000 },
  ],
};

export function normalizeJokiConfig(raw: unknown): JokiConfig {
  if (!raw || typeof raw !== "object") return DEFAULT_JOKI_CONFIG;
  const obj = raw as Partial<JokiConfig>;
  const rawTiers = Array.isArray(obj.tiers) ? obj.tiers : [];
  const tiers = DEFAULT_JOKI_CONFIG.tiers.map((def) => {
    const found = rawTiers.find(
      (t) => t && typeof t === "object" && (t as { id?: unknown }).id === def.id
    ) as { label?: unknown; rate?: unknown } | undefined;
    const rateNum = Number(found?.rate);
    return {
      id: def.id,
      label:
        typeof found?.label === "string" && found.label.trim() ? found.label.trim() : def.label,
      rate: Number.isFinite(rateNum) && rateNum >= 0 ? Math.round(rateNum) : def.rate,
    };
  });

  const earlyRateNum = Number(obj.earlyRankRate);

  return {
    badgeText:
      typeof obj.badgeText === "string" && obj.badgeText.trim()
        ? obj.badgeText.trim()
        : DEFAULT_JOKI_CONFIG.badgeText,
    seasonBadgeText:
      typeof obj.seasonBadgeText === "string"
        ? obj.seasonBadgeText.trim()
        : DEFAULT_JOKI_CONFIG.seasonBadgeText,
    titlePrefix:
      typeof obj.titlePrefix === "string" ? obj.titlePrefix.trim() : DEFAULT_JOKI_CONFIG.titlePrefix,
    titleHighlight:
      typeof obj.titleHighlight === "string"
        ? obj.titleHighlight.trim()
        : DEFAULT_JOKI_CONFIG.titleHighlight,
    description:
      typeof obj.description === "string" && obj.description.trim()
        ? obj.description.trim()
        : DEFAULT_JOKI_CONFIG.description,
    pricelistHeading:
      typeof obj.pricelistHeading === "string" && obj.pricelistHeading.trim()
        ? obj.pricelistHeading.trim()
        : DEFAULT_JOKI_CONFIG.pricelistHeading,
    askAdminText:
      typeof obj.askAdminText === "string" && obj.askAdminText.trim()
        ? obj.askAdminText.trim()
        : DEFAULT_JOKI_CONFIG.askAdminText,
    calculatorTitle:
      typeof obj.calculatorTitle === "string" && obj.calculatorTitle.trim()
        ? obj.calculatorTitle.trim()
        : DEFAULT_JOKI_CONFIG.calculatorTitle,
    calculatorNote:
      typeof obj.calculatorNote === "string" && obj.calculatorNote.trim()
        ? obj.calculatorNote.trim()
        : DEFAULT_JOKI_CONFIG.calculatorNote,
    orderButtonText:
      typeof obj.orderButtonText === "string" && obj.orderButtonText.trim()
        ? obj.orderButtonText.trim()
        : DEFAULT_JOKI_CONFIG.orderButtonText,
    earlyRankRate:
      Number.isFinite(earlyRateNum) && earlyRateNum >= 0
        ? Math.round(earlyRateNum)
        : DEFAULT_JOKI_CONFIG.earlyRankRate,
    tiers,
  };
}

export const REKBER_FEES = [
  { range: "0 – 120K", fee: "5K" },
  { range: "121K – 299.9K", fee: "10K" },
  { range: "300K – 499.9K", fee: "15K" },
  { range: "501K – 699.9K", fee: "20K" },
  { range: "700K – 999.9K", fee: "30K" },
  { range: "1JT – 1.59JT", fee: "40K" },
  { range: "1.6JT – 2.5JT", fee: "50K" },
  { range: "2.5JT – 3.5JT", fee: "80K" },
  { range: "3.5JT – 5JT", fee: "100K" },
  { range: "5JT +++", fee: "150K" },
];

export const FAQ_ITEMS = [
  {
    q: "Gimana cara beli akun MLBB di imannnxml?",
    a: "Pilih akun yang kamu suka dari Katalog Akun, cek status nego/harga pas, detail bind, dan screenshot-nya, lalu klik tombol Beli via WhatsApp. Admin akan verifikasi ketersediaan dan memandu proses pembayaran serta serah terima akun secara aman.",
  },
  {
    q: "Apa yang perlu disiapkan untuk jual akun?",
    a: "Tekan tombol Jual / Beli Akun lalu pilih tab Jual Akun. Isi rank tertinggi, jumlah skin, proses penyerahan data, status platform, harga yang diinginkan, dan unggah screenshot profil atau skin utama. Sistem otomatis membuat link preview bergambar untuk dikirim ke WhatsApp admin. Jangan cantumkan password atau kode OTP!",
  },
  {
    q: "Apakah akun di sini aman dan bergaransi?",
    a: "Ya, kami mengutamakan akun aman / Moonton Sepaket (Monsep) dan selalu mengingatkan pembeli untuk memastikan nomor admin asli (0858 1057 2020) agar terhindar dari akun clone/peniruan. Detail garansi dijelaskan transparan sebelum transaksi.",
  },
  {
    q: "Berapa lama pengerjaan Joki Ranked dan apakah bisa tanya dulu?",
    a: "Gunakan Kalkulator Harga Joki untuk cek estimasi biaya per rank. Proses dikerjakan oleh penjoki berpengalaman tanpa antri dengan layanan 24 jam. Kamu bisa klik Tanya Admin kapan saja untuk konfirmasi jadwal dan target rank.",
  },
];

export const DEFAULT_FAQ_ITEMS = FAQ_ITEMS.map((item, idx) => ({
  id: `faq-${idx + 1}`,
  q: item.q,
  a: item.a,
}));

export function normalizeFaqList(raw: unknown) {
  if (!Array.isArray(raw)) return DEFAULT_FAQ_ITEMS;
  return raw
    .filter(
      (item): item is { id?: unknown; q?: unknown; a?: unknown } =>
        Boolean(item) && typeof item === "object" && typeof (item as { q?: unknown }).q === "string"
    )
    .map((item, idx) => ({
      id: typeof item.id === "string" && item.id.trim() ? item.id : `faq-${idx + 1}`,
      q: String(item.q || "").trim(),
      a: String(item.a || "").trim(),
    }))
    .filter((item) => item.q.length > 0 && item.a.length > 0);
}

export const DEFAULT_SITE_CONTENT: SiteContentConfig = {
  brandPrefix: "IMANNN",
  brandHighlight: "XML",
  navHome: "Beranda",
  navCatalog: "Katalog Akun",
  navJoki: "Jasa Joki MLBB",
  navTestimonials: "Testimoni",
  navFaq: "FAQ",
  navBlog: "Blog",
  navChatCta: "Chat Admin",
  whatsappDisplay: STORE_CONFIG.whatsappDisplay,
  whatsappIntl: STORE_CONFIG.whatsappIntl,
  instagramHandle: STORE_CONFIG.instagramHandle,
  instagramUrl: STORE_CONFIG.instagramUrl,
  tiktokHandle: STORE_CONFIG.tiktokHandle,
  tiktokUrl: STORE_CONFIG.tiktokUrl,

  heroBadge: "TRUSTED SINCE 2022",
  heroTitleLine1: "JUAL BELI AKUN",
  heroTitleLine2: "& JOKI MLBB",
  heroDescription:
    "Pusat jual beli akun Mobile Legends terpercaya sejak 2022. Tersedia akun All Kosong / Monsep & layanan Joki Ranked 24 Jam bersama admin resmi.",
  heroTrustPills: ["Aman", "Nego / Harga Pas Jelas", "Trusted Seller", "Akun Bergaransi"],
  heroPrimaryCta: "Jual / Beli Akun",
  heroSecondaryCta: "Order Joki",

  catalogEyebrow: "Stok Resmi IMANNNXML",
  catalogTitlePrefix: "Katalog",
  catalogTitleHighlight: "Akun MLBB",
  catalogSubtitle:
    "Klik kartu akun untuk detail lengkap, status nego/harga pas, dan beli via WhatsApp.",
  catalogSeeAllText: "See All",

  testimonialEyebrow: "Bukti Transaksi & Ulasan Pembeli",
  testimonialTitle: "TESTIMONI",
  testimonialSubtitle:
    "Klik foto testimoni untuk memperbesar bukti transaksi dan ulasan pelanggan.",

  blogEyebrow: "Artikel & Panduan MLBB",
  blogTitlePrefix: "IMANNNXML",
  blogTitleHighlight: "BLOG",
  blogSeeAllText: "Lihat Semua Blog",

  faqEyebrow: "Informasi Penting",
  faqTitlePrefix: "Pertanyaan",
  faqTitleHighlight: "Umum",

  footerDescription:
    "Official Store Jual Beli Akun MLBB & Joki Ranked terpercaya sejak 2022. Pastikan selalu verifikasi nomor admin asli.",
  footerCopyright: `© ${new Date().getFullYear()} IMANNNXML Official Store. All rights reserved.`,
  footerDisclaimer:
    "Ilustrasi hero Mobile Legends: Bang Bang © MOONTON. IMANNNXML tidak berafiliasi dengan MOONTON.",
};

function pickStr(val: unknown, fallback: string, allowEmpty = false): string {
  if (typeof val !== "string") return fallback;
  const trimmed = val.trim();
  if (!trimmed && !allowEmpty) return fallback;
  return trimmed;
}

export function normalizeSiteContent(raw: unknown): SiteContentConfig {
  if (!raw || typeof raw !== "object") return DEFAULT_SITE_CONTENT;
  const o = raw as Partial<SiteContentConfig>;
  const pills = Array.isArray(o.heroTrustPills)
    ? o.heroTrustPills
        .map((p) => (typeof p === "string" ? p.trim() : ""))
        .filter((p) => p.length > 0)
    : DEFAULT_SITE_CONTENT.heroTrustPills;

  return {
    brandPrefix: pickStr(o.brandPrefix, DEFAULT_SITE_CONTENT.brandPrefix),
    brandHighlight: pickStr(o.brandHighlight, DEFAULT_SITE_CONTENT.brandHighlight, true),
    navHome: pickStr(o.navHome, DEFAULT_SITE_CONTENT.navHome),
    navCatalog: pickStr(o.navCatalog, DEFAULT_SITE_CONTENT.navCatalog),
    navJoki: pickStr(o.navJoki, DEFAULT_SITE_CONTENT.navJoki),
    navTestimonials: pickStr(o.navTestimonials, DEFAULT_SITE_CONTENT.navTestimonials),
    navFaq: pickStr(o.navFaq, DEFAULT_SITE_CONTENT.navFaq),
    navBlog: pickStr(o.navBlog, DEFAULT_SITE_CONTENT.navBlog),
    navChatCta: pickStr(o.navChatCta, DEFAULT_SITE_CONTENT.navChatCta),
    whatsappDisplay: pickStr(o.whatsappDisplay, DEFAULT_SITE_CONTENT.whatsappDisplay),
    whatsappIntl: pickStr(o.whatsappIntl, DEFAULT_SITE_CONTENT.whatsappIntl),
    instagramHandle: pickStr(o.instagramHandle, DEFAULT_SITE_CONTENT.instagramHandle),
    instagramUrl: pickStr(o.instagramUrl, DEFAULT_SITE_CONTENT.instagramUrl),
    tiktokHandle: pickStr(o.tiktokHandle, DEFAULT_SITE_CONTENT.tiktokHandle),
    tiktokUrl: pickStr(o.tiktokUrl, DEFAULT_SITE_CONTENT.tiktokUrl),

    heroBadge: pickStr(o.heroBadge, DEFAULT_SITE_CONTENT.heroBadge),
    heroTitleLine1: pickStr(o.heroTitleLine1, DEFAULT_SITE_CONTENT.heroTitleLine1),
    heroTitleLine2: pickStr(o.heroTitleLine2, DEFAULT_SITE_CONTENT.heroTitleLine2, true),
    heroDescription: pickStr(o.heroDescription, DEFAULT_SITE_CONTENT.heroDescription),
    heroTrustPills: pills,
    heroPrimaryCta: pickStr(o.heroPrimaryCta, DEFAULT_SITE_CONTENT.heroPrimaryCta),
    heroSecondaryCta: pickStr(o.heroSecondaryCta, DEFAULT_SITE_CONTENT.heroSecondaryCta),

    catalogEyebrow: pickStr(o.catalogEyebrow, DEFAULT_SITE_CONTENT.catalogEyebrow),
    catalogTitlePrefix: pickStr(o.catalogTitlePrefix, DEFAULT_SITE_CONTENT.catalogTitlePrefix, true),
    catalogTitleHighlight: pickStr(
      o.catalogTitleHighlight,
      DEFAULT_SITE_CONTENT.catalogTitleHighlight
    ),
    catalogSubtitle: pickStr(o.catalogSubtitle, DEFAULT_SITE_CONTENT.catalogSubtitle),
    catalogSeeAllText: pickStr(o.catalogSeeAllText, DEFAULT_SITE_CONTENT.catalogSeeAllText),

    testimonialEyebrow: pickStr(o.testimonialEyebrow, DEFAULT_SITE_CONTENT.testimonialEyebrow),
    testimonialTitle: pickStr(o.testimonialTitle, DEFAULT_SITE_CONTENT.testimonialTitle),
    testimonialSubtitle: pickStr(o.testimonialSubtitle, DEFAULT_SITE_CONTENT.testimonialSubtitle),

    blogEyebrow: pickStr(o.blogEyebrow, DEFAULT_SITE_CONTENT.blogEyebrow),
    blogTitlePrefix: pickStr(o.blogTitlePrefix, DEFAULT_SITE_CONTENT.blogTitlePrefix, true),
    blogTitleHighlight: pickStr(o.blogTitleHighlight, DEFAULT_SITE_CONTENT.blogTitleHighlight),
    blogSeeAllText: pickStr(o.blogSeeAllText, DEFAULT_SITE_CONTENT.blogSeeAllText),

    faqEyebrow: pickStr(o.faqEyebrow, DEFAULT_SITE_CONTENT.faqEyebrow),
    faqTitlePrefix: pickStr(o.faqTitlePrefix, DEFAULT_SITE_CONTENT.faqTitlePrefix, true),
    faqTitleHighlight: pickStr(o.faqTitleHighlight, DEFAULT_SITE_CONTENT.faqTitleHighlight),

    footerDescription: pickStr(o.footerDescription, DEFAULT_SITE_CONTENT.footerDescription),
    footerCopyright: pickStr(o.footerCopyright, DEFAULT_SITE_CONTENT.footerCopyright),
    footerDisclaimer: pickStr(o.footerDisclaimer, DEFAULT_SITE_CONTENT.footerDisclaimer),
  };
}
