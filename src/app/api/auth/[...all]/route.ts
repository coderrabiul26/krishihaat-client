import { NextRequest } from "next/server";
import { getAuth } from "@/lib/auth";

async function handler(request: NextRequest) {
  const auth = await getAuth();
  return (auth as unknown as { handler: (req: Request) => Promise<Response> }).handler(request);
}

export const GET = handler;
export const POST = handler;
