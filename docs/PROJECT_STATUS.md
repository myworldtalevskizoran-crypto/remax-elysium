## Public listing bandwidth (22 December 2026)

Search selects only card fields. Fixed homepage collections revalidate after 60 seconds. Cards and galleries share stable image URLs. On a cache miss the anonymous database client verifies publication and photo membership before fetching the original with a short-lived internal signature. Successful images can persist for five minutes in browsers and thirty minutes on the CDN after changes. Private buckets, uploads and original files are unchanged. Local typecheck, production build and 38 tests passed. Check actual egress over a full billing period.

## Website → Elysium Lead System (21 December 2026)

The production contact server atomically queues a private, immutable delivery payload with the existing enquiry. Linked sale/rental listings and explicit enquiry purposes determine routing; unclear enquiries remain for qualification. The existing email outbox is unchanged. The separate admin delivery status and retry action distinguish CRM storage from Lead System receipt. Source-specific authentication, UUID idempotency and bounded retry leases prevent duplicates. A daily authenticated retry and opportunistic retry on new enquiries cover transient failures without requiring a plan upgrade. No historical or preview enquiries are automatically forwarded. Direct telephone, email and WhatsApp conversations are not captured by contact-form integration.

Supabase project dheyhtcacrpusppkqolq: migration 20261221193857 (website_lead_delivery) applied. Rollback-only synthetic rent intake and repeated submission checked; no live data or WhatsApp messages generated. Production activation requires the private `LEAD_SYSTEM_SOURCE_TOKEN` configured on Vercel and the daily retry requires `CRON_SECRET`. Deployment and live delivery verification are separate acceptance checks.

# Project status — 30 November 2026

## Public navigation, editorial shelves and real analytics

Importer release 70dcaecc21a2d4568dfeea6224601ce2c276c275 is READY at https://remax-elysium-4rw01qr9i-myworldtalevskizoran-3135.vercel.app . Public customer registration, hearts and favourites have been removed. Admin authentication is independent. Repetitive location/intent boxes are replaced with editorial photography. Ten configurable property shelves include actual view counts and observed price reductions. A reduction appears only after an actual database price change; no historical prices were invented. Empty shelves stay hidden. Analytics exclude recognised bots/staff, GPC/DNT requests and repeated same-day events. Telephone and WhatsApp are counted separately. The price_history migration was applied; no existing property prices were modified. Thirty tests pass, including reduction eligibility, unique view counts, anonymous restrictions and the publication and CRM suites. TypeScript, lint (zero errors) and the Next.js build passed. Pending: full sourced content, editorial CMS, detailed location guides and browser verification of this release.

## Faster single-property import and progressive review

Verified starting commit 70dc5b15743f6cc2ce2c0bd4099d008d5d247ace, Vercel READY at https://remax-elysium-e0s4f6f3k-myworldtalevskizoran-3135.vercel.app. The branch alias continues to follow preview/mobile-branding.

Hosted worker version 2 is active with JWT and the existing private worker token. The queue now wakes after commit, falls back to the existing 30-second cron, persists each ordered batch, pipelines two original images, and reuses source-versioned photos on sync. Private progress shows details and signed previews before the publishing editor opens. A deferred database check rejects a published imported gallery with all source photos deselected. Migrations import_progress and audience_metrics applied on the existing project. No live property was created, edited or deleted by the benchmark.

| Live reference | Source photos | Historical queue-to-finish | New details ready | New cold benchmark complete |
| --- | ---: | ---: | ---: | ---: |
| 240231027-171 | 14 | 158.6 s | 2.65 s | 9.24 s |
| 240041071-86 | 1 | 23.9 s | 0.94 s | 1.59 s |

For 14 originals, the current run measured 304 ms reading the HTML, 21 ms parsing including 1 ms of image discovery, 4,679 ms combined image downloads, 5 ms inspection and hashing, 2,747 ms combined uploads and 637 ms of measured job checkpoints. For one original the same counters were 338, 21, 1, 128, 1, 187 and 100 ms. Parallel operation times overlap. An unchanged-gallery sync benchmark read all 14 versioned assets from the stored gallery index; zero photo downloads and uploads, 2.07 s total. Benchmarks used live source and real private Storage, cleaned up their own files and skipped the final catalogue transaction. Historical jobs include the catalogue commit; the old worker did not measure individual stages. Results are individual observations, not guaranteed latency.

