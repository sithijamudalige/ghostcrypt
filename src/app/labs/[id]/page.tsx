import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { supabase } from "@/lib/supabase";
import JsonLd from "@/components/JsonLd";
import ArticleAnalyticsTracker from "@/components/ArticleAnalyticsTracker";
import { LAB_CURRICULUM } from "@/lib/labGuides";
import {
  buildPageMetadata,
  canonicalUrl,
  DEFAULT_OG_IMAGE,
  scoreTopicMatch,
  SITE_NAME,
  SITE_URL,
  SITE_YOUTUBE,
  stripMarkdownAndHtml,
} from "@/lib/seo";

export const revalidate = 60;

interface DownloadItem {
  label: string;
  url: string;
  type: "pdf" | "pkt" | "ipynb" | "other";
}

function extractDownloads(content: string): DownloadItem[] {
  if (!content) return [];
  const downloads: DownloadItem[] = [];
  const seenUrls = new Set<string>();

  const aRegex = /<a\s+[^>]*href=["']([^"']+)["'][^>]*>(.*?)<\/a>/gi;
  let match;
  while ((match = aRegex.exec(content)) !== null) {
    const url = match[1].trim();
    if (seenUrls.has(url)) continue;
    seenUrls.add(url);
    const rawLabel = match[2].replace(/<[^>]+>/g, "").trim();
    const lowerUrl = url.toLowerCase();
    const type: DownloadItem["type"] = lowerUrl.includes(".pdf")
      ? "pdf"
      : lowerUrl.includes(".pkt")
      ? "pkt"
      : lowerUrl.includes(".ipynb")
      ? "ipynb"
      : "other";
    downloads.push({
      label: rawLabel || "Download Lab Resource",
      url,
      type,
    });
  }

  const mdRegex = /\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/gi;
  while ((match = mdRegex.exec(content)) !== null) {
    const url = match[2].trim();
    if (seenUrls.has(url)) continue;
    seenUrls.add(url);
    const lowerUrl = url.toLowerCase();
    const type: DownloadItem["type"] = lowerUrl.includes(".pdf")
      ? "pdf"
      : lowerUrl.includes(".pkt")
      ? "pkt"
      : lowerUrl.includes(".ipynb")
      ? "ipynb"
      : "other";
    downloads.push({
      label: match[1].trim() || "Download Lab Resource",
      url,
      type,
    });
  }

  return downloads;
}

export async function generateMetadata(props: { params: Promise<{ id: string }> }) {
  const { id } = await props.params;
  const { data: lab } = await supabase
    .from("articles")
    .select("title, content, is_lab")
    .eq("id", id)
    .single();

  if (!lab) {
    return buildPageMetadata({
      title: "Lab Not Found | NETCAD",
      description: "The requested hands-on lab could not be found.",
      path: `/labs/${id}`,
      noindex: true,
    });
  }

  const curriculum = LAB_CURRICULUM[id];
  const desc =
    curriculum?.introduction ||
    stripMarkdownAndHtml(lab.content, 155) ||
    `Free hands-on networking lab: ${lab.title}. Download topologies, PDF guides, and verification steps on NETCAD.`;

  return buildPageMetadata({
    title: `${lab.title} — Hands-On Lab | NETCAD`,
    description: desc.length > 160 ? desc.slice(0, 157).trimEnd() + "..." : desc,
    path: `/labs/${id}`,
    type: "article",
  });
}

