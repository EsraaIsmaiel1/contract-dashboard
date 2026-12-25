<p align="center">
  <img src="docs/images/banner.svg" alt="ContractFlow: clients, contracts and revenue in one place. Built with Next.js, Prisma and PostgreSQL." width="100%" />
</p>

<p align="center">
  <b>ContractFlow</b> is a contract management dashboard for sales teams: track clients and contracts, move contracts through approval, and see revenue at a glance, with role-based access for Admins, Sales and Viewers.
</p>

<p align="center">
  <img alt="Next.js 16" src="https://img.shields.io/badge/Next.js-16-4f46e5?logo=nextdotjs&logoColor=white" />
  <img alt="React 19" src="https://img.shields.io/badge/React-19-4f46e5?logo=react&logoColor=white" />
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-strict-4f46e5?logo=typescript&logoColor=white" />
  <img alt="Prisma and PostgreSQL" src="https://img.shields.io/badge/Prisma%207-PostgreSQL-4f46e5?logo=postgresql&logoColor=white" />
  <img alt="Tailwind CSS 4" src="https://img.shields.io/badge/Tailwind%20CSS-4-f59e0b?logo=tailwindcss&logoColor=white" />
</p>

<p align="center">
  <img src="docs/screenshots/dashboard.png" alt="Dashboard: revenue, active and pending contracts, revenue chart and contract status breakdown" width="100%" />
</p>

## Try the demo

**<https://contract-dashboard-omega.vercel.app>**

| Email              | Password    |
| ------------------ | ----------- |
| `demo@example.com` | `demo12345` |

A shared, read-only account: you can browse the dashboard, contracts, clients and settings, but not change anything. The data is made up.

## Features

**Contracts and clients**

- Contract list with search and status filter; create, edit, delete, and a detail page with an activity timeline.
- Client list with server-side search, filters and paging; each client has a page with its contracts.
- Click a contract row or a client card to open it; the client's name on a contract links to the client.
- The top bar search finds contracts (by client or description) and clients (by name or contact).

**Dashboard**

- Total revenue, active and pending contracts, this month's revenue and growth, a 12-month revenue chart, status breakdown and recent contracts, all from the database.
- Revenue is the value of approved contracts, counted in the month they start.

**Staying informed**

- The bell menu notifies you when someone else changes your contract. Clicking a notification opens the contract.
- A daily job notifies a contract's creator when an approved contract ends within 30 days.

**Accounts and settings**

- Sign up, sign in, sign out and change password, with optional two-factor login (authenticator app and one-time recovery codes).
- Profile with photo, contact details, your contract stats, achievements and recent activity.
- Timezone, date format, notification preferences and light, dark or system theme, saved per user.
- One company-wide currency, set by an admin. Amounts are relabeled, not converted.

## Who can do what

| Role      | Read | Create and edit | Approve or reject | Manage users |
| --------- | :--: | :-------------: | :---------------: | :----------: |
| `ADMIN`   |  ✅  |       ✅        |        ✅         |      ✅      |
| `SALES`   |  ✅  |       ✅        |        ❌         |      ❌      |
| `VIEWER`  |  ✅  |       ❌        |        ❌         |      ❌      |
| `DEMO`    |  ✅  |       ❌        |        ❌         |      ❌      |
| `PENDING` |  ❌  |       ❌        |        ❌         |      ❌      |

- Only an admin can change or delete an approved contract. `SALES` can delete only the contracts they created.
- New sign-ups are `PENDING` until an admin gives them a role on the **Users** page. The very first account becomes `ADMIN`.
- `DEMO` is for a login you share publicly: it reads like a viewer and can't change anything, including its own password.

## From draft to approved

<table>
  <tr>
    <td valign="top" width="55%"><img src="docs/screenshots/contract-details.png" alt="Contract detail page with status, value, dates and activity timeline" /></td>
    <td valign="top">
      <ol>
        <li><b>Draft</b>: sales creates a contract for a client, with a value and start and end dates.</li>
        <li><b>Pending</b>: it is sent for review, and admins are notified.</li>
        <li><b>Approved or rejected</b>: only an admin decides. The owner is notified.</li>
        <li><b>Revenue</b>: an approved contract counts on the dashboard and is locked for everyone but admins.</li>
      </ol>
      <p>Changes made in the app are written to the contract's activity timeline.</p>
    </td>
  </tr>
