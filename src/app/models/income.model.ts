export enum IncomeType {
  SALARY = 'SALARY',
  RENT = 'RENT',
  THIRTEENTH_SALARY = 'THIRTEENTH_SALARY',
}

export interface Income {
  id: string;
  user_id: string;
  type: IncomeType;
  amount: number;
  date: string; // YYYY-MM-DD
  period: string; // YYYY-MM
  description?: string | null;
  created_at: string;
  updated_at: string;
}

export interface IncomeDTO {
  type: IncomeType;
  amount: number;
  date: string; // YYYY-MM-DD; the period is derived from the date
  description?: string | null;
}
