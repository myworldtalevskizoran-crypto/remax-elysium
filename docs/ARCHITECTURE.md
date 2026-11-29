# Architecture decisions — 29 November 2026

Status: accepted for Phase 1. The master specification governs all future phases.

## Stack and boundaries

Next.js 16.4.6 App Router, React, TypeScript, Tailwind CSS 4, Supabase PostgreSQL/Auth/Storage. Vercel is the target deployment platform. The website is not a static export. No RE/MAX feed is required. No browser storage is used as a database.

The platform is built as a modular monolith. Public SSR reads use a publishable-key client with anonymous RLS. Administrative SSR and actions use cookie-bound sessions and independently verify `auth.getUser()` plus an active staff profile. Server-only operations use the secret client only for narrowly defined ingestion/provisioning/rate-limiting work. `server-only` guards prevent client import. No secret appears in the browser bundle.

```mermaid
flowchart TD
  V["Visitor"] --> P["Public SSR pages"]
  A["Business owner"] --> G["Verified admin session"]
  P --> R["PostgreSQL with RLS"]
  G --> R
  P --> S["Authorised media URLs"]
  G --> S
  R --> C["Public property records"]
  R --> D["Restricted client and owner records"]
```

Anonymous API clients can read only published, non-archived property rows. The active search query additionally requires `status=available`. Reserved, under-offer, sold, rented and temporarily unavailable property pages can remain available with their correct status; they never appear in active results. Archived/draft records are not publicly readable. Slug changes record previous URLs against stable IDs.

## Relational model

| Area | Tables | Rule |
| --- | --- | --- |
| Team | profiles | References Auth users; active role required; one initial owner; role changes owner-only |
| Catalog | properties, locations, property_types, features, property_features | UUID identities; unique slugs/reference; EUR; m²; indexed search |
| Confidential property data | property_private | Physically separate landlord contact, address and internal notes |
| Media | property_photos, property_documents | Original files only; alt text; sort order; one main image; public floor-plan flag |
| Redirects | property_redirects | Previous path → stable property ID |
| CRM | enquiries, client_requirements, requirement_locations, requirement_types, requirement_features | Contact details, budgets, consent evidence, follow-up/status and retention |
| Owners | owner_submissions, enquiry_attachments | Owner intake independent of public catalog; uploads private |
| Website | website_settings, private_settings, content_pages | Public configuration separated from private configuration; publish review constraint |
| Operations | activity_logs, property_daily_metrics, notification_outbox | Audit metadata only, aggregate counts, reliable email delivery queue |
| Abuse prevention | private.rate_limits | Atomic PostgreSQL counters; HMAC keys rather than raw IPs |

See migrations for exact columns and constraints. Public `property_search` is a security-invoker view; it inherits underlying table RLS. It aggregates features for AND matching with PostgreSQL array containment. All public tables enable RLS. Anonymous mutation grants are absent. Agent role is intentionally denied management until scoped agent policies are designed and tested in a later expansion.

## Media and privacy

Storage buckets are private: property-photos, floor-plans, owner-uploads, brand-assets. A published media record authorises reads; unreferenced originals and owner uploads remain inaccessible to visitors. Issued signed URLs have a one-hour lifetime; already-issued URLs may remain valid until expiration after unpublishing. No exact address is automatically copied into public map coordinates. Admin must explicitly select hidden/approximate/exact and provide corresponding public coordinates.

Phase 2 must validate magic bytes, dimensions, MIME, file size and ownership on the server, strip unnecessary image metadata, generate delivery variants without altering the depicted room and use an original-preserving pipeline. Do not ship upload controls before these controls are implemented. PDF floor plans require scanning/validation before public delivery.

## Search

GET parameters: transaction, repeated location/type/feature, minPrice, maxPrice, bedrooms, bathrooms, minArea, maxArea, condition, furnishing, availableBy, reference, collection, sort, view, page. Price/area bounds are validated server-side. PostgREST filter methods receive validated values, never concatenated SQL or visitor-provided filter expressions. OR across selected localities/types; AND across selected features. Availability date means `available_from <= requested date`; unknown dates do not match. Bedrooms/bathrooms mean minimum counts. Stable secondary sorting prevents pagination drift for equal values.

