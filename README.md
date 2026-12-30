# Khushi Jewellers — Modern MERN E-Commerce Platform (JavaScript)

An industry-standard, full-stack modern JavaScript MERN application for **Khushi Jewellers ft. Vikash Soni ji** (Maharanigunj, Raebareli).

## Tech Stack

### Frontend (`client/`)
- **React 19 + JSX** (Modern ES Modules)
- **Vite 6** + **Tailwind CSS v4** (`@tailwindcss/vite`)
- **TanStack Query v5** (`@tanstack/react-query`) for server state caching & mutations
- **Zustand v5** (persisted `localStorage` stores for cart & auth)
- **React Router v7** with protected customer (`/orders`) & admin (`/admin`) routes
- **React Hook Form + Zod** (`@hookform/resolvers/zod`) for schema-based form validation
- **Axios** with auth/401 interceptors + **Sonner** toast notifications + **Lucide React** icons

### Backend (`server/`)
- **Node.js + Express (ES Modules)** (`node --watch` in dev, zero compile step)
- **MongoDB + Mongoose 8** with indexes, schema transforms, and atomic stock updates
- **Zod** request validation (`body`, `query`, `params`) + **Zod env validation**
- **Layered Architecture**: `config -> models -> validators -> middlewares -> services -> controllers -> routes/v1`
- **Security & Ops**: `helmet`, `cors`, `compression`, `express-rate-limit`, `morgan`, `bcryptjs`, `jsonwebtoken`, graceful shutdown
- **Testing & Linting**: **Vitest + Supertest** + **ESLint v9**

## Project Structure

```text
khushi-jewellers/
├── package.json                 # npm workspaces & unified scripts
├── client/
│   ├── jsconfig.json            # @/* path alias hints
│   └── src/
│       ├── components/          # layout (Navbar, Footer, ProtectedRoute) & ui primitives
│       ├── features/            # auth, cart, products, orders, admin (co-located API + UI)
│       ├── lib/                 # axios client, formatters, constants
│       ├── pages/               # HomePage, MyOrdersPage, AdminDashboardPage, NotFoundPage
│       └── stores/              # Zustand stores (auth, cart, ui)
└── server/
    ├── src/
    │   ├── config/              # env validation & MongoDB connection
    │   ├── controllers/         # thin HTTP request/response handlers
    │   ├── middlewares/         # auth, requireAdmin, zod validate, global errorHandler
    │   ├── models/              # User, Product, Order schemas
    │   ├── routes/v1/           # versioned REST API (/api/v1/*)
    │   ├── scripts/             # CLI database seeder
    │   ├── services/            # business logic & atomic stock reservations
    │   ├── utils/               # AppError, asyncHandler, apiResponse
    │   └── validators/          # Zod schemas
    └── tests/                   # Vitest + Supertest API test suite
```

## Quick Start

1. Copy environment templates:
   ```bash
   cp server/.env.example server/.env
   cp client/.env.example client/.env
   ```
   Fill `MONGO_URI`, `JWT_SECRET` (16+ chars), `ADMIN_EMAIL`, and `ADMIN_PASSWORD` in `server/.env`.

2. Install all workspace dependencies:
   ```bash
   npm install
   ```

3. Seed the jewellery catalogue & admin user (run once):
   ```bash
   npm run seed
   ```

4. Run both backend API (`:5000`) and frontend (`:5173`):
   ```bash
   npm run dev
   ```

## Scripts

- `npm run dev` — Run API and Web concurrently
- `npm run build` — Build Vite frontend bundle
- `npm run lint` — Run ESLint across server & client
- `npm run test` — Run backend Vitest + Supertest suite
- `npm run seed` — Seed products and admin account

## API Overview (`/api/v1`)

- `GET /api/health` & `GET /api/v1/health` — Uptime & DB status
- `POST /api/v1/auth/register` · `POST /api/v1/auth/login` · `GET /api/v1/auth/me`
- `GET /api/v1/products` · `GET /api/v1/products/:id` · `POST/PUT/DELETE /api/v1/products` (Admin)
- `POST /api/v1/uploads/product-image` (Admin)
- `POST /api/v1/orders` · `GET /api/v1/orders/mine` · `GET /api/v1/orders` (Admin) · `PATCH /api/v1/orders/:id/status` (Admin)

## Deploy on Render (Backend) + Vercel (Frontend)

### 1. Pushh Code to GitHub
Make sure `server/.env` and `client/.env` are NOT committed (`.gitignore` already excludes them).

### 2. Deploy Backend on Render
1. On [Render](https://render.com), create a **New Web Service** (or Blueprint using `render.yaml`) connected to your GitHub repo.
2. Settings:
   - **Root Directory:** `server`
   - **Build Command:** `npm install --omit=dev`
   - **Start Command:** `npm start`
   - **Health Check Path:** `/api/health`
3. Add Environment Variables on Render:
   - `NODE_ENV=production`
   - `MONGO_URI=<your MongoDB Atlas URI>`
   - `JWT_SECRET=<strong random secret (16+ chars)>`
   - `JWT_EXPIRES_IN=7d`
   - `CLIENT_URL=https://<your-vercel-app>.vercel.app` (can add after Step 3)
4. Copy your Render backend URL (e.g. `https://khushi-jewellers-api.onrender.com`).

> **Note on Uploaded Images:** Render's free tier uses an ephemeral disk, so local files saved in `server/uploads/` reset on redeploy/sleep. For permanent custom photos on free hosting, paste hosted image URLs (e.g. Cloudinary) in the Admin product form.

### 3. Deploy Frontend on Vercel
1. On [Vercel](https://vercel.com), import the same GitHub repository.
2. Settings (`client/vercel.json` is already included for SPA routing):
   - **Root Directory:** `client`
   - **Framework Preset:** `Vite`
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
3. Add Environment Variable on Vercel:
   - `VITE_API_URL=https://<your-render-service>.onrender.com` *(no trailing slash)*
4. Deploy, copy your `https://...vercel.app` URL, and set `CLIENT_URL` on Render to that exact URL!

5. visit this https://khushi-jewellers-raebareli.vercel.app/ for khushi_jewellers
   
