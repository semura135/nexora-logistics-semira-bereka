# Nexora Logistics Management System

Nexora Logistics Management System is a full-stack web application for managing shipments, drivers, vehicles, dispatch assignments, public shipment tracking, and customer or job-application inquiries. It separates workflows for Administrators, Logistics Staff, Drivers, and unauthenticated public visitors.

> **Repository:** `semura135/nexora-logistics-semira-bereka`

---

## Features

### Public Website & Tracking
- Public homepage with a brand reveal intro on page load/refresh (respects `prefers-reduced-motion` and does not replay during in-app SPA navigation).
- Dedicated public service pages for **Shipment Management**, **Fleet Management**, and **Dispatch Management**.
- **Public Shipment Tracking** (`/track`) returning a privacy-restricted response containing only tracking number, origin, destination, current status, and chronological status timeline.
- **Contact & Job Inquiry Form** (`/#contact`) supporting 7 inquiry categories, honeypot spam protection, conditional fields for driver and other job applications, and optional CV upload (`.pdf`, `.doc`, `.docx`, up to 2 MB) for driver applications.

### Internal Operations Workspace
- Role-based authentication and logout for **Admin**, **Logistics Staff**, and **Driver** accounts.
- **Dashboard** (`/dashboard`) displaying real-time operational counts (shipments, drivers, vehicles), proportional lifecycle/readiness breakdowns, and the 5 most recent shipments.
- **Shipment Management** (`/shipments`, `/shipments/new`) for creating shipments with cryptographically random `NX-` tracking numbers, searching, status filtering, editing eligible details, viewing details in a slide-over drawer, copying tracking numbers, and cancelling `pending` or `assigned` shipments with an optional note.
- **Fleet Management** (`/drivers`, `/vehicles`) for viewing and filtering driver profiles and vehicle records (Admin can create and update; Staff has read-only access).
- **Dispatch Assignments** (`/assignments`, Staff only) for pairing one `pending` shipment with one available active driver and one available vehicle, with transactional availability and load-capacity validation plus a live capacity-fit summary.
- **Driver Workflow** (`/driver`, Driver only) with Active and History tabs, step-by-step delivery status transitions (`picked_up`, `in_transit`, `delivered`, `failed` with mandatory failure reason note).
- **User Management** (`/users`, Admin only) for creating, editing, searching, filtering by role, and activating/deactivating accounts.
- **Admin Inbox** (`/inbox`, Admin only) for filtering and searching submitted contact inquiries and job applications, downloading CV attachments, marking inquiries as `read`, viewing reply history, and sending SMTP email replies.

### Explicit Non-Goals (Not Implemented)
The application does **not** implement live GPS or map tracking, automated route optimization, reassignment of already-assigned shipments, online payments, automated customer notifications, time-series dashboard analytics, authenticated internal shipment status history endpoints (`GET /api/shipments/:id/history`), vehicle telematics/fuel monitoring/predictive maintenance, mobile apps, or server-side pagination on the Admin Inbox (`LIMIT 200`).

---

## User Roles

| Role | Access |
|---|---|
| **Public (Unauthenticated)** | Homepage, service pages, `/track`, `/login`, `POST /api/contact`. |
| **Admin** | Dashboard, Shipments (create/edit/cancel), Drivers (CRUD), Vehicles (CRUD), Users (CRUD/activate/deactivate), Admin Inbox (read, download CV, reply). Cannot access `/assignments` or `/driver`. |
| **Logistics Staff** | Dashboard, Shipments (create/edit/cancel), Dispatch Assignments (`/assignments`), read-only Drivers and Vehicles. |
| **Driver** | Assigned shipments and delivery status updates (`/driver`). |

---

## Technology Stack

