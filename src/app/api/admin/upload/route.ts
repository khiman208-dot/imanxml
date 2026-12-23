import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/server";

const ALLOWED_BUCKETS = new Set(["catalog-images", "testimonial-images", "blog-images"]);
const ALLOWED_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);
const MAX_BYTES = 5 * 1024 * 1024;

export async function POST(req: NextRequest) {
  try {
    const authHeader = req.headers.get("authorization") || "";
    const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7).trim() : "";
    if (!token) {
      return NextResponse.json(
        { error: "Sesi login admin tidak ditemukan. Silakan login ulang." },
        { status: 401 }
      );
    }

    const admin = createAdminClient();
    const { data: userData, error: userErr } = await admin.auth.getUser(token);
    if (userErr || !userData?.user) {
      return NextResponse.json(
        { error: "Sesi admin tidak valid atau sudah berakhir. Silakan login ulang." },
        { status: 401 }
      );
    }

    const formData = await req.formData();
    const bucket = String(formData.get("bucket") || "");
    const folder = String(formData.get("folder") || "uploads")
      .replace(/[^a-zA-Z0-9_-]/g, "")
      .slice(0, 40) || "uploads";
    const file = formData.get("file");

    if (!ALLOWED_BUCKETS.has(bucket)) {
      return NextResponse.json({ error: "Bucket penyimpanan tidak valid." }, { status: 400 });
    }
    if (!(file instanceof File) || file.size === 0) {
      return NextResponse.json({ error: "File gambar tidak ditemukan." }, { status: 400 });
    }
    if (!ALLOWED_TYPES.has(file.type)) {
      return NextResponse.json(
        { error: "Format gambar harus JPG, PNG, atau WebP." },
        { status: 400 }
      );
    }
    if (file.size > MAX_BYTES) {
      return NextResponse.json({ error: "Ukuran gambar maksimal 5 MB." }, { status: 400 });
    }

    const safeName =
      file.name.replace(/[^a-zA-Z0-9._-]/g, "-").slice(-60) || "image.webp";
    const filePath = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 6)}-${safeName}`;
    const arrayBuffer = await file.arrayBuffer();

    const { error: uploadErr } = await admin.storage
      .from(bucket)
      .upload(filePath, Buffer.from(arrayBuffer), {
        contentType: file.type,
        cacheControl: "31536000",
        upsert: false,
      });

    if (uploadErr) {
      return NextResponse.json({ error: uploadErr.message }, { status: 500 });
    }

    const { data: pub } = admin.storage.from(bucket).getPublicUrl(filePath);
    return NextResponse.json({ url: pub.publicUrl, path: filePath });
  } catch (err) {
    console.error("admin upload error:", err);
    return NextResponse.json(
      { error: "Terjadi kesalahan saat mengunggah gambar." },
      { status: 500 }
    );
  }
}
