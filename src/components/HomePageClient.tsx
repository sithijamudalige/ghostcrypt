"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import ArticleMetricsBadge from "@/components/ArticleMetricsBadge";
import SnowShower from "@/components/SnowShower";
import { trackEvent } from "@/lib/analytics";

export default function HomePageClient({ initialArticles }: { initialArticles: any[] }) {
  const [articles] = useState<any[]>(initialArticles);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState("Discover");
  const router = useRouter();

  useEffect(() => {
    const q = searchQuery.trim();
    if (q.length < 3) return;
    const timer = setTimeout(() => {
      trackEvent("internal_search", { search_term: q });
    }, 800);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  useEffect(() => {
    if (typeof window !== 'undefined' && localStorage.getItem('is_logging_in') === 'true') {
      localStorage.removeItem('is_logging_in');
      router.push('/dashboard');
    }
  }, [router]);

  const extractImage = (content: string) => {
    const mdMatch = content.match(/!\[.*?\]\((.*?)\)/);
    if (mdMatch) return mdMatch[1];
    const htmlMatch = content.match(/<img[^>]+src="([^">]+)"/);
    if (htmlMatch) return htmlMatch[1];
    return null;
  };

  const cleanSnippet = (content: string) => {
    return content
      .replace(/!\[.*?\]\(.*?\)/g, '') 
      .replace(/<[^>]+>/g, ' ') 
      .replace(/(?:⬇️\s*)?Download Lab:.*?https:\/\/\S+/g, '') 
      .replace(/#+\s/g, '') 
      .replace(/\s+/g, ' ') 
      .trim()
      .substring(0, 100);
  };

  // Filter articles based on search query and active tab
  const filteredArticles = articles.filter(article => {
    const matchesSearch = searchQuery === "" || 
      article.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      article.content.toLowerCase().includes(searchQuery.toLowerCase());

    if (!matchesSearch) return false;

    if (activeCategory === "Networking") {
      const titleLower = article.title.toLowerCase();
      return titleLower.includes('network') || titleLower.includes('vlan') || titleLower.includes('vtp') || 
             titleLower.includes('etherchannel') || titleLower.includes('router') || titleLower.includes('switch') || 
             titleLower.includes('firewall') || titleLower.includes('roas') || titleLower.includes('ivr') ||
             titleLower.includes('stp') || titleLower.includes('spanning') || titleLower.includes('cisco');
    }
    if (activeCategory === "Data Science") {
      const titleLower = article.title.toLowerCase();
      return titleLower.includes('data') || titleLower.includes('machine learning') || 
             titleLower.includes('intelligence') || titleLower.includes('telemetry') || titleLower.includes('ai');
    }

    return true; // "Discover" shows all
  });

  const currentTime = new Date();
  const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  return (
    <div style={{ background: '#121212', minHeight: '100vh', paddingBottom: '4rem', width: '100%', position: 'relative' }}>
      <SnowShower />
      <div className="orb orb-1" style={{ opacity: 0.3 }}></div>
      <div className="orb orb-2" style={{ opacity: 0.3 }}></div>

      {/* MSN Style Top Header */}
      <div style={{ width: '100%', padding: '2rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '2rem' }}>
        <div style={{ 
          display: 'flex', 
          alignItems: 'center', 
          background: '#1e1e1e', 
          borderRadius: '24px', 
          padding: '0.5rem 1.5rem', 
          width: '100%', 
          maxWidth: '800px',
          border: '1px solid #333'
        }}>
          <span style={{ fontSize: '1.2rem', marginRight: '1rem', opacity: 0.5 }}>🔍</span>
          <input 
            type="text" 
            placeholder="Search articles, networking, data science..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{ 
              background: 'transparent', 
              border: 'none', 
              color: 'white', 
              width: '100%', 
              padding: '0.5rem 0',
              outline: 'none',
              fontSize: '1rem'
            }} 
          />
        </div>
      </div>

      {/* MSN Style Navigation */}
      <div style={{ width: '100%', padding: '0 2rem 1.5rem 2rem', display: 'flex', gap: '1.5rem', overflowX: 'auto', borderBottom: '1px solid #2a2a2a', marginBottom: '2rem' }}>
        {["Discover", "Networking", "Data Science"].map((cat) => (
          <div 
            key={cat}
            onClick={() => setActiveCategory(cat)}
            style={{ 
              background: activeCategory === cat ? 'var(--accent)' : 'transparent', 
              color: activeCategory === cat ? 'black' : '#aaa', 
              padding: '0.4rem 1.2rem', 
              borderRadius: '16px', 
              fontWeight: activeCategory === cat ? 'bold' : 500, 
              fontSize: '0.9rem', 
              cursor: 'pointer',
              transition: 'all 0.2s ease'
            }}
          >
            {cat}
          </div>
        ))}
        <Link 
          href="/labs"
          style={{ 
            padding: '0.4rem 1.2rem', 
            color: '#aaa', 
            fontWeight: 500, 
            fontSize: '0.9rem', 
            textDecoration: 'none',
            display: 'inline-block'
          }}
        >
          Hands-On Labs
        </Link>
      </div>

      {/* Educational Hero & Learning Pathways */}
      <section style={{ maxWidth: '1300px', margin: '0 auto 2rem auto', padding: '0 2rem' }}>
        <div style={{
          background: 'linear-gradient(135deg, rgba(10, 17, 40, 0.92) 0%, rgba(15, 23, 42, 0.95) 60%, rgba(0, 229, 255, 0.1) 100%)',
          border: '1px solid rgba(0, 229, 255, 0.3)',
          borderRadius: '18px',
          padding: '2rem',
          boxShadow: '0 8px 30px rgba(0, 0, 0, 0.45)',
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1.5rem', marginBottom: '1.5rem' }}>
            <div style={{ maxWidth: '720px' }}>
              <div style={{ fontSize: '0.8rem', fontWeight: 800, color: 'var(--accent)', letterSpacing: '1px', textTransform: 'uppercase', marginBottom: '0.4rem' }}>
                NETCAD &bull; Learn Today. Engineer Tomorrow.
              </div>
              <h1 style={{ fontSize: '2.1rem', color: '#ffffff', margin: '0 0 0.6rem 0', lineHeight: 1.2 }}>
                Free Networking Education, CCNA 200-301 Training &amp; Practical IT Labs
              </h1>
              <p style={{ color: '#cbd5e1', fontSize: '1rem', margin: 0, lineHeight: 1.6 }}>
                Master enterprise switching, routing, cybersecurity, and Python data telemetry with original step-by-step tutorials, downloadable Cisco Packet Tracer (<code style={{ color: 'var(--accent)' }}>.pkt</code>) topologies, PDF configuration guides, and interactive quizzes.
              </p>
            </div>
            <div style={{ display: 'flex', gap: '0.85rem', flexWrap: 'wrap' }}>
              <Link href="/labs" style={{ background: 'var(--accent)', color: '#000', fontWeight: 800, fontSize: '0.92rem', padding: '11px 22px', borderRadius: '10px', textDecoration: 'none' }}>
                Explore Hands-On Labs &rarr;
              </Link>
              <Link href="/quizzes" style={{ background: 'rgba(255,255,255,0.08)', color: '#fff', border: '1px solid rgba(255,255,255,0.2)', fontWeight: 700, fontSize: '0.92rem', padding: '11px 20px', borderRadius: '10px', textDecoration: 'none' }}>
                Practice Quizzes
              </Link>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem' }}>
            <div
              onClick={() => setActiveCategory('Networking')}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => e.key === 'Enter' && setActiveCategory('Networking')}
              style={{ background: 'rgba(0,0,0,0.35)', border: '1px solid rgba(0, 229, 255, 0.2)', borderRadius: '12px', padding: '1rem', cursor: 'pointer' }}
            >
              <div style={{ fontWeight: 800, color: 'var(--accent)', fontSize: '0.95rem', marginBottom: '0.25rem' }}>1. CCNA 200-301 &amp; Routing</div>
              <div style={{ fontSize: '0.82rem', color: '#94a3b8', lineHeight: 1.45 }}>VLANs, VTP, STP, EtherChannel, ROAS, Inter-VLAN &amp; Static Routing guides.</div>
            </div>

            <Link href="/labs" style={{ background: 'rgba(0,0,0,0.35)', border: '1px solid rgba(0, 229, 255, 0.2)', borderRadius: '12px', padding: '1rem', textDecoration: 'none' }}>
              <div style={{ fontWeight: 800, color: '#38bdf8', fontSize: '0.95rem', marginBottom: '0.25rem' }}>2. Practical Cisco Labs (.pkt)</div>
              <div style={{ fontSize: '0.82rem', color: '#94a3b8', lineHeight: 1.45 }}>Downloadable topologies, CLI verification checklists &amp; PDF workbooks.</div>
            </Link>

            <Link href="/blog/what-is-aes-encryption" style={{ background: 'rgba(0,0,0,0.35)', border: '1px solid rgba(0, 229, 255, 0.2)', borderRadius: '12px', padding: '1rem', textDecoration: 'none' }}>
              <div style={{ fontWeight: 800, color: '#a855f7', fontSize: '0.95rem', marginBottom: '0.25rem' }}>3. Cybersecurity &amp; Encryption</div>
              <div style={{ fontSize: '0.82rem', color: '#94a3b8', lineHeight: 1.45 }}>Firewalls, AES-256-GCM cryptography &amp; client-side privacy architecture.</div>
            </Link>

            <div
              onClick={() => setActiveCategory('Data Science')}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => e.key === 'Enter' && setActiveCategory('Data Science')}
              style={{ background: 'rgba(0,0,0,0.35)', border: '1px solid rgba(0, 229, 255, 0.2)', borderRadius: '12px', padding: '1rem', cursor: 'pointer' }}
            >
              <div style={{ fontWeight: 800, color: '#10b981', fontSize: '0.95rem', marginBottom: '0.25rem' }}>4. Data Science &amp; AI</div>
              <div style={{ fontSize: '0.82rem', color: '#94a3b8', lineHeight: 1.45 }}>Python telemetry notebooks, machine learning, big data &amp; AI foundations.</div>
            </div>
          </div>
        </div>
      </section>

      {/* Seasonal Free 3D Holiday Wish Card Banner */}
      <section style={{ maxWidth: '1300px', margin: '0 auto 2rem auto', padding: '0 2rem' }}>
        <div style={{
          background: 'linear-gradient(135deg, rgba(239, 68, 68, 0.14) 0%, rgba(15, 23, 42, 0.92) 55%, rgba(0, 229, 255, 0.14) 100%)',
          border: '1px solid rgba(239, 68, 68, 0.35)',
          borderRadius: '16px',
          padding: '1.15rem 1.75rem',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '1rem',
          boxShadow: '0 6px 24px rgba(0, 0, 0, 0.45)',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <div style={{ fontSize: '2.2rem', lineHeight: 1 }}>🎄</div>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.2rem', flexWrap: 'wrap' }}>
                <span style={{ background: '#ef4444', color: '#fff', fontSize: '0.7rem', fontWeight: 800, padding: '2px 8px', borderRadius: '10px' }}>
                  FREE HOLIDAY TOOL
                </span>
                <span style={{ color: '#38bdf8', fontSize: '0.82rem', fontWeight: 700 }}>
                  Interactive Three.js 3D WebGL Experience
                </span>
              </div>
              <h2 style={{ fontSize: '1.15rem', color: '#ffffff', margin: 0, fontWeight: 700 }}>
                Send a Free 3D Animated Christmas Wish Card with Holiday Chimes!
              </h2>
              <p style={{ color: '#cbd5e1', fontSize: '0.85rem', margin: '0.2rem 0 0 0' }}>
                Choose from 4 Free 3D animated designs (Cyberpunk, Snowman, Golden Chest, Christmas Tree), personalize your message, and share instantly on WhatsApp or Email.
              </p>
            </div>
          </div>
          <Link
            href="/christmas"
            style={{
              background: 'linear-gradient(135deg, #ef4444, #dc2626)',
              color: '#ffffff',
              fontWeight: 800,
              fontSize: '0.9rem',
              padding: '10px 22px',
              borderRadius: '24px',
              textDecoration: 'none',
              boxShadow: '0 0 18px rgba(239, 68, 68, 0.45)',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.5rem',
              whiteSpace: 'nowrap',
            }}
          >
            <span>🎁 Create Free 3D Card &rarr;</span>
          </Link>
        </div>
      </section>

      <main style={{ width: '100%', padding: '0 2rem' }}>
        {filteredArticles.length === 0 ? (
          <div style={{ textAlign: 'center', marginTop: '4rem' }}>
            <p style={{ marginTop: '1rem', color: 'var(--text-secondary)', fontSize: '1.2rem' }}>
              No articles found matching "{searchQuery}".
            </p>
          </div>
        ) : (
          <div style={{ 
            display: 'grid', 
            gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', 
            gridAutoRows: '320px',
            gap: '1.5rem',
            gridAutoFlow: 'dense'
          }}>
            
            {/* The MSN Grid Items */}
            {filteredArticles.map((article, index) => {
              const thumbnailUrl = extractImage(article.content);
              const isFeatured = index === 0 && thumbnailUrl && filteredArticles.length > 2;
              
              const articleCard = (
                <Link key={article.id} href={`/blog/${article.id}`} style={{ 
                  display: 'block',
                  textDecoration: 'none',
                  gridColumn: isFeatured ? 'span 2' : 'span 1',
                  gridRow: isFeatured ? 'span 2' : 'span 1',
                  borderRadius: '16px',
                  overflow: 'hidden',
                  position: 'relative',
                  backgroundColor: '#1a1a1a',
                  border: '1px solid #2a2a2a',
                  boxShadow: '0 4px 12px rgba(0,0,0,0.5)',
                  transition: 'transform 0.2s ease, box-shadow 0.2s ease'
                }}
                className="msn-card"
                >
                  {thumbnailUrl ? (
                    <>
                      <img src={thumbnailUrl} alt={article.title} style={{ 
                        position: 'absolute', 
                        top: 0, 
                        left: 0, 
                        width: '100%', 
                        height: isFeatured ? '100%' : '60%', 
                        objectFit: 'cover',
                        zIndex: 0
                      }} />
                      {isFeatured ? (
                        <div style={{ 
                          position: 'absolute', 
                          bottom: 0, 
                          left: 0, 
                          width: '100%', 
                          height: '100%', 
                          background: 'linear-gradient(to top, rgba(0,0,0,0.95) 0%, rgba(0,0,0,0.4) 50%, transparent 100%)',
                          zIndex: 1
                        }}></div>
                      ) : (
                        <div style={{ 
                          position: 'absolute', 
                          bottom: 0, 
                          left: 0, 
                          width: '100%', 
                          height: '40%', 
                          background: '#1a1a1a',
                          zIndex: 1
                        }}></div>
                      )}
                    </>
                  ) : (
                    <div style={{ 
                      position: 'absolute', 
                      inset: 0, 
                      background: 'radial-gradient(circle at top right, rgba(56, 189, 248, 0.1), transparent)',
                      zIndex: 0
                    }}></div>
                  )}

                  <div style={{ 
                    position: 'absolute', 
                    bottom: 0, 
                    left: 0, 
                    width: '100%', 
                    padding: isFeatured ? '2rem' : '1.2rem', 
                    zIndex: 2,
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'flex-end',
                    height: isFeatured ? '100%' : (thumbnailUrl ? '40%' : '100%')
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.4rem', gap: '0.5rem', flexWrap: 'wrap' }}>
                      <p style={{ fontSize: '0.75rem', color: isFeatured ? 'var(--accent)' : '#aaa', fontWeight: 'bold', margin: 0, textTransform: 'uppercase' }}>
                        {article.profiles?.full_name || article.profiles?.email || 'NETCAD Editorial Team'}
                      </p>
                      <ArticleMetricsBadge articleId={article.id} createdAt={article.created_at} />
                    </div>
                    <h2 style={{ 
                      fontSize: isFeatured ? '2rem' : '1.1rem', 
                      lineHeight: '1.3', 
                      marginBottom: '0.5rem',
                      color: '#ffffff',
                      textShadow: isFeatured ? '0 2px 4px rgba(0,0,0,0.8)' : 'none',
                      display: '-webkit-box',
                      WebkitLineClamp: 3,
                      WebkitBoxOrient: 'vertical',
                      overflow: 'hidden',
                    }}>
                      {article.title}
                    </h2>
                    {isFeatured && (
                      <p style={{ 
                        color: 'rgba(255,255,255,0.8)', 
                        lineHeight: 1.5, 
                        fontSize: '1rem',
                        display: '-webkit-box',
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: 'vertical',
                        overflow: 'hidden',
                        textShadow: '0 1px 2px rgba(0,0,0,0.8)'
                      }}>
                        {cleanSnippet(article.content)}...
                      </p>
                    )}
                  </div>
                </Link>
              );

              // Inject an Educational Lab & Quiz Spotlight right after the featured article (index 0)
              if (index === 0) {
                return (
                  <React.Fragment key="lab-spotlight">
                    {articleCard}
                    <div style={{ 
                      gridColumn: 'span 1', 
                      gridRow: 'span 1', 
                      background: 'linear-gradient(135deg, #0f172a 0%, #082f49 100%)', 
                      borderRadius: '16px', 
                      padding: '1.5rem', 
                      color: 'white',
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'space-between',
                      border: '1px solid rgba(0, 229, 255, 0.35)',
                      boxShadow: '0 4px 12px rgba(0,0,0,0.5)'
                    }}>
                      <div>
                        <p style={{ fontSize: '0.78rem', color: 'var(--accent)', fontWeight: 800, letterSpacing: '0.8px', textTransform: 'uppercase', marginBottom: '0.5rem' }}>
                          HANDS-ON CCNA PRACTICE
                        </p>
                        <h2 style={{ fontSize: '1.35rem', margin: '0 0 0.6rem 0', lineHeight: 1.3, color: '#fff' }}>
                          13 Free Packet Tracer &amp; Python Telemetry Labs
                        </h2>
                        <p style={{ color: '#cbd5e1', fontSize: '0.88rem', lineHeight: 1.55, margin: 0 }}>
                          Download .pkt topologies, PDF CLI configuration guides, and Jupyter Notebooks, then test your skills with CCNA quizzes.
                        </p>
                      </div>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem', marginTop: '1rem' }}>
                        <Link href="/labs" style={{ background: 'var(--accent)', color: '#000', padding: '9px 14px', borderRadius: '8px', fontWeight: 800, fontSize: '0.85rem', textDecoration: 'none', textAlign: 'center' }}>
                          Open Hands-On Labs &rarr;
                        </Link>
                        <Link href="/quizzes" style={{ background: 'rgba(255,255,255,0.08)', color: '#fff', padding: '8px 14px', borderRadius: '8px', fontWeight: 600, fontSize: '0.85rem', textDecoration: 'none', textAlign: 'center', border: '1px solid rgba(255,255,255,0.15)' }}>
                          Take CCNA Quizzes &rarr;
                        </Link>
                      </div>
                    </div>
                  </React.Fragment>
                );
              }

              return articleCard;
            })}
          </div>
        )}
      </main>
      
      <style dangerouslySetInnerHTML={{__html: `
        .msn-card:hover {
          transform: scale(1.02);
          box-shadow: 0 10px 25px rgba(0,0,0,0.8) !important;
          border-color: var(--accent);
        }
      `}} />
    </div>
  );
}