### Frontend (`client/`)
- **React 19** (`19.3.1`) with JavaScript (ES modules)
- **Vite** (`8.4.0`)
- **React Router DOM** (`7.18.7`)
- **Tailwind CSS** (`4.3.5` with `@tailwindcss/vite`)
- **Lucide React** (`1.85.0`)
- Shared UI primitives (`Button`, `Modal`, `SlideOver`, `ConfirmDialog`, `PageHeader`, `InlineAlert`, `EmptyState`, `LoadingRows`, `FormField`, `StatusBadge`)

### Backend (`server/`)
- **Node.js** with **Express 5** (`5.3.0`)
- **PostgreSQL** via `pg` (`8.23.1`)
- **`bcrypt`** (`6.0.0`) for password hashing
- **`jsonwebtoken`** (`9.0.3`) for HS256 JWT access tokens
- **`helmet`** (`8.3.0`), **`cors`** (`2.8.6`), **`express-rate-limit`** (`8.7.5`)
- **`multer`** (`2.5.0`) for in-memory CV upload validation (`.pdf`, `.doc`, `.docx`, max 2 MB)
- **`nodemailer`** (`11.4.1`) for optional SMTP reply delivery
- **`dotenv`** (`18.0.10`)

### Tooling
- npm (separate `client/` and `server/` packages; no root `package.json`)
- ESLint (`10.15.0`)
- Node.js built-in test runner (`node --test`)
- PostgreSQL CLI (`psql`, `createdb`)

---

## Architecture Overview

Nexora follows a three-layer client-server architecture:

1. **Presentation (`client/`):** React SPA served by Vite in development and built to `client/dist/`. Communicates with the API over HTTP/JSON (and `multipart/form-data` for contact submissions with optional CV uploads). Defaults to `http://localhost:5000`; override with `VITE_API_URL`.
2. **Application (`server/`):** Express 5 REST API handling JWT verification, role authorization, input validation, rate limiting, file validation/private storage, SMTP reply dispatch, and transactional database workflows.
3. **Data (PostgreSQL):** Relational schema enforcing primary/foreign keys, `CHECK` constraints, unique constraints, indexes, and partial unique indexes preventing conflicting active assignments.

Private CV attachments are stored outside source control under `server/storage/contact-attachments/` using random UUID filenames and `0600` file permissions, served exclusively through an authenticated Admin download endpoint with `X-Content-Type-Options: nosniff` and `Content-Disposition: attachment`.

---

## Project Structure

```text
nexora-logistics-semira-bereka/
├── .env.example
├── .gitignore
├── DESIGN.md                       # Frontend design system reference
├── README.md
├── docs/
│   └── specification-decisions.md  # Version 1.1 decisions and assumptions
├── client/
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   ├── public/
│   │   ├── Nexora-Logo.png
│   │   └── images/                 # Hero and service page photography
│   ├── src/
│   │   ├── components/
│   │   │   ├── HeroCarousel.jsx
│   │   │   ├── common/             # Navbar, Footer, ContactForm, StatusBadge, ServiceReveal, CinematicIntro
│   │   │   ├── layout/             # AdminLayout, Sidebar (with mobile drawer)
│   │   │   └── ui/                 # Button, Overlay, Feedback, FormField
│   │   ├── context/                # AuthContext, auth-context, authStorage
│   │   ├── hooks/                  # useAuth, useDocumentTitle
│   │   ├── lib/                    # api, constants, contactInquiry, formatters
│   │   ├── pages/
│   │   │   ├── driver/             # DriverDashboard
│   │   │   ├── other/              # Login, NotFound
│   │   │   ├── public/             # HomePage and services/ (Dispatch, Fleet, Shipment, PublicTracking)
│   │   │   └── staff/              # Dashboard, Shipments, CreateShipment, Drivers, Vehicles, dispatcher/, admin/
│   │   ├── routes/                 # AppRoutes, ProtectedRoute
│   │   └── services/               # API wrappers per domain
│   └── tests/
│       ├── authStorage.test.js
│       └── contactInquiry.test.js
└── server/
    ├── package.json
    ├── server.js
    ├── config/db.js                # PostgreSQL connection pool
    ├── controllers/                # Route handlers per domain
    ├── database/
    │   ├── schema.sql              # Full schema for fresh databases
    │   └── migrations/
    │       └── 001_contact_inquiries.sql
    ├── lib/                        # contactAttachments, contactInquiry, emailService
    ├── middleware/                 # authMiddleware, roleMiddleware, loginLimiter, contactLimiter
    ├── routes/                     # Express routers mounted under /api
    ├── scripts/                    # seedAdmin.js, seedTestAdmin.js, migrate.js
    ├── storage/
    │   └── contact-attachments/    # Gitignored private CV storage (.gitkeep tracked)
    └── tests/
        ├── contact.unit.test.js
        └── requirements.integration.test.js
```

