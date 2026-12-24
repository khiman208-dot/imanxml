import fs from "node:fs";
import path from "node:path";
import pg from "pg";

const { Client } = pg;

const conn = process.env.SUPABASE_DATABASE_URL;
if (!conn) {
  console.error("Set SUPABASE_DATABASE_URL in .env.local or environment before running setup-db.mjs");
  process.exit(1);
}

async function main() {
  const schemaPath = path.join(process.cwd(), "supabase", "schema.sql");
  const sql = fs.readFileSync(schemaPath, "utf8");

  const client = new Client({
    connectionString: conn,
    ssl: { rejectUnauthorized: false },
  });

  await client.connect();
  await client.query(sql);
  await client.query(`
    ALTER TABLE public.accounts
      ADD COLUMN IF NOT EXISTS discount_percent integer NOT NULL DEFAULT 0,
      ADD COLUMN IF NOT EXISTS lane_category text NOT NULL DEFAULT '';
    ALTER TABLE public.sell_offers
      ADD COLUMN IF NOT EXISTS platform_status text NOT NULL DEFAULT '';
  `);

  const tablesRes = await client.query(
    "SELECT table_name FROM information_schema.tables WHERE table_schema = 'public' ORDER BY table_name"
  );
  console.log("Tables:", tablesRes.rows.map((r) => r.table_name));

  // Check if accounts table is empty; seed 3 starter showcase accounts if empty
  const accCount = await client.query("SELECT count(*)::int AS c FROM public.accounts");
  if (accCount.rows[0].c === 0) {
    await client.query(`
      INSERT INTO public.accounts (code, title, price, negotiable, rank, total_skins, bind_status, description, heroes, skins, skin_tiers, images, status, featured)
      VALUES
      (
        'AKUN-001',
        'Akun Kolektor Hayabusa Shura & Lunox Legend — All Kosong Siap Take',
        1650000,
        true,
        'Mythical Glory 68 Bintang',
        312,
        'All Kosong / Monsep (Take SGmail Fresh)',
        'Akun kolektor terawat sejak season lama. Skin utama: Hayabusa Shura (11.11), Lunox Divine Goddess (Legend), Ling Serene Plume (Collector). Emblem max semua, recall & efek spawn lengkap. Aman bergaransi anti-hackback.',
        ARRAY['Hayabusa', 'Lunox', 'Ling', 'Lancelot'],
        ARRAY['Hayabusa - Shura', 'Lunox - Divine Goddess', 'Ling - Serene Plume', 'Lancelot - Swordmaster'],
        ARRAY['Legend', 'Collector', '11.11', 'Epic', 'Starlight'],
        ARRAY['/images/heroes/hayabusa.webp', '/images/heroes/lunox.webp'],
        'available',
        true
      ),
      (
        'AKUN-002',
        'Akun High Rank Assassin Fast Hand Ling & Lancelot Collector/Dawning',
        850000,
        false,
        'Mythical Immortal 105 Bintang',
        184,
        'All Kosong / Monsep',
        'Cocok untuk push rank & turnamen. Winrate assassin tinggi, emblem Assassin & Fighter level 60. Bonus banyak skin Epic Shop & Starlight aktif.',
        ARRAY['Ling', 'Lancelot', 'Fanny', 'Gusion'],
        ARRAY['Ling - Serene Plume', 'Lancelot - Swordmaster', 'Gusion - Cosmic Gleam'],
        ARRAY['Collector', 'Legend', 'Epic', 'Starlight'],
        ARRAY['/images/heroes/ling.webp', '/images/heroes/lancelot.webp'],
        'available',
        true
      ),
      (
        'AKUN-003',
        'Akun Starter Goldlane Miya & Marksman Siap Push Rank',
        220000,
        true,
        'Legend II',
        64,
        'Moonton Sepaket (Take Email)',
        'Akun ramah di kantong untuk main santai atau smurfing. Banyak hero marksman & mage meta terbuka, emblem Marksman max.',
        ARRAY['Miya', 'Layla', 'Brody', 'Melissa'],
        ARRAY['Miya - Moonlight Archer', 'Miya - Modena Butterfly'],
        ARRAY['Legend', 'Special', 'Elite'],
        ARRAY['/images/heroes/miya.webp'],
        'available',
        false
      )
    `);
    console.log("Seeded 3 showcase accounts.");
  }

  // Seed 2 starter blog posts if empty
  const blogCount = await client.query("SELECT count(*)::int AS c FROM public.blog_posts");
  if (blogCount.rows[0].c === 0) {
    await client.query(`
      INSERT INTO public.blog_posts (title, slug, excerpt, content_html, thumbnail_url, category, tags, reading_minutes, published)
      VALUES
      (
        'Panduan Aman Beli Akun MLBB: Cara Cek All Kosong & Hindari Akun Clone',
        'panduan-aman-beli-akun-mlbb-cek-all-kosong',
        'Pelajari istilah Monsep, All Kosong, Take SGmail, dan langkah wajib memverifikasi nomor admin asli sebelum bertransaksi.',
        '<h2>1. Pahami Istilah Bind Akun MLBB</h2><p>Sebelum membeli akun Mobile Legends, pastikan kamu memahami kondisi bind akun agar tidak terkendala saat serah terima:</p><ul><li><strong>All Kosong / Unbind:</strong> Akun hanya terhubung ke Moonton (atau Google/VK/TikTok sudah dilepas semua), sehingga jauh lebih aman.</li><li><strong>Monsep (Moonton Sepaket):</strong> Email utama Moonton ikut diserahkan sepenuhnya kepada pembeli beserta akses pergantian email.</li><li><strong>Take SGmail Fresh:</strong> Email pengambilalihan disiapkan dalam kondisi baru tanpa riwayat pemulihan mencurigakan.</li></ul><h2>2. Selalu Verifikasi Kontak Resmi Admin</h2><p>Pastikan transaksi hanya dilakukan melalui nomor WhatsApp resmi <strong>0858 1057 2020</strong> dan sosial media resmi <strong>@aku.imannnn</strong> / <strong>@imannnxml.id</strong>. Jangan pernah tergiur harga tidak masuk akal dari akun clone.</p><blockquote><p>Tips: Simpan bukti transaksi dan lakukan pergantian password serta verifikasi sekunder segera setelah serah terima selesai.</p></blockquote>',
        '/images/heroes/lunox.webp',
        'Keamanan Akun',
        ARRAY['Panduan Beli', 'Monsep', 'Anti Scam'],
        3,
        true
      ),
      (
        'Cara Memaksimalkan Harga Jual Akun MLBB & Jasa Posting 10K di IMANNNXML',
        'cara-maksimalkan-harga-jual-akun-mlbb-jasa-posting',
        'Mau akun MLBB cepat laku dengan harga terbaik? Simak persiapan screenshot, pengecekan bind, hingga opsi Jasa Posting Rp10.000.',
        '<h2>Persiapan Sebelum Menjual Akun</h2><p>Nilai jual akun MLBB tidak hanya ditentukan dari rank tertinggi, tetapi juga koleksi skin langka seperti <strong>Legend, Collector, The Aspirants, KOF, dan Kolaborasi Anime</strong> serta kebersihan status bind.</p><ol><li>Siapkan screenshot profil utama, jumlah total skin, dan daftar skin tier tinggi.</li><li>Pastikan status bind bersih (<em>All Kosong</em> lebih diminati pembeli).</li><li>Gunakan form <strong>Jual Akun</strong> di beranda untuk mengirim foto beserta link preview langsung ke WhatsApp admin.</li></ol><h2>Butuh Akun Cepat Laku? Coba Jasa Posting 10K</h2><p>Selain beli putus, IMANNNXML menyediakan <strong>Jasa Posting Akun ML</strong> seharga <strong>Rp10.000</strong> agar akunmu tampil di jaringan media sosial resmi kami (tambah Rp5.000 untuk repost Story WhatsApp).</p>',
        '/images/heroes/lancelot.webp',
        'Tips Jual Akun',
        ARRAY['Jual Akun', 'Jasa Posting', 'Tips Seller'],
        2,
        true
      )
    `);
    console.log("Seeded 2 starter blog posts.");
  }

  await client.end();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
