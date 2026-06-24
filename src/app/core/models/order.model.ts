export interface OrderItem {
  productName: string;
  quantity: number;
  price: number;
  subtotal?: number;
}

export interface Order {
  id: number;
  customerName: string;
  totalAmount: number;
  status: OrderStatus;
  createdDate: Date;
  processedDate?: Date;
  items: OrderItem[];
}

export interface CreateOrderRequest {
  customerName: string;
  items: OrderItem[];
}

export type OrderStatus = 'Pending' | 'Processing' | 'Processed' | 'Failed';

export interface OrderStatusConfig {
  value: OrderStatus;
  label: string;
  color: string;
  bgColor: string;
}

export const ORDER_STATUSES: OrderStatusConfig[] = [
  { value: 'Pending', label: 'Pending', color: '#856404', bgColor: '#fff3cd' },
  { value: 'Processing', label: 'Processing', color: '#004085', bgColor: '#cce5ff' },
  { value: 'Processed', label: 'Processed', color: '#155724', bgColor: '#d4edda' },
  { value: 'Failed', label: 'Failed', color: '#721c24', bgColor: '#f8d7da' }
];

export function getStatusConfig(status: OrderStatus): OrderStatusConfig {
  return ORDER_STATUSES.find(s => s.value === status) || ORDER_STATUSES[0];
}