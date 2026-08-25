export interface Product {
  id: string;
  name: string;
  price_per_unit: number;
  description: string;
  unit: number;
  supplier_id: string;
  category_id?: string;
  created_at?: string | null;
  updated_at?: string | null;
}