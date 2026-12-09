# ContractFlow

A modern SaaS web dashboard for **multi-role contract management**. Clean, professional, enterprise-level UI inspired by Stripe, Linear, and modern admin dashboards.

## Overview

ContractFlow helps teams manage contracts with role-based access. **Admins**, **Sales**, and **Viewers** each get an experience tailored to their permissions—from full CRUD and approvals to read-only access.

### Target Users

| Role       | Description                                         |
| ---------- | --------------------------------------------------- |
| **Admin**  | Full access: manage contracts, users, and approvals |
| **Sales**  | Create and edit contracts; submit for approval      |
| **Viewer** | Read-only access to contracts and reports           |

## Features & Pages

- **Login** — Centered card with email/password; professional, minimal styling.
- **Dashboard** — KPIs (Total Revenue, Active Contracts, Pending Approval, Monthly Growth), revenue chart, contract status breakdown, recent contracts table.
- **Contracts** — Data table with client, value, status badges, dates, filters (status, date range), search, pagination, and create contract.
- **Contract Details** — Header with title and status, metadata (client, value, created by, dates), activity timeline, and edit (for authorized roles only).

### UI Components

- Status badges (approved, pending, rejected)
- Modals for create/edit contract
- Toast notifications
- Loading skeletons and empty/error states

## Tech Stack

| Layer          | Technology                                                                    |
| -------------- | ----------------------------------------------------------------------------- |
| **Framework**  | [Next.js 16](https://nextjs.org) (App Router)                                 |
| **UI**         | [React 19](https://react.dev), [Tailwind CSS 4](https://tailwindcss.com)      |
| **Database**   | [PostgreSQL](https://www.postgresql.org) with [Prisma](https://www.prisma.io) |
| **Auth**       | JWT (httpOnly cookies), [bcrypt](https://github.com/kelektiv/node.bcrypt.js)  |
| **Validation** | [Zod](https://zod.dev)                                                        |
| **Charts**     | [Recharts](https://recharts.org)                                              |
| **Icons**      | [Lucide React](https://lucide.dev)                                            |
| **Language**   | TypeScript                                                                    |

## Design Guidelines

- **Palette:** Neutral grays and white base; one primary accent (blue/indigo).
- **Spacing:** 8px system; rounded corners (8–12px).
- **Typography:** Clean hierarchy; Inter-style fonts (Inter + Geist Mono in layout).
- **Feel:** Subtle shadows, data-heavy but uncluttered, production-ready and scalable.

## Getting Started

### Prerequisites

- Node.js 18+
- PostgreSQL database

### 1. Install dependencies

```bash
npm install
```

### 2. Environment variables

Create a `.env` in the project root (or copy from `.env.example` if present):

```env
DATABASE_URL="postgresql://USER:PASSWORD@HOST:PORT/DATABASE"
JWT_SECRET="your-secure-random-secret"
```

Use a strong value for `JWT_SECRET` in production.

### 3. Database

Generate the Prisma client and run migrations:

```bash
npx prisma generate
npx prisma migrate dev
```

Optional: seed users (if you have a seed script):

```bash
npm run prisma:seed
```

### 4. Run the app

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Use the login page to sign in; the dashboard is protected by auth.

## Project Structure

```
src/
├── app/
│   ├── api/auth/        # Login, logout API routes
│   ├── dashboard/       # Dashboard page (protected)
│   ├── login/           # Login page
│   ├── layout.tsx       # Root layout, fonts
│   └── styles/          # Global CSS
├── lib/
│   ├── getCurrentUser.ts  # JWT → user for protected routes
│   ├── jwt.ts             # Sign/verify tokens
│   ├── prisma.ts          # Prisma client singleton
│   └── validations/       # Zod schemas (e.g. auth)
└── proxy.ts
prisma/
├── schema.prisma   # User, Role enum (ADMIN | SALES | VIEWER)
└── seed.ts         # Optional seed script
```

## Scripts

| Command               | Description                   |
| --------------------- | ----------------------------- |
| `npm run dev`         | Start dev server              |
| `npm run build`       | Production build              |
| `npm run start`       | Start production server       |
| `npm run lint`        | Run ESLint                    |
| `npm run prisma:seed` | Seed database (if configured) |

## Learn More

- [Next.js Documentation](https://nextjs.org/docs)
- [Prisma Documentation](https://www.prisma.io/docs)
- [Tailwind CSS](https://tailwindcss.com/docs)
