import React from 'react';
import Link from 'next/link';
import { buildPageMetadata } from '@/lib/seo';

export const metadata = buildPageMetadata({
  title: 'Privacy Policy & Analytics Disclosures | NETCAD',
  description: 'Privacy Policy, Cookie Consent, Analytics (Vercel, GA4, Microsoft Clarity), and Google AdSense disclosures for NETCAD (www.netcad.company).',
  path: '/privacy',
});

export default function PrivacyPolicy() {
  return (
    <>
      <div className="orb orb-1"></div>
      <div className="orb orb-2"></div>
      
      <main className="glass-panel legal-panel" style={{ maxWidth: '900px', margin: '4rem auto', padding: '3rem' }}>
        <Link href="/" style={{ color: 'var(--accent)', textDecoration: 'none', display: 'inline-block', marginBottom: '2rem' }}>
          &larr; Back to Home
        </Link>
        
        <h1 style={{ fontSize: '2.5rem', color: 'var(--accent)', marginBottom: '0.5rem' }}>Privacy Policy</h1>
        <p className="subtitle" style={{ marginBottom: '2rem' }}>Last updated: December 2026</p>
        
        <section className="content-section" style={{ background: 'transparent', border: 'none', padding: 0, lineHeight: 1.8 }}>
          <h2>1. Introduction</h2>
          <p>
            Welcome to <strong>NETCAD</strong> (accessible at <a href="https://www.netcad.company" style={{ color: 'var(--accent)' }}>https://www.netcad.company</a>). 
            NETCAD is an educational IT portal dedicated to computer networking architectures, Cisco Packet Tracer labs, cybersecurity, and data science resources.
            We respect your privacy and are committed to protecting any personal information collected through our website.
          </p>

          <h2>2. Information We Collect &amp; Analytics</h2>
          <p>
            We collect minimal information necessary to deliver reliable educational resources and improve site quality:
          </p>
          <ul style={{ listStyleType: 'disc', paddingLeft: '2rem', marginBottom: '1.5rem' }}>
            <li><strong>Account Information:</strong> If you voluntarily register or log in to save quiz results or contribute articles, your email address and authentication credentials are stored securely via Supabase.</li>
            <li><strong>Vercel Analytics:</strong> We use privacy-friendly Vercel Analytics to measure aggregate page traffic and Core Web Vitals without storing invasive cross-site personal identifiers.</li>
            <li><strong>Google Analytics 4 &amp; Microsoft Clarity (Consent-Gated):</strong> When configured and only after you accept cookies via our consent banner, Google Analytics 4 and Microsoft Clarity help us understand how learners navigate tutorials, labs, and quizzes. Sensitive form inputs are never intentionally captured in session recordings.</li>
            <li><strong>Interactive Tools:</strong> For client-side security tools hosted on our platform, encryption and decryption run purely in your browser; we never store or transmit your secret passwords.</li>
          </ul>

          <h2>3. Google AdSense &amp; Advertising Disclosures</h2>
          <p>
            NETCAD has applied for participation in the <strong>Google AdSense</strong> program (currently awaiting review/approval). Once approved and active on the site:
          </p>
          <ul style={{ listStyleType: 'disc', paddingLeft: '2rem', marginBottom: '1.5rem' }}>
            <li>Third-party vendors, including Google, may use cookies to serve ads based on a user&apos;s prior visits to this website or other websites.</li>
            <li>Google&apos;s use of advertising cookies enables it and its partners to serve ads to users based on their visits to our site and/or other sites on the Internet.</li>
            <li>Users may opt out of personalized advertising by visiting <a href="https://myadcenter.google.com/" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--accent)' }}>Google Ads Settings</a>.</li>
            <li>Alternatively, users can opt out of a third-party vendor&apos;s use of cookies for personalized advertising by visiting <a href="https://www.aboutads.info/choices/" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--accent)' }}>www.aboutads.info</a>.</li>
          </ul>

          <h2>4. Cookies &amp; Consent Management</h2>
          <p>
            When you first visit NETCAD, a cookie consent banner is displayed allowing you to accept analytics and cookie preferences in accordance with applicable privacy standards. You can also clear or block cookies at any time via your browser settings.
          </p>

          <h2>5. Downloadable Resources &amp; Third-Party Links</h2>
          <p>
            Downloadable Cisco Packet Tracer (<code style={{ color: 'var(--accent)' }}>.pkt</code>) topologies, PDF configuration guides, and Python (<code style={{ color: 'var(--accent)' }}>.ipynb</code>) notebooks provided by NETCAD are original educational materials distributed free for non-commercial student and instructor learning. Our tutorials may also link to external documentation or our YouTube channel (<a href="https://www.youtube.com/@netcadit" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--accent)' }}>@netcadit</a>); we are not responsible for the privacy practices of third-party platforms.
          </p>

          <h2>6. Contact Information</h2>
          <p>
            If you have any questions about this Privacy Policy, please email <a href="mailto:sithijamudalige15@gmail.com" style={{ color: 'var(--accent)' }}>sithijamudalige15@gmail.com</a> or visit our <Link href="/contact" style={{ color: 'var(--accent)' }}>Contact Page</Link>.
          </p>
        </section>
      </main>
    </>
  );
}
