# Verification and launch checklist

## Reproducible local checks

```bash
npm ci
npm run typecheck
npm test
npm run build
npm audit --omit=dev --audit-level=high
```

The tests apply the shipped migrations to PostgreSQL via PGlite; test fixtures are isolated and not a property seed file. Assertions cover all public-table RLS, anonymous reads/mutations, owner/private data, agent/unprovisioned-user denial, revocation, availability constraints, private storage policy contracts, active-result filtering, feature AND matching, URL history, audit metadata, atomic rate limits, content publication review, Maltese slugs, query validation and encoded WhatsApp messages.

## Phase 1 cloud verification — pending

- [ ] Owner selects the Supabase organisation; project creation cost handled before any charge.
- [ ] New project reaches ACTIVE_HEALTHY; existing tables inspected before migrations.
- [ ] Migrations recorded and applied in order; schema inspected; advisors reviewed.
- [ ] URL / publishable key configured; server secret configured securely; no secrets committed.
- [ ] Public REST filtering returns actual counts and matching properties with no private fields.
- [ ] Anonymous requests cannot access private tables or mutate catalog/client/config records.
- [ ] Auth registration disabled in the hosted project.
- [ ] Owner provisioned securely; invalid/unprovisioned/disabled users denied.
- [ ] Login/logout/session refresh and persistent rate limits work against actual Auth/PostgreSQL.
- [ ] Original files authorised correctly through the actual Storage API; unpublished/private files denied.
- [ ] Property URL redirect and retired-status behaviour work end to end.

## Browser acceptance — initial desktop checks passed; full matrix pending

- [x] Homepage renders original logo and licensed Malta photograph.
- [x] Gżira search finds the Maltese locality when typed without diacritics.
- [x] Selected locality survives GET navigation and appears as a removable chip.
- [x] Removing a chip updates the shareable search URL correctly.
- [x] Advanced filter controls open and inverted budgets produce visible validation.
- [ ] Test 360px, 390px, 768px, 1024px and 1440px viewports with no horizontal scroll.
- [ ] Android Chrome and iOS Safari navigation, forms, galleries and sticky contact actions.
- [ ] Keyboard-only operation; screen reader labels/errors; zoom to 200%; reduced motion.
- [ ] All internal links resolve; real listing/gallery/detail states tested.
- [ ] All contact links encode the correct phone, reference and permanent production URL.
- [ ] No button is decorative or reports fake success.

## Full commercial acceptance — later phases

- [ ] Owner completes every property/status/media/settings workflow without code edits.
- [ ] All four lead forms save complete requirements and acknowledge only after commit.
- [ ] Enquiry email delivery, failure/retry and duplicate-event handling tested.
- [ ] CRM filtering, follow-up, CSV safety, matching, export and deletion work with real records.
- [ ] Media validates extension/MIME/magic bytes/size/dimensions; originals preserved; no invented rooms.
- [ ] Owner uploads/landlord details/internal notes never leak through REST, markup, files or logs.
- [ ] Cookie consent blocks all optional tags until acceptance; withdrawal works.
- [ ] Data-retention purge removes dependent records and private files; scheduling verified.
- [ ] Legal, financial, foreign-buyer and market content approved and fact-checked before publication.
- [ ] All required pages exist with unique metadata and useful content.
- [ ] JSON-LD validated with Schema.org/Rich Results tools; no invented review or price/availability claims.
- [ ] Indexing enabled only for production; robots search/training policies tested independently.
- [ ] Sitemap complete and correct; redirects/status/404 handling verified; Search Console/Bing configured.
- [ ] Mobile/desktop Lighthouse measurements recorded; Core Web Vitals monitored after traffic begins.
- [ ] Secrets scan, dependency audit, RLS/advisor audit, session/MFA/recovery and abuse controls verified.
- [ ] Database backup and original Storage backup configured; isolated restore drill passed.
- [ ] Production deploy/TLS/domain/canonical/redirects and post-cutover smoke tests passed.

Only after these essential gates pass may this platform be called production-ready.
