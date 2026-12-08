# HavocX Agency: engineering overhaul and release gates
Date: 2026-12-08. Baseline main b121228490c9fd157df4ff33d0cb854f19cb416b. Development branch feat/havocx-industrial-engineering-overhaul. Previous phase checkmarks are historical, not current proof.

## Observed baseline (static source inspection)
- 22 branch refs, including main and historical design, CMS, security and QA work. Main recursive tree was not truncated. Do not merge historical branches blindly.
- Next App Router, Express and PostgreSQL/Drizzle; root Vercel Services configuration exposes frontend only, with private backend binding. Manrope already loaded, despite older documentation.
- Canonical CSS used navy gradients, orbit and cinematic shapes. Homepage promoted marketing and AI. No standalone About, portfolio, industries, process, technology, blog, contact or quote page route.
- Four service hubs, 20 detail routes, reviews, legal, booking and private signed checkout. Software listing redirects to booking. Keep private checkout; legacy service URLs require individual redirect assessment.
- Homepage fallback examples D Square Clinic, Alooverse and T.E.G Cleaning lacked verified HavocX ownership; third reused generic service image. Branch removes fallback claims and requires explicit approval for stored work.
- Schema contains demo_requests and site_settings only. Admin uses key/value forms and uploads, no dedicated structured CRUD, revisions, publishing or inbox initially. Shared password and signed expiry cookie are not individual accounts; throttling and revocation require assessment.
- Contact service persists before notifying administrator; no customer acknowledgement in inspected email service. Phone required; budget/timeline/documents not modeled. Media validates formats and uses Cloudinary; live processing unverified.
- Threezero reference tree and relevant module sources inspected: dashboard, homepage, projects, services, media, enquiries, analytics, company and settings; CRUD router requires staff for mutations. Use functional pattern only; do not copy private data or Mongo-style models.
- CI workflow provides lint/typecheck/build, npm audit, SEO smoke, real PostgreSQL migrations and Playwright. Local sandbox could not resolve GitHub DNS. No local dependency installation or runtime results available.

## Implemented branch slices (source changes, not production proof)
1. ccb564d: engineering positioning, primary navigation, footer and metadata, private checkout branding.
2. 4e2e984: typography-led homepage and palette foundation, removes abstract artwork, project approval gate and regression checks.
3. 1638f09: eight authored engineering detail entries using existing dynamic route, menu, enquiry and CMS slot paths. Legacy routes preserved.
4. 174fd8d: protected read-only enquiry inbox backed by existing table, search, pagination and unauthorised access regression test; admin workspace navigation and private response headers. No destructive changes or migration.

## Open release gates
1. Finish audit of remaining modules, branches, deployed pages, dependencies and assets; capture actual baseline tests. Inspect saved production CMS content only with authorisation.
2. Finish bespoke design across every secondary page and CMS view; eliminate residual navy styles; visually verify mobile, tablet and desktop and keyboard. Approved brand artwork still required.
3. Complete individually designed standalone pages and genuine case studies; review legacy AI/marketing route intent and approve appropriate redirect/noindex policy. Existing legacy pages remain accessible.
4. Add structured PostgreSQL models and non-destructive migrations; authenticated CRUD, individual roles, revocation, audit trails, previews, revision history, publishing, reusable media library, analytics, SEO/redirect/legal settings and full public content ownership. Current inbox is read-only.
5. Extend enquiries with optional phone, budget, timeline, secure attachments, status, internal notes, export, quote workflow and customer acknowledgement; test provider failures and persistence.
6. Finish technical SEO, schema consistency with published content, sitemap policy, responsive/accessibility tests and measured performance.
7. Run lint/typecheck/build/unit/integration/browser checks and record results. Verify isolated staging PostgreSQL, Redis, Resend, Cloudinary and Vercel bindings, backup/restore and rollback. No production deployment or merge until reviewed.

## Rollback
No production migration in these slices. Revert branch commits or discard branch; do not rewrite main. Existing database values retained, including unapproved project slots. Review automatic preview deployment settings separately. Owner must review project permissions, stored legacy copy and media, and legal/payment policy before release.
