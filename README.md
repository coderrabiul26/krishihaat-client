# KrishiHaat Web

Client-side web app for **KrishiHaat** ? a farm-to-home harvest pre-order platform (Assignment-10, Category 0008).

## Project Purpose

Lets buyers browse upcoming harvest batches and place pre-orders, while operators and admins manage batches, orders, users, and platform operations through role-based dashboards.

## Live URL

- **Live Site:** https://krishshihaat-client.vercel.app/
- **Client Repo:** https://github.com/coderrabiul26/krishihaat-client
- **Server Repo:** https://github.com/coderrabiul26/krishihaat-server

## Admin Credentials

- **Email:** `admin@email.com`
- **Password:** `Aasdf1234`

> Default local seed credentials (configured in the API seed script). For a deployed demo, use the configured admin credentials.

## Key Features

- **Public Pages:** Home, harvest batches, batch details, About, login/register, custom 404
- **Buyer Dashboard:** Pre-order flow, Stripe Checkout redirect, order tracking, payment history
- **Operator Dashboard:** Add/manage batches, view batch orders, update batch/order workflow
- **Admin Dashboard:** Manage crops/users, verify operators, monitor batches and transactions
- **AI Harvest Assistant:** `/ai-assistant` page (buyer-authenticated) for live batch/crop guidance
- **Responsive UI:** Dashboard and public layouts separated; table/card responsive views for key order pages
- **Auth:** Better Auth integration with JWT-based protected API requests

## NPM Packages Used

- **Core:** next, react, react-dom, typescript
- **Auth/Data:** better-auth, mongodb
- **UI:** tailwindcss, tailwind-merge, tailwindcss-animate, class-variance-authority, clsx, lucide-react, sonner
- **Radix UI:** @radix-ui/react-dialog, @radix-ui/react-alert-dialog, @radix-ui/react-slot
- **Animation:** framer-motion

## Run Locally

```bash
npm install
cp .env.example .env.local
npm run dev
```

> Configure `.env.local` from `.env.example` (do not commit secrets). Do not put Gemini/Stripe secret keys in `NEXT_PUBLIC_` vars.

---
**Assignment:** Assignment-10 (Category 0008) ? KrishiHaat
