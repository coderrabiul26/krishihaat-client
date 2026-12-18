export type AppRole = "user" | "operator" | "admin";

export type AppUser = {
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
  createdAt?: string;
  updatedAt?: string;
};

export type ApiResponse<T> = {
  success: boolean;
  message: string;
  data?: T;
  errors?: unknown;
};
