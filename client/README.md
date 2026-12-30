# Nexora Logistics client

The client is a React 19 single-page application built with Vite, React Router,
Tailwind CSS, and Lucide React. Install dependencies and run these commands
from this directory:

```powershell
npm install
npm run dev
```

The development server normally runs at `http://localhost:5173` and calls the
API at `http://localhost:5000`. Set `VITE_API_URL` in the client build
environment when the API uses a different origin.

Available checks:

```powershell
npm run lint
npm test
npm run build
```

`npm test` runs the focused auth-storage tests using Node's built-in test
runner. Backend setup, database configuration, API workflows, and integration
tests are documented in the repository-root README.