### Frontend Routes

| Path | Component | Access |
|---|---|---|
| `/` | `HomePage` | Public |
| `/services/shipment-management` | `ShipmentManagement` | Public |
| `/services/fleet-management` | `FleetManagement` | Public |
| `/services/dispatch-management` | `DispatchManagement` | Public |
| `/track` | `PublicTracking` | Public |
| `/login` | `Login` | Public |
| `/dashboard` | `Dashboard` | Admin, Staff |
| `/shipments` | `Shipments` | Admin, Staff |
| `/shipments/new` | `CreateShipment` | Admin, Staff |
| `/drivers` | `Drivers` | Admin, Staff (Admin writes) |
| `/vehicles` | `Vehicles` | Admin, Staff (Admin writes) |
| `/assignments` | `AssignShipment` | Staff only |
| `/users` | `Users` | Admin only |
| `/inbox` | `Inbox` | Admin only |
| `/driver` | `DriverDashboard` | Driver only |
| `/admin` | Redirect → `/dashboard` | — |
| `*` | `NotFound` | Public |

---

## Database Overview

Defined in [server/database/schema.sql](server/database/schema.sql) (9 tables total):

- **`users`** — Accounts with unique lowercase email, `password_hash`, `role` (`admin`, `staff`, `driver`), `is_active`, and `token_version` (for session invalidation).
- **`drivers`** — 1-to-1 profile linked to `users` (`user_id` unique), unique `license_no`, `phone`, and `status` (`available`, `busy`, `inactive`).
- **`vehicles`** — Unique `plate_no`, optional `type`, optional positive `capacity_kg`, and `status` (`available`, `in_use`, `unavailable`).
- **`shipments`** — Unique `tracking_number`, sender/receiver names and phones, `origin`, `destination`, optional `description` and `weight_kg`, lifecycle `status` (`pending`, `assigned`, `picked_up`, `in_transit`, `delivered`, `cancelled`, `failed`), and `created_by`.
- **`assignments`** — Links `shipment_id`, `driver_id`, and `vehicle_id` with `is_active` and `assigned_at`. Partial unique indexes enforce at most one active assignment per shipment, per driver, and per vehicle.
- **`shipment_status_history`** — Chronological log of shipment status changes (`changed_by`, `changed_at`, optional `note`; non-empty `note` required when `status = 'failed'`).
- **`contact_messages`** — Public contact inquiries and job applications (`category`, contact details, status `new`/`read`/`replied`, conditional job fields, optional driver CV metadata, `read_at`, `read_by`).
- **`contact_replies`** — Admin replies linked to `contact_messages` and `users` (`sent_by`, `delivery_status` `sent`/`failed`, required `error_message` on `failed`).
- **`schema_migrations`** — Tracks applied migration versions (`001_contact_inquiries` recorded automatically on fresh `schema.sql` initialization).