29 isolated tests passed, including the property lifecycle, RLS and CRM without SMTP. TypeScript and the production build passed; ESLint returned zero errors. Pending: updated public header/editorial shelves, source-linked knowledge centre with CMS, reduced prices, mobile/desktop acceptance and authenticated Preview-only publication isolation. Production and Preview share a database.

## Optimisation release

Baseline and recovery branch: `checkpoint/before-homepage-20261130` at `080bfd5`. Preview branch: `preview/mobile-branding`. The property editor now defaults unknown/draft availability to Available in the form. Saving privately does not verify availability. Publishing explicitly confirms it. Titles and unique reference-based slugs are generated when blank. Existing listing data was not backfilled.


## Homepage, catalogue and qualified enquiries

Preview baseline e2902c12 (Vercel READY, deployment dpl_BLXZNRCtKXJsBVnmVZHA92jGjUmD). Added a compact sticky header, transparent original logo on light site surfaces, four search modes over the Valletta hero, reference search, map search using public coordinates only, eight configurable property shelves, real commercial filters and editor fields, guest favourites/recent history, customer auth entry, a careers enquiry and five source-linked guides. Website settings now include editable company identity. Qualified leads require an international telephone number and store the enquiry purpose, budget, preferences and consent. Owner enquiries also create owner submission records. SMTP remains optional.

Commercial catalogue and qualified intake migrations applied to existing Supabase. Read-only counts after migration: four imports, four public available listings, seventeen commercial types. No real listing or customer record was edited for testing. TypeScript and Next production build passed. Lint returned zero errors and three original-photo warnings. All 29 tests passed, including the isolated publication lifecycle, anonymous RLS and CRM valuation capture without SMTP. Local Chromium at 320 and 390 px measured the search button bottom at 469 px, transparent image background and no horizontal overflow.

Pending acceptance includes authenticated end-to-end Preview publication with isolated data, customer account/favourites sync, metrics and dashboards, full content CMS, remaining guides, calculators and performance measurements. Stable preview: https://remax-elysium-git-preview-mobi-0adca8-myworldtalevskizoran-3135.vercel.app . Production and Preview currently share their database.

## Publication workflow correction

The original checkbox sent a draft status and no availability confirmation to `save_catalog_property`. The hosted database reproduced the rejection ("Confirm availability"). The public catalogue correctly required published and available records. The manual editor and importer review now share explicit save, publish and unpublish actions. Publishing confirms availability and converts a draft to available in the same database transaction. Saving an edit preserves public visibility and the previous verification date unless availability changes. Deletion requires the exact reference, checks for concurrent edits and active imports, and retains CRM enquiries and private original storage objects.

The additive publication migration was applied to the existing Supabase project. In a rollback-only hosted test with reference 240011172-1560, the anonymous role saw one available listing with 30 photos after publication and after a subsequent review edit. No public test record was committed. All 26 automated tests, TypeScript and the Next.js build passed. The isolated lifecycle regression covers publication, editing, removal from public search, republication, deletion confirmation, role restrictions and CRM retention.

Both public and administration routes render the original 1920 × 875 logo with an explicit white backing on the image and its link. The supplied PNG and the tracked asset have identical SHA-256 hashes. Mobile administration now uses a collapsible navigation menu. The official phone, WhatsApp, office email, street address and map are persisted under the existing editable office contact setting. The production version reads a different legacy key.

Chromium checks passed on the home, login and contact pages at 320, 390, 820 and 1440 CSS pixels. There was no document overflow. Header and footer logos loaded on white, phone and WhatsApp links used their respective numbers, and the mobile search form started within 365 CSS pixels of the top. The public and admin branch entry points are the Vercel branch alias root and /admin. Vercel team sign-in may be required before application sign-in.

A Chromium browser submitted 240011172-1602 using Single Property Import. The actual worker fetched the live RE/MAX Malta listing and all 19 originals. The acceptance stack used the built Next.js application, PostgreSQL with project migrations and PostgREST, and disposable local Auth and file-storage adapters. The review showed €1,100/month, 2 bedrooms, 2 bathrooms and the exact source description. Save as Draft, Publish Property from the catalog editor, anonymous filtered search and public property detail all passed. All 19 originals loaded in source order. Editing the published listing kept it public. Unpublish returned HTTP 404, republish restored HTTP 200, and confirmed deletion returned HTTP 404. The mobile admin menu worked and the review page fit at 320, 390, 820 and 1440 pixels.

