import { NextResponse } from "next/server";
import {
  getAdminSupabaseClient,
  requireAdminApiSession,
  verifyCsrfOrigin,
} from "@/lib/adminServer";

export const dynamic = "force-dynamic";

const MAX_FILE_BYTES = 25 * 1024 * 1024; // 25 MB
const BUCKET_EXTENSIONS: Record<string, Set<string>> = {
  article_images: new Set(["png", "jpg", "jpeg", "webp", "gif", "svg"]),
  labs: new Set(["pkt", "ipynb", "pdf"]),
};

function getSafeStorageKey(originalName: string): { key: string; ext: string } {
  const lastDot = originalName.lastIndexOf(".");
  const base = lastDot !== -1 ? originalName.substring(0, lastDot) : originalName;
  const ext = lastDot !== -1 ? originalName.substring(lastDot + 1) : "";

  const cleanBase = base
    .replace(/[—–]/g, "-")
    .replace(/[^a-zA-Z0-9_\-]/g, "_")
    .replace(/_+/g, "_")
    .replace(/^_+|_+$/g, "");

  const cleanExt = ext.replace(/[^a-zA-Z0-9]/g, "").toLowerCase();
  const prefix = Math.random().toString(36).substring(2, 10);
  return {
    key: `${prefix}_${cleanBase || "upload"}.${cleanExt}`,
    ext: cleanExt,
  };
}

export async function POST(req: Request) {
  const csrfErr = verifyCsrfOrigin(req);
  if (csrfErr) return csrfErr;

  const auth = await requireAdminApiSession();
  if (auth.error) return auth.error;

  try {
    const formData = await req.formData();
    const bucket = String(formData.get("bucket") || "");
    const file = formData.get("file");

    if (!BUCKET_EXTENSIONS[bucket]) {
      return NextResponse.json({ error: "Invalid storage bucket." }, { status: 400 });
    }
    if (!(file instanceof File)) {
      return NextResponse.json({ error: "Missing file upload." }, { status: 400 });
    }
    if (file.size <= 0 || file.size > MAX_FILE_BYTES) {
      return NextResponse.json(
        { error: "File size must be between 1 byte and 25 MB." },
        { status: 400 }
      );
    }

    const { key, ext } = getSafeStorageKey(file.name);
    if (!BUCKET_EXTENSIONS[bucket].has(ext)) {
      return NextResponse.json(
        { error: `File type .${ext} is not permitted for ${bucket}.` },
        { status: 400 }
      );
    }

    const arrayBuf = await file.arrayBuffer();
    const sb = getAdminSupabaseClient();

    const { error } = await sb.storage
      .from(bucket)
      .upload(key, Buffer.from(arrayBuf), {
        contentType: file.type || "application/octet-stream",
        upsert: false,
      });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    const {
      data: { publicUrl },
    } = sb.storage.from(bucket).getPublicUrl(key);

    return NextResponse.json({ success: true, fileName: key, publicUrl }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Upload failed." }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  const csrfErr = verifyCsrfOrigin(req);
  if (csrfErr) return csrfErr;

  const auth = await requireAdminApiSession();
  if (auth.error) return auth.error;

  const { searchParams } = new URL(req.url);
  const bucket = searchParams.get("bucket") || "";
  const fileName = searchParams.get("fileName") || "";

  if (!BUCKET_EXTENSIONS[bucket] || !fileName || fileName.includes("..")) {
    return NextResponse.json({ error: "Invalid bucket or fileName." }, { status: 400 });
  }

  const sb = getAdminSupabaseClient();
  const { error } = await sb.storage.from(bucket).remove([fileName]);
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  return NextResponse.json({ success: true });
}
