# RE/MAX Elysium project instructions

Read `docs/MASTER_SPEC.md`, `docs/PROJECT_STATUS.md` and `docs/ARCHITECTURE.md` before changes. The owner requires phased implementation and verification; this is not a one-turn prototype project. Keep all requested features in the acceptance checklist until completed.

- Preserve the explicit Next.js / TypeScript / Tailwind / Supabase / PostgreSQL / Vercel architecture.
- Use only `public/brand/35850.png` for the supplied logo, without modifications or recreation.
- Never invent listings, images, prices, availability, testimonials or market figures. No production seed properties.
- Keep confidential property and lead records inaccessible to anonymous clients. Every admin action reauthorises server-side and uses RLS.
- Missing configuration must fail clearly and safely. Never simulate persistence or submissions. Never use localStorage as a primary database.
- Keep secrets out of tracked files, archives and browser bundles. No public registration.
- Append migrations after they are remotely applied. Record actual remote project/migration IDs, never invent them.
- Validate a phase before proceeding; do not claim production readiness while launch gates remain incomplete.
- Keep documentation and status current; do not silently remove, simplify or replace implemented functionality.
- Code and website content are English. The owner prefers Macedonian for ordinary communication.

Run `npm run typecheck`, relevant meaningful tests and `npm run build` after changes. Use the supported preview/browser for UI checks when available. Record any verification limits honestly. Preserve the source and documentation durably after each phase.