```mermaid
erDiagram
    users ||--o| drivers : "has profile"
    users ||--o{ shipments : "created_by"
    users ||--o{ shipment_status_history : "changed_by"
    users ||--o{ contact_messages : "read_by"
    users ||--o{ contact_replies : "sent_by"
    shipments ||--o{ assignments : "assigned in"
    drivers ||--o{ assignments : "drives"
    vehicles ||--o{ assignments : "used in"
    shipments ||--o{ shipment_status_history : "logs"
    contact_messages ||--o{ contact_replies : "has replies"
```

---

## Authentication & Authorization

- **Login (`POST /api/auth/login`):** Normalizes email, verifies password with `bcrypt.compare`, rejects inactive users, and issues an **HS256 JWT** expiring in **`15m`** containing `sub`, `role`, and `token_version`. Sets `Cache-Control: no-store`.
- **Middleware (`authMiddleware.js`):** Verifies the Bearer token against `JWT_SECRET` (`algorithms: ["HS256"]`), loads the user row from PostgreSQL, and checks `is_active` and `token_version` match on every protected request.
- **Logout (`POST /api/auth/logout`):** Increments `token_version` in PostgreSQL, immediately invalidating previously issued tokens for that account.
- **Role checks (`roleMiddleware.js`):** Restricts each route group to explicit roles (`admin`, `staff`, `driver`).
- **Frontend handling:** Stores `nexora_token` and `nexora_user` in `localStorage`. On any authenticated `401` response (including CV attachment download), `nexora:auth-invalid` clears stored credentials and signs the user out.
- **Rate limiting & headers:**
  - `loginLimiter` applies per-IP/email failure cooldowns.
  - `PUBLIC_TRACKING_RATE_LIMIT` caps public tracking requests per IP per minute (default `30`).
  - `CONTACT_SUBMISSION_RATE_LIMIT` caps public contact submissions per IP per 15 minutes (default `8`).
  - `helmet()` sets security headers; `cors()` restricts origin to `CLIENT_URL`; `express.json({ limit: "10kb" })` limits JSON payload size.

---

## API Overview

All endpoints are prefixed with `/api` and return JSON (except attachment downloads, which stream the file).

| Method | Path | Access | Purpose |
|---|---|---|---|
| `POST` | `/api/auth/login` | Public (rate limited) | Authenticate and receive a 15-minute JWT. |
| `POST` | `/api/auth/logout` | Authenticated | Increment `token_version` and invalidate active tokens. |
| `GET` | `/api/auth/me` | Authenticated | Return the currently authenticated user. |
| `GET`, `POST` | `/api/users` | Admin | List or create user accounts. |
| `PUT` | `/api/users/:id` | Admin | Update user details, role, or `is_active`. |
| `GET` | `/api/drivers`, `/api/drivers/:id` | Admin, Staff | List or inspect driver profiles. |
| `POST` | `/api/drivers` | Admin | Create a driver account and linked profile. |
| `PUT` | `/api/drivers/:id` | Admin | Update driver details, status, or active state. |
| `GET` | `/api/vehicles`, `/api/vehicles/:id` | Admin, Staff | List or inspect vehicle records. |
| `POST` | `/api/vehicles` | Admin | Create a vehicle record. |
| `PUT` | `/api/vehicles/:id` | Admin | Update vehicle details or status. |
| `GET`, `POST` | `/api/shipments` | Admin, Staff | List or create shipments. |
| `PUT` | `/api/shipments/:id` | Admin, Staff | Update eligible shipment details. |
| `PATCH` | `/api/shipments/:id/cancel` | Admin, Staff | Cancel a `pending` or `assigned` shipment (optional note). |
| `POST` | `/api/shipments/:id/assign` | Staff only | Transactionally assign an available driver and vehicle. |
| `PATCH` | `/api/shipments/:id/status` | Driver only | Update an assigned shipment's delivery status. |
| `GET` | `/api/driver/shipments` | Driver only | List shipments assigned to the authenticated driver. |
| `GET` | `/api/track/:trackingNumber` | Public (rate limited) | Public tracking lookup (restricted fields only). |
| `GET` | `/api/public/track/:trackingNumber` | Public (rate limited) | Alias of public tracking lookup. |
| `GET` | `/api/dashboard`, `/api/dashboard/summary` | Admin, Staff | Snapshot counts and 5 recent shipments. |
| `POST` | `/api/contact` | Public (rate limited) | Submit contact/job inquiry with optional driver CV (`cv` field). |
| `GET` | `/api/contact-messages` | Admin | List inquiries (`category`, `status` query filters; `LIMIT 200`). |
| `GET` | `/api/contact-messages/:id` | Admin | Retrieve one inquiry and its reply history. |
| `GET` | `/api/contact-messages/:id/attachment` | Admin | Download a driver inquiry's CV attachment. |
| `POST` | `/api/contact-messages/:id/read` | Admin | Transition a `new` inquiry to `read`. |
| `POST` | `/api/contact-messages/:id/replies` | Admin | Send an SMTP reply and log `sent` (`201`) or `failed` (`502`). |
| `GET` | `/api/health` | Authenticated | API health check. |

