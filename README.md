# IMANNNXML Store (`imanxml.store`)

Website resmi jual beli akun Mobile Legends, Jasa Posting 10K, Jasa Joki Ranked, Testimoni, Blog, dan Panel Admin terhubung dengan **Supabase**.

## Fitur Utama
- **Beranda & Hero Section**: Artwork hero interaktif, CTA **Jual / Beli Akun**, **Order Joki**, dan **Jasa Posting 10K**.
- **Jual Akun + Preview Gambar WhatsApp**: Upload foto screenshot terkompres ke Supabase Storage (`sell-offers`) → menghasilkan tautan `/offer/[id]` dengan Open Graph (`og:image`) untuk diteruskan langsung ke `wa.me/6285810572020`.
- **Katalog Akun (`/katalog`)**: Filter Harga Akun, Total Skin, Skin yang Diinginkan, dan Skin dari Hero yang Diinginkan (133 Hero & 1.210+ Skin MLBB). Detail akun menampilkan status **Bisa Ditawar / Harga Pas** tepat di bawah judul.
- **Jasa Joki MLBB**: Kalkulator harga joki otomatis per tier & bintang.
- **Testimoni ("APA KATA MEREKA")**: Galeri foto bukti transaksi dengan pop-up lightbox.
- **Blog (`/blog`)**: Halaman artikel & panduan MLBB dengan SEO Open Graph.
- **Admin Panel (`/admin`)**: Akses langsung lewat URL `/admin` (tidak ditampilkan di navbar publik) untuk kelola Katalog Akun (termasuk shortcut **Sold** & sakelar **Nego ON/OFF**), Testimoni, Blog Editor profesional (TipTap + kompresi gambar WebP), dan Tawaran Masuk.

---

## Cara Upload ke GitHub & Deploy ke Vercel (`https://imanxml.store`)

### 1. Push ke GitHub
Pastikan `.env.local` **tidak** ter-commit (sudah masuk di `.gitignore`).
```bash
git init
git add .
git commit -m "Initial commit imanxml.store"
git branch -M main
git remote add origin https://github.com/USERNAME/imanxml-store.git
git push -u origin main
```

### 2. Deploy ke Vercel
1. Login ke [Vercel](https://vercel.com), pilih **Add New → Project**, lalu import repository GitHub kamu.
2. Pada bagian **Environment Variables**, masukkan variabel berikut (lihat contoh di `.env.example`):
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
   - `SUPABASE_URL`
   - `SUPABASE_PUBLISHABLE_KEY`
   - `SUPABASE_SECRET_KEY`
   - `NEXT_PUBLIC_SITE_URL` = `https://imanxml.store`
   - `NEXT_PUBLIC_WHATSAPP_NUMBER` = `6285810572020`
3. Klik **Deploy**.

### 3. Hubungkan Custom Domain `imanxml.store`
1. Di Dashboard Vercel → **Settings → Domains**, tambahkan `imanxml.store` dan `www.imanxml.store`.
2. Arahkan DNS domain kamu (`A` record / `CNAME`) sesuai instruksi Vercel hingga SSL aktif.
3. Di **Supabase Dashboard → Authentication → URL Configuration**, atur:
   - **Site URL**: `https://imanxml.store`
   - **Redirect URLs**: `https://imanxml.store/**`

---

## Menjalankan Secara Lokal
```bash
npm install
npm run dev
```
Buka `http://localhost:3000`.
