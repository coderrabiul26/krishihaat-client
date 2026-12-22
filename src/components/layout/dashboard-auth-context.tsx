"use client";

import { createContext, useContext } from "react";
import type { AppUser } from "@/types";

export type DashboardAuthContextValue = {
  user: AppUser | null;
  loading: boolean;
  error: string | null;
  refreshUser: (options?: { silent?: boolean }) => Promise<void>;
};

export const DashboardAuthContext = createContext<DashboardAuthContextValue | null>(null);

export function useDashboardAuth() {
  return useContext(DashboardAuthContext);
}