</table>

## Engineering highlights

The rules live in the API, where the browser can't get around them.

| What                             | How                                                                                                                                                    |
| -------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Permissions on the server**    | Every data route checks the session and role; hiding a button is never the only protection.                                                            |
| **No lost approvals**            | A contract update or delete only applies if the status is still the one that was checked; otherwise the API answers `409`.                             |
| **Sessions that can be revoked** | The JWT sits in an httpOnly cookie and carries a token version. Changing or resetting a password signs out your other sessions.                        |
| **Login lockout**                | 5 wrong tries lock the account for 15 minutes. Each try is claimed in one conditional write before the check, so parallel requests can't slip past it. |
| **Single-use two-factor codes**  | An authenticator code or recovery code is used up by a conditional write, so it can't be replayed.                                                     |
| **Validated input**              | Zod schemas check what clients send for clients, contracts, profiles and users.                                                                        |

```mermaid
flowchart LR
  subgraph Browser
    UI["Dashboard pages<br/>React 19"] --> Q["TanStack Query hooks"]
  end
  subgraph Next["Next.js 16 on Vercel"]
    Proxy["proxy.ts<br/>sends signed-out users to /login"]
    API["API route handlers<br/>session · role · validation"]
    Job["Daily ending-soon schedule"]
  end
  DB[("PostgreSQL<br/>via Prisma")]
  Blob["Vercel Blob<br/>profile photos"]
  Proxy --> UI
  Q --> API --> DB
  API --> Blob
  Job --> DB
```

## Screenshots

|                               Sign in                               |                                  Contracts                                   |                                Clients                                 |
| :-----------------------------------------------------------------: | :--------------------------------------------------------------------------: | :--------------------------------------------------------------------: |
|       <img src="docs/screenshots/login.png" alt="Sign in" />        |       <img src="docs/screenshots/contracts.png" alt="Contract list" />       |     <img src="docs/screenshots/clients.png" alt="Client cards" />      |
|                              **Users**                              |                                 **Profile**                                  |                             **Dark mode**                              |
| <img src="docs/screenshots/users.png" alt="User role management" /> | <img src="docs/screenshots/profile.png" alt="Profile with contract stats" /> | <img src="docs/screenshots/dashboard-dark.png" alt="Dark dashboard" /> |

<sub>Screenshots are from a local run with sample data; names and amounts are made up.</sub>

## Tech stack

