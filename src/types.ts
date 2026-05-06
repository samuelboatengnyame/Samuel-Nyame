export type TransactionType = 'expense' | 'income';

export interface Transaction {
  id?: string;
  amount: number;
  categoryId: string;
  categoryName: string;
  date: string;
  note?: string;
  type: TransactionType;
  userId: string;
  createdAt: any;
}

export interface Category {
  id?: string;
  name: string;
  icon: string;
  color: string;
  userId?: string | null;
}

export interface UserProfile {
  uid: string;
  email: string;
  displayName?: string;
  currency: string;
  createdAt: any;
}
