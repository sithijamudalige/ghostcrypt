import React from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import { SITE_URL } from "@/lib/seo";
import { requireAdminSession } from "@/lib/adminServer";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export default async function AdminSeoDashboard() {
  await requireAdminSession();
  const [{ data: allPosts }, { data: quizzes }] = await Promise.all([
    supabase
      .from("articles")
      .select("id, title, status, is_lab, content, views, likes, created_at")
      .order("created_at", { ascending: false }),
    supabase.from("quizzes").select("id, title"),
  ]);

  const posts = allPosts || [];
  const publishedArticles = posts.filter((p) => p.status === "published" && !p.is_lab);
  const publishedLabs = posts.filter((p) => p.status === "published" && p.is_lab);
  const thinArticles = publishedArticles.filter(
    (a) => (a.content ? a.content.split(/\s+/).filter(Boolean).length : 0) < 250
  );
  const totalViews = posts.reduce((acc, p) => acc + (p.views || 0), 0);
  const totalLikes = posts.reduce((acc, p) => acc + (p.likes || 0), 0);

  const gaConfigured = Boolean(process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID);
  const clarityConfigured = Boolean(process.env.NEXT_PUBLIC_CLARITY_PROJECT_ID);

  return (
    <div style={{ maxWidth: "1100px", margin: "0 auto", padding: "1rem" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "1rem", marginBottom: "2rem" }}>
        <div>
          <Link href="/admin" style={{ color: "var(--accent)", textDecoration: "none", fontSize: "0.9rem" }}>
            &larr; Back to Admin Overview
          </Link>
          <h1 style={{ fontSize: "2rem", color: "#fff", marginTop: "0.4rem" }}>
            SEO &amp; Organic Growth Monitor
          </h1>
          <p style={{ color: "var(--text-secondary)", fontSize: "0.95rem" }}>
            Real-time database inventory, technical SEO readiness, and manual Search Console / GA4 workflow.
          </p>
        </div>
        <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
          <a href={`${SITE_URL}/sitemap.xml`} target="_blank" rel="noopener noreferrer" style={{ padding: "8px 14px", borderRadius: "8px", border: "1px solid var(--glass-border)", color: "var(--accent)", textDecoration: "none", fontSize: "0.85rem", fontWeight: 600 }}>
            View Live Sitemap &rarr;
          </a>
          <a href={`${SITE_URL}/robots.txt`} target="_blank" rel="noopener noreferrer" style={{ padding: "8px 14px", borderRadius: "8px", border: "1px solid var(--glass-border)", color: "#fff", textDecoration: "none", fontSize: "0.85rem", fontWeight: 600 }}>
            View robots.txt &rarr;
          </a>
        </div>
      </div>

      {/* Real Database Content Metrics */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "1rem", marginBottom: "2rem" }}>
        <div className="content-section" style={{ margin: 0, padding: "1.25rem" }}>
          <div style={{ fontSize: "0.8rem", color: "#94a3b8" }}>Published Articles</div>
          <div style={{ fontSize: "2rem", fontWeight: 800, color: "var(--accent)" }}>{publishedArticles.length}</div>
          <div style={{ fontSize: "0.75rem", color: thinArticles.length === 0 ? "#10b981" : "#f59e0b" }}>
            {thinArticles.length === 0 ? "All >= 250 words" : `${thinArticles.length} under 250 words`}
          </div>
        </div>

        <div className="content-section" style={{ margin: 0, padding: "1.25rem" }}>
          <div style={{ fontSize: "0.8rem", color: "#94a3b8" }}>Published Hands-On Labs</div>
          <div style={{ fontSize: "2rem", fontWeight: 800, color: "#38bdf8" }}>{publishedLabs.length}</div>
          <div style={{ fontSize: "0.75rem", color: "#10b981" }}>Individual /labs/[id] pages</div>
        </div>

        <div className="content-section" style={{ margin: 0, padding: "1.25rem" }}>
          <div style={{ fontSize: "0.8rem", color: "#94a3b8" }}>Practice Quizzes</div>
          <div style={{ fontSize: "2rem", fontWeight: 800, color: "#a855f7" }}>{(quizzes || []).length}</div>
          <div style={{ fontSize: "0.75rem", color: "#94a3b8" }}>Indexed in sitemap.xml</div>
        </div>

        <div className="content-section" style={{ margin: 0, padding: "1.25rem" }}>
          <div style={{ fontSize: "0.8rem", color: "#94a3b8" }}>Recorded Views / Likes</div>
          <div style={{ fontSize: "2rem", fontWeight: 800, color: "#10b981" }}>{totalViews}</div>
          <div style={{ fontSize: "0.75rem", color: "#94a3b8" }}>{totalLikes} total likes</div>
        </div>
      </div>

      {/* External Integration Status */}
      <div className="content-section" style={{ margin: "0 0 2rem 0", padding: "1.5rem" }}>
        <h2 style={{ color: "#fff", fontSize: "1.25rem", marginBottom: "1rem" }}>
          Analytics &amp; Webmaster Integration Status
        </h2>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: "1rem", fontSize: "0.9rem" }}>
          <div style={{ background: "rgba(0,0,0,0.35)", padding: "1rem", borderRadius: "8px", border: "1px solid var(--glass-border)" }}>
            <strong>Google Analytics 4:</strong>{" "}
            <span style={{ color: gaConfigured ? "#10b981" : "#f59e0b", fontWeight: 700 }}>
              {gaConfigured ? "Configured" : "Awaiting NEXT_PUBLIC_GA_MEASUREMENT_ID"}
            </span>
          </div>
          <div style={{ background: "rgba(0,0,0,0.35)", padding: "1rem", borderRadius: "8px", border: "1px solid var(--glass-border)" }}>
            <strong>Microsoft Clarity:</strong>{" "}
            <span style={{ color: clarityConfigured ? "#10b981" : "#f59e0b", fontWeight: 700 }}>
              {clarityConfigured ? "Configured" : "Awaiting NEXT_PUBLIC_CLARITY_PROJECT_ID"}
            </span>
          </div>
          <div style={{ background: "rgba(0,0,0,0.35)", padding: "1rem", borderRadius: "8px", border: "1px solid var(--glass-border)" }}>
            <strong>Google Search Console:</strong>{" "}
            <span style={{ color: "#10b981", fontWeight: 700 }}>Meta tag present</span>
          </div>
        </div>
        <p style={{ marginTop: "1rem", fontSize: "0.85rem", color: "var(--text-secondary)", lineHeight: 1.6 }}>
          <strong>Manual Reporting Workflow (No Fabricated Data):</strong> Check Search Console Performance (Clicks, Impressions, Avg Position, Country) at{" "}
          <a href="https://search.google.com/search-console" target="_blank" rel="noopener noreferrer" style={{ color: "var(--accent)" }}>
            search.google.com/search-console
          </a>{" "}
          and Bing Webmaster Tools at{" "}
          <a href="https://www.bing.com/webmasters" target="_blank" rel="noopener noreferrer" style={{ color: "var(--accent)" }}>
            bing.com/webmasters
          </a>{" "}
          using property <code style={{ color: "#38bdf8" }}>{SITE_URL}</code>.
        </p>
      </div>

      {/* Article Word Count Audit Table */}
      <div className="content-section" style={{ margin: 0, padding: "1.5rem", overflowX: "auto" }}>
        <h2 style={{ color: "#fff", fontSize: "1.25rem", marginBottom: "1rem" }}>
          Published Article SEO Audit ({publishedArticles.length})
        </h2>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.88rem" }}>
          <thead>
            <tr style={{ borderBottom: "1px solid var(--glass-border)", textAlign: "left", color: "#94a3b8" }}>
              <th style={{ padding: "8px" }}>Title</th>
              <th style={{ padding: "8px" }}>Words</th>
              <th style={{ padding: "8px" }}>Views</th>
              <th style={{ padding: "8px" }}>Indexable</th>
            </tr>
          </thead>
          <tbody>
            {publishedArticles.map((art) => {
              const words = art.content ? art.content.split(/\s+/).filter(Boolean).length : 0;
              const ok = words >= 250;
              return (
                <tr key={art.id} style={{ borderBottom: "1px solid rgba(255,255,255,0.05)" }}>
                  <td style={{ padding: "8px" }}>
                    <Link href={`/blog/${art.id}`} style={{ color: "var(--accent)", textDecoration: "none" }}>
                      {art.title}
                    </Link>
                  </td>
                  <td style={{ padding: "8px" }}>{words}</td>
                  <td style={{ padding: "8px" }}>{art.views || 0}</td>
                  <td style={{ padding: "8px", color: ok ? "#10b981" : "#f59e0b", fontWeight: 700 }}>
                    {ok ? "Yes (Sitemap)" : "No (<250w)"}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
