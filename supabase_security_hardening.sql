-- NETCAD Supabase Row-Level Security (RLS) & Storage Bucket Hardening
-- Run this in Supabase Dashboard -> SQL Editor
-- Ensures anonymous (anon) users CANNOT create, modify, or delete articles, quizzes, questions, or storage files.
-- Admin mutations run exclusively server-side via /api/admin/* using SUPABASE_SERVICE_ROLE_KEY.

-- 1. Enable RLS on all core tables
ALTER TABLE public.articles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quizzes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quiz_results ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- 2. Drop overly permissive anon/public write policies (if present)
DO $$
DECLARE
  pol RECORD;
BEGIN
  FOR pol IN
    SELECT schemaname, tablename, policyname
    FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename IN ('articles', 'quizzes', 'questions')
      AND cmd IN ('INSERT', 'UPDATE', 'DELETE', 'ALL')
  LOOP
    EXECUTE format('DROP POLICY IF EXISTS %I ON %I.%I;', pol.policyname, pol.schemaname, pol.tablename);
  END LOOP;
END $$;

-- 3. Public Read-Only Policies for Educational Content
DROP POLICY IF EXISTS "Public read published articles" ON public.articles;
CREATE POLICY "Public read published articles"
  ON public.articles FOR SELECT
  TO anon, authenticated
  USING (status = 'published');

DROP POLICY IF EXISTS "Public read quizzes" ON public.quizzes;
CREATE POLICY "Public read quizzes"
  ON public.quizzes FOR SELECT
  TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "Public read questions" ON public.questions;
CREATE POLICY "Public read questions"
  ON public.questions FOR SELECT
  TO anon, authenticated
  USING (true);

-- Note: Authenticated learners can still insert their own quiz results if needed:
DROP POLICY IF EXISTS "Authenticated users insert own quiz_results" ON public.quiz_results;
CREATE POLICY "Authenticated users insert own quiz_results"
  ON public.quiz_results FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Authenticated users read own quiz_results" ON public.quiz_results;
CREATE POLICY "Authenticated users read own quiz_results"
  ON public.quiz_results FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

-- 4. Storage Bucket Hardening (article_images & labs)
-- Keep public READ so website images & .pkt/.pdf/.ipynb downloads work,
-- but revoke all anon INSERT / UPDATE / DELETE.
DO $$
DECLARE
  pol RECORD;
BEGIN
  FOR pol IN
    SELECT policyname
    FROM pg_policies
    WHERE schemaname = 'storage'
      AND tablename = 'objects'
      AND cmd IN ('INSERT', 'UPDATE', 'DELETE', 'ALL')
  LOOP
    EXECUTE format('DROP POLICY IF EXISTS %I ON storage.objects;', pol.policyname);
  END LOOP;
END $$;

DROP POLICY IF EXISTS "Public read article_images and labs" ON storage.objects;
CREATE POLICY "Public read article_images and labs"
  ON storage.objects FOR SELECT
  TO anon, authenticated
  USING (bucket_id IN ('article_images', 'labs'));