---

## Setup & Installation

### Prerequisites
- Node.js `20.19+` or `22.12+` and npm
- PostgreSQL with `psql` (and `createdb`)
- Git

### 1. Clone and install dependencies
Run from PowerShell at the repository root (there is no root `package.json`):

```powershell
git clone https://github.com/semura135/nexora-logistics-semira-bereka.git
Set-Location nexora-logistics-semira-bereka

Set-Location client
npm install
Set-Location ..

Set-Location server
npm install
Set-Location ..
```

### 2. Configure environment variables
Copy `.env.example` to `.env` at the repository root and replace placeholder values with your own local settings:

```powershell
Copy-Item .env.example .env
```

Never commit `.env` or real credentials. Variables listed in [.env.example](.env.example):

| Variable | Purpose |
|---|---|
| `PORT` | Backend HTTP port (defaults to `5000`). |
| `CLIENT_URL` | Allowed CORS browser origin (default `http://localhost:5173`). |
| `DATABASE_URL` | PostgreSQL connection string for the application database. |
| `TEST_DATABASE_URL` | Dedicated local PostgreSQL database string (`nexora_logistics_test`) used by integration tests and `seed:admin:test`. |
| `JWT_SECRET` | Private signing secret for HS256 access tokens. |
| `TRUST_PROXY_HOPS` | Number of trusted proxy hops (`0` when running directly without a proxy). |
| `PUBLIC_TRACKING_RATE_LIMIT` | Public tracking requests per IP per minute (default `30`). |
| `CONTACT_SUBMISSION_RATE_LIMIT` | Public contact submissions per IP per 15 minutes (default `8`). |
| `SMTP_HOST` | Optional SMTP host for Admin replies from `/inbox`. |
| `SMTP_PORT` | Optional SMTP port (e.g., `587` or `465`). |
| `SMTP_SECURE` | Optional `true`/`false`; defaults to `true` when `SMTP_PORT` is `465`. |
| `SMTP_USER` | Optional SMTP username (must be paired with `SMTP_PASS`). |
| `SMTP_PASS` | Optional SMTP password (must be paired with `SMTP_USER`). |
| `SMTP_FROM` | Optional sender address for outbound reply emails. |
| `ADMIN_NAME` | Full name for the initial seeded Admin account. |
| `ADMIN_EMAIL` | Email for the initial seeded Admin account. |
| `ADMIN_PASSWORD` | Password for the initial seeded Admin account (minimum 8 characters). |

Additional optional runtime variables referenced in code:
- `VITE_API_URL` (frontend build/dev): overrides the default `http://localhost:5000` API base URL.
- `MIGRATE_DATABASE_URL` (backend migration script): overrides `DATABASE_URL` when invoking `npm run migrate` against an allowed local database.

