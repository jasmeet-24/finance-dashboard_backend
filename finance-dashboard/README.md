# Finance Dashboard Full-Stack App

Integrated finance dashboard application with:

- Express + MongoDB backend API
- React + Vite frontend client
- JWT authentication
- Role-based access control
- Transactions management
- Analytics dashboard with charts

## Project Root

```text
C:\Users\Lenovo\Documents\New project\finance-dashboard
```

## Unified Structure

```text
finance-dashboard/
├── client/                  # React frontend
├── src/                     # Express backend
├── index.js                 # Backend server entry
├── seed.js                  # Seed script
├── package.json             # Backend + root integration scripts
└── .env.example
```

## Frontend Location

```text
finance-dashboard/client
```

## Backend Location

```text
finance-dashboard/src
```

## Environment Setup

Create a local `.env` in the root project folder using `.env.example`.

Example:

```env
PORT=3000
NODE_ENV=development
MONGO_URI=mongodb://localhost:27017/finance-dashboard
JWT_SECRET=change-this-to-a-secure-random-string
JWT_EXPIRES_IN=8h
ALLOWED_ORIGINS=http://localhost:5173
```

For the frontend, the client already includes:

```text
client/.env.example
```

Its default API setting is:

```env
VITE_API_BASE_URL=/api
```

That works both with:

- Vite dev server + proxy
- Express serving the built frontend

## Install

Backend dependencies:

```bash
npm install
```

Frontend dependencies from the root project:

```bash
npm run client:install
```

## Run in Development

Backend:

```bash
npm run dev
```

Frontend:

```bash
npm run client:dev
```

Development URLs:

- Frontend: `http://localhost:5173`
- Backend API: `http://localhost:3000/api`

## Build the Frontend Inside the Unified Project

```bash
npm run client:build
```

This outputs the production frontend to:

```text
finance-dashboard/client/dist
```

The backend is configured to serve that built frontend automatically when `client/dist` exists.

## Start the Full-Stack App

After building the frontend:

```bash
npm start
```

Then the Express server serves:

- API routes under `/api`
- Frontend app from the built client

## Seed Demo Data

```bash
npm run seed
```

Demo accounts:

```text
admin@demo.com    / Admin@12345    (role: admin)
analyst@demo.com  / Analyst@12345  (role: analyst)
viewer@demo.com   / Viewer@12345   (role: viewer)
```

## Main Features

### Backend

- JWT auth with 8-hour expiry
- Zod request validation
- User management
- Transaction CRUD with soft delete
- Dashboard summary, category, monthly, and weekly analytics

### Frontend

- Login flow with token persistence
- Protected routes
- Light/dark mode
- Dashboard charts and recent activity
- Transaction list, filters, detail, create, edit, delete
- Admin-only users management
- Toast notifications and modal workflows

## Verified

The integrated project was checked for:

- backend app module loading successfully
- frontend install inside `client/`
- frontend production build inside `client/dist`
- Express serving logic configured for the built frontend