Import history retains completed jobs after deletion and suppresses stale review links. The source row is locked during sync enqueueing to prevent deleted listings from being recreated by concurrent scheduling. The isolated browser also verified bulk entry with both reference and URL, per-job cancellation and retry. All 27 automated tests, TypeScript validation and the release build passed. Automatic scheduling was tested in isolation and remains off in the shared project. SMTP remains deferred. No real listing was published or deleted during acceptance.

**Owner review:** Open the stable Preview branch at `https://remax-elysium-git-preview-mobi-0adca8-myworldtalevskizoran-3135.vercel.app/admin`. Review drafts under Property Importer → Imported Properties. The Preview uses the existing shared catalog. Publishing a real listing there makes it eligible for the production catalog as well. Source availability estimates still require office confirmation. Production release and custom-domain changes require separate approval.

## Current Preview milestone

The existing project uses GitHub branch `preview/mobile-branding`, Supabase project `dheyhtcacrpusppkqolq` and the existing Vercel Preview environment. Historical phase notes below describe earlier checkpoints.

The protected administration sidebar includes Single Property Import, Bulk Property Import, Imported Properties, Synchronisation, Import History and Import Settings. Input accepts a reference or RE/MAX Malta property URL. The worker fills drafts in the existing catalog. Review information and original images, select the assigned agent, confirm availability and publish from the review screen. Manual and imported listings use the same catalog, CRM and original-media bucket. Unpublished drafts are private. The editor supports featured photo selection, ordering, removal and validated uploads. Publication and edited-field protection are checked by the database.

The live worker completed all three supplied references unattended. Full descriptions and prices matched their source snapshots. The gallery paths, featured image and stored order were verified against private storage.

| Reference | Rent (EUR/month) | Beds / baths | Original photos stored | Source description |
| --- | ---: | --- | ---: | ---: |
| 240011172-1560 | 3900 | 3 / 3 | 30 | 432 characters |
| 240011172-1602 | 1100 | 2 / 2 | 19 | 544 characters |
| 240291068-3242 | 8500 | 4 / 4 | 23 distinct originals from 25 URLs | 1323 characters |

The first listing supplied 160 m² internal and 20 m² external. The other two supplied no confirmed area. None supplied confirmed availability. All three remain unpublished. The existing conditional scheduler processes queued jobs while the browser is closed. Automatic listing synchronisation is opt-in in Import Settings. SMTP remains postponed. CRM capture and agent assignment do not require email delivery.

Owner sign-in with the Preview credential was tested against Supabase Auth. The signed-in owner read all three drafts, matched their prices and descriptions, requested private previews of every stored photograph, and loaded the agent selector and importer statistics. Single import opens the review screen when the background job completes.

Local verification includes 25 tests, TypeScript and a Next.js build. Publication, permissions, duplicate handling and CRM behaviour were tested against an isolated database. The editor migration was also applied to the existing database. The office owner account was provisioned through Supabase Auth on a trusted Preview build. Its confirmed email, active owner role and mandatory first password change were verified against the existing database. The initial credential is handed over through the branch-specific Vercel environment.

Release: `0.1.0`, Phase 1 foundation. **Not production-ready.** The original master specification remains unchanged. No requirements are dropped by this phase delivery.

## Historical Phase 1 baseline

Architecture, design system and foundational implementation are complete locally. Cloud verification of Phase 1 is pending creation of the Supabase project and secure environment configuration. Do not start treating the current admin summary or public catalog as a complete commercial platform.

Supabase account connection has been confirmed. Read-only discovery returned **no projects** and one organisation, **Remax Elysium**, on the **Free** plan. The organisation must be explicitly selected by the owner before project creation. No project, branch, cloud tables, migration history, administrator account or billing commitment was created. No creation cost has been quoted. Vercel is connected, but the API returned 403 because the existing team grant is missing. A team authorisation link was requested; no project/deployment was changed. No change was made to remax-elysium.com.

## Phases and exit criteria

| Phase | Deliverable | Exit criterion | State |
| --- | --- | --- | --- |
| 1 | Architecture, permanent spec, design system, relational schema/RLS, SSR/search and authentication foundation | Local tests/build + connected schema/Auth/Storage verification | Local implementation verified; connected verification blocked on project creation |
| 2 | Full admin property/media/website management | Owner can create, preview, publish, edit, duplicate, reorder photos, archive and configure the site; permissions tested | Pending |
| 3 | Complete public listing experience, four intake forms, email queue and CRM | Real submissions persist, notify, match, export, follow up and delete; no simulated success | Pending |
| 4 | Complete page set, reviewed guides/location content, SEO/GEO, consent and analytics | Valid schema/crawl policies, approved legal content, consent controls and correct click measurement | Pending |
| 5 | Operational QA, performance, backup/restore, production deployment and domain | End-to-end acceptance, mobile/accessibility/performance/security checks, restore drill, verified production cutover | Pending |

