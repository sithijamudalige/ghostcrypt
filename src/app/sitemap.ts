import { MetadataRoute } from 'next';
import { supabase } from '@/lib/supabase';
import { SITE_URL } from '@/lib/seo';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [{ data: articles }, { data: labs }, { data: quizzes }] = await Promise.all([
    supabase
      .from('articles')
      .select('id, created_at, content')
      .eq('status', 'published')
      .eq('is_lab', false)
      .order('created_at', { ascending: false }),
    supabase
      .from('articles')
      .select('id, created_at')
      .eq('status', 'published')
      .eq('is_lab', true)
      .order('created_at', { ascending: false }),
    supabase
      .from('quizzes')
      .select('id, created_at')
      .order('created_at', { ascending: false }),
  ]);

  const validArticles = (articles || []).filter((art) => {
    const wordCount = art.content ? art.content.split(/\s+/).filter(Boolean).length : 0;
    return wordCount >= 250;
  });

  const articleEntries: MetadataRoute.Sitemap = validArticles.map((art) => ({
    url: `${SITE_URL}/blog/${art.id}`,
    lastModified: art.created_at ? new Date(art.created_at) : new Date(),
    changeFrequency: 'weekly',
    priority: 0.8,
  }));

  const labEntries: MetadataRoute.Sitemap = (labs || []).map((lab) => ({
    url: `${SITE_URL}/labs/${lab.id}`,
    lastModified: lab.created_at ? new Date(lab.created_at) : new Date(),
    changeFrequency: 'weekly',
    priority: 0.8,
  }));

  const quizEntries: MetadataRoute.Sitemap = (quizzes || []).map((quiz) => ({
    url: `${SITE_URL}/quizzes/${quiz.id}`,
    lastModified: quiz.created_at ? new Date(quiz.created_at) : new Date(),
    changeFrequency: 'monthly',
    priority: 0.7,
  }));

  const staticBlogGuides: MetadataRoute.Sitemap = [
    {
      url: `${SITE_URL}/blog/what-is-aes-encryption`,
      lastModified: new Date('2026-10-01'),
      changeFrequency: 'monthly',
      priority: 0.7,
    },
    {
      url: `${SITE_URL}/blog/client-side-security`,
      lastModified: new Date('2026-10-01'),
      changeFrequency: 'monthly',
      priority: 0.7,
    },
    {
      url: `${SITE_URL}/blog/protecting-privacy-online`,
      lastModified: new Date('2026-10-01'),
      changeFrequency: 'monthly',
      priority: 0.7,
    },
  ];

  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: SITE_URL,
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 1.0,
    },
    {
      url: `${SITE_URL}/labs`,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 0.9,
    },
    {
      url: `${SITE_URL}/quizzes`,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 0.8,
    },
    {
      url: `${SITE_URL}/christmas`,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 0.7,
    },
    {
      url: `${SITE_URL}/about`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.7,
    },
    {
      url: `${SITE_URL}/contact`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.7,
    },
    {
      url: `${SITE_URL}/privacy`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.5,
    },
    {
      url: `${SITE_URL}/terms`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.5,
    },
  ];

  return [
    ...staticRoutes,
    ...staticBlogGuides,
    ...articleEntries,
    ...labEntries,
    ...quizEntries,
  ];
}
