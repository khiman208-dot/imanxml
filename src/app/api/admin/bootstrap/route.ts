import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/server";

export async function GET() {
  try {
    const admin = createAdminClient();
    const { data, error } = await admin.auth.admin.listUsers({ page: 1, perPage: 1 });
    if (error) {
      return NextResponse.json({ needsSetup: false, error: error.message }, { status: 500 });
    }
    return NextResponse.json({ needsSetup: (data?.users?.length || 0) === 0 });
  } catch {
    return NextResponse.json({ needsSetup: false }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const admin = createAdminClient();
    const { data: listData, error: listErr } = await admin.auth.admin.listUsers({
      page: 1,
      perPage: 1,
    });
    if (listErr) {
      return NextResponse.json({ error: listErr.message }, { status: 500 });
    }
    if ((listData?.users?.length || 0) > 0) {
      return NextResponse.json(
        { error: "Admin sudah terdaftar. Silakan login menggunakan akun admin." },
        { status: 403 }
      );
    }

    const body = await req.json();
    const email = String(body.email || "").trim().toLowerCase();
    const password = String(body.password || "");

    if (!email.includes("@") || password.length < 8) {
      return NextResponse.json(
        { error: "Email harus valid dan password minimal 8 karakter." },
        { status: 400 }
      );
    }

    const { data, error } = await admin.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
    });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    return NextResponse.json({ ok: true, email: data.user?.email });
  } catch {
    return NextResponse.json({ error: "Gagal membuat akun admin." }, { status: 500 });
  }
}
