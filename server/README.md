# MilKMS API — Military Knowledge Management System

TypeScript REST API backend for MilKMS. Built with Express, Prisma, PostgreSQL, JWT auth, and Zod validation.

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Runtime | Node.js 22 + TypeScript 5 |
| Framework | Express 4 |
| ORM | Prisma 5 |
| Database | PostgreSQL 15+ |
| Auth | JWT (access + refresh tokens) |
| Validation | Zod |
| Hashing | bcryptjs |
| Logging | Morgan |
| Security | Helmet + CORS |

---

## Project Structure

```
src/
├── index.ts                   Server entry point + graceful shutdown
├── app.ts                     Express app factory + route mounting
├── config/
│   ├── env.ts                 Typed environment loader (throws on missing vars)
│   └── prisma.ts              Singleton PrismaClient with dev hot-reload safety
├── types/
│   ├── index.ts               JwtPayload, AuthRequest, ApiResponse, paginate()
│   └── domain.ts              All KMS domain enums (UserRole, DocStatus, etc.)
├── middleware/
│   ├── auth.ts                authenticate, authorize, requireClearance
│   ├── validate.ts            Zod schema validation middleware
│   └── errorHandler.ts        Global error handler + 404 handler
├── validators/schemas.ts      All Zod schemas + inferred TypeScript types
├── utils/index.ts             bcrypt, JWT, paginate, qs(), AppError hierarchy
├── services/                  Business logic — all DB access lives here
│   ├── auth.service.ts        register, login, refresh, logout, getProfile
│   ├── document.service.ts    CRUD, search, publish workflow, view tracking
│   ├── user.service.ts        CRUD, password change, clearance management
│   ├── course.service.ts      CRUD, enroll, unenroll, progress tracking
│   ├── assessment.service.ts  Create, submit, auto-grade MCQ, manual grade
│   ├── fieldReport.service.ts Submit, review, publish field reports
│   ├── notification.service.ts Per-user notifications, broadcast to role
│   ├── dashboard.service.ts   Aggregated stats for dashboard
│   └── audit.service.ts       Append-only audit log
├── controllers/               HTTP layer — parse request, call service, respond
│   ├── auth.controller.ts
│   ├── document.controller.ts
│   ├── user.controller.ts
│   ├── course.controller.ts
│   └── misc.controller.ts     Assessments, field reports, notifications, dashboard
├── routes/index.ts            All routers with auth guards and validation
└── prisma/seed.ts             Database seed with realistic KMS data
```

---

## Database Schema

14 models across the full KMS domain:

- **User** — personnel with roles, clearance levels, and status
- **Document** — knowledge documents with classification, versioning, workflow states
- **Attachment** — files attached to documents
- **Course** — training programmes with status lifecycle
- **CourseModule** — ordered modules within a course
- **Enrollment** — user ↔ course relationship with progress tracking
- **Assessment** — quizzes/exams with questions stored as JSON
- **AssessmentSubmission** — submitted answers with auto-scoring
- **Grade** — instructor override grades with feedback
- **FieldReport** — operational field reports with review workflow
- **Notification** — per-user notifications with read state
- **AuditLog** — append-only activity log for all entities
- **RefreshToken** — persisted JWT refresh tokens

---

## Setup

### Prerequisites

- Node.js 22+
- PostgreSQL 15+ running locally or remote
- npm 10+

### Installation

```bash
# 1. Clone and install
npm install

# 2. Configure environment
cp .env.example .env
# Edit .env — set DATABASE_URL and JWT secrets

# 3. Generate Prisma client
npx prisma generate

# 4. Create database and apply schema
npx prisma db push

# 5. Seed with initial data
npm run db:seed

# 6. Start development server
npm run dev
```

The API will start at `http://localhost:3001`.

### Production build

```bash
npm run build        # compiles TypeScript to dist/
npm start            # runs dist/index.js
```

---

## Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `DATABASE_URL` | ✓ | PostgreSQL connection string |
| `JWT_SECRET` | ✓ | Access token secret (min 32 chars) |
| `JWT_EXPIRES_IN` | — | Access token TTL (default: `15m`) |
| `JWT_REFRESH_SECRET` | ✓ | Refresh token secret (min 32 chars) |
| `JWT_REFRESH_EXPIRES_IN` | — | Refresh token TTL (default: `7d`) |
| `PORT` | — | Server port (default: `3001`) |
| `NODE_ENV` | — | `development` or `production` |
| `CORS_ORIGIN` | — | Frontend origin (default: `http://localhost:5173`) |
| `BCRYPT_ROUNDS` | — | Password hashing rounds (default: `12`) |

---

## API Reference

All endpoints are prefixed with `/api/v1`. Protected routes require:
```
Authorization: Bearer <accessToken>
```

### Auth

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | `/auth/register` | No | Create account |
| POST | `/auth/login` | No | Login, receive tokens |
| POST | `/auth/refresh` | No | Refresh access token |
| POST | `/auth/logout` | Yes | Invalidate refresh token |
| GET | `/auth/me` | Yes | Get own profile |

**Login request:**
```json
{ "serviceNumber": "N-001032", "password": "MilKMS@2026!" }
```

**Login response:**
```json
{
  "success": true,
  "data": {
    "accessToken": "eyJ...",
    "refreshToken": "eyJ...",
    "user": { "id": "...", "name": "Harris, James", "role": "INSTRUCTOR" }
  }
}
```

### Documents

