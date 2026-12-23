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

export function buildWaUrl(message: string): string {
  return `https://wa.me/${STORE_CONFIG.whatsappIntl}?text=${encodeURIComponent(message)}`;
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
  { tier: "Full Grading", rate: 10000, unit: "per match / grading" },
];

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
