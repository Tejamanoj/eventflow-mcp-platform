# EventFlow — Claude-Powered Event Management SaaS

> **"Manage your entire event operation through natural language. Let Claude handle the thinking while EventFlow handles the execution."**

EventFlow is a multi-tenant event management SaaS built on a **Zero-AI backend architecture**: customers use their own Claude subscription to think, plan, and draft in natural language, while Claude connects to EventFlow's remote **Model Context Protocol (MCP)** server over **Streamable HTTP** to execute operations directly against PostgreSQL.

EventFlow contains **zero AI SDKs, zero AI API keys, and zero AI inference costs**.

---

## Live Production URLs

| Component | URL |
|---|---|
| **Frontend (Vercel)** | https://eventflow-mcp-platform-frontend-dbg.vercel.app/ |
| **Backend API (Render)** | https://eventflow-backend-6two.onrender.com |
| **Health Check** | https://eventflow-backend-6two.onrender.com/health |
| **Remote MCP Endpoint** | https://eventflow-backend-6two.onrender.com/mcp |

> **Evaluator Quick Start:** Register an organizer account on the Frontend URL (or sign in), go to **Settings → Generate MCP Token**, and paste the **Claude.ai Custom Connector URL** (`https://eventflow-backend-6two.onrender.com/mcp?token=...`) into Claude.ai → Connectors. See [MCP_SETUP.md](./MCP_SETUP.md) for full details.

---

## 1. Business Problem & Solution

### Problem
Colleges, hackathon organizers, student clubs, startups, and corporate teams rely on fragmented tools (forms, spreadsheets, chat announcements, manual schedules) to run events. This causes duplicate entries, out-of-sync capacity counts, and heavy manual coordination.

### Solution
EventFlow centralizes event creation, schedules, public registration pages, attendee lists, and analytics in one SaaS platform — and exposes every operational workflow through a **remote MCP server** so organizers can control it conversationally in Claude or manage it directly through the web dashboard.

---

## 2. System Architecture

```text
+---------------------------------------------------------------+
|  Customer's Claude Client (Claude Desktop / Claude.ai / CLI)  |
|  - Natural language reasoning & content generation            |
|  - Paid by customer's own Claude subscription                 |
+-------------------------------+-------------------------------+
                                |
                                | Streamable HTTP (POST /mcp)
                                | Auth: Bearer ef_live_<token>
                                v
+---------------------------------------------------------------+
|        EventFlow Backend (Node.js + Express + TypeScript)     |
|                                                               |
|  [ MCP Server (/mcp) ]            [ REST API (/api/*) ]       |
|  @modelcontextprotocol/sdk        JWT Auth + Zod Validation   |
|  9 Production MCP Tools           Dashboard & Public APIs     |
|           |                                   |               |
|           +-----------------+-----------------+               |
|                             v                                 |
|                Shared Domain Services (Zero AI)               |
|           Event | Session | Registration | Analytics          |
+-----------------------------+---------------------------------+
                              |
                              v
+---------------------------------------------------------------+
|             PostgreSQL + Prisma ORM (Persistent DB)           |
|  organizations | users | events | event_sessions              |
|  registrations | activity_logs | mcp_tokens                   |
+---------------------------------------------------------------+
                              ^
                              | HTTPS REST (/api/*)
+---------------------------------------------------------------+
|       EventFlow Frontend (React + Vite + Tailwind CSS)        |
|  Landing & Pricing | Public /e/:slug | Organizer Dashboard    |
+---------------------------------------------------------------+
```

---

## 3. Technology Stack

- **Frontend:** React 18, Vite, TypeScript, Tailwind CSS, Lucide React, React Router DOM, React Hook Form + Zod
- **Backend:** Node.js, Express.js, TypeScript, Zod, Helmet, CORS, bcryptjs, JSON Web Tokens (JWT)
- **MCP Server:** Official `@modelcontextprotocol/sdk` (`McpServer.registerTool` + `StreamableHTTPServerTransport`)
- **Database:** PostgreSQL + Prisma ORM (migrations & seed script)
- **Hosting Targets:** Vercel (Frontend), Render (Backend + Remote MCP + Managed PostgreSQL)

