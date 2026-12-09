import React from 'react';
import ReactMarkdown from 'react-markdown';
import rehypeRaw from 'rehype-raw';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import { notFound, redirect } from 'next/navigation';
import { Metadata } from 'next';
import ArticleLikeButton from '@/components/ArticleLikeButton';
import ArticleMetricsBadge from '@/components/ArticleMetricsBadge';
import JsonLd from '@/components/JsonLd';
import ArticleAnalyticsTracker from '@/components/ArticleAnalyticsTracker';
import {
  buildPageMetadata,
  canonicalUrl,
  DEFAULT_OG_IMAGE,
  scoreTopicMatch,
  SITE_NAME,
  SITE_URL,
  SITE_YOUTUBE,
  stripMarkdownAndHtml,
} from '@/lib/seo';

export const revalidate = 60;

function extractImage(content: string): string | null {
  if (!content) return null;
  const mdMatch = content.match(/!\[.*?\]\((.*?)\)/);
  if (mdMatch) return mdMatch[1];
  const htmlMatch = content.match(/<img[^>]+src="([^">]+)"/);
  if (htmlMatch) return htmlMatch[1];
  return null;
}

export async function generateMetadata(
  props: { params: Promise<{ id: string }> }
): Promise<Metadata> {
  const params = await props.params;
  const { data: article } = await supabase
    .from('articles')
    .select('title, content, is_lab')
    .eq('id', params.id)
    .single();

  if (!article) {
    return buildPageMetadata({
      title: 'Article Not Found | NETCAD',
      description: 'The requested networking or IT tutorial could not be found.',
      path: `/blog/${params.id}`,
      noindex: true,
    });
  }

  const wordCount = article.content ? article.content.split(/\s+/).filter(Boolean).length : 0;
  const isThinContent = article.is_lab || wordCount < 250;
  const coverImage = extractImage(article.content) || DEFAULT_OG_IMAGE;
  const desc = stripMarkdownAndHtml(article.content, 160);

  return buildPageMetadata({
    title: `${article.title} | NETCAD`,
    description: desc,
    path: article.is_lab ? `/labs/${params.id}` : `/blog/${params.id}`,
    image: coverImage,
    type: 'article',
    noindex: isThinContent,
  });
}

