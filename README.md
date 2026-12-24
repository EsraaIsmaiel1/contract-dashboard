# ContractFlow

A contract management dashboard for sales teams. Track clients and contracts, move contracts through approval, and see revenue at a glance, with role-based access for **Admins**, **Sales** and **Viewers**.

## Try the demo

**<https://contract-dashboard-omega.vercel.app>**

| Email              | Password    |
| ------------------ | ----------- |
| `demo@example.com` | `demo12345` |

A shared, read-only account: you can browse the dashboard, contracts, clients and settings, but not change anything. The data is made up.

## Features

| Area              | What works                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Dashboard**     | Total revenue, active and pending contracts, this month's revenue and growth, 12-month revenue chart, status breakdown and recent contracts, all from the database. Revenue is the value of approved contracts, counted in the month they start.                                                                                                                                                                                                                                                                                                                                                 |
| **Auth**          | Sign up, sign in, sign out, forgot / reset password. JWT in an httpOnly cookie; `/dashboard` is protected. Changing or resetting your password signs out your other sessions. After 5 wrong passwords an account is locked for 15 minutes.                                                                                                                                                                                                                                                                                                                                                       |
| **Clients**       | Paged list with server-side search and filters, create, edit, delete, client detail page with its contracts.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| **Contracts**     | List with search and status filter, create, edit, delete, detail page with an activity timeline.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| **Roles**         | `VIEWER` is read-only; `SALES` and `ADMIN` can create and edit. Only `ADMIN` can approve or reject a contract, or change or delete an approved one; `SALES` can delete only the contracts they created (all enforced in the API). New sign-ups are `PENDING` and can't see anything until an admin gives them a role on the **Users** page (the very first account becomes `ADMIN`). Setting someone back to `PENDING` removes their access. `DEMO` is for a login you share publicly: it reads like a viewer (every client and contract) and can't change anything, including its own password. |
| **Navigation**    | Click a contract row or a client card to open its details page; the client's name on a contract links to the client.                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| **Currency**      | One company-wide currency, set by an admin. Amounts are relabeled, not converted.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| **Expiry alerts** | A daily job notifies a contract's creator when an approved contract ends within 30 days.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| **Security**      | Optional two-factor login with an authenticator app and one-time recovery codes.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| **Search**        | The top bar box finds contracts (by client or description) and clients (by name or contact) and links to them.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| **Notifications** | Bell menu in the top bar; you're notified when someone else changes the status of your contract. Clicking one opens its contract, and closing the menu marks them read.                                                                                                                                                                                                                                                                                                                                                                                                                          |
| **Profile**       | Edit name, email, phone, location and bio; your contract stats, achievements and recent activity.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| **Settings**      | Account details and timezone, notification preferences, password change, theme (light, dark or system) and date format, all saved per user. Profile photos are uploaded from the profile page.                                                                                                                                                                                                                                                                                                                                                                                                   |

### Not finished yet

- No emails or push notifications are sent, and there is no translation. The app is English only, and the channel settings are saved but unused.
- **Password reset emails** are not sent, so in production users can't reset a forgotten password yet. In development the reset link is printed to the server log; in production it is never logged.
- No contract file attachments, export, and no inviting or deleting users.

**Locked out of two-factor?** If someone loses both their phone and their recovery codes, turn it off for them in the database:

```sql
UPDATE "User" SET "totpEnabled" = false, "totpSecret" = NULL, "totpLastStep" = NULL, "recoveryCodes" = '{}' WHERE email = 'person@example.com';
```

## Brand

