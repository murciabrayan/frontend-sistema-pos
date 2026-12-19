export type UserRole = "admin" | "waiter" | "cashier" | "kitchen" | "bar";

export interface AuthUser {
  id: number;
  nombre: string;
  email: string;
  role: UserRole;
  is_active: boolean;
  created_at: string;
}

export interface ApiListResponse<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}

export interface Table {
  id: number;
  name: string;
  space: number;
  space_name: string;
  pos_x: number;
  pos_y: number;
  status: string;
  capacity: number;
  opened_at: string | null;
  opened_by?: number | null;
  assigned_waiter?: number | null;
  assigned_waiter_detail?: { nombre: string };
}

export interface Order {
  id: number;
  table: number;
  table_name: string;
  waiter: number;
  waiter_name: string;
  status: string;
  subtotal: string;
  total: string;
  created_at: string;
  items?: OrderItem[];
}

export interface OrderItem {
  id: number;
  order: number;
  product: number;
  product_name: string;
  quantity: number;
  unit_price: string;
  subtotal: string;
  note: string;
  status: string;
}

export interface UserSummary {
  id: number;
  nombre: string;
  email: string;
  role: UserRole;
  is_active: boolean;
}

export interface Space {
  id: number;
  name: string;
  description: string;
}

export interface MenuProduct {
  id: number;
  name: string;
  sku: string;
  description: string;
  category: number;
  category_name: string;
  product_type: string;
  station: string;
  price: string;
  track_inventory: boolean;
  stock: string;
  minimum_stock: string;
  unit: string;
  is_active: boolean;
}

export interface ProductCategory {
  id: number;
  name: string;
  description: string;
}

export interface ProductionTicket {
  id: number;
  order_item: number;
  station: string;
  status: string;
  product_name: string;
  table_name: string;
}

export interface Sale {
  id: number;
  ticket_number: string;
  payment_method: string;
  total: string;
  cash_received?: string | null;
  change_amount?: string;
  paid_at: string;
}

export interface InventoryItem {
  id: number;
  name: string;
  sku: string;
  stock: string;
  minimum_stock: string;
  unit: string;
  is_active: boolean;
}

export interface InventoryMovement {
  id: number;
  inventory_item: number | null;
  menu_product?: number | null;
  inventory_item_name?: string;
  menu_product_name?: string;
  movement_type: string;
  quantity: string;
  note: string;
  created_at: string;
}

export interface RecipeItem {
  id: number;
  menu_product: number;
  menu_product_name: string;
  inventory_item: number;
  inventory_item_name: string;
  quantity_required: string;
}