---

## 4. Database Schema

- **`organizations`**: Tenant workspace, `plan` (`FREE` | `PRO` | `BUSINESS`), contact email/phone, website
- **`users`**: Organizer accounts (`email` unique, bcrypt `passwordHash`, `role`, FK to `organizations`)
- **`events`**: `title`, unique `slug`, `description`, `category`, `eventDate`, `startTime`, `endTime`, `venue`, `registrationDeadline`, `capacity`, `registrationFeeInr`, `bannerUrl`, `status` (`DRAFT` | `PUBLISHED` | `CANCELLED`)
- **`event_sessions`**: Chronological schedule items (`title`, `description`, `startTime`, `endTime`, `speaker`, FK `eventId` with cascade delete)
- **`registrations`**: Participant records (`participantName`, `participantEmail`, `participantPhone`, `affiliation`, `status`: `CONFIRMED` | `PAYMENT_PENDING` | `CANCELLED`, unique `(eventId, participantEmail)`)
- **`activity_logs`**: Audit trail tracking whether changes originated from `DASHBOARD`, `MCP`, or `PUBLIC`
- **`mcp_tokens`**: SHA-256 hashed, revocable Bearer tokens (`ef_live_...`) scoping remote MCP requests to an organization

---

## 5. Project Folder Structure

```text
eventflow/
├── .env.example
├── docker-compose.yml
├── render.yaml
├── MCP_SETUP.md
├── PITCH_SCRIPT.md
├── README.md
├── backend/
│   ├── package.json
│   ├── tsconfig.json
│   ├── prisma/
│   │   ├── schema.prisma
│   │   └── seed.ts
│   ├── src/
│   │   ├── app.ts
│   │   ├── server.ts
│   │   ├── config/ (env.ts, prisma.ts)
│   │   ├── middleware/ (auth, mcpAuth, validate, error)
│   │   ├── services/ (auth, event, session, registration, analytics, activity, mcpToken)
│   │   ├── routes/ (health, auth, events, sessions, registrations, analytics, settings, public)
│   │   └── mcp/ (mcpServer.ts, mcpRouter.ts, tools/*)
│   └── tests/ (api.test.ts, mcp.test.ts)
└── frontend/
    ├── package.json
    ├── vercel.json
    └── src/
        ├── App.tsx
        ├── context/AuthContext.tsx
        ├── lib/ (api.ts, format.ts)
        ├── components/ (layout, events, ui)
        └── pages/ (Landing, Login, Register, PublicEventPage, dashboard/*)
```

---

## 6. Local Setup Instructions

### Prerequisites
- Node.js 20+
- PostgreSQL 16+ (or Docker Desktop)

### 1) Start PostgreSQL
Option A — Docker:
```bash
docker compose up -d
```
Option B — Local PostgreSQL: create a database named `eventflow` and configure `backend/.env`.

### 2) Configure Environment Variables
Copy `backend/.env.example` to `backend/.env` and `frontend/.env.example` to `frontend/.env`.

| Variable | Where | Description |
|---|---|---|
| `PORT` | Backend | HTTP port (default `4000`) |
| `DATABASE_URL` | Backend | PostgreSQL connection string |
| `JWT_SECRET` | Backend | Secret key (16+ chars) for signing JWTs |
| `JWT_EXPIRES_IN` | Backend | JWT TTL (e.g. `7d`) |
| `APP_BASE_URL` | Backend | Frontend URL for building public event links |
| `API_BASE_URL` | Backend | Public backend URL shown in MCP Settings |
| `CORS_ORIGINS` | Backend | Comma-separated allowed origins |
| `VITE_API_URL` | Frontend | Backend base URL |

### 3) Run Migrations & Seed Data
```bash
cd backend
npm install
npx prisma generate
npx prisma migrate dev --name init
npm run prisma:seed
```

