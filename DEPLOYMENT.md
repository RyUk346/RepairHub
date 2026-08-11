# Deploying RepairHub

Two Vercel projects, one per repository, sharing a Neon PostgreSQL database.

```
RyUk346/RepairHub_server  →  Vercel project "repairhub-api"  →  Neon Postgres
RyUk346/RepairHub         →  Vercel project "repairhub"
```

Because each repo holds a single project, Vercel needs **no Root Directory override** — it deploys from the repo root.

Budget about 20 minutes for the first run.

---

## 1. Create the PostgreSQL database

> **This is plain PostgreSQL.** Neon is a hosting company that runs stock Postgres — same engine, same SQL, same `provider = "postgresql"` in the schema. Nothing in this project's code is Neon-specific, and you can point it at any Postgres server (Supabase, Railway, AWS RDS, a VPS) by changing two environment variables.
>
> Vercel's own "Vercel Postgres" product no longer exists — it was handed over to Neon in December 2024, so Neon *is* the Postgres option on Vercel now.

Pick one of the two routes below.

### Route A — Neon directly (recommended)

1. Sign up at **[neon.tech](https://neon.tech)** (free tier, no card).
2. **Create project** → name it `repairhub`, pick the region closest to you, Postgres 16.
3. On the dashboard, open **Connection string** and copy **both** forms — you need each one:

| Which | Where to find it | Used for |
| --- | --- | --- |
| **Pooled** | "Connection string" with **Connection pooling** toggled **on**. Host contains `-pooler`. | `DATABASE_URL` — what the API uses at runtime |
| **Direct** | Same panel with pooling toggled **off**. No `-pooler` in the host. | `DIRECT_URL` — what `prisma migrate` uses |

They look like this:

```
# pooled
postgresql://user:pass@ep-cool-name-123456-pooler.eu-west-2.aws.neon.tech/neondb?sslmode=require

# direct
postgresql://user:pass@ep-cool-name-123456.eu-west-2.aws.neon.tech/neondb?sslmode=require
```

> **Why two?** Every serverless invocation is a fresh process. Without the pooler, a burst of traffic opens a connection per invocation and exhausts the database. But `prisma migrate` needs a real session, which the pooler can't give it — hence the direct URL alongside.

### Route B — Neon via the Vercel Marketplace

Slightly less clicking, and billing lands on one invoice. In your Vercel dashboard: **Storage → Create Database → Neon**, then connect it to your project.

It injects the connection strings for you, but **the names don't match what Prisma expects**:

| Vercel injects | This project needs |
| --- | --- |
| `DATABASE_URL` (pooled) | `DATABASE_URL` ✅ already correct |
| `DATABASE_URL_UNPOOLED` (direct) | `DIRECT_URL` ← **you must add this yourself** |

So after connecting, go to **Settings → Environment Variables**, copy the value of `DATABASE_URL_UNPOOLED`, and add it again under the name `DIRECT_URL`. Without it, `prisma migrate` fails.

You still need those two values locally for step 2 — copy them out of the Vercel dashboard.

### Match the function region to the database region

`server/vercel.json` pins the API to **`sin1`** (Singapore), because that's where the database in this setup lives:

```json
"regions": ["sin1"]
```

If you created your database somewhere else, change it — otherwise every Prisma query makes an intercontinental round trip, and a page doing several queries feels broken.

| Neon / database region | Vercel region code |
| --- | --- |
| `ap-southeast-1` Singapore | `sin1` |
| `eu-west-2` London | `lhr1` |
| `eu-central-1` Frankfurt | `fra1` |
| `us-east-1` Virginia | `iad1` |
| `us-west-2` Oregon | `pdx1` |

Vercel's default is `iad1` (Virginia). A single region is allowed on the free Hobby plan; multi-region needs Pro.

> `vercel.json` is strict JSON — no comments, no trailing commas. Vercel fails the build if it can't parse it.

### Using a different Postgres host

Any Postgres works. Set `DATABASE_URL` to the connection string and `DIRECT_URL` to the same value (only Neon and other poolers need them to differ). Managed hosts almost always require `?sslmode=require` on the end.

---

## 2. Create the schema and load demo data

Run this **from your machine**, pointed at Neon. Vercel never runs migrations for you.

In your **server** repo, edit `.env`:

```bash
DATABASE_URL="<your Neon POOLED url>"
DIRECT_URL="<your Neon DIRECT url>"
```

Then:

```bash
npm install                  # do this first if you haven't since cloning
npx prisma migrate deploy    # creates the tables on Neon
npm run seed                 # loads the demo data
```

`migrate deploy` applies the committed migration without prompting — the right command for a real database. Check it worked with `npx prisma studio`, which will now open against Neon.

> Put your local values back in `.env` afterwards if you still want to develop against local Postgres. Everything from here on uses Vercel's own environment variables, not this file.

---

## 3. Push to GitHub

Already done — both repos are live:

| Repo | Contains |
| --- | --- |
| [RyUk346/RepairHub_server](https://github.com/RyUk346/RepairHub_server) | Express API, Prisma schema, migrations |
| [RyUk346/RepairHub](https://github.com/RyUk346/RepairHub) | Next.js frontend |

Neither tracks a `.env`. If you ever want to re-check before pushing, this must print nothing:

```bash
git ls-files | findstr /R "\.env$"
```

---

## 4. Deploy the API

On [vercel.com](https://vercel.com) → **Add New → Project**.

Import **[RyUk346/RepairHub_server](https://github.com/RyUk346/RepairHub_server)**.

| Setting | Value |
| --- | --- |
| Project Name | `repairhub-api` |
| Root Directory | leave as `./` — the repo *is* the server |
| Framework Preset | Other |
| Build / Output / Install | leave empty |

Add these **Environment Variables** (Production, Preview and Development — tick all three):

| Name | Value |
| --- | --- |
| `DATABASE_URL` | your **pooled** URL (skip if Route B already set it) |
| `DIRECT_URL` | your **direct** URL |
| `JWT_ACCESS_SECRET` | a long random string — see below |
| `JWT_REFRESH_SECRET` | a **different** long random string |
| `JWT_ACCESS_EXPIRES_IN` | `7d` |
| `JWT_REFRESH_EXPIRES_IN` | `30d` |
| `BCRYPT_SALT_ROUNDS` | `12` |
| `NODE_ENV` | `production` |
| `CLIENT_URL` | `http://localhost:3000` for now — you'll correct this in step 6 |

Generate each secret with:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

Hit **Deploy**. When it finishes, open the URL — you should see:

```json
{ "success": true, "message": "RepairHub API is running", "data": { … } }
```

Note that URL, e.g. `https://repairhub-api.vercel.app`.

Try `https://repairhub-api.vercel.app/api/v1/services` — you should get your seeded services back.

---

## 5. Deploy the frontend

**Add New → Project** → import **[RyUk346/RepairHub](https://github.com/RyUk346/RepairHub)** this time.

| Setting | Value |
| --- | --- |
| Project Name | `repairhub` |
| Root Directory | leave as `./` |
| Framework Preset | Next.js (auto-detected) |

Environment variable:

| Name | Value |
| --- | --- |
| `NEXT_PUBLIC_API_URL` | `https://repairhub-api.vercel.app/api/v1` |

Mind the `/api/v1` on the end, and no trailing slash.

Deploy. You'll get something like `https://repairhub.vercel.app`.

---

## 6. Point CORS at the real frontend

The API is still only allowing `localhost`, so the deployed site can't call it.

Go to **repairhub-api → Settings → Environment Variables**, edit `CLIENT_URL`:

```
https://repairhub.vercel.app
```

No trailing slash. Multiple origins are allowed, comma-separated:

```
https://repairhub.vercel.app,https://repairhub-custom-domain.com
```

Then **Deployments → ⋯ → Redeploy**. Environment variable changes don't take effect until you redeploy.

Preview deployments (`*.vercel.app`) are matched by pattern, so branch deploys keep working without you listing each one.

---

## 7. Verify

| Check | Expected |
| --- | --- |
| Open the site | Homepage loads with categories, services and provider photos |
| Log in as `ayesha@example.com` / `Pass123!` | Lands on the dashboard |
| Open a service | Calendar renders, booked slots struck through |
| Make a booking | Appears under Dashboard → Bookings |
| Log in as `rahim@repairhub.com` | Sees the incoming job, can accept it |
| Browser console | No CORS errors |
| `GET /health` on the API | every check reads `ok` / `set`, and `NODE_ENV` is `production` |

If the homepage loads but shows no data, it's almost always CORS or a wrong `NEXT_PUBLIC_API_URL`. Open DevTools → Network and look at the failing request.

---

## Troubleshooting

**`Missing required environment variable: JWT_ACCESS_SECRET`**
The API is designed to refuse to boot rather than run with an insecure default. Add the variable and redeploy.

**CORS error in the browser console**
`CLIENT_URL` on the API doesn't match the site's origin exactly — check for a trailing slash or `http` vs `https`. Redeploy after fixing.

**`the URL must start with the protocol postgresql:// or postgres://`**
The value reached the function but isn't a valid connection string. Almost always the **quotes came along with it** — in a `.env` file you write `DATABASE_URL="postgresql://…"` and dotenv strips them, but pasting that same line into the Vercel dashboard stores the quotes as part of the value.

Open `https://your-api.vercel.app/health` — it tells you exactly which variable is malformed, without printing any values:

```json
{
  "checks": {
    "DATABASE_URL": "invalid — value is wrapped in quotes, remove them",
    "NODE_ENV": "MISSING (defaults to development)"
  }
}
```

In Vercel, the value should start with `postgresql://` and have no quotes, no spaces, no line breaks.

**`Can't reach database server`**
`DATABASE_URL` is wrong, or missing `?sslmode=require`. Neon needs SSL.

**`Too many connections`**
You've used the direct URL for `DATABASE_URL`. Runtime must use the **pooled** one.

**`The table 'public.users' does not exist`**
Step 2 didn't run, or ran against a different database. Re-run `npx prisma migrate deploy` with `DIRECT_URL` pointed at Neon.

**First request after idle is slow**
Serverless cold start plus Prisma's connection setup — a few seconds. Subsequent requests are fast. This is the trade-off of serverless; a long-running host like Render avoids it.

**Frontend build fails on fonts**
`next/font` fetches Inter and Sora at build time. Vercel's builders have internet access, so this works there — it's only an issue behind a restrictive firewall.

---

## Redeploying after changes

Each repo deploys independently — push to the one you changed:

```bash
git add -A
git commit -m "your message"
git push
```

Vercel rebuilds that project automatically. A frontend change never redeploys the API, and vice versa. Two things it does **not** do:

- **Schema changes.** Run `npx prisma migrate dev --name your_change` locally, commit the generated migration, then `npx prisma migrate deploy` against Neon.
- **Re-seeding.** `npm run seed` **wipes every table** before inserting. Never run it against a database with real data.

---

## What to hand in

| Item | Where |
| --- | --- |
| Live frontend | `https://repairhub.vercel.app` |
| Live API | `https://repairhub-api.vercel.app` |
| Frontend repo | https://github.com/RyUk346/RepairHub |
| Backend repo | https://github.com/RyUk346/RepairHub_server |
| API documentation | [RyUk346/RepairHub_server/README.md](https://github.com/RyUk346/RepairHub_server#readme) |

Add the two live URLs to the table at the top of the [README](README.md) before you submit.
