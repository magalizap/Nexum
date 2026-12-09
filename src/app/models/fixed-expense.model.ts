export enum FixedExpenseCategory {
  INSURANCE = 'INSURANCE',
  MORTGAGE = 'MORTGAGE',
  MUNICIPAL_TAX = 'MUNICIPAL_TAX',
  PROPERTY_TAX = 'PROPERTY_TAX',
}

export interface FixedExpense {
  id: string;
  user_id: string;
  category: FixedExpenseCategory;
  amount: number;
  payment_date: string; // YYYY-MM-DD
  period: string; // YYYY-MM
  created_at: string;
  updated_at: string;
}

export interface FixedExpenseDTO {
  category: FixedExpenseCategory;
  amount: number;
  payment_date: string;
}