### 4) Start Backend & MCP Server
```bash
cd backend
npm run dev
```
- Health check: `http://localhost:4000/health`
- Remote MCP endpoint: `http://localhost:4000/mcp`

### 5) Start Frontend
```bash
cd frontend
npm install
npm run dev
```
Open `http://localhost:5173`.

### 6) Run Automated API & MCP Tests
```bash
cd backend
npm run test:api
npm run test:mcp
```

---

## 7. Demo / Test Credentials

Seeded demo organizer account (after running `npm run prisma:seed`):
- **Email:** `demo@eventflow.in`
- **Password:** `EventFlow@2026`

---

## 8. MCP Tools Reference

See [MCP_SETUP.md](./MCP_SETUP.md) for full Claude connection instructions.

Implemented tools:
1. `create_event`
2. `get_events`
3. `get_event_details`
4. `update_event`
5. `delete_event`
6. `publish_event`
7. `create_event_session`
8. `get_event_registrations`
9. `get_event_analytics`

---

## 9. SaaS Business Model & Financial Projections (INR)

> **Note:** All customer counts and revenue targets below are forward-looking projections, not achieved traction.

### Pricing Plans
| Plan | Price | Limits & Value |
|---|---|---|
| **Free** | ₹0 / month | Up to 10 events, 500 participants/event, public pages, Claude MCP access |
| **Pro** | ₹999 / month | Up to 50 events, 5,000 participants/event, schedule builder, analytics & CSV exports |
| **Business** | ₹2,999 / month | Unlimited events, 50,000 capacity, org-wide audit trails & collaboration |

### Unit Economics & Infrastructure Costs
- **AI Inference Cost:** **₹0** (customers run reasoning on their own Claude subscription).
- **Infrastructure Baseline:** Managed PostgreSQL + Render web service + Vercel frontend ≈ **₹1,800–₹2,500/month** (~$22–$30) in early stage, scaling to **< ₹15/month per active paid workspace**.
- **Gross Margin (Pro @ ₹999/mo):** ~96–98% before payment gateway fees.

### Go-To-Market & Growth Strategy
- **First 100 Customers:** Direct outreach to college tech societies, hackathon leads, GDG chapters, and student incubation cells across India using the Free plan as a wedge and converting flagship fests/hackathons to Pro.
- **1-Year Target (Projected):** 500 registered clubs/organizations, ~150 paying Pro/Business accounts (~₹1.8L MRR).
- **3-Year Vision (Projected):** 5,000+ campuses, developer communities, and corporate training teams across India & APAC, adding verified online ticketing payouts (Razorpay/Cashfree) and multi-admin team roles.

---

## 10. Known Limitations (v1 Scope)
- **Offline Paid Registration Workflow:** Paid events do not charge cards online in v1; registrations are explicitly recorded as `PAYMENT_PENDING` with offline payment instructions, and organizers mark them `CONFIRMED` once verified.
- **Single-User per Organization UI:** Data model supports multi-user organizations (`UserRole`), while v1 self-serve signup provisions one owner account per organization.
- **Production Deployment:** Deployment manifests (`render.yaml`, `frontend/vercel.json`) are provided; live URLs require connecting a Render + Vercel account with production environment variables.

---

## 11. REST API Reference

All protected routes require `Authorization: Bearer <jwt_token>`.

