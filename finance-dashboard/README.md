
## Overview

A scalable backend REST API for a Finance Dashboard that supports authentication, role-based access control, transaction management, and analytics.

Built with a modular architecture following separation of concerns.# Finance Dashboard API

Backend REST API for a Finance Dashboard system built with Node.js, Express, MongoDB, and Mongoose.

## Tech Stack

- Node.js v18+
- Express.js
- MongoDB with Mongoose
- JWT authentication with `jsonwebtoken`
- Zod validation
- `bcryptjs` password hashing
- `cors`, `helmet`, `morgan`, `dotenv`

## Project Structure

```text
finance-dashboard/
├── src/
│   ├── config/
│   │   └── database.js
│   ├── middleware/
│   │   ├── auth.js
│   │   ├── rbac.js
│   │   ├── validate.js
│   │   └── errorHandler.js
│   ├── models/
│   │   ├── user.model.js
│   │   └── transaction.model.js
│   ├── routes/
│   │   ├── auth.routes.js
│   │   ├── users.routes.js
│   │   ├── transactions.routes.js
│   │   └── dashboard.routes.js
│   ├── services/
│   │   ├── auth.service.js
│   │   ├── user.service.js
│   │   ├── transaction.service.js
│   │   └── dashboard.service.js
│   ├── validators/
│   │   └── schemas.js
│   ├── utils/
│   │   ├── errors.js
│   │   └── response.js
│   └── app.js
├── index.js
├── seed.js
├── .env.example
├── package.json
└── README.md
```

## Installation

Install dependencies:

```bash
npm install
```

## Environment Variables

Create a `.env` file based on `.env.example`:

```env
PORT=3000
NODE_ENV=development
MONGO_URI=mongodb://localhost:27017/finance-dashboard
JWT_SECRET=change-this-to-a-secure-random-string
JWT_EXPIRES_IN=8h
ALLOWED_ORIGINS=http://localhost:5173
```

## Running the App

Start the API:

```bash
npm start
```

Run in watch mode:

```bash
npm run dev
```

Health check:

```http
GET /health
```

## Seed Demo Data

Populate demo users and transactions:

```bash
npm run seed
```

Seeded login credentials:

```text
admin@demo.com    / Admin@12345    (role: admin)
analyst@demo.com  / Analyst@12345  (role: analyst)
viewer@demo.com   / Viewer@12345   (role: viewer)
```

## Authentication

Login endpoint:

```http
POST /api/auth/login
Content-Type: application/json
```

Request body:

```json
{
  "email": "admin@demo.com",
  "password": "Admin@12345"
}
```

Successful response includes a JWT token with 8-hour expiry.

Use the token in protected routes:

```http
Authorization: Bearer <token>
```

## Roles

- `viewer`
- `analyst`
- `admin`

Role access:

- Users management: `admin`
- Transaction read: authenticated active users
- Transaction write: `admin`
- Dashboard analytics: `analyst` and `admin`

## Response Format

Success:

```json
{
  "success": true,
  "data": {},
  "meta": {}
}
```

Error:

```json
{
  "success": false,
  "error": {
    "message": "Validation failed",
    "code": 400,
    "details": []
  }
}
```

## Main Endpoints

### Auth

- `POST /api/auth/login`
- `GET /api/auth/me`

### Users

- `GET /api/users`
- `POST /api/users`
- `GET /api/users/:id`
- `PATCH /api/users/:id`
- `DELETE /api/users/:id`

### Transactions

- `GET /api/transactions`
- `POST /api/transactions`
- `GET /api/transactions/:id`
- `PATCH /api/transactions/:id`
- `DELETE /api/transactions/:id`

Query params for `GET /api/transactions`:

- `type`
- `category`
- `startDate`
- `endDate`
- `page`
- `limit`

### Dashboard

- `GET /api/dashboard/overview`
- `GET /api/dashboard/summary`
- `GET /api/dashboard/categories`
- `GET /api/dashboard/trends/monthly`
- `GET /api/dashboard/trends/weekly`
- `GET /api/dashboard/recent`

Query params for dashboard routes:

- `startDate`
- `endDate`

Extra query param for recent activity:

- `limit` up to `50`

## Assumptions

- All amounts are in INR (single currency, no conversion logic)
- Amounts stored as floats rounded to 2 decimal places — in production, integer paise would be used
- Viewers can read transaction records but cannot access aggregated analytics
- No self-registration — users are created by admins only
- Role changes in JWT take effect on next login (stateless token tradeoff)
- Soft delete applies to transactions only; users are hard-deleted (no legal retention requirement)
- The `date` field on transactions is the business date, not the system timestamp

## Design Decisions & Tradeoffs

| Decision | Reason |
|---|---|
| MongoDB + Mongoose | Document model fits financial records naturally; flexible schema for notes/categories |
| Stateless JWT (no refresh tokens) | Simpler infra for assessment; production would add refresh tokens + Redis blocklist |
| Soft delete for transactions | Financial records need audit trail; deletedAt preserves history |
| Hard delete for users | No legal requirement to retain former accounts |
| Zod validation before Mongoose | Gives structured field-level errors; Mongoose errors are less user-friendly |
| Aggregation pipelines for dashboard | Server-side grouping is far more efficient than fetching all records into JS |
| `date` stored as YYYY-MM-DD string | Avoids timezone-related date shifts that occur with JS Date objects |

## Example Postman Flow

1. Call `POST /api/auth/login`
2. Copy the returned token
3. Set `Authorization: Bearer <token>`
4. Test:
   - `GET /api/auth/me`
   - `GET /api/users`
   - `GET /api/transactions`
   - `GET /api/dashboard/overview`

## Validation Notes

- Zod validation runs before data reaches Mongoose.
- Transaction dates must use `YYYY-MM-DD`.
- Transaction deletion is soft-delete only using `deletedAt`.
- Monetary values in analytics responses are rounded to 2 decimal places.

## Notes

- `app.listen()` is only called from `index.js`
- MongoDB ObjectIds are exposed as string `id` in API responses
- Password hashes are never returned in responses

## Setup Instructions

1. Clone the repo / unzip
2. Install dependencies:
   npm install

3. Create .env file from .env.example

4. Run the server:
   npm run dev