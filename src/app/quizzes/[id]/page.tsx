import React from "react";
import { notFound } from "next/navigation";
import { supabase } from "@/lib/supabase";
import TakeQuizClient from "@/components/TakeQuizClient";
import JsonLd from "@/components/JsonLd";
import { buildPageMetadata, canonicalUrl, SITE_NAME } from "@/lib/seo";

export const revalidate = 60;

export async function generateMetadata(props: { params: Promise<{ id: string }> }) {
  const { id } = await props.params;
  const { data: quiz } = await supabase
    .from("quizzes")
    .select("title, description")
    .eq("id", id)
    .single();

  if (!quiz) {
    return buildPageMetadata({
      title: "Quiz Not Found | NETCAD",
      description: "The requested practice quiz could not be found.",
      path: `/quizzes/${id}`,
      noindex: true,
    });
  }

  return buildPageMetadata({
    title: `${quiz.title} | NETCAD`,
    description: quiz.description || `Test your networking & CCNA knowledge with ${quiz.title} on NETCAD.`,
    path: `/quizzes/${id}`,
  });
}

export default async function QuizPage(props: { params: Promise<{ id: string }> }) {
  const { id } = await props.params;
  const [{ data: quiz }, { data: questions }] = await Promise.all([
    supabase.from("quizzes").select("*").eq("id", id).single(),
    supabase.from("questions").select("*").eq("quiz_id", id),
  ]);

  if (!quiz) {
    notFound();
  }

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: canonicalUrl("/") },
      { "@type": "ListItem", position: 2, name: "Quizzes", item: canonicalUrl("/quizzes") },
      { "@type": "ListItem", position: 3, name: quiz.title, item: canonicalUrl(`/quizzes/${id}`) },
    ],
  };

  const learningSchema = {
    "@context": "https://schema.org",
    "@type": "Quiz",
    name: quiz.title,
    description: quiz.description,
    url: canonicalUrl(`/quizzes/${id}`),
    provider: { "@type": "Organization", name: SITE_NAME, url: canonicalUrl("/") },
  };

  return (
    <>
      <JsonLd data={breadcrumbSchema} />
      <JsonLd data={learningSchema} />
      <TakeQuizClient quizId={id} initialQuiz={quiz} initialQuestions={questions || []} />
    </>
  );
}
