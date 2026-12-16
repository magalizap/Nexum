-- Adds the Christmas bonus ("aguinaldo") income type (requirement 2.9).
ALTER TABLE public.incomes DROP CONSTRAINT incomes_type_check;
ALTER TABLE public.incomes ADD CONSTRAINT incomes_type_check
  CHECK (type IN ('SALARY', 'RENT', 'THIRTEENTH_SALARY'));
