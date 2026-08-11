# RepairHub

A home service marketplace. Customers book vetted professionals — plumbers, electricians, cleaners, AC technicians — and track each job from request through to review. Providers publish services and manage their own job queue. Admins moderate categories, accounts and every booking.

| | |
| --- | --- |
| **Frontend** | Next.js 14 (App Router) · TypeScript · Tailwind CSS · Framer Motion · Lucide · react-day-picker |
| **Backend** | Express.js · TypeScript · Prisma ORM · PostgreSQL · JWT · bcryptjs |
| **Live site** | _add your deployed URL here_ |
| **Live API** | _add your deployed URL here_ |
| **Frontend repo** | [RyUk346/RepairHub](https://github.com/RyUk346/RepairHub) ← you are here |
| **Backend repo** | [RyUk346/RepairHub_server](https://github.com/RyUk346/RepairHub_server) |

> The API lives in a **separate repository**. Full endpoint documentation — request bodies, responses, status codes — is in that repo's [README](https://github.com/RyUk346/RepairHub_server#readme).

---

## Running it locally

You need Node 18+ and a PostgreSQL database (local, or a free one from [Neon](https://neon.tech)).

Clone both repositories side by side:

```bash
git clone https://github.com/RyUk346/RepairHub_server.git repairhub-server
git clone https://github.com/RyUk346/RepairHub.git repairhub-client
```

### 1. Backend — start this first

```bash
cd repairhub-server
npm install

# create the database (local Postgres)
psql -U postgres -c "CREATE DATABASE repairhub;"

# copy .env.example to .env and fill in your connection string
#   DATABASE_URL="postgresql://postgres:YOUR_PASSWORD@localhost:5432/repairhub?schema=public"
#   DIRECT_URL="   same value when running locally"
# JWT_ACCESS_SECRET and JWT_REFRESH_SECRET are required — the server won't boot without them.

npx prisma migrate deploy   # create the tables
npm run seed                # load demo data
npm run dev                 # → http://localhost:5000
```

### 2. Frontend

In a second terminal:

```bash
cd repairhub-client
npm install
npm run dev                 # → http://localhost:3000
```

Create `.env.local` from `.env.example` — it already points at `http://localhost:5000/api/v1`.

### Demo accounts

Every seeded account uses the password **`Pass123!`**

| Role | Email | What you can do |
| --- | --- | --- |
| Customer | `ayesha@example.com` | Browse, book, cancel, review |
| Provider | `rahim@repairhub.com` | Publish services, accept and complete jobs |
| Admin | `admin@repairhub.com` | Manage categories, users and all bookings |

---

## What's in the box

### Database — 6 models, 5 enums

`User` · `ProviderProfile` · `ServiceCategory` · `Service` · `BookingRequest` · `Review`

Every table has `isDeleted`, `created_at`, `updated_at` and an explicit `@@map()`. Deletes are soft across the board, foreign keys and filterable enums are indexed, and both 1-to-1 relations are enforced with `@unique`.

Enums: `UserRole` · `UserStatus` · `ServiceStatus` · `RequestStatus` · `UrgencyLevel`

### API — 7 modules, full CRUD on each

```
/api/v1/auth         register · login · refresh · me · change-password
/api/v1/users        list · read · update · soft delete
/api/v1/categories   create · list · read · update · soft delete
/api/v1/providers    directory · me · read · booked-slots · update · soft delete
/api/v1/services     create · browse · my-services · read · update · soft delete
/api/v1/bookings     create · list · my-bookings · read · update · status · soft delete
/api/v1/reviews      create · list · read · update · soft delete
```

Every list endpoint supports `page`, `limit`, `sortBy`, `sortOrder`, `searchTerm` and module-specific filters. Every response uses the same envelope:

```json
{ "success": true, "message": "Services retrieved successfully", "meta": {}, "data": [] }
```

Full endpoint reference — request bodies, responses, status codes — is in **[server/README.md](server/README.md)**.

### Business rules worth pointing at

These are the parts that are more than CRUD:

- **Booking state machine.** `PENDING → ACCEPTED → IN_PROGRESS → COMPLETED`, with `CANCELLED` and `REJECTED` as exits. Illegal transitions are rejected with `409`, so a completed job can never be reopened. Only the assigned provider can accept, start or complete; either party can cancel.
- **Slot conflicts.** A provider cannot be double-booked, on creation *or* on reschedule.
- **Review integrity.** One review per booking, only by the customer who owns it, only after the job is `COMPLETED`. Every create, edit and delete recalculates the provider's average rating inside the same transaction.
- **Ownership everywhere.** A provider can only edit their own services; a customer can only edit their own bookings and reviews; contact details are only returned to the account holder or an admin.
- **Draft services stay private.** Public browse returns `ACTIVE` listings only; the provider's own dashboard shows every status.

### Frontend — 17 routes

**Marketing**

| Route | What it does |
| --- | --- |
| `/` | Nine sections: animated hero with search, category grid, how-it-works, featured services, live stat counters, top providers, testimonials, provider CTA, FAQ teaser |
| `/about` | Story, values, animated milestone timeline, team |
| `/how-it-works` | Alternating customer journey, booking-status reference table, provider onboarding |
| `/contact` | Contact channels plus a client-validated form |
| `/faq` | Searchable, category-filtered accordion |

**Product**

| Route | What it does |
| --- | --- |
| `/services` | Photo cards, debounced search, category pills, price bands, sorting, pagination |
| `/services/[id]` | Full-bleed hero, rating distribution bars, booking panel with calendar and urgency picker |
| `/providers` | Directory with search, rating filter, verified toggle, four sort modes |
| `/providers/[id]` | Profile with animated stat counters, their services and reviews |
| `/login`, `/register` | Split-screen auth, password strength meter, one-click demo accounts |

**Dashboard** (role-aware — the sidebar and every action are filtered by role)

| Route | Who |
| --- | --- |
| `/dashboard` | Everyone — stat counters, quick actions, recent bookings |
| `/dashboard/bookings` | Everyone — status transitions and the review modal |
| `/dashboard/services` | Provider — CRUD on their own listings |
| `/dashboard/categories`, `/dashboard/users` | Admin — CRUD and account moderation |
| `/dashboard/profile` | Everyone — edit profile, change password |

Plus custom `not-found`, `loading` and `error` boundaries.

### Design and motion

A small design system in `globals.css` and `tailwind.config.ts`: a brand and ink palette, `.btn-*` / `.card` / `.input` / `.badge` component classes, and shared `soft`/`lift`/`glow` shadows.

Motion is centralised in `components/motion/index.tsx` — `Reveal`, `Stagger`, `Counter` and `HoverLift` all share one easing curve, so animations feel like one system rather than a pile of one-offs. Scroll reveals fire once. `prefers-reduced-motion` is respected globally.

Category icons map from the `icon` field stored in the database to Lucide components, with keyword fallbacks so a newly created category still renders sensibly.

### Booking date picker

The booking panel uses a calendar (`react-day-picker`) plus a time-slot grid rather than a raw `datetime-local` input.

- Three tap-to-pick shortcuts — Today, Tomorrow, and the day after — so the common case never opens the calendar.
- Times are offered as fixed hourly slots grouped into Morning, Afternoon and Evening.
- Anything sooner than an hour from now is filtered out, past days are struck through and disabled, and bookings are capped at 60 days ahead.
- The panel and confirmation bar animate open, and the submit button stays disabled until a slot is chosen.

**Slots the provider already holds are unpickable.** The page loads them from `GET /providers/:id/booked-slots` and renders those chips greyed, struck through and `disabled`, with an "Already booked" tooltip on hover (plus a `title` attribute so keyboard and touch users get it too). Days where every remaining slot is taken are struck through in the calendar and labelled *Fully booked* in the shortcut strip. The header counts what is left — "10 of 13 free".

The endpoint returns timestamps only, so it is safe to serve publicly, and it counts only `PENDING`, `ACCEPTED` and `IN_PROGRESS` bookings — cancelling a job frees its slot again.

A selection can also go stale: another customer books your slot while you are filling in the address. The picker guards that in two places — a `useEffect` clears the selection and explains why, and the same check is derived during render so the markup never shows a booked time as confirmed even before hydration. The booked list is refetched after your own booking succeeds. The server-side conflict check remains the real authority; this just stops the customer reaching it.

Every calendar class name is supplied through DayPicker's `classNames` prop, which shallow-merges over the library defaults — so the calendar is styled with the same Tailwind tokens as the rest of the app rather than fighting vendor CSS.

### Profile photos

Providers and customers each have a real photo, stored on `User.avatarUrl` and seeded for every demo account. Any signed-in user can change theirs from `/dashboard/profile` — paste an image URL, pick one of the eight presets, or clear it entirely.

A single `<Avatar>` component renders every profile photo in the app. Because `avatarUrl` is a URL the user supplied, it can 404 or be unreachable offline — so `Avatar` catches the load error and swaps to a generated initials avatar rather than leaving a broken image on the page. The backend validates the URL shape and length before storing it, and an empty string clears the photo back to initials.

---

## Project layout

Two repositories.

**Frontend** — [`RepairHub`](https://github.com/RyUk346/RepairHub) (this one)

```
src/
├── app/         17 routes + not-found / loading / error
├── components/
│   ├── home/    the nine homepage sections
│   ├── layout/  Navbar · Footer · PageShell
│   ├── motion/  Reveal · Stagger · Counter · HoverLift
│   ├── ui.tsx   Alert · Modal · Pagination · Stars · skeletons
│   └── ServiceCard · Avatar · Accordion · DateTimePicker
├── context/     AuthContext
└── lib/         api client · types · formatters · icons · images · faq
```

**Backend** — [`RepairHub_server`](https://github.com/RyUk346/RepairHub_server)

```
├── prisma/      schema.prisma · seed.ts · migrations
├── api/         index.ts — Vercel serverless entry
└── src/
    ├── routes/      module router
    ├── services/    auth · user · category · provider · service · booking · review
    ├── middlewares/ auth guard · error handler · 404
    └── lib/         prisma · config · jwt · validation · pagination · helpers
```

Each API module is split **route → controller → service**: routes declare paths and role guards, controllers handle HTTP only, services hold the business rules and every Prisma call.

## Deployment

Both projects deploy to Vercel from their own repository, sharing one Neon PostgreSQL database. Step-by-step instructions are in **[DEPLOYMENT.md](DEPLOYMENT.md)**.

The database is plain PostgreSQL — `provider = "postgresql"`, no vendor-specific extensions — so any Postgres host works by changing `DATABASE_URL` and `DIRECT_URL`.
