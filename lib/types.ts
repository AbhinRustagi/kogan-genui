export interface Product {
  id: string;
  name: string;
  brand: string;
  category: string;
  price: number;
  originalPrice?: number;
  rating: number;
  reviewCount: number;
  image: string;
  description?: string;
  specs: Record<string, string>;
  highlights: string[];
  tags: string[];
  priceHistory: number[];
}

export type OrderStatus =
  | "placed"
  | "confirmed"
  | "processing"
  | "shipped"
  | "out_for_delivery"
  | "delivered";

export interface OrderStatusEvent {
  status: OrderStatus;
  timestamp: string;
  description: string;
}

export interface OrderItem {
  productId: string;
  name: string;
  quantity: number;
  price: number;
  image: string;
}

export interface Order {
  id: string;
  items: OrderItem[];
  total: number;
  currentStatus: OrderStatus;
  statusHistory: OrderStatusEvent[];
  estimatedDelivery: string;
  trackingNumber?: string;
  shippingAddress: string;
  orderDate: string;
}
