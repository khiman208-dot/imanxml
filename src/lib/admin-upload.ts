import { createClient } from "@/lib/supabase/client";

export type AdminUploadBucket = "catalog-images" | "testimonial-images" | "blog-images";

export async function uploadAdminImage(
  bucket: AdminUploadBucket,
  folder: string,
  file: File
): Promise<string> {
  const supabase = createClient();
  const {
    data: { session },
  } = await supabase.auth.getSession();

  if (!session?.access_token) {
    throw new Error("Sesi login tidak ditemukan. Silakan keluar lalu login ulang.");
  }

  const fd = new FormData();
  fd.append("bucket", bucket);
  fd.append("folder", folder);
  fd.append("file", file);

  const res = await fetch("/api/admin/upload", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${session.access_token}`,
    },
    body: fd,
  });

  const json = await res.json();
  if (!res.ok) {
    throw new Error(json.error || "Gagal mengunggah gambar");
  }
  return json.url as string;
}
