# Apex Marble Inc — Inventory & Materials Admin Dashboard

Full-stack API-based admin dashboard modeled after the **Apex Marble Inc** reference website (`Architectural Walnut Brown & Warm Cashmere` theme + untouched company logo).

## Tech Stack
- **Frontend:** React 19, Tailwind CSS 3, Vite 6, Lucide Icons
- **Backend:** Node.js, Express 4, JSON Web Tokens (JWT)
- **Database:** MongoDB via Mongoose 8 (with automatic local JSON fallback while a placeholder `MONGODB_URI` is set)

## Quick Start

### 1. Configure Environment Variables
Edit `dashboard/server/.env`:
- **Admin Login Credentials:** `ADMIN_EMAIL` and `ADMIN_PASSWORD` (used by `POST /api/auth/login` for verification)
- **Cloud MongoDB URL:** Replace `MONGODB_URI` with your MongoDB Atlas connection string whenever you're ready.

> While the placeholder `MONGODB_URI` is in place, the backend automatically uses local JSON persistence (`server/data/local-db.json`, pre-seeded with all 321 items from the Apex Marble website) so you can log in and test full CRUD immediately. Once you replace `MONGODB_URI` with a live cloud MongoDB URL, the server connects directly to MongoDB and auto-seeds if the collection is empty (or run `npm run seed`).

### 2. Install & Run
```bash
cd dashboard

# Install dependencies (if not already installed)
npm run install:all

# Terminal 1 — Start Node.js + MongoDB API (http://localhost:5050)
npm run dev:server

# Terminal 2 — Start React + Tailwind Dashboard (http://localhost:5174)
npm run dev:client
```

### 3. Seed Your Cloud MongoDB (Optional Manual Run)
```bash
cd dashboard
npm run seed
```

## REST API Endpoints
- `GET /api/health` — Server & storage mode status
- `POST /api/auth/login` — Verifies email & password against `.env`, returns JWT
- `GET /api/auth/verify` — Validates active JWT session
- `POST /api/auth/logout` — Signs out
- `GET /api/materials` — Supports `search`, `material`, `brand`, `discount`, `tag`, `color`, `finish`, `sort` (`az`, `za`, `new-arrival`, `discount-desc`, `newest`), `page`, `limit`
- `GET /api/materials/stats` — Summary KPIs & dynamic filter facets
- `GET /api/materials/:id` — Single material full record
- `POST /api/materials` — Create new material (JWT required)
- `PUT /api/materials/:id` — Update material attributes (JWT required)
- `DELETE /api/materials/:id` — Delete material (JWT required)
- `POST /api/materials/seed` — Restore all 321 reference Apex Marble items (JWT required)
