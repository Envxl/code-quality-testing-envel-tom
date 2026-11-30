export interface User {
  id?: number;
  firstname?: string;
  lastname?: string;
  username: string;
  password?: string;
  created_at?: string;
}

export interface Product {
  id?: number;
  name: string;
  price: number;
  stock: number;
  isCheapest?: boolean;
  moreExpensiveCount?: number;
}
