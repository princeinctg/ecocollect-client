# EcoCollect — Smart Waste Collection & Recycling Platform (Frontend)

Programming Hero Assignment 10 · CAT0014. Next.js 14 (App Router) + TypeScript + Tailwind CSS +
Better Auth (MongoDB adapter + JWT plugin) + Framer Motion + Recharts + Lucide + Sonner.

Design: clean green professional — "Clean City, Green Future", white/green, rounded cards, pill green CTAs.

## Demo credentials

| Role     | Email                    | Password     |
|----------|--------------------------|--------------|
| Admin    | admin@smartwaste.com     | Admin123     |
| Operator | operator@smartwaste.com  | Operator123  |
| Customer | customer@smartwaste.com  | Customer123  |

The login page has Admin / Operator / Customer demo buttons that auto-fill these credentials;
login then goes through the Express backend (`POST /api/auth/login`).

## Run locally

```bash
npm install
cp .env.example .env.local   # fill in values
npm run dev                  # http://localhost:3000
```

The Express backend must be running (default `http://localhost:5000`) for categories,
requests, payments, notifications and the AI chatbot. Public pages render with skeletons /
empty states if the API is unreachable; the production build does **not** need a live API or DB.

## Environment variables

| Variable | Purpose |
|---|---|
| `NEXT_PUBLIC_API_URL` | Express backend base URL (local: `http://localhost:5000`; production: the Render URL, e.g. `https://<service>.onrender.com`) |
| `BETTER_AUTH_SECRET` | Better Auth secret (`openssl rand -base64 32`) |
| `BETTER_AUTH_URL` | This frontend's public URL (local: `http://localhost:3000`; production: the Vercel domain, e.g. `https://<project>.vercel.app`) |
| `NEXT_PUBLIC_BETTER_AUTH_URL` | Same as `BETTER_AUTH_URL` (browser-side auth client) |
| `MONGODB_URI` | MongoDB Atlas connection string (same DB as Express) |
| `MONGODB_DB_NAME` | Database name (optional if present in the URI) |
| `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` | Optional — enables Google sign-in. Authorized redirect URI: `<BETTER_AUTH_URL>/api/auth/callback/google` |

## Deploy on Vercel

No `vercel.json` is needed — import this repo in Vercel (framework preset: Next.js) and set
**all** environment variables above in Project Settings → Environment Variables, with:

- `NEXT_PUBLIC_API_URL` = the live Render backend URL
- `BETTER_AUTH_URL` and `NEXT_PUBLIC_BETTER_AUTH_URL` = the Vercel production domain
  (update after the first deploy once the domain is known, then redeploy)
- `MONGODB_URI`, `BETTER_AUTH_SECRET`, and Google keys if used

Then add the Vercel domain to the backend's CORS allowed origins, and (for Google) to the
Google OAuth client's authorized redirect URIs.

## Auth model

- Better Auth runs in this app (`src/lib/auth.ts`, handler `/api/auth/[...all]`): email/password,
  optional Google, JWT plugin, MongoDB adapter. `role` is `input:false` with default `customer`,
  so public registration can never create Admin/Operator accounts. `phone` is an additional field.
- Demo/Express accounts log in via `POST /api/auth/login`; the returned token + user are kept in
  `localStorage`. For Better Auth sessions, a short-lived JWT is fetched via `authClient.token()`.
- Every API call (`src/lib/api.ts`) sends `Authorization: Bearer <token>` to Express.
- Role redirects: customer → `/dashboard`, operator → `/operator/dashboard`, admin → `/admin/dashboard`.
  Wrong-role dashboard access goes to `/access-denied`; logged-out access goes to `/login`.

## Routes

Public: `/`, `/about`, `/services`, `/waste-categories`, `/login`, `/register`, `/privacy`,
`/terms`, `/unauthorized`, `/access-denied`, custom 404 + 500.
Customer: `/dashboard`, `/dashboard/request-pickup`, `/dashboard/requests`,
`/dashboard/requests/[id]`, `/dashboard/payments`, `/dashboard/profile`.
Operator: `/operator/dashboard`, `/operator/requests`, `/operator/requests/[id]`, `/operator/recycling`.
Admin: `/admin/dashboard`, `/admin/categories`, `/admin/operators`, `/admin/areas`, `/admin/requests`.

An AI waste-assistant chatbot widget (`POST /api/ai/chat`) is available on every page, and
dashboards include in-app notifications (`GET /api/notifications`).

## Expected backend endpoints

`POST /api/auth/login|register`, `GET /api/categories`, `GET /api/areas`,
`GET /api/stats/public` (optional), customer: `GET /api/customer/dashboard`,
`POST|GET /api/requests`, `GET /api/requests/my`, `GET /api/requests/:id`,
`PATCH /api/requests/:id/cancel`, `POST /api/payments/checkout` → `{ url }`,
`GET /api/payments/my`, `GET|PUT /api/users/profile`;
operator: `GET /api/operator/dashboard|requests`, `GET /api/operator/requests/:id`,
`PATCH …/schedule`, `POST …/collect`, `GET|POST /api/operator/recycling[/:id]`,
`GET /api/recycling-centers`;
admin: `GET /api/admin/dashboard`, CRUD `/api/admin/categories|operators|areas`,
`GET /api/admin/requests`, `PATCH /api/admin/requests/:id/approve|reject|reassign`;
`GET /api/notifications`, `PATCH /api/notifications/:id/read|read-all`, `POST /api/ai/chat`.
Response parsing is tolerant (`[]`, `{data}`, `{categories}`, paginated shapes).
