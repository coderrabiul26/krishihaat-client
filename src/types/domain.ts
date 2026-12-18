import type { AppRole } from "./index";

export type CropCategory = "Fruit" | "Vegetable" | "Rice & Grain" | "Fish" | "Honey & Dairy" | "Spice";
export type BatchStatus = "open" | "dispatched" | "delivered" | "cancelled";

export type Crop = {
  id: string;
  name: string;
  category: CropCategory | string;
  image: string;
  season: string;
  description: string;
  isActive: boolean;
  createdAt?: string | null;
  updatedAt?: string | null;
};

export type Batch = {
  id: string;
  cropId: string;
  cropName: string;
  category: CropCategory | string;
  title: string;
  description: string;
  image: string;
  district: string;
  harvestDate: string;
  totalKg: number;
  availableKg: number;
  pricePerKg: number;
  minOrderKg: number;
  deliveryCharge: number;
  status: BatchStatus | string;
  operatorName: string;
  operatorEmail: string;
  farmName: string;
  createdAt?: string | null;
  updatedAt?: string | null;
};

export type PaginatedBatches = {
  batches: Batch[];
  total: number;
  page: number;
  totalPages: number;
};

export type OrderStatus =
  | "pending"
  | "confirmed"
  | "dispatched"
  | "delivered"
  | "failed"
  | "cancelled";

export type PaymentStatus = "unpaid" | "paid" | "refund_pending";

export type Order = {
  id: string;
  batchId: string;
  batchTitle: string;
  cropName: string;
  image: string;
  harvestDate: string;
  operatorEmail: string;
  farmName: string;
  buyerName: string;
  buyerEmail: string;
  buyerPhone: string;
  deliveryAddress: string;
  deliveryDistrict: string;
  quantityKg: number;
  pricePerKg: number;
  deliveryCharge: number;
  totalAmount: number;
  status: OrderStatus | string;
  paymentStatus: PaymentStatus | string;
  tranId: string;
  createdAt?: string | null;
};

export type PaymentRecord = {
  id: string;
  orderId: string;
  batchId: string;
  tranId: string;
  valId: string | null;
  amount: number;
  currency: string;
  status: "VALID" | "FAILED" | "CANCELLED" | string;
  cardType: string | null;
  buyerEmail: string;
  operatorEmail: string;
  cropName: string;
  createdAt?: string | null;
};

export type CreateOrderResult = {
  orderId: string;
  tranId: string;
  gatewayUrl: string;
};

export type DashboardUser = {
  id: string;
  name: string;
  email: string;
  image?: string | null;
  role: AppRole;
  phone?: string | null;
  district?: string | null;
  address?: string | null;
  farmName?: string | null;
  isVerified: boolean;
};
