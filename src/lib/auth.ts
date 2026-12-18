import { betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { jwt } from "better-auth/plugins";
import { nextCookies } from "better-auth/next-js";
import type { Db } from "mongodb";
import { getMongoDb } from "./mongodb";

const baseURL = process.env.BETTER_AUTH_URL || "http://localhost:3000";
const googleClientId = process.env.GOOGLE_CLIENT_ID;
const googleClientSecret = process.env.GOOGLE_CLIENT_SECRET;

let _authPromise: ReturnType<typeof betterAuth> | undefined;

export async function getAuth() {
  if (_authPromise) return _authPromise;

  const secret = process.env.BETTER_AUTH_SECRET;
  if (!secret) {
    throw new Error("BETTER_AUTH_SECRET is missing in web environment");
  }

  const db = (await getMongoDb()) as Db;

  const auth = betterAuth({
    appName: "KrishiHaat",
    baseURL,
    secret,
    trustedOrigins: [
      process.env.NEXT_PUBLIC_BETTER_AUTH_URL || "http://localhost:3000",
      process.env.CLIENT_URL || "http://localhost:3000",
    ],
    database: mongodbAdapter(db),
    emailAndPassword: {
      enabled: true,
      minPasswordLength: 6,
    },
    socialProviders:
      googleClientId && googleClientSecret
        ? {
            google: {
              clientId: googleClientId,
              clientSecret: googleClientSecret,
              prompt: "select_account",
            },
          }
        : {},
    user: {
      additionalFields: {
        role: { type: "string", required: true, defaultValue: "user", input: true },
        phone: { type: "string", required: false, input: true },
        district: { type: "string", required: false, input: true },
        address: { type: "string", required: false, input: true },
        farmName: { type: "string", required: false, input: true },
        isVerified: { type: "boolean", required: false, defaultValue: false, input: false },
      },
    },
    databaseHooks: {
      user: {
        create: {
          before: async (user) => {
            const raw = user as Record<string, unknown>;
            const requestedRole = raw.role;
            // Public registration may only create buyer/operator. Admin is never public.
            const role = requestedRole === "operator" ? "operator" : "user";
            return {
              data: {
                ...raw,
                role,
                // New operators start unverified; only admin can change verification later.
                isVerified: false,
              },
            };
          },
        },
        update: {
          before: async (user) => {
            // Never trust client-submitted role/verification/email identity changes.
            const raw = user as Record<string, unknown>;
            const { role, isVerified, email, id, createdAt, ...safe } = raw;
            void role;
            void isVerified;
            void email;
            void id;
            void createdAt;
            return { data: safe };
          },
        },
      },
    },
    plugins: [
      jwt({
        jwt: {
          issuer: baseURL,
          audience: baseURL,
          expirationTime: "15m",
        },
      }),
      nextCookies(),
    ],
  } as Parameters<typeof betterAuth>[0]);

  _authPromise = auth;
  return _authPromise;
}
