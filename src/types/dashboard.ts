import type { AppRole } from "./index";
import type { Batch } from "./domain";

export type CategoryRevenue = {
  category: string;
  revenue: number;
};

export type AdminStats = {
  totalUsers: number;
  totalOperators: number;
  pendingOperators: number;
  totalBatches: number;
  openBatches: number;
  totalRevenue: number;
  revenueByCategory: CategoryRevenue[];
};

export type OperatorStats = {
  totalBatches: number;
  openBatches: number;
  totalKgSold: number;
  totalRevenue: number;
  totalOrders: number;
  paidOrders: number;
};

export type AdminUser = {
  id: string;
  name: string;
  email: string;
  image: string | null;
  role: AppRole;
  phone: string | null;
  district: string | null;
  address: string | null;
  farmName: string | null;
  isVerified: boolean;
  createdAt: string | null;
  updatedAt: string | null;
};

export type AdminTransaction = {
  id: string;
  orderId: string;
  batchId: string;
  tranId: string;
  valId: string | null;
  amount: number;
  currency: string;
  status: string;
  cardType: string | null;
  buyerName: string;
  buyerEmail: string;
  operatorEmail: string;
  farmName: string;
  cropName: string;
  createdAt: string | null;
};

export type AdminTransactionsResult = {
  transactions: AdminTransaction[];
  totalValidRevenue: number;
};

export type AdminBatchesResult = Batch[];
