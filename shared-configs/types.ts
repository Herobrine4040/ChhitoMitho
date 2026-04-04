export type Role = 'customer' | 'shop_owner' | 'admin';
export type VerificationStatus = 'pending' | 'approved';
export type OrderStatus = 'Pending' | 'Accepted' | 'Preparing' | 'Out for Delivery' | 'Delivered';
export type ApplicationStatus = 'pending' | 'approved' | 'rejected';
export type PaymentMethod = 'cod' | 'esewa';

export interface User {
  id: string;
  name: string;
  phone?: string;
  address?: string;
  role: Role;
  created_at: string;
}

export interface Shop {
  id: string;
  name: string;
  image?: string;
  rating: number;
  verification_status: VerificationStatus;
  owner_id: string;
  created_at: string;
}

export interface MenuItem {
  id: string;
  name: string;
  description?: string;
  price: number;
  image?: string;
  shop_id: string;
  is_available: boolean;
  created_at: string;
}

export interface OrderItem {
  menu_item_id: string;
  name: string;
  price: number;
  quantity: number;
}

export interface Order {
  id: string;
  customer_id: string;
  shop_id: string;
  items: OrderItem[];
  subtotal: number;
  platform_fee: number;
  total: number;
  payment_method: PaymentMethod;
  status: OrderStatus;
  created_at: string;
}

export interface ShopApplication {
  id: string;
  user_id: string;
  shop_name: string;
  owner_name: string;
  phone: string;
  address: string;
  shop_image?: string;
  status: ApplicationStatus;
  admin_notes?: string;
  submitted_at: string;
  reviewed_at?: string;
}

export interface AuthState {
  user: User | null;
  role: Role | null;
  loading: boolean;
}
