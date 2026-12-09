export interface Budget {
  id: string;
  user_id: string;
  period: string; // YYYY-MM
  monthly_spending_budget: number;
  investment_allocation: number;
  created_at: string;
  updated_at: string;
}

export interface BudgetDTO {
  period: string;
  monthly_spending_budget: number;
  investment_allocation: number;
}

/** Every value a period's budget has had. Read-only from the frontend. */
export interface BudgetChange {
  id: string;
  user_id: string;
  period: string;
  monthly_spending_budget: number;
  investment_allocation: number;
  changed_at: string;
}
