# Nexora Logistics Management System

A web-based logistics management system for managing shipments, drivers, vehicles, dispatch assignments, and shipment tracking.

## Technology Stack

### Frontend

- React
- Vite
- JavaScript

### Backend

- Node.js
- Express.js
- PostgreSQL

## Project Structure

```text
nexora-logistics-semira-bereka/
├── client/
├── server/
│   ├── config/
│   ├── controllers/
│   ├── database/
│   ├── middleware/
│   ├── routes/
│   └── server.js
├── docs/
├── .env.example
├── .gitignore
└── README.md
```

## Prerequisites

- Node.js
- npm
- PostgreSQL

## Setup Instructions

### 1. Clone the repository

```bash
git clone https://github.com/semura135/nexora-logistics-semira-bereka.git
cd nexora-logistics-semira-bereka
```

### 2. Configure the database and environment

Create a PostgreSQL database and copy `.env.example` to `.env` in the
repository root. Set `DATABASE_URL`, `JWT_SECRET`, and the Admin seed values in
`.env`; keep this file private and out of version control.

Apply the schema to the configured database:

```bash
psql -U DB_USER -d DB_NAME -f server/database/schema.sql
```

Use the same database name and credentials in `DATABASE_URL`.

### 3. Set up the backend

```bash
cd server
npm install
npm run seed:admin
npm run dev
```

The backend runs at:

http://localhost:5000

Health check:

http://localhost:5000/api/health

The health endpoint requires a valid Bearer token like other authenticated API
endpoints.

The seed command creates the configured Admin account only if its email does
not already exist.

Run the backend integration suite against the local `nexora_logistics`
database with:

```bash
npm test
```

The suite starts a separate API process and creates and removes only its own
tagged test records. It refuses database URLs that do not target the local
`nexora_logistics` database.

### 4. Set up the frontend

Open a second terminal:

```bash
cd client
npm install
npm run dev
```

The frontend runs at:

http://localhost:5173

## Environment Configuration

See the root `.env.example` file for the required environment variables.

Do not commit actual `.env` files or secrets.

## Project Status

The repository contains the client, server, and database schema implementation.
Formal acceptance testing and deployment have not been completed. Current
Version 1.1 assumptions and pending supervisor decisions are recorded in
[docs/specification-decisions.md](docs/specification-decisions.md).