## Implemented in Phase 1

- Exact original `35850.png` logo, no image edits. Real licensed Valletta panorama, responsive WebP variants and visible credits.
- White/neutral editorial UI, defined typography/colour/spacing tokens, responsive CSS, focus states, reduced-motion support and minimalist navigation.
- SSR home, property search, locations, about, contact and photography credits. Contact actions are actual WhatsApp/tel links; no forms pretend to submit.
- Validated search query contract: multiple localities/types/features, price/area bounds, minimum bed/bath counts, date, condition, furnishing, reference, collection, sorts, grid/list and pagination. Feature matching is AND; location/type matching is OR.
- Real Supabase query integration, explicit unconfigured/error states, shareable URLs, removable chips, clear filters, autocomplete and advanced fields. Result counts are database counts after submit; live-as-you-type counts remain pending.
- Basic server-rendered property routes, signed original media links, public attributes, status/verification date, metadata, JSON-LD and WhatsApp enquiry. These routes have not been exercised against actual cloud listings.
- Full foundational relational schema, indexes, private data separation, RLS, private media buckets, one-owner role model, audit triggers, old-URL history and notification/retention structures.
- Official taxonomy: 85 locality records under all 68 councils, 22 property types, 25 requested features.
- Cookie-session integration, admin session refresh, per-request Auth/profile verification, protected admin summary, sign-in/sign-out actions, persistent login rate limit and owner provisioning script. No live owner exists yet.
- Foundation metadata/robots/sitemap/llms.txt. Crawling is blocked by default. No analytics or non-essential tracking is loaded.
- Environment example, setup/domain/backup instructions, project instructions and complete editable source.

## Validation already performed

- `npm run typecheck`: passed.
- `npm run build`: passed with actual Next.js SSR routes.
- `npm test`: 20 tests passed, including real PostgreSQL SQL/RLS execution in PGlite.
- `npm audit --omit=dev --audit-level=high`: zero reported vulnerabilities at verification time.
- Desktop browser: homepage and original assets render; Gżira autocomplete/selection, search navigation, query chip removal, advanced filters and invalid budget validation work. Empty query parameters are normalised away.
- Logo bytes checked against the retrieved original. No property seeds, fake reviews or simulated lead submission endpoints exist.

PGlite uses small test-only adapters for Supabase-owned Auth/Storage schemas. Passing it is not evidence that Supabase Auth, Storage APIs, PostgREST, email or Vercel work. No Lighthouse score is claimed. Mobile browser/device testing is pending; responsive CSS alone does not complete mobile QA. Local shell HTTP access to the preview daemon was unavailable; browser inspection was used instead.

## Remaining requirements and gates

| Master-spec area | Remaining implementation / verification |
| --- | --- |
| Branding / homepage | Admin-editable company/address/hours/socials/logo/hero and every homepage section; independent latest-sale/rent/luxury/investment sections |
| Search | Database-managed taxonomy UI, live counts, mobile drawer/sticky behaviour, editorial locality routes; optional map view decision |
| Cards | Favourite persistence, new-listing badge logic, selected feature display, explicit view button, click analytics |
| Listing pages | Fullscreen/swipe gallery, optimised property image variants, plans, video/tour, configurable map, similar properties, sharing, favourites, property enquiry/viewing forms and dedicated sticky viewing button |
| WhatsApp | Admin message templates, click tracking and consent-aware measurement; never delivery/send claims |
| Lead intake | Four complete dynamic forms, server validation, spam/Turnstile, secure optional uploads, privacy notices, durable transactional submission and real confirmations |
| Admin catalog | All create/edit/duplicate/delete/archive/draft/publish/preview workflows, media ordering/main photo, floor plans, availability verification and private notes |
| CRM | All statuses, notes/follow-up/source, search/filter, CSV with formula-injection protection, deletion, matching suggestions and email delivery/retries |
| Website settings | Public/private settings UI, legal/page editor, homepage section order, analytics/email/SEO configuration without source edits |
| SEO / GEO | Editorial locality/collection pages, complete unique metadata/social-image controls, Organization graph, structured data validation, FAQs/guides with fact checking, verification tokens, rental Offer detail and robust retired-listing policies |
| Page set | Dedicated sale/rent/collection and owner/request pages, Property Guides, approved Privacy/Cookie/Terms pages |
| Security / GDPR | Actual Auth/Storage/REST integration tests, MFA/recovery, full upload validation, production CSP hardening, enforced configurable retention and attachment deletion, cookie consent/withdrawal, real export/deletion workflows |
| Performance | Image transformation pipeline, measured caching/query behaviour, mobile/device QA, Lighthouse/Core Web Vitals and accessibility checks |
| Operations | Real dev/prod environments, notification sender, monitoring, backup/PITR configuration, independent Storage backups, restore drill, production deployment, DNS/TLS and indexing cutover |

