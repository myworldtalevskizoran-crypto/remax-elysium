# RE/MAX Elysium — The Art of Living

Premium real estate platform for Malta. **Phase 1 implementation; not a production-ready release.**

The permanent specification is [docs/MASTER_SPEC.md](docs/MASTER_SPEC.md). Read it before changing this project. [docs/PROJECT_STATUS.md](docs/PROJECT_STATUS.md) records implemented scope, tests, gaps and the next phase. Do not replace the backend with a static export or browser storage.

## Run

Requires Node.js 22+ and npm. Dependency versions are pinned in `package-lock.json`.

```bash
npm ci
cp .env.example .env.local
npm run dev
```

Open `http://localhost:3000`. Without Supabase configuration the UI explicitly shows an unconnected property collection and unavailable admin sign-in. No database is simulated. There are no live listings or client records in this delivery.

## Connect the backend

Follow [docs/SETUP.md](docs/SETUP.md) for Supabase, migrations, owner provisioning, Vercel, DNS and backup instructions. Public project URL / publishable key and a **server-only secret key** are needed. Never paste secret keys or passwords into source code or a conversation.

```bash
npm run typecheck
npm test
npm run build
npm start
```

The PostgreSQL test suite applies the actual migrations to isolated PGlite/PostgreSQL, with test adapters for Supabase-owned Auth and Storage tables. It verifies SQL and RLS policies. It does not replace live Supabase Auth, Storage, REST or deployed browser testing.

## Layout

| Path | Purpose |
| --- | --- |
| `src/app` | Next.js App Router, SSR pages, server actions, metadata and health endpoint |
| `src/components` | Responsive UI and search inputs |
| `src/lib/supabase` | Separate anonymous, cookie-session and server-secret clients |
| `supabase/migrations` | Relational schema, RLS, storage policies, official taxonomy and search view |
| `scripts/bootstrap-admin.mjs` | One-time owner provisioning; no public registration |
| `tests` | PostgreSQL/RLS and search/WhatsApp tests |
| `docs` | Permanent specification, architecture, design tokens, setup and delivery state |
| `public/brand/35850.png` | Byte-for-byte original owner-provided logo |

## Authentic assets

No property photographs or listings are seeded. The original agency logo is unchanged. The Malta hero photograph is Frank Vincentz's `Malta - Valletta (Sliema-Triq Ix-Xatt) 01 ies.jpg`, licensed CC BY-SA 3.0. Credits and transformation details appear at `/image-credits` and in [docs/ASSETS.md](docs/ASSETS.md). Do not apply the hero photograph's licence to the logo, property photography or the application as a whole.

## Continuation

Phase 2 builds the full administration workflows on this schema after a real Supabase development project is connected. Current public contact actions open WhatsApp or the telephone dialler. Dynamic enquiry forms, email delivery, CRM editing, media workflows and analytics are future deliverables, not simulated submissions.
