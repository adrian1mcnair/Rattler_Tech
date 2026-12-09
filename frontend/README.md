# RattlerTech Frontend

The default local app uses the Express API and the isolated `rattlertech_demo` MySQL database. The GitHub Pages build sets `VITE_DEMO_MODE=true` to serve the separate static synthetic demo without contacting any API or database.

## Run the full-stack app locally

1. Install Node.js 22+ and MySQL Server.
2. In `backend`, run `npm install`, copy `.env.example` to `.env`, and set your local MySQL username/password. Keep `DB_NAME=rattlertech_demo`.
3. Run `npm run db:init` in `backend`. It drops and recreates only `rattlertech_demo` and refuses to initialize any other database name.
4. Start the API with `npm run dev` in `backend`; it listens on `127.0.0.1:5001`.
5. In `frontend`, run `npm install`, copy `.env.example` to `.env.local`, and set `VITE_API_URL=http://localhost:5001/api` if needed. Leave `VITE_DEMO_MODE` unset or `false`.
6. Run `npm run dev` in `frontend` and open Vite's local URL.

Use the seeded synthetic account `avery.jordan@example.test` / `password123` to submit and view student tickets. For staff controls, sign in as `morgan.chen@example.test` / `password123` (technician) or `sam.rowan@example.test` / `password123` (admin). Every seeded account and record is invented for this isolated demo database.

## Static demo

Run `$env:VITE_DEMO_MODE='true'; npm run dev` in PowerShell from `frontend` to explore invented in-memory data without API requests. Changes in this mode reset on refresh. The GitHub Pages workflow builds this mode only; it is not the full-stack submission.

## Checks

Run `npm test`, `npm run lint`, and `npm run build` in `frontend`. In `backend`, run `npm test` after initializing the demo database. The GitHub Actions workflow runs the frontend checks and backend integration test against a disposable MySQL service.

## Safety

The backend pool and setup script are restricted to `rattlertech_demo`; the API listens on loopback and allows browser CORS only from local Vite origins. The API does not implement server-side role authorization and must not be exposed publicly. A hosted full-stack deployment would need a separate demo-only MySQL instance, API hosting, server-side authorization, and an administrator-approved hosting configuration.
