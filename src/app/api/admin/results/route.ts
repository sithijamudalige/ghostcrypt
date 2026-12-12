import { NextResponse } from "next/server";
import { getAdminSupabaseClient, requireAdminApiSession } from "@/lib/adminServer";

export const dynamic = "force-dynamic";

export async function GET() {
  const auth = await requireAdminApiSession();
  if (auth.error) return auth.error;

  const sb = getAdminSupabaseClient();
  const { data, error } = await sb
    .from("quiz_results")
    .select("*, profiles(full_name, email), quizzes(title)")
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  return NextResponse.json({ results: data || [] });
}
