import { NextResponse } from "next/server";
import {
  getAdminSupabaseClient,
  isValidUuid,
  requireAdminApiSession,
  verifyCsrfOrigin,
} from "@/lib/adminServer";

export const dynamic = "force-dynamic";

const ALLOWED_STATUSES = new Set(["pending", "published", "rejected"]);

function normalizeYoutubeId(raw: unknown): string {
  if (typeof raw !== "string") return "";
  const val = raw.trim();
  if (!val) return "";
  if (val.includes("v=")) return val.split("v=")[1].split("&")[0].slice(0, 32);
  if (val.includes("youtu.be/")) return val.split("youtu.be/")[1].split("?")[0].slice(0, 32);
  return val.slice(0, 32);
}

export async function GET() {
  const auth = await requireAdminApiSession();
  if (auth.error) return auth.error;

  const sb = getAdminSupabaseClient();
  const { data, error } = await sb
    .from("articles")
    .select("*, profiles(email)")
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  return NextResponse.json({ articles: data || [] });
}

export async function POST(req: Request) {
  const csrfErr = verifyCsrfOrigin(req);
  if (csrfErr) return csrfErr;

  const auth = await requireAdminApiSession();
  if (auth.error) return auth.error;

  try {
    const body = await req.json();
    const title = typeof body?.title === "string" ? body.title.trim() : "";
    const content = typeof body?.content === "string" ? body.content : "";
    const youtubeId = normalizeYoutubeId(body?.youtube_id);
    const isLab = Boolean(body?.is_lab);
    const status = typeof body?.status === "string" && ALLOWED_STATUSES.has(body.status) ? body.status : "published";

    if (!title || title.length > 300) {
      return NextResponse.json({ error: "Valid title (1-300 chars) is required." }, { status: 400 });
    }
    if (!content.trim()) {
      return NextResponse.json({ error: "Content cannot be empty." }, { status: 400 });
    }

    const sb = getAdminSupabaseClient();
    const { data, error } = await sb
      .from("articles")
      .insert([
        {
          title,
          content,
          youtube_id: youtubeId || null,
          is_lab: isLab,
          status,
        },
      ])
      .select()
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
    return NextResponse.json({ success: true, article: data }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }
}

export async function PUT(req: Request) {
  const csrfErr = verifyCsrfOrigin(req);
  if (csrfErr) return csrfErr;

  const auth = await requireAdminApiSession();
  if (auth.error) return auth.error;

  try {
    const body = await req.json();
    const id = typeof body?.id === "string" ? body.id : "";
    const title = typeof body?.title === "string" ? body.title.trim() : "";
    const content = typeof body?.content === "string" ? body.content : "";
    const youtubeId = normalizeYoutubeId(body?.youtube_id);
    const isLab = Boolean(body?.is_lab);
    const status = typeof body?.status === "string" && ALLOWED_STATUSES.has(body.status) ? body.status : "published";

    if (!isValidUuid(id)) {
      return NextResponse.json({ error: "Invalid article ID." }, { status: 400 });
    }
    if (!title || title.length > 300) {
      return NextResponse.json({ error: "Valid title (1-300 chars) is required." }, { status: 400 });
    }
    if (!content.trim()) {
      return NextResponse.json({ error: "Content cannot be empty." }, { status: 400 });
    }

    const sb = getAdminSupabaseClient();
    const { error } = await sb
      .from("articles")
      .update({
        title,
        content,
        youtube_id: youtubeId || null,
        is_lab: isLab,
        status,
      })
      .eq("id", id);

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }
}

export async function PATCH(req: Request) {
  const csrfErr = verifyCsrfOrigin(req);
  if (csrfErr) return csrfErr;

  const auth = await requireAdminApiSession();
  if (auth.error) return auth.error;

  try {
    const body = await req.json();
    const id = typeof body?.id === "string" ? body.id : "";
    const status = typeof body?.status === "string" ? body.status : "";

    if (!isValidUuid(id) || !ALLOWED_STATUSES.has(status)) {
      return NextResponse.json({ error: "Invalid article ID or status." }, { status: 400 });
    }

    const sb = getAdminSupabaseClient();
    const { error } = await sb.from("articles").update({ status }).eq("id", id);
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }
}

export async function DELETE(req: Request) {
  const csrfErr = verifyCsrfOrigin(req);
  if (csrfErr) return csrfErr;

  const auth = await requireAdminApiSession();
  if (auth.error) return auth.error;

  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!isValidUuid(id)) {
    return NextResponse.json({ error: "Invalid article ID." }, { status: 400 });
  }

  const sb = getAdminSupabaseClient();
  const { error } = await sb.from("articles").delete().eq("id", id!);
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  return NextResponse.json({ success: true });
}