| Group | Method & Path | Description |
|---|---|---|
| **Health** | `GET /health` | Service, PostgreSQL, and MCP status check |
| **Auth** | `POST /api/auth/register` | Create organization + owner account, returns JWT |
| **Auth** | `POST /api/auth/login` | Authenticate user, returns JWT + profile |
| **Auth** | `POST /api/auth/logout` | Client session sign-out |
| **Auth** | `GET /api/auth/me` | Current user and organization profile |
| **Events** | `GET /api/events` | List organization events (`status`, `category`, `search`) |
| **Events** | `POST /api/events` | Create event (draft or published) |
| **Events** | `GET /api/events/:eventId` | Full event details, sessions, and registrations |
| **Events** | `PATCH /api/events/:eventId` | Update event fields |
| **Events** | `POST /api/events/:eventId/publish` | Validate and publish event |
| **Events** | `POST /api/events/:eventId/unpublish` | Revert event to draft |
| **Events** | `POST /api/events/:eventId/duplicate` | Clone event and its sessions as a draft |
| **Events** | `DELETE /api/events/:eventId` | Delete event |
| **Sessions** | `GET /api/events/:eventId/sessions` | List chronological event sessions |
| **Sessions** | `POST /api/events/:eventId/sessions` | Add session to event |
| **Sessions** | `PATCH /api/events/:eventId/sessions/:sessionId` | Update session details |
| **Sessions** | `DELETE /api/events/:eventId/sessions/:sessionId` | Delete session |
| **Registrations** | `GET /api/registrations` | List registrations (`eventId`, `status`, `search`) |
| **Registrations** | `PATCH /api/registrations/:registrationId/status` | Update status (`CONFIRMED`, `PAYMENT_PENDING`, `CANCELLED`) |
| **Analytics** | `GET /api/analytics/overview` | Dashboard KPIs, performance, upcoming events, activity |
| **Analytics** | `GET /api/analytics/events/:eventId` | Single-event registration & fee breakdown |
| **Settings** | `PATCH /api/settings/profile` | Update user name and organization details |
| **Settings** | `POST /api/settings/password` | Change account password |
| **Settings** | `GET /api/settings/mcp-tokens` | List active MCP tokens and endpoint URL |
| **Settings** | `POST /api/settings/mcp-tokens` | Generate scoped `ef_live_...` MCP token |
| **Settings** | `DELETE /api/settings/mcp-tokens/:tokenId` | Revoke an MCP token |
| **Public** | `GET /api/public/events/:slugOrId` | Public published event details & schedule |
| **Public** | `POST /api/public/events/:slugOrId/register` | Public participant registration |
| **MCP** | `POST /mcp` | Streamable HTTP MCP endpoint (`Authorization: Bearer ef_live_...`) |

---

## 12. Production Deployment Guide (Render + Vercel)

### Step 1: Deploy Backend & PostgreSQL on Render
1. Log in to [Render](https://render.com) → **New + → Blueprint**.
2. Connect your GitHub repository (`Tejamanoj/eventflow-mcp-platform`).
3. Render reads `render.yaml` and provisions:
   - `eventflow-db` (Managed PostgreSQL)
   - `eventflow-backend` (Node.js web service running `npx prisma migrate deploy` and `npm start`)
4. Once `eventflow-backend` is live, note its URL (e.g., `https://eventflow-backend.onrender.com`).
5. *(Optional)* In Render's **Shell** tab for `eventflow-backend`, run `npm run prisma:seed` to create the demo account (`demo@eventflow.in` / `EventFlow@2026`).

### Step 2: Deploy Frontend on Vercel
1. Log in to [Vercel](https://vercel.com) → **Add New Project** → import `Tejamanoj/eventflow-mcp-platform`.
2. Set **Root Directory** to `frontend`.
3. Add Environment Variable:
   - `VITE_API_URL` = `https://<your-render-backend>.onrender.com`
4. Deploy and note your Vercel URL (e.g., `https://eventflow-app.vercel.app`).

### Step 3: Sync Production Environment Variables on Render
In Render → `eventflow-backend` → **Environment**, set:
- `APP_BASE_URL` = `https://<your-vercel-app>.vercel.app`
- `API_BASE_URL` = `https://<your-render-backend>.onrender.com`
- `CORS_ORIGINS` = `https://<your-vercel-app>.vercel.app`

Save changes so Render restarts with production URLs.

### Step 4: Verify Production Health & Remote MCP
1. Visit `https://<your-render-backend>.onrender.com/health` → confirm HTTP `200` and `"database": "connected"`.
2. Log in to your Vercel frontend → **Settings** → **Generate MCP Token** → follow [MCP_SETUP.md](./MCP_SETUP.md) to connect Claude to `https://<your-render-backend>.onrender.com/mcp`.
