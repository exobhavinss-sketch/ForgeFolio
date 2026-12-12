-- Supabase Migration 0003: Row Level Security (RLS) & Private/Public Storage Buckets

-- Enable RLS on all exposed public tables
ALTER TABLE public.admin_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.enquiries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.app_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.portfolio_templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.student_portfolio_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.portfolio_education ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.portfolio_skills ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.portfolio_projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.portfolio_certifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.portfolio_experience ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.portfolio_achievements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.portfolio_projects_management ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.portfolio_submission_tokens ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.portfolio_review_tokens ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.portfolio_feedback ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.portfolio_deliveries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.uploaded_files ENABLE ROW LEVEL SECURITY;

-- Public read-only access for available templates and approved/published portfolios only
CREATE POLICY "Public can read available templates"
  ON public.portfolio_templates FOR SELECT
  TO anon, authenticated
  USING (is_available = TRUE);

CREATE POLICY "Public can read approved portfolio metadata"
  ON public.portfolio_projects_management FOR SELECT
  TO anon, authenticated
  USING (production_status IN ('approved', 'ready_for_delivery', 'delivered'));

-- Authenticated admin users (role verified via app_metadata, never user_metadata)
CREATE POLICY "Admins have full access to orders"
  ON public.orders FOR ALL
  TO authenticated
  USING ((auth.jwt() -> 'app_metadata' ->> 'role') IN ('admin', 'super_admin'))
  WITH CHECK ((auth.jwt() -> 'app_metadata' ->> 'role') IN ('admin', 'super_admin'));

CREATE POLICY "Admins have full access to customers"
  ON public.customers FOR ALL
  TO authenticated
  USING ((auth.jwt() -> 'app_metadata' ->> 'role') IN ('admin', 'super_admin'))
  WITH CHECK ((auth.jwt() -> 'app_metadata' ->> 'role') IN ('admin', 'super_admin'));

CREATE POLICY "Admins have full access to profiles"
  ON public.student_portfolio_profiles FOR ALL
  TO authenticated
  USING ((auth.jwt() -> 'app_metadata' ->> 'role') IN ('admin', 'super_admin'))
  WITH CHECK ((auth.jwt() -> 'app_metadata' ->> 'role') IN ('admin', 'super_admin'));

-- Note: Public enquiry inserts and token-based portal submissions are routed through
-- Next.js server-side Route Handlers using validated tokens and server credentials.

-- Storage buckets (public assets vs private resumes/certificates)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES
  (
    'portfolio-public-assets',
    'portfolio-public-assets',
    TRUE,
    5242880,
    ARRAY['image/png', 'image/jpeg', 'image/webp']
  ),
  (
    'portfolio-private-docs',
    'portfolio-private-docs',
    FALSE,
    10485760,
    ARRAY['application/pdf', 'image/png', 'image/jpeg', 'image/webp']
  )
ON CONFLICT (id) DO NOTHING;

CREATE POLICY "Public read for portfolio public assets"
  ON storage.objects FOR SELECT
  TO anon, authenticated
  USING (bucket_id = 'portfolio-public-assets');

CREATE POLICY "Admins manage portfolio storage objects"
  ON storage.objects FOR ALL
  TO authenticated
  USING (
    bucket_id IN ('portfolio-public-assets', 'portfolio-private-docs')
    AND (auth.jwt() -> 'app_metadata' ->> 'role') IN ('admin', 'super_admin')
  )
  WITH CHECK (
    bucket_id IN ('portfolio-public-assets', 'portfolio-private-docs')
    AND (auth.jwt() -> 'app_metadata' ->> 'role') IN ('admin', 'super_admin')
  );
