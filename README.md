# MilKMS — Military Knowledge Management System

Full-stack TypeScript monorepo. React + Tailwind CSS frontend, Express + Prisma + PostgreSQL backend.

```
milkms/
├── client/   React 19 · TypeScript · Tailwind CSS · Vite
└── server/   Express 4 · TypeScript · Prisma 5 · PostgreSQL · JWT
```

---

## Quick Start

### Prerequisites
- Node.js 22+
- PostgreSQL 15+ running locally
- npm 10+

### 1. Install all dependencies

```bash
npm install          # installs root + both workspaces
```

### 2. Configure the backend

```bash
cp server/.env.example server/.env
```

Edit `server/.env` — set your database and JWT secrets:

```env
DATABASE_URL="postgresql://postgres:password@localhost:5432/milkms_db"
JWT_SECRET="your-secret-min-32-chars"
JWT_REFRESH_SECRET="your-refresh-secret-min-32-chars"
```

### 3. Set up the database

```bash
npm run db:generate   # generate Prisma client
npm run db:push       # apply schema to database
npm run db:seed       # seed with 9 users, 8 docs, 6 courses, field reports
```

### 4. Run both servers

```bash
npm run dev
```

This starts both concurrently:
- **Frontend** → http://localhost:5173
- **Backend**  → http://localhost:3001

---

## Login

After seeding, use any of these accounts (all share the same password):

| Service No. | Role | Password |
|-------------|------|----------|
| ADM-000 | System Admin | MilKMS@2026! |
| N-000001 | Commander | MilKMS@2026! |
| N-000002 | Knowledge Manager | MilKMS@2026! |
| N-001032 | Instructor (MAJ Harris) | MilKMS@2026! |
| N-000872 | Trainee (SGT Okafor) | MilKMS@2026! |
| N-002001 | Field Personnel | MilKMS@2026! |

The login page has **quick-fill buttons** for all seeded accounts — click any to auto-fill credentials.

---

## Architecture

### Frontend (`/client`)

```
src/
├── lib/
│   ├── http.ts          Base HTTP client — JWT auth, auto-refresh, error handling
│   └── api.ts           Typed API modules for every backend endpoint
├── hooks/
│   ├── useAuth.tsx      Auth context — login, logout, session restore
│   ├── useApp.tsx       Global navigation + modal state
│   └── useNotifications.tsx  Notification store
├── components/          Sidebar, TopBar, Modals, UI primitives
├── pages/               Dashboard, KnowledgeBase, Courses, Users,
│                        Roles, RBAC, KnowledgeChain, FieldReports, Settings
├── data/                Seed data (used as fallback when API is offline)
└── types/               Domain types shared across the frontend
```

**API connection:** The frontend tries to load live data from the backend on every page. If the backend is offline, it falls back gracefully to seed data and shows a banner. When the backend is running, a "Connected" indicator appears.

### Backend (`/server`)

```
src/
├── config/         env.ts · prisma.ts (singleton client)
├── types/          domain.ts (all enums) · index.ts (JWT, API types)
├── middleware/     auth.ts · validate.ts · errorHandler.ts
├── validators/     schemas.ts (19 Zod schemas)
├── utils/          bcrypt · JWT · paginate · AppError hierarchy
├── services/       auth · document · user · course · assessment
│                   fieldReport · notification · dashboard · audit
├── controllers/    auth · document · user · course · misc
└── routes/         index.ts (49 endpoints, auth-guarded)
```

---

## Available Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start frontend + backend concurrently |
| `npm run build` | Build both for production |
| `npm run build:client` | Build frontend only |
| `npm run build:server` | Build backend only |
| `npm run typecheck` | TypeScript check on both workspaces |
| `npm run db:push` | Apply Prisma schema to database |
| `npm run db:seed` | Seed database with KMS data |
| `npm run db:studio` | Open Prisma Studio (DB browser) |

---

## API

All API endpoints are at `http://localhost:3001/api/v1`.

Full documentation is in `server/README.md`.

Key endpoints:

```
POST /auth/login          → { accessToken, refreshToken, user }
GET  /auth/me             → current user profile
GET  /documents           → paginated list (clearance-filtered)
POST /documents           → create document (Instructor+)
GET  /dashboard           → live stats (Admin/Commander/KM/Instructor)
GET  /courses             → all courses + modules
POST /courses/:id/enroll  → enroll current user
GET  /notifications       → user notifications
```

---

## Frontend ↔ Backend Connection

The frontend uses a base HTTP client (`client/src/lib/http.ts`) that:

1. Reads `VITE_API_URL` from `.env` (defaults to `http://localhost:3001/api/v1`)
2. Automatically attaches the Bearer token to every request
3. On 401 responses, silently refreshes the access token and retries once
4. On refresh failure, clears tokens and the auth context triggers redirect to login

All API calls are typed via `client/src/lib/api.ts` — one module per backend resource.
