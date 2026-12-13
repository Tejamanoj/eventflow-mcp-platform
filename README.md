<div align="center">

# EventFlow

### Claude-Powered Event Management SaaS — Zero AI Inside the App

> **"Manage your entire event operation through natural language. Let Claude handle the thinking while EventFlow handles the execution."**

![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178C6?style=flat-square&logo=typescript&logoColor=white)
![React](https://img.shields.io/badge/React-18-61DAFB?style=flat-square&logo=react&logoColor=black)
![Node.js](https://img.shields.io/badge/Node.js-Express-339933?style=flat-square&logo=node.js&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Prisma-4169E1?style=flat-square&logo=postgresql&logoColor=white)
![MCP](https://img.shields.io/badge/MCP-Streamable_HTTP-B84A62?style=flat-square)
![Zero AI](https://img.shields.io/badge/Embedded_AI-None_(Zero_Inference_Cost)-10B981?style=flat-square)

[Live App](https://eventflow-mcp-platform-frontend-dbg.vercel.app/) · [Health Check](https://eventflow-backend-6two.onrender.com/health) · [MCP Setup Guide](./MCP_SETUP.md) · [5-Min Pitch Script](./PITCH_SCRIPT.md)

</div>

---

## Live Production Deployment

| Component | Endpoint | Status |
|---|---|---|
| **Frontend (Vercel)** | https://eventflow-mcp-platform-frontend-dbg.vercel.app/ | Live |
| **Backend API (Render)** | https://eventflow-backend-6two.onrender.com | Live |
| **Health Check** | https://eventflow-backend-6two.onrender.com/health | `200 OK` (`database: connected`, `aiDependencies: none`) |
| **Remote MCP Endpoint** | https://eventflow-backend-6two.onrender.com/mcp | Streamable HTTP (`POST /mcp`) |

> **Evaluator Quick Start:**
> 1. Register an organizer account on the [Live App](https://eventflow-mcp-platform-frontend-dbg.vercel.app/register) (or sign in).
> 2. Open **Settings → Generate MCP Token** and click **Copy Connector URL**.
> 3. In **Claude.ai → Settings → Connectors → Add custom connector**, paste the URL, keep **No sign-in**, and click **Add**.
> 4. Ask Claude to create an event (e.g. *InnovateX 2027*), see it auto-sync into the EventFlow dashboard, edit it, and ask Claude to fetch the updated record. Full guide: [MCP_SETUP.md](./MCP_SETUP.md).

---

## 1. Problem & Solution

### The Problem
Colleges, hackathon organizers, student clubs, startups, and community teams juggle disconnected tools (forms, spreadsheets, chat announcements, manual schedules) to run events. This causes duplicate registrations, stale seat counts, and repetitive manual work.

### The EventFlow Solution
EventFlow centralizes event operations—CRUD, chronological schedules, live public registration pages (`/e/:slug`), duplicate/capacity guards, and analytics—into one SaaS platform controlled **either via the web dashboard or conversationally through Claude**.

### Why EventFlow Has Zero Embedded AI
- Customers use **their own Claude subscription** for all reasoning, drafting, and planning.
- Claude connects to EventFlow over the official **Model Context Protocol (MCP)** (`StreamableHTTPServerTransport`).
- EventFlow contains **zero AI SDKs, zero AI API keys, and zero AI inference costs**, keeping SaaS gross margins high (~96%+ on paid plans).

---

## 2. System Architecture

```text
+-------------------------------------------------------------------+
|  Customer's Claude Client (Claude.ai / Claude Desktop / CLI)      |
|  - Natural-language reasoning & parameter extraction              |
|  - Paid by the customer's own Claude subscription                 |
+---------------------------------+---------------------------------+
                                  |
                                  | Streamable HTTP (POST /mcp)
                                  | Auth: Bearer / ?token=ef_live_...
                                  v
+-------------------------------------------------------------------+
|          EventFlow Backend (Node.js + Express + TypeScript)       |
|                                                                   |
|  +---------------------------+   +-----------------------------+  |
|  |  MCP Server (/mcp)        |   |  REST API (/api/*)          |  |
|  |  @modelcontextprotocol/sdk|   |  JWT Auth + Zod Validation  |  |
|  |  9 Production MCP Tools   |   |  Dashboard & Public Routes  |  |
|  +-------------+-------------+   +--------------+--------------+  |
|                |                                |                 |
|                +---------------+----------------+                 |
|                                v                                  |
|                 Shared Domain Services (Zero AI)                  |
|            Event | Session | Registration | Analytics             |
+--------------------------------+----------------------------------+
                                 |
                                 v
+-------------------------------------------------------------------+
|             PostgreSQL + Prisma ORM (Persistent DB)               |
|  organizations | users | events | event_sessions                  |
|  registrations | activity_logs | mcp_tokens                       |
+--------------------------------+----------------------------------+
                                 ^
                                 | HTTPS REST (/api/*)
                                 |
+-------------------------------------------------------------------+
|        EventFlow Frontend (React + Vite + Tailwind CSS)           |
|  Interactive Landing | Public /e/:slug Pass | Auto-Sync Dashboard |
+-------------------------------------------------------------------+
```

---

## 3. Core Features

- **Authentication & Multi-Tenancy:** JWT sessions, bcrypt password hashing, organization-scoped isolation across both REST and MCP.
- **Auto-Syncing Dashboard (`5s` live polling + focus refresh):**
  - **Overview:** KPI cards, Claude MCP Prompt Playbook, Vertical Activity Timeline (`Claude MCP` vs `Dashboard` vs `Public Page`), Upcoming Event Passes, and SVG Seat Gauge.
  - **Events:** Full CRUD, draft/publish/unpublish, duplicate, capacity progress meters, and public URL sharing.
  - **Registrations:** Search/filter attendees, offline payment verification (`PAYMENT_PENDING` → `CONFIRMED`), cancellation, and CSV export.
  - **Schedule:** Chronological session timeline with speaker assignments.
  - **Analytics:** Per-event utilization bars, SVG Registration Mix donut chart, and offline fee tracking.
  - **Settings:** Profile/organization management, password update, and 1-click Claude.ai Custom Connector URL + MCP token management.
- **Public Event Pages (`/e/:slug`):** Responsive event details, chronological agenda, remaining seat counter, duplicate-email blocking, deadline enforcement, and transparent offline `PAYMENT_PENDING` registration workflow.

---

## 4. MCP Tools Reference

Implemented with `@modelcontextprotocol/sdk` (`McpServer.registerTool` + `StreamableHTTPServerTransport`). See [MCP_SETUP.md](./MCP_SETUP.md) for setup details.

| # | Tool Name | Purpose | Key Inputs |
|---|---|---|---|
| 1 | `create_event` | Create a new event in PostgreSQL | `title`, `description`, `category`, `date`, `start_time`, `end_time`, `venue`, `registration_deadline`, `capacity`, `registration_fee` |
| 2 | `get_events` | List organizer's events | Optional `status`, `category` |
| 3 | `get_event_details` | Full event record, sessions & seat stats | `event_id` |
| 4 | `update_event` | Update title, capacity, pricing, dates, etc. | `event_id` + fields to update |
| 5 | `delete_event` | Permanently delete an event | `event_id`, `confirm: true` |
| 6 | `publish_event` | Validate and publish event + public URL | `event_id` |
| 7 | `create_event_session` | Add chronological agenda session | `event_id`, `session_title`, `description`, `start_time`, `end_time`, `speaker` |
| 8 | `get_event_registrations` | List attendees & payment statuses | `event_id` |
| 9 | `get_event_analytics` | Capacity utilization & offline fee totals | `event_id` |

---

## 5. Technology Stack & Database Schema

### Stack
- **Frontend:** React 18, Vite, TypeScript, Tailwind CSS, Lucide React, React Router DOM, React Hook Form + Zod
- **Backend & MCP:** Node.js, Express.js, TypeScript, `@modelcontextprotocol/sdk`, Zod, Helmet, CORS, bcryptjs, JWT
- **Database:** PostgreSQL + Prisma ORM
- **Deployment:** Vercel (Frontend) + Render (Backend, Remote `/mcp`, Managed PostgreSQL)

### Relational Schema (`backend/prisma/schema.prisma`)
- `organizations` — Tenant workspace, `plan` (`FREE` | `PRO` | `BUSINESS`), contact details
- `users` — Organizer accounts (`email` unique, bcrypt `passwordHash`, `role`, FK `organizationId`)
- `events` — Event metadata, unique `slug`, capacity, INR fee, status (`DRAFT` | `PUBLISHED` | `CANCELLED`)
- `event_sessions` — Chronological sessions (`startTime`, `endTime`, `speaker`, cascade delete)
- `registrations` — Participant records, unique `(eventId, participantEmail)`, status (`CONFIRMED` | `PAYMENT_PENDING` | `CANCELLED`)
- `activity_logs` — Audit trail tagged by `source` (`DASHBOARD` | `MCP` | `PUBLIC`)
- `mcp_tokens` — SHA-256 hashed, revocable Bearer tokens (`ef_live_...`)

---

## 6. Project Structure

```text
eventflow/
├── .env.example
├── docker-compose.yml              # Local PostgreSQL 16
├── render.yaml                     # Render Blueprint (backend + managed Postgres)
├── MCP_SETUP.md                    # Claude.ai, Claude Desktop & CLI connection guide
├── PITCH_SCRIPT.md                 # 5-minute founder pitch script
├── README.md
├── backend/
│   ├── package.json
│   ├── tsconfig.json
│   ├── prisma/
│   │   ├── schema.prisma
│   │   ├── migrations/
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
        ├── lib/ (api.ts, format.ts, useLiveSync.ts)
        ├── components/ (layout, events, ui)
        └── pages/ (Landing, Login, Register, PublicEventPage, dashboard/*)
```

---

## 7. Local Development & Testing

### 1) Start PostgreSQL
```bash
docker compose up -d
```
*(Or point `backend/.env` `DATABASE_URL` to your local PostgreSQL instance.)*

### 2) Configure Environment Variables
Copy `backend/.env.example` → `backend/.env` and `frontend/.env.example` → `frontend/.env`.

| Variable | Side | Description |
|---|---|---|
| `PORT` | Backend | HTTP port (default `4000`) |
| `DATABASE_URL` | Backend | PostgreSQL connection string |
| `JWT_SECRET` | Backend | Secret key (16+ chars) |
| `JWT_EXPIRES_IN` | Backend | JWT expiration (e.g. `7d`) |
| `APP_BASE_URL` | Backend | Frontend base URL for public event links |
| `API_BASE_URL` | Backend | Backend base URL displayed in Settings |
| `CORS_ORIGINS` | Backend | Comma-separated allowed origins |
| `VITE_API_URL` | Frontend | Backend API URL |

### 3) Migrate, Seed & Start Backend
```bash
cd backend
npm install
npx prisma generate
npx prisma migrate dev --name init
npm run prisma:seed
npm run dev
```
Seeded demo credentials: `demo@eventflow.in` / `EventFlow@2026`

### 4) Start Frontend
```bash
cd frontend
npm install
npm run dev
```

### 5) Run Automated Integration Tests
```bash
cd backend
npm run test:api   # REST API & PostgreSQL persistence tests
npm run test:mcp   # Official MCP SDK Streamable HTTP & E2E tests
```

---

## 8. REST API Reference

All protected routes require `Authorization: Bearer <jwt_token>`.

| Group | Method & Path | Description |
|---|---|---|
| **Health** | `GET /health` | Service, PostgreSQL, and zero-AI verification |
| **Auth** | `POST /api/auth/register` | Create organization + owner account, return JWT |
| **Auth** | `POST /api/auth/login` | Authenticate user, return JWT + profile |
| **Auth** | `POST /api/auth/logout` | Client session sign-out |
| **Auth** | `GET /api/auth/me` | Current user and organization profile |
| **Events** | `GET /api/events` | List events (`status`, `category`, `search`) |
| **Events** | `POST /api/events` | Create event |
| **Events** | `GET /api/events/:eventId` | Full event details, sessions, and registrations |
| **Events** | `PATCH /api/events/:eventId` | Update event fields |
| **Events** | `POST /api/events/:eventId/publish` | Validate and publish event |
| **Events** | `POST /api/events/:eventId/unpublish` | Revert event to draft |
| **Events** | `POST /api/events/:eventId/duplicate` | Clone event and its sessions |
| **Events** | `DELETE /api/events/:eventId` | Delete event |
| **Sessions** | `GET/POST /api/events/:eventId/sessions` | List or add chronological sessions |
| **Sessions** | `PATCH/DELETE /api/events/:eventId/sessions/:sessionId` | Update or delete a session |
| **Registrations** | `GET /api/registrations` | List registrations (`eventId`, `status`, `search`) |
| **Registrations** | `PATCH /api/registrations/:registrationId/status` | Update status (`CONFIRMED`, `PAYMENT_PENDING`, `CANCELLED`) |
| **Analytics** | `GET /api/analytics/overview` | Dashboard KPIs, performance, upcoming events, activity |
| **Analytics** | `GET /api/analytics/events/:eventId` | Single-event registration & fee breakdown |
| **Settings** | `PATCH /api/settings/profile` | Update user name and organization details |
| **Settings** | `POST /api/settings/password` | Change account password |
| **Settings** | `GET/POST /api/settings/mcp-tokens` | List or generate `ef_live_...` MCP tokens |
| **Settings** | `DELETE /api/settings/mcp-tokens/:tokenId` | Revoke an MCP token |
| **Public** | `GET /api/public/events/:slugOrId` | Public published event details & schedule |
| **Public** | `POST /api/public/events/:slugOrId/register` | Public participant registration |
| **MCP** | `POST /mcp` | Streamable HTTP MCP endpoint |

---

## 9. Business Model & Financial Projections (INR)

> **Note:** All customer counts and revenue targets below are forward-looking projections, not achieved traction.

| Plan | Price | Limits & Value |
|---|---|---|
| **Free** | ₹0 / month | Up to 10 events, 500 seats/event, public pages, Claude MCP access |
| **Pro** | ₹999 / month | Up to 50 events, 5,000 seats/event, schedule builder, analytics & CSV exports |
| **Business** | ₹2,999 / month | Unlimited events, 50,000 seats/event, org-wide audit trails & collaboration |

- **AI Inference Cost:** **₹0** (all reasoning runs on the customer's Claude subscription).
- **Infrastructure Baseline:** Managed PostgreSQL + Render + Vercel ≈ **₹1,800–₹2,500/month** initially, scaling to **< ₹15/month per active paid workspace** (~96%+ gross margin on Pro).
- **Go-To-Market (First 100 Customers):** Direct outreach to Indian college tech clubs, hackathon organizers, GDG chapters, and campus incubators using Free as a bottom-up wedge and converting flagship fests to Pro.
- **1-Year / 3-Year Vision (Projected):** 500 active organizations (~150 paying, ~₹1.8L MRR) in Year 1; 5,000+ campuses and SME teams across India & APAC in Year 3 with integrated Razorpay/Cashfree payouts and multi-admin roles.

---

## 10. Known Limitations (v1 Scope)
- **Offline Paid Registration Workflow:** Paid events do not charge cards online in v1; registrations are recorded as `PAYMENT_PENDING` with offline instructions, and organizers mark them `CONFIRMED` once verified.
- **Single-User per Organization UI:** The schema supports multi-user roles (`UserRole`), while v1 self-serve signup provisions one owner account per organization.
