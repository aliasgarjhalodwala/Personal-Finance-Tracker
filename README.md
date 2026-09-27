# Personal Expense Tracker

A production-grade, full-stack financial management and expense tracking web application architected for the **Cloudflare Ecosystem (Pages + Workers + D1)** and **Node/Express**.

---

## ⚡ Architecture & Deployment Stack

| Component | Technology | Target Infrastructure |
| :--- | :--- | :--- |
| **Frontend Web App** | React 19, TypeScript, CSS Design System, Lucide | **Cloudflare Pages** |
| **Backend API** | Hono / Express, TypeScript, Zod | **Cloudflare Workers (Edge)** |
| **Relational Database** | Serverless SQLite with Minor-Unit integer math | **Cloudflare D1 Database** |
| **Authentication** | JWT (Web Crypto API / `jose`) & `bcrypt-ts` | Edge Worker Runtime |
| **Export Statements** | Client-side `jspdf` & `jspdf-autotable` | Browser Client (Zero Server Load) |

---

## 🚀 Cloudflare Deployment Guide

### 1. Initialize Cloudflare D1 Database

```bash
# 1. Authenticate with Cloudflare Wrangler CLI (if not already logged in)
npx wrangler login

# 2. Create the D1 Database
npx wrangler d1 create expense-tracker-db
```
*Copy the generated `database_id` from the terminal output and paste it into [worker/wrangler.jsonc](file:///d:/Finance/worker/wrangler.jsonc).*

```bash
# 3. Apply the D1 database schema and baseline categories
# For remote production:
npx wrangler d1 execute expense-tracker-db --remote --file=./schema.sql

# For local development testing:
npx wrangler d1 execute expense-tracker-db --local --file=./schema.sql
```

---

### 2. Deploy Cloudflare Worker API

```bash
cd worker
npm install
npm run deploy
```
*Your edge API will deploy globally at `https://expense-tracker-api.<your-subdomain>.workers.dev`.*

---

### 3. Deploy Frontend on Cloudflare Pages

1. **Option A: Deploy via Cloudflare Dashboard (Recommended)**:
   - Connect your Git repository to **Cloudflare Pages**.
   - **Framework Preset:** `Vite`
   - **Build Command:** `npm run build`
   - **Build Output Directory:** `dist`
   - **Root Directory:** `client`
   - **Environment Variables:**
     - `VITE_API_BASE_URL`: `https://expense-tracker-api.<your-subdomain>.workers.dev`

2. **Option B: Direct CLI Deployment**:
   ```bash
   cd client
   npm install
   npm run build
   npx wrangler pages deploy dist --project-name=personal-expense-tracker
   ```

---

## 💻 Local Development

### Option 1: Local Full-Stack Development
```bash
# 1. Start Backend API (:5000)
npm run dev --prefix server

# 2. Start Frontend Client (:5173)
npm run dev --prefix client
```

### Option 2: Cloudflare Worker Local Emulation
```bash
# 1. Run local Cloudflare Worker with local D1
cd worker
npm run dev

# 2. Run client pointed to local worker
cd ../client
VITE_API_BASE_URL=http://localhost:8787 npm run dev
```

---

## 🔒 Security & Precision Design

- **Minor-Unit Financial Arithmetic**: All financial calculations across the database, edge APIs, and reporting are strictly computed in integer minor units (paise/cents, e.g. `₹180.00` = `18000`) to eliminate IEEE-754 floating-point inaccuracies.
- **Foreign Key Relational Integrity**: Category deletions are blocked if linked to active transactions.
- **Edge Token Verification**: Tokens are securely verified using Web Crypto standards on the edge.
- **Single Page Application Routing**: Client-side routing is supported via [client/public/_redirects](file:///d:/Finance/client/public/_redirects).