export default async function ArticleView(props: { params: Promise<{ id: string }> }) {
  const params = await props.params;
  const id = params.id;

  const [{ data: article, error }, { data: otherArticles }, { data: labs }, { data: quizzes }] = await Promise.all([
    supabase
      .from('articles')
      .select('*, profiles(full_name, email)')
      .eq('id', id)
      .single(),
    supabase
      .from('articles')
      .select('id, title')
      .eq('status', 'published')
      .eq('is_lab', false)
      .neq('id', id),
    supabase
      .from('articles')
      .select('id, title')
      .eq('status', 'published')
      .eq('is_lab', true),
    supabase
      .from('quizzes')
      .select('id, title'),
  ]);

  if (error || !article) {
    notFound();
  }

  // If a lab download post is directly accessed, redirect permanently to its dedicated SEO lab page
  if (article.is_lab) {
    redirect(`/labs/${article.id}`);
  }

  const coverImage = extractImage(article.content);
  const authorName = article.profiles?.full_name || article.profiles?.email || 'Sithija Mudalige';
  const pageUrl = canonicalUrl(`/blog/${article.id}`);
  const cleanDescription = stripMarkdownAndHtml(article.content, 160);

  // Score related internal resources
  const relatedArticles = (otherArticles || [])
    .map((a) => ({ ...a, score: scoreTopicMatch(article.title, a.title) }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 3);

  const relatedLabs = (labs || [])
    .map((l) => ({ ...l, score: scoreTopicMatch(article.title, l.title) }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 2);

  const relatedQuizzes = (quizzes || [])
    .map((q) => ({ ...q, score: scoreTopicMatch(article.title, q.title) }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 2);

  const articleSchema = {
    "@context": "https://schema.org",
    "@type": "TechArticle",
    headline: article.title,
    description: cleanDescription,
    url: pageUrl,
    mainEntityOfPage: pageUrl,
    image: coverImage || DEFAULT_OG_IMAGE,
    datePublished: article.created_at,
    dateModified: article.updated_at || article.created_at,
    author: {
      "@type": "Person",
      name: authorName,
      url: `${SITE_URL}/about`,
    },
    publisher: {
      "@type": "Organization",
      name: SITE_NAME,
      logo: {
        "@type": "ImageObject",
        url: DEFAULT_OG_IMAGE,
      },
    },
  };

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: canonicalUrl("/") },
      { "@type": "ListItem", position: 2, name: "Articles", item: canonicalUrl("/") },
      { "@type": "ListItem", position: 3, name: article.title, item: pageUrl },
    ],
  };

  return (
    <>
      <JsonLd data={articleSchema} />
      <JsonLd data={breadcrumbSchema} />
      <ArticleAnalyticsTracker type="article" id={article.id} title={article.title} />

      <div className="orb orb-1"></div>
      <div className="orb orb-2"></div>
      
      <main style={{ marginTop: '2rem', marginBottom: '4rem', padding: '2rem', maxWidth: '1000px', margin: '2rem auto', background: 'rgba(255,255,255,0.02)', borderRadius: '16px', border: '1px solid var(--glass-border)' }}>
        <nav aria-label="Breadcrumb" style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>
          <Link href="/" style={{ color: 'var(--accent)', textDecoration: 'none' }}>Home</Link>
          <span style={{ margin: '0 0.5rem' }}>/</span>
          <Link href="/" style={{ color: 'var(--accent)', textDecoration: 'none' }}>Articles</Link>
          <span style={{ margin: '0 0.5rem' }}>/</span>
          <span>{article.title}</span>
        </nav>
        
        <h1 style={{ fontSize: '2.5rem', marginBottom: '0.5rem', lineHeight: '1.2' }}>{article.title}</h1>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem', marginBottom: '2rem' }}>
          <p className="subtitle" style={{ margin: 0 }}>
            By {authorName} &bull; {new Date(article.created_at).toLocaleDateString()}
          </p>
          <ArticleMetricsBadge articleId={article.id} createdAt={article.created_at} variant="inline" />
        </div>
        
        {coverImage && (
          <div style={{ marginBottom: '2.5rem', width: '100%', borderRadius: '12px', overflow: 'hidden', border: '1px solid var(--glass-border)', boxShadow: '0 10px 30px rgba(0,0,0,0.5)' }}>
            <img src={coverImage} alt={`${article.title} - NETCAD Networking Diagram`} style={{ width: '100%', height: 'auto', display: 'block' }} />
          </div>
        )}
        
        {article.youtube_id && (
          <div style={{ marginTop: '2rem', position: 'relative', paddingBottom: '56.25%', height: 0, overflow: 'hidden', borderRadius: '12px' }}>
            <iframe 
              style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%' }}
              src={`https://www.youtube.com/embed/${article.youtube_id}`} 
              title={`${article.title} Video Tutorial`} 
              frameBorder="0" 
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
              allowFullScreen>
            </iframe>
          </div>
        )}

        <section className="content-section article-content" style={{ background: 'transparent', border: 'none', padding: 0, marginTop: '2rem', lineHeight: 1.8 }}>
          <ReactMarkdown
            rehypePlugins={[rehypeRaw]}
            components={{
              head: () => <></>,
              title: () => <></>,
              meta: () => <></>,
              style: ({node, ...props}: any) => {
                return <style dangerouslySetInnerHTML={{ __html: props.children }} />;
              },
              pre: ({node, children, ...props}) => (
                <pre style={{ 
                  background: 'rgba(0,0,0,0.5)', 
                  padding: '1rem', 
                  borderRadius: '8px', 
                  overflowX: 'auto', 
                  maxWidth: '100%',
                  border: '1px solid var(--glass-border)', 
                  color: '#38bdf8', 
                  fontFamily: 'Consolas, Monaco, monospace', 
                  fontSize: '13px', 
                  lineHeight: '1.45',
                  marginBottom: '1.5rem' 
                }}>{children}</pre>
              ),
              code: ({node, inline, children, ...props}: any) => (
                inline ? 
                  <code style={{ background: 'rgba(0,0,0,0.3)', padding: '0.2rem 0.4rem', borderRadius: '4px', color: '#38bdf8', fontSize: '0.9rem' }}>{children}</code> 
                  : <code>{children}</code>
              ),
              img: ({node, src, alt, ...props}) => (
                <img src={src} alt={alt || `${article.title} illustration`} loading="lazy" style={{maxWidth: '100%', height: 'auto', borderRadius: '12px', marginTop: '1rem', marginBottom: '1rem', boxShadow: '0 0 15px rgba(0, 229, 255, 0.1)', display: 'block'}} />
              ),
              p: ({node, children, ...props}) => <p style={{marginBottom: '1.1rem', maxWidth: '100%', overflowWrap: 'break-word'}}>{children}</p>,
              h2: ({node, children, ...props}) => <h2 style={{marginTop: '2rem', marginBottom: '0.8rem', color: '#fff', fontSize: '1.6rem', borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '0.4rem'}}>{children}</h2>,
              h3: ({node, children, ...props}) => <h3 style={{marginTop: '1.5rem', marginBottom: '0.6rem', color: 'var(--accent)', fontSize: '1.25rem'}}>{children}</h3>,
              table: ({node, children, ...props}) => <div style={{ overflowX: 'auto', marginBottom: '1.5rem' }}><table style={{ width: '100%', borderCollapse: 'collapse', border: '1px solid var(--glass-border)' }}>{children}</table></div>,
              th: ({node, children, ...props}) => <th style={{ padding: '0.65rem 0.9rem', background: 'rgba(0, 229, 255, 0.1)', border: '1px solid var(--glass-border)', textAlign: 'left', color: '#fff' }}>{children}</th>,
              td: ({node, children, ...props}) => <td style={{ padding: '0.65rem 0.9rem', border: '1px solid rgba(255,255,255,0.08)' }}>{children}</td>,
              a: ({node, children, href, ...props}) => <a href={href} style={{color: 'var(--accent)'}} target="_blank" rel="noopener noreferrer">{children}</a>
            }}
          >
            {article.content}
          </ReactMarkdown>
        </section>

        {/* Interactive Like Button & Total Views */}
        <ArticleLikeButton articleId={article.id} />

        {/* Related Hands-On Labs, Quizzes & Tutorials (Internal Linking) */}
        <section style={{ marginTop: '3rem', paddingTop: '2rem', borderTop: '1px solid rgba(255,255,255,0.08)' }}>
          <h2 style={{ fontSize: '1.4rem', color: '#fff', marginBottom: '1rem' }}>
            Related Labs, Quizzes &amp; Tutorials
          </h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1rem' }}>
            {relatedLabs.map((lab) => (
              <Link
                key={lab.id}
                href={`/labs/${lab.id}`}
                style={{
                  display: 'block',
                  padding: '1rem',
                  background: 'rgba(0, 229, 255, 0.08)',
                  border: '1px solid rgba(0, 229, 255, 0.3)',
                  borderRadius: '10px',
                  textDecoration: 'none',
                  color: '#fff',
                }}
              >
                <div style={{ fontSize: '0.72rem', color: 'var(--accent)', fontWeight: 800, marginBottom: '0.3rem' }}>HANDS-ON LAB</div>
                <div style={{ fontWeight: 600, fontSize: '0.95rem' }}>{lab.title} &rarr;</div>
              </Link>
            ))}

            {relatedQuizzes.map((qz) => (
              <Link
                key={qz.id}
                href={`/quizzes/${qz.id}`}
                style={{
                  display: 'block',
                  padding: '1rem',
                  background: 'rgba(56, 189, 248, 0.08)',
                  border: '1px solid rgba(56, 189, 248, 0.3)',
                  borderRadius: '10px',
                  textDecoration: 'none',
                  color: '#fff',
                }}
              >
                <div style={{ fontSize: '0.72rem', color: '#38bdf8', fontWeight: 800, marginBottom: '0.3rem' }}>PRACTICE QUIZ</div>
                <div style={{ fontWeight: 600, fontSize: '0.95rem' }}>{qz.title} &rarr;</div>
              </Link>
            ))}

            {relatedArticles.map((rel) => (
              <Link
                key={rel.id}
                href={`/blog/${rel.id}`}
                style={{
                  display: 'block',
                  padding: '1rem',
                  background: 'rgba(0, 0, 0, 0.35)',
                  border: '1px solid var(--glass-border)',
                  borderRadius: '10px',
                  textDecoration: 'none',
                  color: '#fff',
                }}
              >
                <div style={{ fontSize: '0.72rem', color: '#94a3b8', fontWeight: 800, marginBottom: '0.3rem' }}>RELATED ARTICLE</div>
                <div style={{ fontWeight: 600, fontSize: '0.95rem' }}>{rel.title} &rarr;</div>
              </Link>
            ))}
          </div>
        </section>

        {/* Author Bio & E-E-A-T Box */}
        <section style={{ 
          marginTop: '3rem', 
          padding: '2rem', 
          background: 'rgba(0,0,0,0.4)', 
          borderRadius: '12px', 
          border: '1px solid var(--glass-border)',
          display: 'flex',
          gap: '1.5rem',
          alignItems: 'center',
          flexWrap: 'wrap'
        }}>
          <div style={{
            width: '64px',
            height: '64px',
            borderRadius: '50%',
            background: 'linear-gradient(135deg, var(--accent) 0%, #0284c7 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '1.5rem',
            fontWeight: 'bold',
            color: '#000',
            flexShrink: 0
          }}>
            SM
          </div>
          <div style={{ flex: '1 1 300px' }}>
            <h3 style={{ margin: '0 0 0.3rem 0', color: '#fff', fontSize: '1.2rem' }}>
              Written by Sithija Mudalige
            </h3>
            <p style={{ margin: '0 0 0.5rem 0', color: 'var(--accent)', fontSize: '0.85rem', fontWeight: 600 }}>
              Founder &amp; Network Systems Specialist at NETCAD
            </p>
            <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: 1.5 }}>
              Specializing in enterprise routing protocols, Cisco CCNA architectures, and practical virtual lab design. All Cisco Packet Tracer configurations and topologies on NETCAD are simulated and verified before publication.
            </p>
          </div>
        </section>

        {/* Back navigation & related links */}
        <div style={{ marginTop: '2.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '1.5rem' }}>
          <Link href="/" style={{ color: 'var(--accent)', textDecoration: 'none', fontWeight: 600 }}>
            &larr; Back to All Articles
          </Link>
          <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
            <a href={SITE_YOUTUBE} target="_blank" rel="noopener noreferrer" style={{ color: '#f87171', textDecoration: 'none', fontWeight: 600, padding: '8px 14px', borderRadius: '6px', border: '1px solid rgba(248,113,113,0.3)' }}>
              YouTube (@netcadit) &rarr;
            </a>
            <Link href="/labs" style={{ color: '#fff', textDecoration: 'none', fontWeight: 600, background: 'rgba(255,255,255,0.05)', padding: '8px 16px', borderRadius: '6px', border: '1px solid var(--glass-border)' }}>
              Explore Hands-On Labs &rarr;
            </Link>
          </div>
        </div>
      </main>
    </>
  );
}
