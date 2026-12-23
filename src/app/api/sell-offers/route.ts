import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/server";

const ALLOWED_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);
const MAX_FILES = 5;
const MAX_BYTES = 4 * 1024 * 1024; // 4 MB per file after client compression

function makeShortId(): string {
  const chars = "abcdefghjkmnpqrstuvwxyz23456789";
  let out = "imn-";
  for (let i = 0; i < 6; i++) {
    out += chars[Math.floor(Math.random() * chars.length)];
  }
  return out;
}

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const serviceType =
      formData.get("service_type") === "jasa_posting" ? "jasa_posting" : "jual_akun";
    const sellerName = String(formData.get("seller_name") || "").trim().slice(0, 80);
    const highestRank = String(formData.get("highest_rank") || "").trim().slice(0, 80);
    const totalSkins = Number(formData.get("total_skins") || 0) || 0;
    const askingPriceRaw = String(formData.get("asking_price") || "0").replace(/[^\d]/g, "");
    const askingPrice = Number(askingPriceRaw || 0) || 0;
    const bindStatus = String(formData.get("bind_status") || "").trim().slice(0, 120);
    const platformStatus = String(formData.get("platform_status") || "").trim().slice(0, 120);
    const notes = String(formData.get("notes") || "").trim().slice(0, 1000);

    const files = formData.getAll("files").filter((v): v is File => v instanceof File && v.size > 0);
    if (files.length === 0) {
      return NextResponse.json(
        { error: "Minimal unggah 1 foto screenshot akun agar preview gambar muncul di WhatsApp." },
        { status: 400 }
      );
    }
    if (files.length > MAX_FILES) {
      return NextResponse.json(
        { error: `Maksimal ${MAX_FILES} foto dalam sekali penawaran.` },
        { status: 400 }
      );
    }

    for (const file of files) {
      if (!ALLOWED_TYPES.has(file.type)) {
        return NextResponse.json(
          { error: "Format gambar harus JPEG, PNG, atau WebP." },
          { status: 400 }
        );
      }
      if (file.size > MAX_BYTES) {
        return NextResponse.json(
          { error: "Ukuran tiap foto maksimal 4 MB." },
          { status: 400 }
        );
      }
    }

    const admin = createAdminClient();
    const offerId = makeShortId();
    const uploadedUrls: string[] = [];

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const ext = file.type === "image/png" ? "png" : file.type === "image/webp" ? "webp" : "jpg";
      const filePath = `${offerId}/${i + 1}-${Date.now()}.${ext}`;
      const arrayBuf = await file.arrayBuffer();

      const { error: uploadErr } = await admin.storage
        .from("sell-offers")
        .upload(filePath, Buffer.from(arrayBuf), {
          contentType: file.type,
          cacheControl: "31536000",
          upsert: false,
        });

      if (uploadErr) {
        return NextResponse.json(
          { error: "Gagal mengunggah foto ke server: " + uploadErr.message },
          { status: 500 }
        );
      }

      const { data: pubData } = admin.storage.from("sell-offers").getPublicUrl(filePath);
      uploadedUrls.push(pubData.publicUrl);
    }

    const { error: insertErr } = await admin.from("sell_offers").insert({
      id: offerId,
      seller_name: sellerName,
      highest_rank: highestRank,
      total_skins: totalSkins,
      asking_price: askingPrice,
      bind_status: bindStatus,
      platform_status: platformStatus,
      notes,
      service_type: serviceType,
      images: uploadedUrls,
    });

    if (insertErr) {
      return NextResponse.json(
        { error: "Gagal menyimpan penawaran: " + insertErr.message },
        { status: 500 }
      );
    }

    const forwardedHost = req.headers.get("x-forwarded-host");
    const forwardedProto = req.headers.get("x-forwarded-proto") || "https";
    const originHeader = req.headers.get("origin");
    const baseUrl = forwardedHost
      ? `${forwardedProto}://${forwardedHost}`
      : originHeader || process.env.NEXT_PUBLIC_SITE_URL || "https://imanxml.store";
    const offerUrl = `${baseUrl.replace(/\/$/, "")}/offer/${offerId}`;

    return NextResponse.json({
      id: offerId,
      offerUrl,
      images: uploadedUrls,
    });
  } catch (err) {
    console.error("sell-offers error:", err);
    return NextResponse.json({ error: "Terjadi kesalahan pada server." }, { status: 500 });
  }
}
