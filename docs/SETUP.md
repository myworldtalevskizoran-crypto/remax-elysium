# Setup, deployment and recovery

This is the Phase 1 foundation, not permission to launch commercially. Finish the phase gates in PROJECT_STATUS.md and TESTING.md before public indexing or switching the existing domain.

## Services and information needed

| Item | Needed for | Current state |
| --- | --- | --- |
| Supabase development project | Real PostgreSQL, Auth, Storage and integration tests | Account connected; no existing projects; organisation selection required before creating the project |
| Supabase production project | Operational environment isolated from testing | Not provisioned |
| Vercel account/project | Next.js hosting, HTTPS and production/preview variables | Connected; existing team authorisation required (403) |
| Verified agency email sender / email service | Enquiry notifications and later retries | Phase 3; no emails sent yet |
| Turnstile site and secret keys | Visitor intake spam protection | Phase 3 |
| Exact office street address, business email, business hours, social URLs | Accurate contact information and legal pages | Await owner-verified details; never invent |
| Approved legal/privacy documents and retention policy | Personal-data intake and non-essential analytics | Launch gate |
| Current available properties and original photos | Populate the collection | No properties seeded |

The Supabase integration is connected. Inspection returned one organisation, `Remax Elysium`, on the Free plan and no existing projects. Supabase requires the owner to confirm the organisation before project creation, because it determines project ownership and billing. No project has been created and no price has been quoted yet. Vercel is connected, but access to its current team returned 403 and requires authorisation of the existing connection for that team. No reconnection or source change is needed to fix that permission. Manual configuration below is also supported; do not post private keys in chat.

## 1. Install and configure locally

Requires Node.js 22+ (the implementation was built with Node.js 24). From the project directory:

```bash
npm ci
cp .env.example .env.local
```

In `.env.local`, set:

```dotenv
NEXT_PUBLIC_SITE_URL=http://localhost:3000
NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=YOUR_PUBLISHABLE_KEY
SUPABASE_SECRET_KEY=YOUR_SERVER_ONLY_SECRET_KEY
ALLOW_INDEXING=false
```

These are setup placeholders, not working credentials. The URL and publishable key come from the selected Supabase project's Connect/API Keys settings. Keep the secret key server-only and mark it as secret in hosting settings. Never use a secret/service-role key as the publishable key. Never commit `.env.local`, email keys or passwords.

Do not use `next export` or `output: 'export'`: authentication and SSR require the server runtime.

## 2. Create the development database

Use a new, empty Supabase development project. Choose the region and plan appropriate to the business and its data-handling requirements. Do not apply these initial create-table migrations blindly to an existing application database.

In the Supabase SQL Editor, run each whole file, in this order:

1. `supabase/migrations/20261128232719_foundation.sql`
2. `supabase/migrations/20261128232723_taxonomy.sql`
3. `supabase/migrations/20261128232729_search.sql`

Each file is transactional. A failed file should roll back its transaction; inspect the error rather than removing access controls to make it pass. Do not run a successfully applied migration again. Prefer Supabase CLI migration history for managed deployments:

```bash
npx supabase login
npx supabase link --project-ref YOUR_DEVELOPMENT_PROJECT_REF
npx supabase db push --remote --dry-run
npx supabase db push --remote
```

The project includes CLI-generated `supabase/config.jsonc` with public signup disabled, explicit API grants required and no seed data. CLI v3 defaults to local operations: `--remote` is essential for a hosted database. The CLI may ask for confirmation of the hosted change. Inspect `supabase --help` and `supabase db push --help` if your installed version differs. Use either CLI application or manual editor application consistently. If files were applied manually, reconcile remote migration history using Supabase CLI's documented migration repair procedure before later CLI pushes. Never reset a populated remote database.

Keep API-exposed schemas restricted; `private` must not be exposed. Buckets are private by migration. Storage public access must not be toggled on as a shortcut. Check Supabase's Database/Storage policy inspectors after application.

The taxonomy migration creates 85 official locality records grouped under 68 councils, 22 property types, 25 features and known company defaults. It does not create properties, users, client records or testimonials.

## 3. Disable signup and provision the owner

In Supabase Authentication settings, disable **Allow new users to sign up**. There is no public registration UI. Restrict redirect URLs to the actual development/preview/production hosts. Configure Auth Site URL when moving to production. Enable appropriate Supabase Auth rate limits and recovery-email configuration; MFA and recovery verification remain a later launch gate.

Temporarily add these **private** values to `.env.local`:

```dotenv
ADMIN_BOOTSTRAP_EMAIL=YOUR_BUSINESS_OWNER_EMAIL
ADMIN_BOOTSTRAP_PASSWORD=YOUR_UNIQUE_PASSWORD_OF_AT_LEAST_16_CHARACTERS
ADMIN_BOOTSTRAP_NAME=Zoran Talevski
```

Run:

```bash
npm run admin:bootstrap
```

The script refuses to replace an existing owner. It creates one confirmed Auth user and an active owner profile; it does not print the password. After success, remove `ADMIN_BOOTSTRAP_PASSWORD` from the file and store the password in your password manager. Do not put bootstrap variables on Vercel.

Start `npm run dev`, open `/admin/login` and sign in. The owner must see a protected summary with real database counts. A valid Auth user without an active owner/admin profile must not gain access. A disabled profile must lose access on the next protected request. Test sign-out. Do not treat the summary page as the complete property/CRM dashboard; those workflows are Phase 2/3 work.

## 4. Verify the connected foundation

```bash
npm run typecheck
npm test
npm run build
npm start
```

`/api/health` returns HTTP 200 with `status: ok` only when the configured public database query succeeds; it returns 503 for missing configuration or unavailable database. It does not expose credentials or database errors. `/robots.txt` blocks crawling until indexing is explicitly enabled.