Official locality data contains 85 locality entries, grouped under all 68 local councils, with original Maltese names and ASCII-safe, unique search slugs. Common marketing names have aliases (e.g. St Julian’s / San Ġiljan). Source: https://address.gov.mt/localities/ . Additional marketed neighbourhoods may be added in Phase 2 without deleting official entries.

The current UI imports the baseline taxonomy. Phase 2 will switch it to validated database-managed taxonomy and public website settings. Do not remove the baseline data/migration or lose Maltese characters.

## Authentication

No registration page, signup action or automatic profile creation exists. `bootstrap-admin.mjs` creates the initial Auth user and owner profile with the server secret. Disable public signup in Supabase itself. A unique owner index prevents two initial owners. Cookie sessions use HttpOnly, SameSite=Lax and Secure in production. The proxy refreshes admin sessions; it is not the authorisation boundary. Every protected SSR route/server action must call `requireAdmin()`.

Sign-in consumes persistent database rate limits. On Vercel only the platform-overwritten IP header is trusted. Non-Vercel deployments deliberately share a conservative bucket until a trusted-IP adapter is implemented. Missing limiter credentials fail closed. Do not change this to in-memory limits for production. Supabase Auth rate limits remain an independent additional layer. MFA/session timeout hardening and account recovery are launch gates.

## Leads and notifications — planned

Phase 3 implements public server-side intake with validation, honeypot, Turnstile, atomic rate limits and transactional insertion of enquiry + requirements + notification outbox. Visitors do not need accounts. An enquiry is acknowledged only after database commit. Email failure does not discard a stored lead; outbox retries are idempotent. Notification subjects/bodies must escape visitor input and exclude unnecessary confidential fields. No public direct insert policy will be added to `enquiries`.

CSV export must quote fields and prevent spreadsheet-formula injection, and enforce admin access. Deletion cascades through client requirements/attachments/outbox, removes associated private files and records a non-PII audit event. Retention is configurable and requires an actual scheduled purge/verification process before launch.

## SEO and AI discovery

SSR HTML, permanent property paths, metadata, canonicals, safe JSON-LD, sitemap, robots and supplementary llms.txt are present as a foundation. Filter pages use noindex; the unfinished deployment blocks all crawling. Dedicated editorial locality pages must contain reviewed, useful content before indexing. No automatic thin pages or legal/financial guides are published.

RealEstateAgent/Organization identity must remain consistent. Listing markup uses RealEstateListing, Offer, appropriate residential types and BreadcrumbList. Inactive listings do not carry an active Offer. Additional images, rent price specifications, schema validation and social preview customisation remain Phase 4 work.

Search crawler policy and training policy are independent. Initial configuration allows AI search and disallows training once indexing is explicitly enabled; it does not guarantee indexing or recommendations. Robots.txt is advisory and does not replace server-side security. OpenAI's bot definitions: https://developers.openai.com/api/docs/bots .

## Deployment and future growth

Separate Supabase development and production projects; separate Vercel preview and production variables. Migrations are append-only once applied. No service secret is stored in website settings, a manifest or the source archive. Vercel deployment must retain Node.js server support. The current native Sites host expects a Worker entrypoint or a static export, so this project preserves the explicitly requested Next.js/Vercel architecture rather than changing frameworks to fit a preview host.

Assignment foreign keys and roles prepare multiple agents. External source identifiers live in private property data. Future multilingual content, saved searches, client accounts, matching/alerts, commissions and feed ingestion should be added through migrations and service modules. They are not enabled in the initial release.

Primary implementation references checked: https://nextjs.org/docs/app/getting-started/installation , https://supabase.com/docs/guides/auth/server-side/creating-a-client?framework=nextjs , https://supabase.com/docs/guides/database/postgres/row-level-security .
