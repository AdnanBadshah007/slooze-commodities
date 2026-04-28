# Slooze commodities platform (take-home)

End-to-end implementation aligned with the public brief from [slooze-careers/front-end-challenge](https://github.com/slooze-careers/front-end-challenge): **JWT login**, **Manager-only dashboard**, **Products** for Managers & Store Keepers, **add/edit inventory**, **light/dark theme** (persisted via `next-themes`), and **RBAC navigation + route guards** on the UI.

This repo is self-contained: SQLite + seeded demo users so you can run everything locally without Docker.

## Architecture

| Layer | Stack |
| ----- | ----- |
| API | NestJS · GraphQL (Apollo) · REST `POST /auth/login` · Prisma · SQLite |
| Web | Next.js 15 (App Router) · TypeScript · Tailwind CSS 4 · Apollo Client |

Sample product lines (coffee, crude oil, copper, wheat, gold) illustrate **commodities** workflows; naming and monetary fields are illustrative only.

## Demo accounts (seeded)

| Role | Email | Password |
| ---- | ----- | -------- |
| Manager | `manager@slooze.xyz` | `Manager123!` |
| Store Keeper | `keeper@slooze.xyz` | `Keeper123!` |

Managers see **Dashboard** + **Products**. Store Keepers see **Products** only; direct navigation to `/dashboard` redirects away.

## Run locally

**1. Backend** (defaults to port `4000`)

```bash
cd backend
cp .env.example .env   # optional; defaults match repo
npm install
npx prisma migrate deploy
npm run db:seed
npm run start:dev
```

REST login: `POST http://localhost:4000/auth/login` with JSON `{ "email": "...", "password": "..." }`.

GraphQL playground is not enabled by default; use the Next.js app or any GraphQL client against `http://localhost:4000/graphql`.

**2. Frontend** (defaults to port `3000`)

```bash
cd frontend
cp .env.example .env.local
npm install
npm run dev
```

The browser calls GraphQL at **`/api/graphql`** (same origin); Next.js rewrites that to **`BACKEND_URL`** (default `http://127.0.0.1:4000/graphql`). Restart the dev server after changing `.env.local`.

Open [http://localhost:3000](http://localhost:3000).

Session is stored in **`localStorage`** (`slooze_token`, `slooze_user`); theme preference follows **`next-themes`**.

## Root: run API + web with one command (optional)

From the repository root:

```bash
npm install
npm run install:all
cd backend && npx prisma migrate deploy && npm run db:seed && cd ..
npm run dev
```

This runs the Nest API (port **4000**) and Next.js (**3000**) together via **`concurrently`**.

### Share via CodeSandbox

1. **Push this repo to GitHub** (fork or new repo containing `backend/` and `frontend/`).
2. Open [codesandbox.io](https://codesandbox.io/) → **Create** → **Import from GitHub** → select your repo.
3. Wait for installs. In the **terminal**, seed the database once (SQLite file is workspace-local):

   ```bash
   cd backend && npx prisma migrate deploy && npm run db:seed
   ```

4. From the **repo root**, start both apps:

   ```bash
   npm install
   npm run install:all
   npm run dev
   ```

5. CodeSandbox exposes **preview URLs**. Open the **web** preview (typically port **3000**); the Next config proxies `/api/graphql` to **`BACKEND_URL`** — keep `frontend/.env.local` **`BACKEND_URL=http://127.0.0.1:4000`** (default in `.env.example`).

GitHub shorthand for embedding: after import, CodeSandbox assigns a sandbox URL like `https://codesandbox.io/p/github/<your-org>/<repo>` — use **Share → Copy sandbox link**.

**Alternative:** Import the same repo on [stackblitz.com](https://stackblitz.com) (**Start from GitHub**); StackBlitz also runs Node; run the same `npm run install:all`, migrate/seed, and `npm run dev`.

### Assumptions stated for submission

- **Currency**: `priceCents` stores **US cents per listing unit** for display and valuation on the dashboard (sample gold price is intentionally large to show scale).
- **RBAC**: Roles are stored as strings in SQLite; GraphQL registers a `Role` enum for the schema. **ReBAC** from the bonus line is not modeled (only static roles).

## Scripts (reference)

| Location | Command | Purpose |
| -------- | ------- | ------- |
| `backend/` | `npm run start:dev` | API with hot reload |
| `backend/` | `npm run db:seed` | Re-seed SQLite |
| `frontend/` | `npm run dev` | Next dev server |
| `frontend/` | `npm run build` | Production build |

## API surface (summary)

- **REST**: `POST /auth/login` → `{ access_token, user }`.
- **GraphQL** (Bearer JWT): `login` mutation; `products` / `product` queries; `createProduct` / `updateProduct` mutations; **`dashboard` query (Manager only)**.

---

© Reference challenge text belongs to Slooze; this implementation is for evaluation purposes only.
