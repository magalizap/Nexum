-- Removal of the PDF feature (task 27.3). Idempotent: does not fail on a database that never had PDFs.
ALTER TABLE public.incomes DROP COLUMN IF EXISTS pdf_path;
ALTER TABLE public.fixed_expenses DROP COLUMN IF EXISTS pdf_path;

DROP POLICY IF EXISTS "Users can upload their own PDFs" ON storage.objects;
DROP POLICY IF EXISTS "Users can view their own PDFs" ON storage.objects;
DROP POLICY IF EXISTS "Users can delete their own PDFs" ON storage.objects;

-- The 'pdfs' bucket cannot be deleted with SQL (Supabase prevents it): empty and delete it in
-- Dashboard -> Storage, or through the Storage API.