ContractFlow uses one accent color on a neutral gray base. All colors are [Tailwind palette](https://tailwindcss.com/docs/colors) values, so a class like `bg-indigo-600` and a token like `bg-primary` produce the same color.

| Role                | Color      | Hex       | Use                                                |
| ------------------- | ---------- | --------- | -------------------------------------------------- |
| **Brand / primary** | indigo-600 | `#4f46e5` | Logo, primary buttons, links, active nav, switches |
| Hover / pressed     | indigo-700 | `#4338ca` | Hover state of primary actions                     |
| Tint                | indigo-50  | `#eef2ff` | Active nav background, selected rows               |
| Text                | gray-900   | `#111827` | Headings and body text                             |
| Secondary text      | gray-500   | `#6b7280` | Descriptions, metadata                             |
| Borders             | gray-200   | `#e5e7eb` | Cards, inputs, dividers                            |
| Page background     | gray-50    | `#f9fafb` | Behind cards                                       |

**Contract status colors.** These are used by `StatusBadge` and the dashboard charts; don't use them for anything else.

| Status   | Color     | Hex       |
| -------- | --------- | --------- |
| Approved | green-500 | `#22c55e` |
| Pending  | amber-500 | `#f59e0b` |
| Rejected | red-500   | `#ef4444` |
| Draft    | gray-500  | `#6b7280` |

Blue and purple appear only as decorative icon tiles (for example on KPI cards) and in role badges.

**Logo.** An indigo rounded tile with a white document glyph, next to the word "ContractFlow" in semibold gray-900. Always render it with `<Logo />` from `src/components/Logo.tsx` (`size="sm"` for the sidebar, `size="lg"` for auth pages, `showName={false}` for the mark alone). The favicon is `src/app/icon.svg`.

**Type and shape.** Inter (400 / 500 / 600 / 700) for all text. Corners are 8–12px (`rounded-lg` for controls, `rounded-xl` for cards), shadows stay subtle (`shadow-sm`), and spacing follows a 4/8px scale.

**Where it lives.** The design tokens are in `src/app/styles/theme.css`; change a brand color there, not in individual components. Charts read `--chart-1` (brand) to `--chart-5` (statuses).

## Tech stack

| Layer     | Technology                                                                                                                    |
| --------- | ----------------------------------------------------------------------------------------------------------------------------- |
| Framework | [Next.js 16](https://nextjs.org) (App Router, Turbopack), React 19, TypeScript                                                |
| Styling   | [Tailwind CSS 4](https://tailwindcss.com), shadcn/ui components (Radix), Lucide icons                                         |
| Data      | [PostgreSQL](https://www.postgresql.org) with [Prisma 7](https://www.prisma.io), [TanStack Query](https://tanstack.com/query) |
| Auth      | JWT (httpOnly cookie), bcrypt                                                                                                 |
| Charts    | [Recharts](https://recharts.org)                                                                                              |
| Tooling   | ESLint, Prettier, [Vitest](https://vitest.dev) + React Testing Library                                                        |

## Getting started

### Prerequisites

- **Node.js 22.12+** (Vitest 5 requires it; Next.js alone needs 20.9+)
- A PostgreSQL database

### 1. Install

```bash
npm install
```

### 2. Environment

Create `.env` in the project root:

```env
DATABASE_URL="postgresql://USER:PASSWORD@HOST:PORT/DATABASE"
JWT_SECRET="a-long-random-string"
```

### 3. Database

```bash
npx prisma migrate dev
npm run prisma:seed
```

The seed creates demo users and sample clients and contracts:

| Email              | Password    | Role  |
| ------------------ | ----------- | ----- |
| `admin@test.com`   | `admin123`  | Admin |
| `michael@test.com` | `sales123`  | Sales |
| `david@test.com`   | `sales123`  | Sales |
| `demo@test.com`    | `demo12345` | Demo  |

These are for local development only.

### 4. Run

```bash
npm run dev
```

Open <http://localhost:3000> and sign in.

## Deploying

1. Create a hosted PostgreSQL database and set `DATABASE_URL` in the host's environment variables.
2. Set `JWT_SECRET` to a new long random string (not the one in your local `.env`). Sign-in fails with `JWT_SECRET is not set` if it's missing.
3. Run the migrations against that database: `npx prisma migrate deploy`.
4. For profile photos, connect a public [Vercel Blob](https://vercel.com/docs/vercel-blob) store to the project. Without one, upload says it isn't set up. The daily "contract ending soon" notice is the `ending-soon` schedule in `vercel.json`.
5. Don't run the seed in production: its demo accounts have public passwords. Sign up instead; the first account on an empty database becomes the admin.
6. For a public demo, sign up a second account, set it to **Demo (locked)** on the **Users** page, and keep only made-up data there: it can see every client and contract.

`npm install` runs `prisma generate` (the `postinstall` script), so the build always has a current Prisma client.

## Scripts

| Command                | What it does                            |
| ---------------------- | --------------------------------------- |
| `npm run dev`          | Dev server                              |
| `npm run build`        | Production build                        |
| `npm run start`        | Serve the production build              |
| `npm run lint`         | ESLint                                  |
| `npm run format`       | Format everything with Prettier         |
| `npm run format:check` | Check formatting without changing files |
| `npm test`             | Vitest in watch mode                    |
| `npm run test:run`     | Run the tests once (for CI)             |
| `npm run prisma:seed`  | Seed the database                       |

## Testing

Tests use Vitest with jsdom and React Testing Library. Put a `*.test.tsx` file next to the code it covers; see `src/app/reset-password/ResetPasswordForm.test.tsx` and `src/components/ClientModal.test.tsx` for examples. The `@/` import alias works in tests.

## Project structure

```
src/
├── app/
│   ├── api/                 # Route handlers: auth, clients, contracts, notifications
│   ├── dashboard/           # Protected app: overview, clients, contracts, profile, settings
│   ├── login/ signup/ forgot-password/ reset-password/
│   ├── styles/theme.css     # Brand tokens
│   ├── icon.svg             # Favicon
│   └── layout.tsx           # Root layout, fonts, metadata
├── components/
│   ├── Logo.tsx             # Brand mark
│   ├── layout/              # Sidebar, top nav, main layout
│   ├── pages/               # Page bodies used by app/dashboard/*
│   └── ui/                  # shadcn/ui primitives
├── lib/
│   ├── queries/             # TanStack Query hooks and fetchers
│   ├── jwt.ts, getCurrentUser.ts, requireAuth.ts
│   └── prisma.ts
└── proxy.ts                 # Redirects signed-out users away from /dashboard
prisma/
├── schema.prisma            # User, Client, Contract, activity, preferences, reset tokens, notifications
├── migrations/
└── seed.ts
```
