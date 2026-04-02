import type { Order } from "./types";

export const ORDERS: Order[] = [
  {
    id: "KOG-20260328-001",
    items: [
      {
        productId: "laptop-001",
        name: 'Kogan Ultra-Slim 14" Laptop',
        quantity: 1,
        price: 649,
        image: "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=400",
      },
      {
        productId: "headphones-001",
        name: "Sony WH-1000XM5",
        quantity: 1,
        price: 349,
        image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400",
      },
    ],
    total: 998,
    currentStatus: "shipped",
    statusHistory: [
      { status: "placed", timestamp: "2026-03-28T09:15:00Z", description: "Order placed" },
      { status: "confirmed", timestamp: "2026-03-28T09:16:00Z", description: "Payment confirmed" },
      { status: "processing", timestamp: "2026-03-28T14:30:00Z", description: "Packing your items" },
      { status: "shipped", timestamp: "2026-03-29T08:00:00Z", description: "Shipped via Australia Post" },
    ],
    estimatedDelivery: "2026-04-02",
    trackingNumber: "AP938271645AU",
    shippingAddress: "42 Collins St, Melbourne VIC 3000",
    orderDate: "2026-03-28",
  },
  {
    id: "KOG-20260325-002",
    items: [
      {
        productId: "tv-001",
        name: 'Kogan 55" 4K Smart TV',
        quantity: 1,
        price: 499,
        image: "https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?w=400",
      },
    ],
    total: 499,
    currentStatus: "delivered",
    statusHistory: [
      { status: "placed", timestamp: "2026-03-25T11:00:00Z", description: "Order placed" },
      { status: "confirmed", timestamp: "2026-03-25T11:01:00Z", description: "Payment confirmed" },
      { status: "processing", timestamp: "2026-03-25T16:00:00Z", description: "Packing your items" },
      { status: "shipped", timestamp: "2026-03-26T07:30:00Z", description: "Shipped via StarTrack" },
      { status: "out_for_delivery", timestamp: "2026-03-28T06:15:00Z", description: "Out for delivery" },
      { status: "delivered", timestamp: "2026-03-28T14:20:00Z", description: "Delivered — signed by J. Smith" },
    ],
    estimatedDelivery: "2026-03-29",
    trackingNumber: "ST7482916350",
    shippingAddress: "7 Pitt St, Sydney NSW 2000",
    orderDate: "2026-03-25",
  },
  {
    id: "KOG-20260401-003",
    items: [
      {
        productId: "phone-001",
        name: "Samsung Galaxy S25 Ultra",
        quantity: 1,
        price: 1849,
        image: "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=400",
      },
      {
        productId: "wearable-001",
        name: "Samsung Galaxy Watch 6",
        quantity: 1,
        price: 449,
        image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400",
      },
    ],
    total: 2298,
    currentStatus: "processing",
    statusHistory: [
      { status: "placed", timestamp: "2026-04-01T07:45:00Z", description: "Order placed" },
      { status: "confirmed", timestamp: "2026-04-01T07:46:00Z", description: "Payment confirmed" },
      { status: "processing", timestamp: "2026-04-01T10:00:00Z", description: "Packing your items" },
    ],
    estimatedDelivery: "2026-04-05",
    shippingAddress: "15 Queen St, Brisbane QLD 4000",
    orderDate: "2026-04-01",
  },
  {
    id: "KOG-20260331-004",
    items: [
      {
        productId: "kitchen-001",
        name: "Kogan SmarterHome Robot Vacuum",
        quantity: 1,
        price: 299,
        image: "https://images.unsplash.com/photo-1558618666-fcd25c85f82e?w=400",
      },
    ],
    total: 299,
    currentStatus: "out_for_delivery",
    statusHistory: [
      { status: "placed", timestamp: "2026-03-31T15:20:00Z", description: "Order placed" },
      { status: "confirmed", timestamp: "2026-03-31T15:21:00Z", description: "Payment confirmed" },
      { status: "processing", timestamp: "2026-03-31T18:00:00Z", description: "Packing your items" },
      { status: "shipped", timestamp: "2026-04-01T06:30:00Z", description: "Shipped via Aramex" },
      { status: "out_for_delivery", timestamp: "2026-04-01T08:45:00Z", description: "Out for delivery" },
    ],
    estimatedDelivery: "2026-04-01",
    trackingNumber: "AX5019283746",
    shippingAddress: "3 Adelaide Tce, Perth WA 6000",
    orderDate: "2026-03-31",
  },
  {
    id: "KOG-20260401-005",
    items: [
      {
        productId: "gaming-001",
        name: "Kogan Gaming Monitor 27\" 165Hz",
        quantity: 1,
        price: 329,
        image: "https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=400",
      },
      {
        productId: "headphones-003",
        name: "HyperX Cloud III Wireless",
        quantity: 1,
        price: 149,
        image: "https://images.unsplash.com/photo-1599669454699-248893623440?w=400",
      },
    ],
    total: 478,
    currentStatus: "confirmed",
    statusHistory: [
      { status: "placed", timestamp: "2026-04-01T12:00:00Z", description: "Order placed" },
      { status: "confirmed", timestamp: "2026-04-01T12:01:00Z", description: "Payment confirmed" },
    ],
    estimatedDelivery: "2026-04-06",
    shippingAddress: "88 Hindley St, Adelaide SA 5000",
    orderDate: "2026-04-01",
  },
];

export function getOrderById(orderId: string): Order | undefined {
  return ORDERS.find(
    (order) => order.id.toLowerCase() === orderId.toLowerCase(),
  );
}

export function getOrdersByStatus(status: string): Order[] {
  return ORDERS.filter(
    (order) => order.currentStatus === status,
  );
}

export function getAllOrders(): Order[] {
  return ORDERS;
}

export function getOrdersSummary(): string {
  const byStatus: Record<string, number> = {};
  for (const order of ORDERS) {
    byStatus[order.currentStatus] = (byStatus[order.currentStatus] ?? 0) + 1;
  }
  const parts = Object.entries(byStatus).map(([status, count]) => `${count} ${status}`);
  return `${ORDERS.length} orders in system (${parts.join(", ")})`;
}
