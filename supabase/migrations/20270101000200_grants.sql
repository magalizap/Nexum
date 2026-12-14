-- Table permissions for authenticated users. RLS still limits each row to its owner; anon gets nothing.
GRANT SELECT, INSERT, UPDATE, DELETE ON public.incomes, public.fixed_expenses, public.subscriptions,
  public.subscription_prices, public.budgets TO authenticated;
-- budget_changes is read-only: it is written by the trigger (SECURITY DEFINER)
GRANT SELECT ON public.budget_changes TO authenticated;
GRANT EXECUTE ON FUNCTION public.create_subscription(TEXT, TEXT, DATE, TEXT, NUMERIC) TO authenticated;