If `SMTP_HOST`, `SMTP_PORT`, and `SMTP_FROM` are left blank, the rest of the application runs normally; Admin reply attempts log a `failed` row in `contact_replies` and return HTTP `502`.

### 3. Database setup & migrations

**Fresh empty database:**

```powershell
createdb -U postgres nexora_logistics
psql -U postgres -d nexora_logistics -f server/database/schema.sql
```

Fresh initialization creates all 9 tables, indexes, and records `001_contact_inquiries` in `schema_migrations`. Do not run `schema.sql` over a populated database without backing it up first.

**Existing local database (apply pending migrations):**

```powershell
Set-Location server
npm run migrate
```

[server/scripts/migrate.js](server/scripts/migrate.js) tracks versions in `schema_migrations`, executes each new `.sql` file inside a transaction, and refuses non-local hosts or database names other than `nexora_logistics` and `nexora_logistics_test`.

### 4. Seed the initial Admin account

```powershell
Set-Location server
npm run seed:admin
```

The script requires `ADMIN_NAME`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD` (at least 8 characters). If the configured email already exists, it leaves the account unchanged and does not print credentials.

### 5. Run the application

Start the backend (Terminal 1):

```powershell
Set-Location server
npm run dev
```

Start the frontend (Terminal 2):

```powershell
Set-Location client
npm run dev
```

Frontend runs at `http://localhost:5173` and connects to the API at `http://localhost:5000` by default.

---

## Available Scripts & Testing

### Frontend (`client/`)

| Command | Purpose |
|---|---|
| `npm run dev` | Start Vite development server. |
| `npm run build` | Build production assets into `client/dist/`. |
| `npm run lint` | Run ESLint across client sources. |
| `npm test` | Run Node unit tests (`authStorage.test.js`, `contactInquiry.test.js`). |
| `npm run preview` | Preview the built `client/dist/` bundle locally. |

### Backend (`server/`)

| Command | Purpose |
|---|---|
| `npm start` | Run Express API (`node server.js`). |
| `npm run dev` | Run Express API with watch mode (`node --watch server.js`). |
| `npm run migrate` | Apply pending SQL migrations to an allowed local database. |
| `npm run seed:admin` | Seed initial Admin into `DATABASE_URL` if absent. |
| `npm run seed:admin:test` | Seed Admin into the guarded local `nexora_logistics_test` database. |
| `npm test` | Run all server tests (`contact.unit.test.js` and `requirements.integration.test.js`). |

### Running Backend Integration Tests

To run `server/tests/requirements.integration.test.js`, configure `TEST_DATABASE_URL` pointing to a dedicated local database named `nexora_logistics_test`, then initialize and run from `server/`:

```powershell
createdb -U postgres nexora_logistics_test
psql -U postgres -d nexora_logistics_test -f database/schema.sql
npm run seed:admin:test
npm test
```

To run only the database-free contact unit tests from `server/`:

```powershell
node --test tests/contact.unit.test.js
```

> **Note:** No automated database integration tests currently cover `/api/contact` or `/api/contact-messages`, and real SMTP email sending is not tested automatically.

---

## Project Status & Limitations

- Not declared production-ready. Formal acceptance testing, load testing, live SMTP verification, and deployment remain outstanding.
- No UI screenshots are currently committed to the repository.
- Review [docs/specification-decisions.md](docs/specification-decisions.md) for current Version 1.1 assumptions and open specification items.

---

## Documentation Links

- [Design System (`DESIGN.md`)](DESIGN.md)
- [Specification Decisions (`docs/specification-decisions.md`)](docs/specification-decisions.md)
- [Database Schema (`server/database/schema.sql`)](server/database/schema.sql)
- [Contact Inquiries Migration (`server/database/migrations/001_contact_inquiries.sql`)](server/database/migrations/001_contact_inquiries.sql)
- [Environment Template (`.env.example`)](.env.example)
- [Frontend Notes (`client/README.md`)](client/README.md)