| Area      | Choice                                                                                                                        |
| --------- | ----------------------------------------------------------------------------------------------------------------------------- |
| Framework | [Next.js 16](https://nextjs.org) (App Router, Turbopack), React 19, TypeScript                                                |
| UI        | [Tailwind CSS 4](https://tailwindcss.com), shadcn/ui components (Radix), Lucide icons, [Recharts](https://recharts.org)       |
| Data      | [PostgreSQL](https://www.postgresql.org) with [Prisma 7](https://www.prisma.io), [TanStack Query](https://tanstack.com/query) |
| Auth      | JWT (httpOnly cookie), bcrypt, TOTP two-factor                                                                                |
| Tooling   | ESLint, Prettier, [Vitest](https://vitest.dev) + React Testing Library                                                        |

## Project structure

```
src/
  app/api/            Route handlers (auth, clients, contracts, users, profile…)
  app/dashboard/      Protected pages
  app/styles/         Design tokens (theme.css)
  components/         Logo, modals, layout, page bodies, shadcn/ui
  lib/                Auth, permissions, validation, notifications
  lib/queries/        TanStack Query hooks and fetchers
  proxy.ts            Redirects signed-out users away from /dashboard
prisma/               Schema, migrations and seed
docs/                 README images
```

## Getting started

**Requirements:** Node.js 22.12+ and a PostgreSQL database.

```bash
git clone https://github.com/EsraaIsmaiel1/contract-dashboard.git
cd contract-dashboard
npm install
```

Create `.env` in the project root:

```env
DATABASE_URL="postgresql://USER:PASSWORD@HOST:PORT/DATABASE"
JWT_SECRET="a-long-random-string"
```

Create the tables, add sample data and run the app:

```bash
npx prisma migrate dev
npm run prisma:seed
npm run dev
```

Open <http://localhost:3000> and sign in with one of the seeded accounts (local development only):

| Email              | Password    | Role  |
| ------------------ | ----------- | ----- |
| `admin@test.com`   | `admin123`  | Admin |
| `michael@test.com` | `sales123`  | Sales |
| `david@test.com`   | `sales123`  | Sales |
| `demo@test.com`    | `demo12345` | Demo  |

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
| `npm run test:run`     | Run the tests once                      |
| `npm run prisma:seed`  | Seed the database                       |

Tests use Vitest with jsdom and React Testing Library; test files sit next to the code they cover.

## Deploying

1. Create a hosted PostgreSQL database and set `DATABASE_URL` in the host's environment variables.
2. Set `JWT_SECRET` to a new long random string (not the one in your local `.env`). Sign-in fails with `JWT_SECRET is not set` if it's missing.
3. Run the migrations against that database: `npx prisma migrate deploy`.
4. For profile photos, connect a public [Vercel Blob](https://vercel.com/docs/vercel-blob) store to the project. Without one, upload says it isn't set up. The daily "contract ending soon" notice is the `ending-soon` schedule in `vercel.json`.
5. Don't run the seed in production: its demo accounts have public passwords. Sign up instead; the first account on an empty database becomes the admin.
6. For a public demo, sign up a second account, set it to **Demo (locked)** on the **Users** page, and keep only made-up data there: it can see every client and contract.

**Locked out of two-factor?** If someone loses both their phone and their recovery codes, turn it off for them in the database:

```sql
UPDATE "User" SET "totpEnabled" = false, "totpSecret" = NULL, "totpLastStep" = NULL, "recoveryCodes" = '{}' WHERE email = 'person@example.com';
```

## Brand

ContractFlow uses one indigo accent on a neutral gray base, set in Inter. All colors are [Tailwind palette](https://tailwindcss.com/docs/colors) values.

| Role                | Color      | Hex       | Use                                                |
| ------------------- | ---------- | --------- | -------------------------------------------------- |
| **Brand / primary** | indigo-600 | `#4f46e5` | Logo, primary buttons, links, active nav, switches |
| Hover / pressed     | indigo-700 | `#4338ca` | Hover state of primary actions                     |
| Tint                | indigo-50  | `#eef2ff` | Active nav background, selected rows               |
| Text                | gray-900   | `#111827` | Headings and body text                             |
| Secondary text      | gray-500   | `#6b7280` | Descriptions, metadata                             |
| Borders             | gray-200   | `#e5e7eb` | Cards, inputs, dividers                            |
| Page background     | gray-50    | `#f9fafb` | Behind cards                                       |

**Contract status colors**, used only by `StatusBadge` and the dashboard charts: approved `#22c55e`, pending `#f59e0b`, rejected `#ef4444`, draft `#6b7280`. Blue and purple appear only as decorative icon tiles and in role badges.

- **Logo:** an indigo rounded tile with a white document glyph next to the word "ContractFlow". Always render it with `<Logo />` from `src/components/Logo.tsx` (`size="sm"` for the sidebar, `size="lg"` for auth pages, `showName={false}` for the mark alone). The favicon is `src/app/icon.svg`.
- **Shape:** 8–12px corners (`rounded-lg` for controls, `rounded-xl` for cards), subtle shadows (`shadow-sm`), 4/8px spacing.
- **Tokens:** change brand colors in `src/app/styles/theme.css`, not in individual components. Charts read `--chart-1` (brand) to `--chart-5` (statuses).

## Roadmap

- [x] Auth, clients, contracts and dashboard on PostgreSQL
- [x] Roles, admin approval of contracts and of new sign-ups
- [x] Search, notifications and expiry alerts
- [x] Two-factor login, login lockout and a locked demo account
- [x] Light and dark themes, company currency
- [ ] Password reset emails (users can't reset a forgotten password in production yet; in development the link is printed to the server log)
- [ ] Email and push notifications
- [ ] Contract file attachments and export
- [ ] Inviting and deleting users
- [ ] Other languages (English only today)

---

<p align="center">Built by <a href="https://github.com/EsraaIsmaiel1">EsraaIsmaiel1</a></p>
