import type { Metadata } from "next";
import { Analytics } from "@vercel/analytics/react";
import Link from "next/link";
import Script from "next/script";
import { Geist, Geist_Mono } from "next/font/google";
import CookieBanner from "@/components/CookieBanner";
import ClientNavbar from "@/components/ClientNavbar";
import AnalyticsProvider from "@/components/AnalyticsProvider";
import { SITE_URL, SITE_NAME, DEFAULT_OG_IMAGE } from "@/lib/seo";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "NETCAD | Free CCNA, Networking & IT Training",
    template: "%s",
  },
  description:
    "Learn computer networking, CCNA 200-301, cybersecurity and data science with free tutorials, practical labs, quizzes and downloadable learning resources.",
  applicationName: SITE_NAME,
  authors: [{ name: "Sithija Mudalige", url: `${SITE_URL}/about` }],
  creator: "Sithija Mudalige",
  publisher: SITE_NAME,
  alternates: {
    canonical: SITE_URL,
  },
  openGraph: {
    title: "NETCAD | Free CCNA, Networking & IT Training",
    description:
      "Learn computer networking, CCNA 200-301, cybersecurity and data science with free tutorials, practical labs, quizzes and downloadable learning resources.",
    url: SITE_URL,
    siteName: SITE_NAME,
    type: "website",
    locale: "en_US",
    images: [{ url: DEFAULT_OG_IMAGE, alt: "NETCAD - Learn Today. Engineer Tomorrow." }],
  },
  twitter: {
    card: "summary_large_image",
    title: "NETCAD | Free CCNA, Networking & IT Training",
    description:
      "Learn computer networking, CCNA 200-301, cybersecurity and data science with free tutorials, practical labs, quizzes and downloadable learning resources.",
    images: [DEFAULT_OG_IMAGE],
  },
  verification: {
    google: "aCEHXM3ezOR0uaNfVR7eoSGO9AmhRr6s9TeJss6ed1w",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable}`}>
      <head>
        <meta name="google-site-verification" content="aCEHXM3ezOR0uaNfVR7eoSGO9AmhRr6s9TeJss6ed1w" />
        <meta name="google-adsense-account" content="ca-pub-6427210776008174" />
        <Script
          async
          src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-6427210776008174"
          crossOrigin="anonymous"
          strategy="afterInteractive"
        />
      </head>
      <body>
        <ClientNavbar />
        <div style={{ flex: '1 0 auto' }}>
          {children}
        </div>
        <footer style={{ width: '100%', padding: '2rem', textAlign: 'center', color: 'var(--text-secondary)', fontSize: '0.9rem', borderTop: '1px solid #1a2333', background: 'var(--bg-primary)', marginTop: 'auto' }}>
          <p>&copy; {new Date().getFullYear()} NETCAD &bull; Learn Today. Engineer Tomorrow. All rights reserved.</p>
          <div style={{ marginTop: '1rem', display: 'flex', gap: '1.5rem', justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link href="/about" style={{ color: 'var(--text-secondary)', textDecoration: 'none' }}>About Us</Link>
            <Link href="/labs" style={{ color: 'var(--text-secondary)', textDecoration: 'none' }}>Hands-On Labs</Link>
            <Link href="/quizzes" style={{ color: 'var(--text-secondary)', textDecoration: 'none' }}>Quizzes</Link>
            <Link href="/contact" style={{ color: 'var(--text-secondary)', textDecoration: 'none' }}>Contact</Link>
            <Link href="/encrypt" style={{ color: 'var(--text-secondary)', textDecoration: 'none' }}>Security Tool</Link>
            <Link href="/privacy" style={{ color: 'var(--text-secondary)', textDecoration: 'none' }}>Privacy Policy</Link>
            <Link href="/terms" style={{ color: 'var(--text-secondary)', textDecoration: 'none' }}>Terms of Service</Link>
            <a href="https://www.youtube.com/@netcadit" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--accent)', textDecoration: 'none' }}>YouTube</a>
          </div>
        </footer>
        <CookieBanner />
        <AnalyticsProvider />
        <Analytics />
      </body>
    </html>
  );
}
