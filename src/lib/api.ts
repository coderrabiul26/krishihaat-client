import type { ApiResponse } from "@/types";
import { publicFetch } from "./public-api";
import { authClient } from "./auth-client";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

type TokenCache = { token: string; expiresAt: number };
let tokenCache: TokenCache | null = null;
let tokenInflight: Promise<string | null> | null = null;

function readJwtExp(token: string): number | null {
  try {
    const parts = token.split(".");
    if (parts.length < 2) return null;
    const base64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");
    const padded = base64.padEnd(Math.ceil(base64.length / 4) * 4, "=");
    const payload = JSON.parse(atob(padded)) as { exp?: unknown };
    return typeof payload.exp === "number" ? payload.exp : null;
  } catch {
    return null;
  }
}

async function getAuthToken(): Promise<string | null> {
  const now = Date.now();
  if (tokenCache && tokenCache.expiresAt - 30_000 > now) {
    return tokenCache.token;
  }
  if (tokenInflight) return tokenInflight;

  tokenInflight = (async () => {
    try {
      const { data, error } = await authClient.token();
      if (error || !data?.token) {
        tokenCache = null;
        return null;
      }
      const exp = readJwtExp(data.token);
      tokenCache = {
        token: data.token,
        // Fall back to a short 60s reuse window when exp can't be read.
        expiresAt: exp ? exp * 1000 : Date.now() + 60_000,
      };
      return data.token;
    } catch {
      tokenCache = null;
      return null;
    } finally {
      tokenInflight = null;
    }
  })();

  return tokenInflight;
}

export async function apiFetch<T>(path: string, init: RequestInit = {}): Promise<ApiResponse<T>> {
  const token = await getAuthToken();
  const headers = new Headers(init.headers);

  if (!headers.has("Content-Type") && init.body) {
    headers.set("Content-Type", "application/json");
  }
  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  const res = await fetch(`${API_URL}${path}`, {
    ...init,
    headers,
    credentials: "include",
    cache: "no-store",
  });

  const data = (await res.json().catch(() => ({
    success: false,
    message: "Invalid server response",
  }))) as ApiResponse<T>;

  if (!res.ok) {
    throw new Error(data.message || "Request failed");
  }

  return data;
}

export { publicFetch };

