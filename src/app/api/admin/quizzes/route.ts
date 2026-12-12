import { NextResponse } from "next/server";
import {
  getAdminSupabaseClient,
  isValidUuid,
  requireAdminApiSession,
  verifyCsrfOrigin,
} from "@/lib/adminServer";

export const dynamic = "force-dynamic";

export async function GET() {
  const auth = await requireAdminApiSession();
  if (auth.error) return auth.error;

  const sb = getAdminSupabaseClient();
  const { data, error } = await sb
    .from("quizzes")
    .select("*")
    .order("created_at", { ascending: true });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  return NextResponse.json({ quizzes: data || [] });
}

export async function POST(req: Request) {
  const csrfErr = verifyCsrfOrigin(req);
  if (csrfErr) return csrfErr;

  const auth = await requireAdminApiSession();
  if (auth.error) return auth.error;

  try {
    const body = await req.json();
    const title = typeof body?.title === "string" ? body.title.trim() : "";
    const description = typeof body?.description === "string" ? body.description.trim() : "";

    if (!title || title.length > 200) {
      return NextResponse.json({ error: "Valid quiz title (1-200 chars) is required." }, { status: 400 });
    }

    const sb = getAdminSupabaseClient();
    const { data, error } = await sb
      .from("quizzes")
      .insert([{ title, description }])
      .select()
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
    return NextResponse.json({ success: true, quiz: data }, { status: 201 });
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
    const description = typeof body?.description === "string" ? body.description.trim() : "";

    if (!isValidUuid(id) || !title) {
      return NextResponse.json({ error: "Valid quiz ID and title are required." }, { status: 400 });
    }

    const sb = getAdminSupabaseClient();
    const { error } = await sb
      .from("quizzes")
      .update({ title, description })
      .eq("id", id);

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
    return NextResponse.json({ error: "Invalid quiz ID." }, { status: 400 });
  }

  const sb = getAdminSupabaseClient();
  const { error } = await sb.from("quizzes").delete().eq("id", id!);
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  return NextResponse.json({ success: true });
}
