import { createClient } from "@supabase/supabase-js";

export const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

export interface DBPerson {
  id: string;
  name: string;
  emoji: string;
  color: string;
  bg: string;
  sort_order: number;
}

export interface DBExpense {
  id: string;
  description: string;
  amount: number;
  payer_id: string;
  currency: string;
  created_at: string;
}

export interface DBExpenseParticipant {
  expense_id: string;
  person_id: string;
}