export default async function LabDetailPage(props: { params: Promise<{ id: string }> }) {
  const { id } = await props.params;

  const [{ data: lab, error }, { data: allArticles }, { data: allQuizzes }] = await Promise.all([
    supabase
      .from("articles")
      .select("*, profiles(full_name, email)")
      .eq("id", id)
      .single(),
    supabase
      .from("articles")
      .select("id, title")
      .eq("status", "published")
      .eq("is_lab", false),
    supabase.from("quizzes").select("id, title"),
  ]);

  if (error || !lab) {
    notFound();
  }

  const downloads = extractDownloads(lab.content || "");
  const curriculum = LAB_CURRICULUM[id];

  const relatedArticles = (allArticles || [])
    .map((a) => ({ ...a, score: scoreTopicMatch(lab.title, a.title) }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 3);

  const relatedQuizzes = (allQuizzes || [])
    .map((q) => ({ ...q, score: scoreTopicMatch(lab.title, q.title) }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 2);

  const authorName = lab.profiles?.full_name || "Sithija Mudalige";
  const pageUrl = canonicalUrl(`/labs/${id}`);

  const techArticleSchema = {
    "@context": "https://schema.org",
    "@type": "TechArticle",
    headline: lab.title,
    description:
      curriculum?.introduction ||
      stripMarkdownAndHtml(lab.content, 160) ||
      `Hands-on practical engineering lab for ${lab.title}.`,
    url: pageUrl,
    mainEntityOfPage: pageUrl,
    image: DEFAULT_OG_IMAGE,
    datePublished: lab.created_at,
    dateModified: lab.updated_at || lab.created_at,
    author: {
      "@type": "Person",
      name: authorName,
      url: `${SITE_URL}/about`,
    },
    publisher: {
      "@type": "Organization",
      name: SITE_NAME,
      logo: { "@type": "ImageObject", url: DEFAULT_OG_IMAGE },
    },
  };

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: canonicalUrl("/") },
      { "@type": "ListItem", position: 2, name: "Hands-On Labs", item: canonicalUrl("/labs") },
      { "@type": "ListItem", position: 3, name: lab.title, item: pageUrl },
    ],
  };

  return (
    <>
      <JsonLd data={techArticleSchema} />
      <JsonLd data={breadcrumbSchema} />
      <ArticleAnalyticsTracker type="lab" id={lab.id} title={lab.title} />

      <div className="orb orb-1"></div>
      <div className="orb orb-2"></div>

      <main
        style={{
          maxWidth: "980px",
          margin: "2rem auto 4rem auto",
          padding: "2rem",
          background: "rgba(255,255,255,0.02)",
          borderRadius: "16px",
          border: "1px solid var(--glass-border)",
        }}
      >
        <nav aria-label="Breadcrumb" style={{ fontSize: "0.85rem", color: "var(--text-secondary)", marginBottom: "1.5rem" }}>
          <Link href="/" style={{ color: "var(--accent)", textDecoration: "none" }}>Home</Link>
          <span style={{ margin: "0 0.5rem" }}>/</span>
          <Link href="/labs" style={{ color: "var(--accent)", textDecoration: "none" }}>Hands-On Labs</Link>
          <span style={{ margin: "0 0.5rem" }}>/</span>
          <span>{lab.title}</span>
        </nav>

        <div style={{ display: "flex", gap: "0.6rem", flexWrap: "wrap", marginBottom: "0.9rem" }}>
          <span style={{ background: "rgba(0, 229, 255, 0.12)", color: "var(--accent)", border: "1px solid rgba(0, 229, 255, 0.35)", padding: "4px 12px", borderRadius: "20px", fontSize: "0.78rem", fontWeight: 700 }}>
            {curriculum?.category || "HANDS-ON LAB"}
          </span>
          {curriculum && (
            <>
              <span style={{ background: "rgba(255,255,255,0.06)", color: "#e2e8f0", border: "1px solid rgba(255,255,255,0.12)", padding: "4px 12px", borderRadius: "20px", fontSize: "0.78rem", fontWeight: 600 }}>
                Level: {curriculum.difficulty}
              </span>
              <span style={{ background: "rgba(255,255,255,0.06)", color: "#e2e8f0", border: "1px solid rgba(255,255,255,0.12)", padding: "4px 12px", borderRadius: "20px", fontSize: "0.78rem", fontWeight: 600 }}>
                Est. Time: {curriculum.estimatedTime}
              </span>
            </>
          )}
        </div>

        <h1 style={{ fontSize: "2.3rem", color: "#fff", lineHeight: 1.25, marginBottom: "0.6rem" }}>
          {lab.title}
        </h1>
        <p style={{ color: "var(--text-secondary)", fontSize: "0.95rem", marginBottom: "1.5rem" }}>
          Prepared by <strong style={{ color: "#fff" }}>{authorName}</strong> &bull;{" "}
          Published {new Date(lab.created_at).toLocaleDateString()}
        </p>

        {/* Lab Introduction */}
        {curriculum && (
          <section style={{ marginBottom: "2rem", fontSize: "1.05rem", lineHeight: 1.75, color: "var(--text-primary)" }}>
            <p>{curriculum.introduction}</p>
          </section>
        )}

        {/* Objectives, Prerequisites & Tools */}
        {curriculum && (
          <section style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: "1.25rem", marginBottom: "2rem" }}>
            <div style={{ background: "rgba(0,0,0,0.35)", padding: "1.25rem", borderRadius: "12px", border: "1px solid var(--glass-border)" }}>
              <h2 style={{ fontSize: "1.1rem", color: "var(--accent)", marginBottom: "0.6rem" }}>Learning Objectives</h2>
              <ul style={{ margin: 0, paddingLeft: "1.25rem", color: "var(--text-secondary)", lineHeight: 1.65, fontSize: "0.92rem" }}>
                {curriculum.objectives.map((obj, idx) => (
                  <li key={idx}>{obj}</li>
                ))}
              </ul>
            </div>

            <div style={{ background: "rgba(0,0,0,0.35)", padding: "1.25rem", borderRadius: "12px", border: "1px solid var(--glass-border)" }}>
              <h2 style={{ fontSize: "1.1rem", color: "var(--accent)", marginBottom: "0.6rem" }}>Prerequisites &amp; Tools</h2>
              <p style={{ fontSize: "0.85rem", color: "#fff", fontWeight: 700, marginBottom: "0.3rem" }}>Prerequisites:</p>
              <ul style={{ margin: "0 0 0.8rem 0", paddingLeft: "1.25rem", color: "var(--text-secondary)", lineHeight: 1.55, fontSize: "0.9rem" }}>
                {curriculum.prerequisites.map((pre, idx) => (
                  <li key={idx}>{pre}</li>
                ))}
              </ul>
              <p style={{ fontSize: "0.85rem", color: "#fff", fontWeight: 700, marginBottom: "0.3rem" }}>Required Software:</p>
              <ul style={{ margin: 0, paddingLeft: "1.25rem", color: "var(--text-secondary)", lineHeight: 1.55, fontSize: "0.9rem" }}>
                {curriculum.tools.map((t, idx) => (
                  <li key={idx}>{t}</li>
                ))}
              </ul>
            </div>
          </section>
        )}

        {/* Downloadable Resources */}
        {downloads.length > 0 && (
          <section style={{ background: "rgba(0, 229, 255, 0.06)", border: "1px solid rgba(0, 229, 255, 0.25)", borderRadius: "12px", padding: "1.5rem", marginBottom: "2rem" }}>
            <h2 style={{ fontSize: "1.25rem", color: "#fff", marginBottom: "0.5rem" }}>
              Download Lab Topology &amp; Guides
            </h2>
            <p style={{ fontSize: "0.88rem", color: "var(--text-secondary)", marginBottom: "1rem" }}>
              Free educational files hosted directly by NETCAD for non-commercial student &amp; lab practice.
            </p>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "0.85rem" }}>
              {downloads.map((dl, idx) => (
                <a
                  key={idx}
                  href={dl.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    background: dl.type === "pdf" ? "rgba(248, 113, 113, 0.15)" : "var(--accent)",
                    color: dl.type === "pdf" ? "#fca5a5" : "#000",
                    border: dl.type === "pdf" ? "1px solid rgba(248, 113, 113, 0.4)" : "none",
                    padding: "10px 18px",
                    borderRadius: "8px",
                    fontWeight: 700,
                    textDecoration: "none",
                    fontSize: "0.92rem",
                  }}
                >
                  {dl.label}
                </a>
              ))}
            </div>
          </section>
        )}

        {/* Topology & Configuration Walkthrough */}
        {curriculum && (
          <>
            <section style={{ marginBottom: "2rem", background: "rgba(0,0,0,0.35)", borderRadius: "12px", border: "1px solid var(--glass-border)", padding: "1.5rem" }}>
              <h2 style={{ fontSize: "1.2rem", color: "var(--accent)", marginBottom: "0.75rem" }}>
                Lab Topology / Architecture
              </h2>
              <pre style={{ background: "rgba(0,0,0,0.55)", padding: "1rem", borderRadius: "8px", color: "#e2e8f0", overflowX: "auto", fontSize: "0.88rem", lineHeight: 1.5 }}>
                {curriculum.topologyAscii}
              </pre>
            </section>

            <section style={{ marginBottom: "2rem", background: "rgba(0,0,0,0.35)", borderRadius: "12px", border: "1px solid var(--glass-border)", padding: "1.5rem" }}>
              <h2 style={{ fontSize: "1.2rem", color: "var(--accent)", marginBottom: "0.75rem" }}>
                Step-by-Step Configuration Guide
              </h2>
              <ol style={{ paddingLeft: "1.4rem", color: "var(--text-primary)", lineHeight: 1.75, marginBottom: "1.25rem" }}>
                {curriculum.configurationSteps.map((step, idx) => (
                  <li key={idx} style={{ marginBottom: "0.4rem" }}>{step}</li>
                ))}
              </ol>
              <pre style={{ background: "rgba(0,0,0,0.6)", padding: "1rem", borderRadius: "8px", color: "#38bdf8", overflowX: "auto", fontSize: "0.88rem", lineHeight: 1.5 }}>
                {curriculum.cliOrCode}
              </pre>
            </section>

            <section style={{ marginBottom: "2rem", background: "rgba(0,0,0,0.35)", borderRadius: "12px", border: "1px solid var(--glass-border)", padding: "1.5rem" }}>
              <h2 style={{ fontSize: "1.2rem", color: "var(--accent)", marginBottom: "0.75rem" }}>
                Verification Commands &amp; Expected Output
              </h2>
              <ul style={{ paddingLeft: "1.25rem", color: "#38bdf8", fontFamily: "monospace", fontSize: "0.9rem", marginBottom: "1rem", lineHeight: 1.7 }}>
                {curriculum.verificationCommands.map((cmd, idx) => (
                  <li key={idx}>{cmd}</li>
                ))}
              </ul>
              <div style={{ fontSize: "0.85rem", color: "#94a3b8", marginBottom: "0.4rem" }}>Sample Expected Output:</div>
              <pre style={{ background: "rgba(0,0,0,0.6)", padding: "0.9rem", borderRadius: "8px", color: "#4ade80", overflowX: "auto", fontSize: "0.85rem", lineHeight: 1.45 }}>
                {curriculum.expectedOutput}
              </pre>
            </section>

            {/* Troubleshooting */}
            <section style={{ marginBottom: "2rem", background: "rgba(0,0,0,0.35)", borderRadius: "12px", border: "1px solid var(--glass-border)", padding: "1.5rem" }}>
              <h2 style={{ fontSize: "1.2rem", color: "#fbbf24", marginBottom: "0.75rem" }}>
                Common Pitfalls &amp; Troubleshooting
              </h2>
              <div style={{ display: "flex", flexDirection: "column", gap: "0.9rem" }}>
                {curriculum.troubleshooting.map((item, idx) => (
                  <div key={idx} style={{ background: "rgba(0,0,0,0.4)", padding: "1rem", borderRadius: "8px", borderLeft: "3px solid #fbbf24" }}>
                    <div style={{ fontWeight: 700, color: "#fff", marginBottom: "0.3rem" }}>Issue: {item.issue}</div>
                    <div style={{ color: "var(--text-secondary)", fontSize: "0.92rem", lineHeight: 1.55 }}>Fix: {item.fix}</div>
                  </div>
                ))}
              </div>
            </section>

            {/* Assessment Questions */}
            <section style={{ marginBottom: "2rem", background: "rgba(0,0,0,0.35)", borderRadius: "12px", border: "1px solid var(--glass-border)", padding: "1.5rem" }}>
              <h2 style={{ fontSize: "1.2rem", color: "var(--accent)", marginBottom: "0.75rem" }}>
                Self-Assessment Check
              </h2>
              <div style={{ display: "flex", flexDirection: "column", gap: "0.9rem" }}>
                {curriculum.exercises.map((ex, idx) => (
                  <details key={idx} style={{ background: "rgba(0,0,0,0.45)", padding: "1rem", borderRadius: "8px", border: "1px solid rgba(255,255,255,0.08)" }}>
                    <summary style={{ cursor: "pointer", fontWeight: 700, color: "#fff", fontSize: "0.95rem" }}>
                      Q{idx + 1}: {ex.question}
                    </summary>
                    <p style={{ marginTop: "0.65rem", marginBottom: 0, color: "#4ade80", fontSize: "0.92rem", lineHeight: 1.55 }}>
                      <strong>Answer:</strong> {ex.answer}
                    </p>
                  </details>
                ))}
              </div>
            </section>
          </>
        )}

        {/* Internal Linking: Related Articles & Quizzes */}
        <section style={{ marginTop: "2.5rem", paddingTop: "2rem", borderTop: "1px solid rgba(255,255,255,0.08)" }}>
          <h2 style={{ fontSize: "1.3rem", color: "#fff", marginBottom: "1rem" }}>
            Supporting Tutorials &amp; Practice Quizzes
          </h2>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: "1rem" }}>
            {relatedArticles.map((art) => (
              <Link
                key={art.id}
                href={`/blog/${art.id}`}
                style={{
                  display: "block",
                  padding: "1rem",
                  background: "rgba(0,0,0,0.35)",
                  border: "1px solid var(--glass-border)",
                  borderRadius: "10px",
                  textDecoration: "none",
                  color: "#fff",
                }}
              >
                <div style={{ fontSize: "0.75rem", color: "var(--accent)", fontWeight: 700, marginBottom: "0.3rem" }}>SUPPORTING TUTORIAL</div>
                <div style={{ fontWeight: 600, fontSize: "0.95rem" }}>{art.title} &rarr;</div>
              </Link>
            ))}

            {relatedQuizzes.map((qz) => (
              <Link
                key={qz.id}
                href={`/quizzes/${qz.id}`}
                style={{
                  display: "block",
                  padding: "1rem",
                  background: "rgba(0, 229, 255, 0.06)",
                  border: "1px solid rgba(0, 229, 255, 0.25)",
                  borderRadius: "10px",
                  textDecoration: "none",
                  color: "#fff",
                }}
              >
                <div style={{ fontSize: "0.75rem", color: "#38bdf8", fontWeight: 700, marginBottom: "0.3rem" }}>PRACTICE QUIZ</div>
                <div style={{ fontWeight: 600, fontSize: "0.95rem" }}>{qz.title} &rarr;</div>
              </Link>
            ))}
          </div>

          <div style={{ marginTop: "1.5rem", display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: "1rem" }}>
            <Link href="/labs" style={{ color: "var(--accent)", textDecoration: "none", fontWeight: 600 }}>
              &larr; All Hands-On Labs
            </Link>
            <a href={SITE_YOUTUBE} target="_blank" rel="noopener noreferrer" style={{ color: "#f87171", textDecoration: "none", fontWeight: 600 }}>
              Watch Video Walkthroughs on YouTube (@netcadit) &rarr;
            </a>
          </div>
        </section>
      </main>
    </>
  );
}
