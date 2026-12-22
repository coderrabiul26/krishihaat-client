# KrishiHaat Web (Client)

Next.js (App Router) frontend for **KrishiHaat** — a farm-to-home harvest pre-order platform (Assignment-10, Category 0008).

KrishiHaat connects verified farmer groups (Operators) with city buyers. Operators list upcoming harvest batches; buyers pre-order by kilogram and pay online via Stripe Checkout.

This repository contains the **client** only. The Express API lives in a separate repository (`krishihaat-server`).

## Tech Stack

- Next.js 14 (App Router) + React 18 + TypeScript
- Tailwind CSS
- Better Auth (MongoDB adapter) for authentication
- Radix UI primitives, lucide-react, sonner

## Prerequisites

- Node.js 18+ (LTS recommended)
- npm
- A MongoDB database (used by Better Auth)
- The KrishiHaat API server running (for data/payments)

## Setup

1. Install dependencies:

   ```bash
   npm install
   ```

2. Create your environment file:

   ```bash
   cp .env.example .env.local
   ```

   On Windows PowerShell:

   ```powershell
   Copy-Item .env.example .env.local
   ```

3. Fill in `.env.local` values (see **Environment Variables** below).  
   For `BETTER_AUTH_SECRET`, generate a random value:

   ```bash
   node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
   ```

4. Start the development server:

   ```bash
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000).

## Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start Next.js dev server |
| `npm run build` | Production build |
| `npm start` | Run production server |
| `npm run lint` | Lint the codebase |

## Environment Variables

See [`.env.example`](./.env.example) for the full list.

### Public (safe for browser)

| Variable | Description |
|---|---|
| `NEXT_PUBLIC_APP_NAME` | App display name |
| `NEXT_PUBLIC_API_URL` | API base URL (e.g. `http://localhost:5000/api`) |
| `NEXT_PUBLIC_BETTER_AUTH_URL` | Better Auth base URL (usually the web app origin) |

### Server-only (NEVER prefix with `NEXT_PUBLIC`)

| Variable | Required | Description |
|---|---|---|
| `BETTER_AUTH_URL` | Yes | Better Auth base URL / issuer |
| `BETTER_AUTH_SECRET` | Yes | Better Auth secret (random, keep private) |
| `MONGODB_URI` | Yes | MongoDB connection string for Better Auth adapter |
| `GOOGLE_CLIENT_ID` | For Google login | Google OAuth client ID |
| `GOOGLE_CLIENT_SECRET` | For Google login | Google OAuth client secret |

> **Security:** Never commit `.env.local` or real secrets. Only `.env.example` (placeholders) belongs in git.

## Features (high level)

- Public: home, harvest batch listing/details, about/how-it-works, auth, custom 404
- Buyer: pre-order, Stripe Checkout payment, order tracking, payment history, Harvest Assistant (AI)
- Operator: batch management, order visibility, batch status updates (verified operators)
- Admin: crop master data, operator verification, user/batch/transaction oversight, analytics

## AI Assistant (Milestone 6)

- Page: `/ai-assistant` (linked from the navbar)
- API: `POST /api/ai/assist` (buyer-authenticated; valid JWT required)
- What it does: answers buyer questions about open harvest batches, prices, availability, districts, and harvest timing using live KrishiHaat DB context.
- Gemini runs **server-side only** in the Express API (`GEMINI_API_KEY`); the browser never calls Gemini directly.
- Environment setup: add `GEMINI_API_KEY=your_gemini_api_key` to `api/.env` (server-only). Never put the Gemini API key in `web/.env.local` and never expose it through a `NEXT_PUBLIC_` variable.
- UI includes loading state and friendly error messages (including unavailable/rate-limit cases).

## Project Structure

```text
src/
  app/                   # App Router pages (public + dashboard + auth + payment)
  components/            # UI and feature components
  lib/                   # api/auth/db utilities and constants
  types/                 # shared TypeScript types
```

## Related

- Server repository: `krishihaat-server`
- Live/demo and API URLs: configure via environment variables above.

## License

Academic project (Assignment-10, Category 0008).
