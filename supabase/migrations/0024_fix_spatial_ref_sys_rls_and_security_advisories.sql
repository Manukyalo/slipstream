-- Migration: 0024_fix_spatial_ref_sys_rls_and_security_advisories.sql
-- Fixes Supabase advisor finding:
--   security_definer_view: public.vehicle_personal_bests missing security_invoker
--
-- Note: public.spatial_ref_sys is owned by supabase_admin (PostGIS extension),
-- so ALTER TABLE ... ENABLE ROW LEVEL SECURITY fails with 42501 for postgres.
-- Enable RLS on spatial_ref_sys from Supabase Studio Table Editor ("Enable RLS for this table").

ALTER VIEW public.vehicle_personal_bests SET (security_invoker = true);
