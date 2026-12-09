import { supabase } from "@/lib/supabase";
import HomePageClient from "@/components/HomePageClient";
import JsonLd from "@/components/JsonLd";
import { buildPageMetadata, SITE_URL, SITE_NAME, SITE_TAGLINE, SITE_YOUTUBE, DEFAULT_OG_IMAGE } from "@/lib/seo";

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export const metadata = buildPageMetadata({
  title: "NETCAD | Free CCNA, Networking & IT Training",
  description: "Learn computer networking, CCNA 200-301, cybersecurity and data science with free tutorials, practical labs, quizzes and downloadable learning resources.",
  path: "/",
});

export default async function Home() {
  const { data: articles } = await supabase
    .from('articles')
    .select('*, profiles(full_name, email)')
    .eq('status', 'published')
    .eq('is_lab', false)
    .order('created_at', { ascending: false });

  const orgSchema = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: SITE_NAME,
    url: SITE_URL,
    logo: DEFAULT_OG_IMAGE,
    description: SITE_TAGLINE,
    founder: {
      "@type": "Person",
      name: "Sithija Mudalige",
    },
    sameAs: [SITE_YOUTUBE],
  };

  const websiteSchema = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: SITE_NAME,
    url: SITE_URL,
    description: "Free CCNA, computer networking, cybersecurity, and data science tutorials, hands-on labs, and quizzes.",
  };

  return (
    <>
      <JsonLd data={orgSchema} />
      <JsonLd data={websiteSchema} />
      <HomePageClient initialArticles={articles || []} />
    </>
  );
}
