import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(value: string | null | undefined): string {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("en-BD", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Dhaka",
  }).format(date);
}

export function formatMoney(value: number): string {
  return `৳${Number(value).toLocaleString("en-BD")}`;
}

export function formatKg(value: number): string {
  return `${Number(value).toLocaleString("en-BD")} kg`;
}

export function getBangladeshDateString(date = new Date()): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Dhaka",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);

  const year = parts.find((part) => part.type === "year")?.value;
  const month = parts.find((part) => part.type === "month")?.value;
  const day = parts.find((part) => part.type === "day")?.value;

  if (!year || !month || !day) {
    return date.toISOString().slice(0, 10);
  }

  return `${year}-${month}-${day}`;
}

export function isBangladeshDatePassed(value: string | null | undefined): boolean {
  if (!value) return false;
  const day = value.slice(0, 10);
  return day < getBangladeshDateString();
}

export function formatDateTime(value: string | null | undefined): string {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("en-BD", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Asia/Dhaka",
  }).format(date);
}

export type BadgeVariant = "default" | "green" | "amber" | "red" | "blue" | "slate";

export function orderStatusVariant(status: string): BadgeVariant {
  switch (status) {
    case "confirmed":
    case "delivered":
      return "green";
    case "dispatched":
      return "blue";
    case "pending":
      return "amber";
    case "failed":
    case "cancelled":
      return "red";
    default:
      return "slate";
  }
}

export function paymentStatusVariant(status: string): BadgeVariant {
  switch (status) {
    case "paid":
      return "green";
    case "refund_pending":
      return "red";
    case "unpaid":
      return "amber";
    default:
      return "slate";
  }
}

export function gatewayStatusVariant(status: string): BadgeVariant {
  switch (status) {
    case "VALID":
      return "green";
    case "FAILED":
      return "red";
    case "CANCELLED":
      return "slate";
    default:
      return "amber";
  }
}