Use disposable fixtures only in the development project for connected integration tests, clearly label them TEST, and remove them before any real launch. Unit-test fixtures live only in an in-memory isolated PostgreSQL process and are not production seed data. Test REST RLS, Auth session refresh, Storage signed URLs and CRUD against actual Supabase before approving Phase 2.

## 5. Vercel preview deployment

Import the source into your chosen Git repository and connect that repository to a new Vercel project. Select the Next.js framework and the project root. Use the lockfile and default `npm run build`; do not set a static output directory. If a Git repository is already externally synced, continue saving code there rather than duplicating it elsewhere.

Set variables separately for Preview and Production. Preview uses the development Supabase project and keeps `ALLOW_INDEXING=false`. Production uses the production Supabase project. Both require their correct public URL/key and server secret. `NEXT_PUBLIC_` variables are bundled at build time: rebuild after changing them. Never expose server credentials through a `NEXT_PUBLIC_` variable or a public settings row.

For Vercel preview URLs, set `NEXT_PUBLIC_SITE_URL` to the actual preview URL and retain noindex. Keep preview access restricted where available. New environments do not grant the public access to confidential records: RLS still applies. Production secure cookies require HTTPS. This project trusts Vercel's overwritten IP header for login rate limiting; another host needs an explicit trusted-proxy/IP adapter.

In this delivery, only the local preview has been run. No Vercel project, cloud database, live owner account or production domain change has been made.

## 6. Connect remax-elysium.com after launch gates

In Vercel Project Settings → Domains, add `remax-elysium.com` and the desired `www` alias. Vercel displays the records required for that particular project. At the DNS provider, use those exact record types, hosts and values; do not assume an old universal IP or CNAME. Preserve existing MX, SPF, DKIM, DMARC and unrelated records. Choose one canonical host and redirect the other.

After verification and TLS issuance, set `NEXT_PUBLIC_SITE_URL=https://remax-elysium.com`, update Supabase Auth Site URL and redirect allowlist, and redeploy. Verify no mixed content, correct canonicals, WhatsApp property URLs and secure session cookies. Then, only once all essential functions pass, enable `ALLOW_INDEXING=true`, verify `/robots.txt` and `/sitemap.xml`, and submit the sitemap in Search Console and Bing Webmaster Tools. Verification tokens belong in the final configurable SEO settings, not invented metadata.

Do not replace the current live website during foundation work. Domain cutover is Phase 5 after data and workflow verification.

## 7. Email, spam and analytics configuration (later phases)

RESEND_API_KEY, NOTIFICATION_FROM and NOTIFICATION_TO are reserved names; the notification pipeline is not implemented yet. Verify sender domain/DNS before enabling it. Email provider failures must leave the enquiry stored and queued for retry. TURNSTILE keys are reserved for the future public forms. No public form currently collects or pretends to save personal data.

GA4 is deliberately not loaded. Set no analytics identifiers into live script tags until cookie consent, withdrawal and policy text are implemented. Counting a WhatsApp click must never be described as a sent/delivered message. No unrequested marketing consent may be preselected.

## 8. Backups and recovery

Before launch, choose and verify a Supabase backup/PITR plan that meets an explicitly recorded recovery point and recovery time objective. Do not assume daily backups or PITR exist on the selected plan. Database backup availability depends on the plan and configuration. Supabase database backups do not include the actual objects stored through the Storage API; back up original photographs and private uploads separately.

Operational checklist:

1. Keep version-controlled migrations and an encrypted database backup off the production project.
2. Export original Storage objects, paths and media-to-property mappings to a private backup destination.
3. Back up environment configuration through the provider's secure secret-management process; do not include secrets in source archives.
4. Restore database backup to an isolated project; apply any required migrations in order.
5. Restore storage objects into the correct private buckets and verify object policies/media references.
6. Reconfigure secrets, Auth URLs and DNS only after verification. Rotate credentials affected by an incident.
7. Test anonymous/private access, login, search, original media, lead persistence and outbox before recovery cutover.
8. Record when the restore drill passed and the measured recovery time. A procedure without a successful restore drill is not verified recovery.

No remote backups, cron retention job or restore drill has been configured in Phase 1. Phase 5 must configure and test them. Retention must remove associated private Storage files and outbox entries as well as database rows; purge stale rate-limit counters on a scheduled cadence.

## References checked for this setup

- https://supabase.com/docs/guides/deployment/managing-environments
- https://supabase.com/docs/guides/auth/server-side/creating-a-client?framework=nextjs
- https://supabase.com/docs/guides/auth/general-configuration
- https://supabase.com/docs/guides/platform/backups
- https://vercel.com/docs/domains/add-a-domain

Provider dashboards can change. Follow the current project's displayed settings and records rather than inventing values.

### Office contact and enquiry delivery

Owners and admins can edit the office phone, WhatsApp, email, street address and Google Maps link at `/admin/settings`. New website submissions appear at `/admin/enquiries`. The contact form writes the lead and its email notification in the same database transaction. Duplicate submissions with the same form identifier reuse the existing record.

For delivery through an existing SMTP account, configure server-only `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD` and `SMTP_FROM` in the deployment environment. Use an approved sender on that account. Port 465 uses implicit TLS. Other ports require STARTTLS. The office email setting controls the recipient. Pending or failed mail can be retried from the enquiries page once the mail account and server database key are available.

For a preview that only handles public enquiry submissions, a branch-scoped `WEBSITE_ENQUIRY_TOKEN` can submit leads without a service-role key. Store only the SHA-256 digest of this random 32-byte hex token in the private setting `website_enquiry_token.sha256`. Admin login and email dispatch continue to use the server-only `SUPABASE_SECRET_KEY`.