| Method | Path | Roles | Description |
|--------|------|-------|-------------|
| GET | `/documents` | Any | List + search (respects clearance) |
| GET | `/documents/stats` | Admin, KM, Commander | Aggregated stats |
| GET | `/documents/:id` | Any | Get single document |
| POST | `/documents` | Instructor, SME, KM, Admin | Create document |
| PATCH | `/documents/:id` | Author, KM, Admin | Update document |
| POST | `/documents/:id/submit-review` | Author | Submit for KM review |
| POST | `/documents/:id/publish` | KM, Admin | Approve and publish |
| POST | `/documents/:id/archive` | KM, Admin | Archive document |
| POST | `/documents/:id/download` | Any | Track download count |
| DELETE | `/documents/:id` | KM, Admin | Delete document |

**Query params for GET /documents:**
```
?search=urban&category=TACTICS&classification=UNCLASSIFIED&status=PUBLISHED
&sortBy=views&sortOrder=desc&page=1&limit=20
```

### Users

| Method | Path | Roles | Description |
|--------|------|-------|-------------|
| GET | `/users` | Admin, Commander, KM | List users |
| GET | `/users/stats` | Admin, Commander | User statistics |
| GET | `/users/audit-log` | Admin | Audit log |
| GET | `/users/:id` | Any | Get user profile |
| PATCH | `/users/:id` | Self / Admin | Update user |
| POST | `/users/change-password` | Self | Change password |
| DELETE | `/users/:id` | Admin | Delete user |

### Courses

| Method | Path | Roles | Description |
|--------|------|-------|-------------|
| GET | `/courses` | Any | List courses |
| GET | `/courses/my-enrollments` | Any | Own enrollments |
| GET | `/courses/:id` | Any | Course detail + modules |
| POST | `/courses` | Instructor, Admin | Create course |
| PATCH | `/courses/:id` | Instructor, KM, Admin | Update course |
| POST | `/courses/:id/publish` | KM, Admin | Activate course |
| POST | `/courses/:id/enroll` | Any | Enroll in course |
| DELETE | `/courses/:id/enroll` | Any | Unenroll |
| PATCH | `/courses/:id/progress` | Any | Update progress |
| DELETE | `/courses/:id` | Admin | Delete course |

### Assessments

| Method | Path | Roles | Description |
|--------|------|-------|-------------|
| POST | `/assessments` | Instructor, Admin | Create assessment |
| GET | `/assessments/:id` | Any | Get assessment (answers hidden for Trainee) |
| POST | `/assessments/:id/submit` | Trainee | Submit answers |
| GET | `/assessments/:id/submissions` | Instructor, Admin | List submissions |
| POST | `/assessments/submissions/:id/grade` | Instructor, Admin | Manual grade |

### Field Reports

| Method | Path | Roles | Description |
|--------|------|-------|-------------|
| GET | `/field-reports` | Any (Field: own only) | List reports |
| GET | `/field-reports/:id` | Any | Get report |
| POST | `/field-reports` | Field, Instructor, SME | Submit report |
| PATCH | `/field-reports/:id` | Author, KM, Admin | Update report |
| POST | `/field-reports/:id/publish` | KM, Admin | Publish report |
| DELETE | `/field-reports/:id` | Author, Admin | Delete report |

### Notifications

| Method | Path | Description |
|--------|------|-------------|
| GET | `/notifications?unread=true` | Get notifications |
| POST | `/notifications/mark-all` | Mark all as read |
| PATCH | `/notifications/:id/read` | Mark one as read |
| DELETE | `/notifications/:id` | Delete notification |

### Dashboard

| Method | Path | Roles | Description |
|--------|------|-------|-------------|
| GET | `/dashboard` | Admin, Commander, KM, Instructor | All stats |

---

## Seeded Users

After running `npm run db:seed`:

| Service No. | Name | Role | Password |
|-------------|------|------|----------|
| ADM-000 | System Administrator | ADMIN | MilKMS@2026! |
| N-000001 | LTC Mendez, Rafael | COMMANDER | MilKMS@2026! |
| N-000002 | MAJ Chen, Lena | KNOWLEDGE_MANAGER | MilKMS@2026! |
| N-001032 | MAJ Harris, James | INSTRUCTOR | MilKMS@2026! |
| N-001088 | CPT Rivera, Sofia | INSTRUCTOR | MilKMS@2026! |
| N-001502 | WO2 Nakamura, Yuki | SME | MilKMS@2026! |
| N-000872 | SGT Okafor, Emeka | TRAINEE | MilKMS@2026! |
| N-002001 | CPL Mensah, Kwame | FIELD_PERSONNEL | MilKMS@2026! |

---

## Connecting the Frontend

In `milkms-ts` (frontend), update `src/config/api.ts` or wherever API calls are made:

```typescript
const API_BASE = import.meta.env.VITE_API_URL ?? 'http://localhost:3001/api/v1';
```

Add to `milkms-ts/.env.local`:
```
VITE_API_URL=http://localhost:3001/api/v1
```

---

## Response Format

All responses follow a consistent envelope:

```typescript
// Success
{ "success": true, "data": <T>, "message"?: string }

// Error
{ "success": false, "error": string, "statusCode": number, "details"?: unknown }

// Paginated
{
  "success": true,
  "data": {
    "data": T[],
    "total": number,
    "page": number,
    "limit": number,
    "totalPages": number,
    "hasNext": boolean,
    "hasPrev": boolean
  }
}
```
