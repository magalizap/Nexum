-- Fixed expenses without a name (task 28.4): the form only asks for category, amount and payment date.
ALTER TABLE public.fixed_expenses DROP COLUMN IF EXISTS name;
