import { NextResponse } from "next/server";
import {
  getAdminSupabaseClient,
  isValidUuid,
  requireAdminApiSession,
  verifyCsrfOrigin,
} from "@/lib/adminServer";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const auth = await requireAdminApiSession();
  if (auth.error) return auth.error;

  const { searchParams } = new URL(req.url);
  const quizId = searchParams.get("quizId");
  if (!isValidUuid(quizId)) {
    return NextResponse.json({ error: "Invalid quizId." }, { status: 400 });
  }

  const sb = getAdminSupabaseClient();
  const { data, error } = await sb
    .from("questions")
    .select("*")
    .eq("quiz_id", quizId!)
    .order("created_at", { ascending: true });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  return NextResponse.json({ questions: data || [] });
}

export async function POST(req: Request) {
  const csrfErr = verifyCsrfOrigin(req);
  if (csrfErr) return csrfErr;

  const auth = await requireAdminApiSession();
  if (auth.error) return auth.error;

  try {
    const body = await req.json();
    const quizRef = typeof body?.quizRef === "string" ? body.quizRef.trim() : "";
    const questionText = typeof body?.question_text === "string" ? body.question_text.trim() : "";
    const options = Array.isArray(body?.options) ? body.options.map((o: unknown) => String(o || "").trim()) : [];
    const correctAnswer = typeof body?.correct_answer === "string" ? body.correct_answer.trim() : "";

    if (!quizRef || !questionText || options.length !== 4 || options.some((o: string) => !o) || !options.includes(correctAnswer)) {
      return NextResponse.json(
        { error: "Quiz, question text, 4 non-empty options, and matching correct_answer are required." },
        { status: 400 }
      );
    }

    const sb = getAdminSupabaseClient();
    let quizId = quizRef;

    if (!isValidUuid(quizRef)) {
      const { data: qData, error: qErr } = await sb
        .from("quizzes")
        .select("id")
        .ilike("title", quizRef)
        .single();
      if (qErr || !qData) {
        return NextResponse.json(
          { error: "Could not find a Quiz with that title." },
          { status: 404 }
        );
      }
      quizId = qData.id;
    }

    const { data, error } = await sb
      .from("questions")
      .insert([
        {
          quiz_id: quizId,
          question_text: questionText,
          options,
          correct_answer: correctAnswer,
        },
      ])
      .select()
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
    return NextResponse.json({ success: true, question: data }, { status: 201 });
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
    const questionText = typeof body?.question_text === "string" ? body.question_text.trim() : "";
    const options = Array.isArray(body?.options) ? body.options.map((o: unknown) => String(o || "").trim()) : [];
    const correctAnswer = typeof body?.correct_answer === "string" ? body.correct_answer.trim() : "";

    if (!isValidUuid(id) || !questionText || options.length !== 4 || options.some((o: string) => !o) || !options.includes(correctAnswer)) {
      return NextResponse.json({ error: "Invalid question update payload." }, { status: 400 });
    }

    const sb = getAdminSupabaseClient();
    const { error } = await sb
      .from("questions")
      .update({
        question_text: questionText,
        options,
        correct_answer: correctAnswer,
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

export async function DELETE(req: Request) {
  const csrfErr = verifyCsrfOrigin(req);
  if (csrfErr) return csrfErr;

  const auth = await requireAdminApiSession();
  if (auth.error) return auth.error;

  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!isValidUuid(id)) {
    return NextResponse.json({ error: "Invalid question ID." }, { status: 400 });
  }

  const sb = getAdminSupabaseClient();
  const { error } = await sb.from("questions").delete().eq("id", id!);
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  return NextResponse.json({ success: true });
}