## Next action

Ask the owner to confirm whether the new `remax-elysium` Supabase project belongs in **Remax Elysium**. The organisation determines ownership and billing, so this selection cannot be inferred by the project-creation tool. Prefer an EU region for this Malta project, and accept no nonzero creation cost without explicit approval. After creation, wait for `ACTIVE_HEALTHY`, inspect existing tables, apply the reviewed migrations, verify SQL/RLS/advisors, retrieve the public URL/publishable key and configure the real connection. Do not request secret keys or passwords in chat.

Then complete the cloud checks for Phase 1 before proceeding to Phase 2. Vercel team authorisation can be completed independently; retry the same request after approval. Do not ask the user to reconnect or suggest the plugin again.

## Phase 2 incremental update
Added protected property catalog and basic create/edit/publish form with server-side validation and availability confirmation. Existing Supabase project `dheyhtcacrpusppkqolq` and Vercel project `prj_LFu5RiORQ4B5qxZBCsF62koe9HW6` were discovered in the preceding inspection; no cloud changes made. Phase 2 remains incomplete: media, features, full fields, private notes, preview, duplication, settings and cloud integration testing remain pending. Dependency installation failed (offline npm cache lacks pinned packages); typecheck, tests and build are not verified. Do not deploy as production-ready.

## Contact and branding checkpoint before property importing

GitHub commit 024ff47 contains the verified contact details, original 35850.png, responsive layout, floating WhatsApp, protected office settings and transactional CRM/outbox. Prior verification passed 21 tests and a Vercel Preview build. The preview-only enquiry credential is scoped to preview/mobile-branding. SMTP is postponed; missing delivery configuration must leave CRM records intact. The Preview admin login needs SUPABASE_SECRET_KEY and an active owner/admin profile. No production release has been authorised.

## Importer milestone 1 — source adapter

Tested live listing HTML and the gallery's first original published image for all three supplied references. 240011172-1560: €3,900, 3 bedrooms/3 bathrooms, 180 m² total, 30 gallery URLs. 240011172-1602: €1,100, 2/2, 19 gallery URLs. 240291068-3242: €8,500, 4/4, 25 gallery URLs. First images were 1500 × 1200. The public pages expose a probability of availability, not a confirmed status. No source agent is copied. Finished-floor areas and furnishing are left empty unless explicitly identified. Source access and gallery checks run server-side against fixed origins and their current robots rules.

## Importer milestone 2 — private staging and background processing

The existing Supabase project now hosts a role-restricted importer, persistent jobs with exclusive expiring leases, private original photo storage, field-protected synchronisation, a JWT-protected Edge Function and a conditional pg_cron/pg_net runner. Automatic source synchronisation defaults to off. The queue drains with the browser closed. No new project, paid service or production site deployment was created. All 74 ordered source image URLs passed live binary image validation. Isolated database tests covered visibility before/after approval, duplicate submissions, edit protection, cancellation and retry. Live acceptance jobs remain unpublished.


## Website enquiry review — 23 December 2026

The administration dashboard counts only website-contact enquiries with CRM status `new` and no `reviewed_at`. Each new contact enquiry has an authorised, persistent Mark as reviewed action and a review badge; review does not modify CRM status or lead/email delivery. The additive migration `20261223105834_website_enquiry_review.sql` was applied to existing Supabase project `dheyhtcacrpusppkqolq`. The three previously reviewed website enquiries identified by the owner were marked reviewed in that database separately; future enquiries default to unreviewed. A regression test covers the count, persistence, source/CRM-status filtering and RLS. Local dependency installation/testing is unavailable in this execution environment; deployment build verification is separate.
