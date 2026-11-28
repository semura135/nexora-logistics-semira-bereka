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
│   ├── models/
│   ├── routes/
│   └── server.js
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

### 2. Set up the backend

```bash
cd server
npm install
npm run dev
```

The backend runs at:

http://localhost:5000

Health check:

http://localhost:5000/api/health

### 3. Set up the frontend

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

Project initialization completed. Database integration and application features are part of the upcoming development phases.
