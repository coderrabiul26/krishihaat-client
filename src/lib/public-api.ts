import type { ApiResponse } from "@/types";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

async function parseResponse<T>(res: Response): Promise<ApiResponse<T>> {
  return (await res.json().catch(() => ({
    success: false,
    message: "Invalid server response",
  }))) as ApiResponse<T>;
}

export async function publicFetch<T>(path: string, init: RequestInit = {}): Promise<ApiResponse<T>> {
  const headers = new Headers(init.headers);
  if (!headers.has("Content-Type") && init.body) {
    headers.set("Content-Type", "application/json");
  }
  const res = await fetch(`${API_URL}${path}`, {
    ...init,
    headers,
    cache: "no-store",
  });
  const data = await parseResponse<T>(res);
  if (!res.ok) {
    throw new Error(data.message || "Request failed");
  }
  return data;
}
