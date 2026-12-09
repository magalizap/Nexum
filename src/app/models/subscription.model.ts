export enum SubscriptionFrequency {
  MONTHLY = 'MONTHLY',
  ANNUAL = 'ANNUAL',
}

export interface Subscription {
  id: string;
  user_id: string;
  name: string;
  frequency: SubscriptionFrequency;
  renewal_date: string; // YYYY-MM-DD
  start_period: string; // YYYY-MM: first period in which it is charged
  end_period?: string | null; // YYYY-MM: last period in which it is charged; null = active
  created_at: string;
  updated_at: string;
}

/** Amount in force from effective_period until the next change. */
export interface SubscriptionPrice {
  id: string;
  subscription_id: string;
  user_id: string;
  effective_period: string; // YYYY-MM
  amount: number;
  created_at: string;
}

export interface SubscriptionWithPrice extends Subscription {
  amount: number; // Price in force in the queried period
}

export interface SubscriptionDetailsDTO {
  name: string;
  frequency: SubscriptionFrequency;
  renewal_date: string;
}

export interface SubscriptionDTO extends SubscriptionDetailsDTO {
  start_period: string;
  amount: number; // Primer precio, rige desde start_period
}
