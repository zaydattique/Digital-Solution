# HavocX Agency

Independent software development and digital engineering. Public website: https://havocxagency.site. Contact: manan@havocxagency.site.

## Architecture

Next.js App Router frontend, private Express API, PostgreSQL with Drizzle migrations. Manrope, approved HavocX artwork and one application stylesheet. The public contact form and assistant use the same PostgreSQL-backed enquiry endpoint; notifications and customer acknowledgements use the configured mail transport. CMS owner access includes projects and case studies, content drafts and publishing, enquiries, navigation, SEO, media, revisions and staff accounts.

## Production VPS setup

For a new installation, clone the approved release into /opt/havocx, install the system requirements in step 2, and run `sudo bash /opt/havocx/scripts/deploy-vps.sh --configure`. The guided setup creates an isolated database, service user and protected environment files, accepts the verified phone and SMTP password locally, and starts private services. It refuses existing HavocX configuration. Skip manual provisioning in steps 2–5 when using this option. Install the dedicated Node 22 runtime first. Complete DNS, Nginx/HTTPS and functional verification in steps 1, 6 and 7. Retrieve the generated owner password securely on the VPS with `sudo grep ^ADMIN_PASSWORD= /etc/havocx/frontend.env`; do not paste it into chats or source control.

Use an isolated non-root system account, a dedicated PostgreSQL database and loopback-only app ports. On the shared production VPS, the HavocX services use the separate Node.js 22 runtime at /opt/havocx-node/bin/node; do not replace the existing global Node.js runtime. The production Nginx configuration serves the public apex, redirects www to it and reserves admin.havocxagency.site for /admin and required assets. The supplied systemd units target the dedicated Node.js 22.13+ runtime at /opt/havocx-node/bin/node and npm in the same directory, Ubuntu, Nginx, PostgreSQL, msmtp, Certbot and the checkout at /opt/havocx. Compare these templates with existing active configuration; do not overwrite it automatically. Do not overwrite existing virtual hosts or applications. Back up any existing database before migrations.

1. Point the apex A record to the confirmed VPS public IP. Preserve the mailbox MX, SPF, DKIM and DMARC records. Add www only if configured separately. Enable IMAP/SMTP access in Spacemail.
2. Install the system packages: `sudo apt install nginx postgresql msmtp ca-certificates certbot python3-certbot-nginx`. Check that TCP ports 4311 and 4312 are unused. Create the dedicated service account with `sudo useradd --system --create-home --home-dir /var/lib/havocx --shell /usr/sbin/nologin havocx` if it does not exist. Create the separate database and login using `sudo -u postgres psql`, `CREATE ROLE havocx LOGIN;`, `\\password havocx`, `CREATE DATABASE havocx OWNER havocx;`. Use a strong random password, preferably URL-safe.
3. Clone the approved release into /opt/havocx using your authorized Git access. Set ownership to the dedicated account. Create /etc/havocx (root:havocx, 0750), /var/lib/havocx/media (havocx:www-data, 2750), and use `sudo chmod 755 /var/lib/havocx` so Nginx can traverse the parent. Never put secrets in the repository.
4. Create /etc/havocx/backend.env and /etc/havocx/frontend.env as root:havocx, mode 0640. Generate independent high-entropy secrets using `openssl rand -hex 32`. Both files must use the same INTERNAL_CMS_TOKEN. The SMTP password belongs in a separate root:havocx 0640 file /etc/havocx/smtp-password. Install deploy/msmtprc as /var/lib/havocx/.msmtprc, owner havocx, mode 0600. The mailbox is the only sender. Do not use the account password in shell arguments.

Backend environment (replace placeholders on server):

```dotenv
NODE_ENV=production
DEPLOYMENT_MODE=vps
BIND_HOST=127.0.0.1
PORT=4312
DATABASE_URL=postgresql://havocx:REPLACE_LOCAL_DB_PASSWORD@127.0.0.1:5432/havocx
DATABASE_SSL_MODE=disable
INTERNAL_CMS_TOKEN=REPLACE_SHARED_RANDOM_TOKEN
ADMIN_EMAIL=manan@havocxagency.site
EMAIL_FROM=manan@havocxagency.site
EMAIL_TRANSPORT=msmtp
SITE_URL=https://havocxagency.site
CORS_ORIGINS=https://havocxagency.site
MEDIA_STORAGE_DIR=/var/lib/havocx/media
CONTACT_RATE_LIMIT_MAX=5
```

Local database TLS is disabled only for an explicit VPS deployment using a loopback database address. Remote databases require TLS. PostgreSQL-backed contact quotas are used on VPS without Upstash. Image uploads are validated and converted to WebP in persistent storage. Video processing needs configured Cloudinary credentials.

Frontend environment:

```dotenv
NODE_ENV=production
SITE_URL=https://havocxagency.site
BACKEND_URL=http://127.0.0.1:4312
INTERNAL_CMS_TOKEN=REPLACE_SHARED_RANDOM_TOKEN
ADMIN_PASSWORD=REPLACE_INDEPENDENT_STRONG_PASSWORD
CHECKOUT_LINK_SECRET=REPLACE_INDEPENDENT_RANDOM_SECRET
NEXT_TELEMETRY_DISABLED=1
```

Set the verified Manan phone via CMS Contact settings, or CONTACT_PHONE as a frontend default. Do not enter an unverified number.

5. Run the first-launch script from the approved checkout: `sudo bash scripts/deploy-vps.sh`. It builds, tests, runs additive migrations, installs isolated service units and starts loopback services. It refuses to run on an already running HavocX installation. It does not touch other service configurations. Verify local smoke tests before configuring Nginx.
6. Inspect deploy/nginx.conf, then install it as /etc/nginx/sites-available/havocxagency.site, symlink it in sites-enabled, run `sudo nginx -t`, then reload. Ensure DNS for apex, www and admin resolves to the VPS and issue HTTPS using `sudo certbot --nginx -d havocxagency.site -d www.havocxagency.site -d admin.havocxagency.site`. Review the generated TLS server blocks and verify HTTP-to-HTTPS redirects, www-to-apex path preservation and admin isolation. Keep private app and database ports closed to the public internet.
7. Open https://admin.havocxagency.site/admin/login (owner: leave email blank, use ADMIN_PASSWORD). Publish genuine projects in Portfolio & case studies; upload images via Media library and use their URL. Check the Enquiries inbox. Test an authorized enquiry from the website and confirm the database row, Manan's notification and customer acknowledgement. Confirm receipt rather than relying on SMTP acceptance alone. Check the public domain, HTTPS, all canonical URLs, sitemap, robots, public capabilities and admin access. Submit /sitemap.xml in Google Search Console once domain ownership is verified.

## Development and verification

Install dependencies with npm ci in each service. Run npm run check in backend and frontend, npm run db:migrate in backend against an isolated database, and npm run test:e2e in frontend. The automated workflow checks browser journeys, responsive layouts, authenticated CMS and PostgreSQL persistence. The optional Vercel configuration remains for previews; production uses the VPS topology above. Do not publish a build with failing checks or unresolved launch-critical vulnerabilities.

## Backup and recovery

Keep encrypted database backups and the media directory outside the repository. Test restores in an isolated database first. CMS JSON and CSV exports are useful editorial copies, not complete backups. Retain a previously verified release and back up database/media before upgrades. Keep the SMTP password, admin credentials, database URL and internal token outside Git. Never publish or force-reset historical migrations. All changes should be recorded by their actual Git commits.

## Search acquisition and conversion work programme

The acquisition goal is qualified UK and US project enquiries, not raw impressions. Existing commercial service pages own service-name searches. Guides answer a distinct buyer problem, identify when an existing product is sufficient, show a practical specification and link to the relevant development service and contextual quote form. Each guide has a stable slug, a unique title/description, visible answer-first content and credible technical sources. Avoid duplicate city pages, unsupported claims, fabricated office locations and artificial links. Six problem-led guides extend the original collection: cleaning quotations, spreadsheet replacement, customer portals, QuickBooks order integration, booking conflicts and email-based approvals. Guide editing uses the existing CMS. UK/US guide enquiry links set the appropriate currency and retain the originating guide in the stored project brief; this is not full attribution analytics.

Acceptance gates and next work:

- [x] Preserve service and guide URLs and the published content CMS.
- [x] Add buyer-problem content and contextual project enquiry links.
- [ ] Confirm full CI and visually review mobile/desktop pages.
- [x] Add a read-only production crawl command for HTTP status, canonical, robots, metadata and internal-link checks.
- [ ] Run the production crawl and resolve all findings; verify the admin host stays out of search.
- [x] Add the public IndexNow key and a manual changed-URL notification command. It validates public URLs against the live sitemap before submission.
- [ ] Connect the verified domain in Google Search Console and Bing Webmaster Tools, submit the canonical sitemap and inspect priority URLs. Use actual query, page and country performance to refine titles and content.
- [ ] Validate keyword demand and competitor strength separately for UK and US; do not publish guessed volumes or difficulty. Prioritize qualified-intent topics where actual search results and site evidence support a meaningful improvement.
- [ ] Confirm test enquiries persist and both mail messages arrive; add structured attribution and conversion measurement with appropriate privacy controls.
- [ ] Improve real portfolio evidence, obtain approved external references and relevant partner referrals; measure actual organic enquiries and AI-source referrals. Ranking and citations cannot be guaranteed.

### Live search release checks

Run `python3 scripts/audit-public.py` on the production server after deploying the approved release. This read-only sequential crawler checks every sitemap page, explicit canonical, indexability, title and description uniqueness, crawlable internal discovery from the home page, reciprocal guide/service links and the admin exclusion. A nonzero exit is a release finding, not an indexing diagnosis. Google Search Console must separately verify ownership and report actual indexing.

After a successful public crawl, notify IndexNow of added or updated URLs only. Example: `/opt/havocx-node/bin/node scripts/indexnow.mjs /guides/cleaning-company-online-quote-calculator /guides/replace-excel-spreadsheets-with-business-software`. The checked-in text file is a public verification key, not an authentication secret. The command validates URLs and the live key and reports the actual provider HTTP response. It does not submit to Google or guarantee indexing. Do not send an unchanged sitemap repeatedly. Submit the canonical sitemap separately in Google Search Console and Bing Webmaster Tools.


### Priority buyer-problem search clusters

These are editorial hypotheses, not measured keyword volumes or ranking guarantees. Keep the existing URLs and use the CMS to maintain unique examples and accurate service links. Public search results show both ready-made products and specialist developers; differentiate HavocX through requirements, integration constraints, build-versus-buy guidance and genuine work evidence.

| Market | Buyer query to validate | Existing page owner | Conversion angle |
| --- | --- | --- | --- |
| UK | add a cleaning quote calculator to my website | /guides/cleaning-company-online-quote-calculator | Editable estimate rules, survey exceptions and CRM handoff |
| UK | custom client portal for cleaning inspection reports | /guides/uk-commercial-cleaning-client-audit-portal | Site-level permissions, inspections and corrective actions |
| UK | customer portal for service job progress | /guides/customer-portal-for-job-progress-and-documents | Secure job status and document access |
| US / UK | replace shared Excel spreadsheet with a web application | /guides/replace-excel-spreadsheets-with-business-software | Migration, approval rules and reconciliation |
| US | custom QuickBooks integration for duplicate online orders | /guides/connect-website-orders-to-quickbooks-without-duplicates | Idempotency, review queues and reconciliation |
| US | equipment rental booking system with maintenance blackouts | /guides/atlanta-equipment-rental-maintenance-blackout-booking-system | Availability, allocation and concurrent reservations |

Research references for competitor and product-intent validation: https://appliediteration.com/services/replace-spreadsheets ; https://pagebranch.co.uk/commercial-cleaners/ ; https://discover.whiteiq.co.uk/cleaning-client-portal ; https://wewebworks.com/quickbooks-crm-integration/ ; https://www.renttix.com/en-us/workflow/equipment-availability-calendar . These are research references, not affiliations or endorsements. Recheck demand, competition and search result intent independently in each target country before adding pages.

Search and conversion regression gates: the local SEO smoke test must inspect the actual canonical link rather than a matching URL anywhere in the HTML, reject HTTP noindex on sitemap pages and require a matching contextual quote link for every guide. The quote form resolves the published guide's service and currency before falling back to standalone service parameters. Browser tests cover valid UK/US guide journeys, conflicting URL parameters and unknown guide slugs. The visitor may still change the service in the form. This is not structured attribution or confirmed email delivery.

Canonical domain: https://havocxagency.site is the sole approved public origin. The administrator host is https://admin.havocxagency.site; www must redirect to the apex. Both environment files must use SITE_URL=https://havocxagency.site. Never create a second indexed copy. The historical database migrations are immutable; existing public settings are normalized at runtime.

Measure results with actual Search Console page/query/country data and CMS enquiries; record qualified enquiries and agreed projects separately from clicks. Use Google's search essentials, sitemap guidance and generative search optimization guidance (https://developers.google.com/search/docs/essentials ; https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap ; https://developers.google.com/search/docs/fundamentals/ai-optimization-guide). Do not treat machine-readable manifests as a ranking or citation guarantee.

### Existing VPS release gate

The operator manages the VPS. Do not run the first-install script against an existing installation. Before upgrading, run `sudo bash scripts/preflight-vps.sh` from the approved checkout. It reports configuration and health findings without changing files, services, database or DNS. Back up the database and persistent media, record the current commit and existing systemd/Nginx configuration, build the candidate in a separate checkout with the dedicated runtime, and run lint/type/build/tests against an isolated test database. Promote only a reviewed release; do not overwrite active build artifacts during validation. Apply reviewed additive migrations with a verified backup, switch the release using the operator's existing layout, then verify health, actual enquiry delivery and the public crawl. Roll back to the previous verified release if a gate fails; database rollback needs migration compatibility review. Submit only https://havocxagency.site/sitemap.xml after the live audit passes.


### Acquisition delivery sequence (UK and US)

| Stage | Deliverable | Acceptance evidence |
| --- | --- | --- |
| R0 | Canonical origin, safe VPS topology and search release audit | Correct apex URLs, HTTPS and www redirects, isolated admin, no wrong public identity |
| R1 | CMS and public experience | Responsive visual review, accessibility, tested publishing, no real data lost |
| R2 | Buyer-intent content and commercial service links | One canonical owner per search intent; 24 existing guides audited; actual country-level SERP comparison |
| R3 | Enquiry conversion and measurement | Contextual service, market, project brief, successful persistent enquiry, verified acknowledgement and administrator notification; structured attribution with privacy review |
| R4 | One useful project-scoping tool | Start with spreadsheet replacement requirements assessment; actual rules and actionable brief, no invented quote or savings, keyboard/mobile tests and connection to existing quote flow |
| R5 | Proof and authority | Approved work evidence, relevant service case-study links, partner referral opportunities; no invented reviews or office locations |
| R6 | Performance | Investigate lab LCP, script work and image delivery, improve representative mobile routes; track field CWV when sufficient data exists |
| R7 | Operator-led release and indexing | Verified CI, backup, approved release, production crawl, sitemap and Search Console/Bing checks |

Prioritize a small set of complete conversion paths rather than publishing many thin pages. Current search results confirm specialist competition for spreadsheet replacement, ready-made cleaning quote calculators, and native QuickBooks ecommerce connectors. Target the cases where a supported product cannot meet the workflow, e.g. workbook approvals with migration and audit history; a cleaning estimate workflow with separate commercial survey routing; nonstandard order mappings and accounting exception reconciliation. Search demand, country-specific competitiveness and ranking potential remain hypotheses until measured. Reference: https://quickbooks.intuit.com/learn-support/en-us/help-article/sales-channels/migrate-new-quickbooks-online-e-commerce/L1yLsHvLk_US_en_US ; https://wisconsintechshop.com/custom-software/replace-spreadsheets/ ; https://quotekit.nexadesign.io/cleaning-quote-calculator . Do not claim affiliations.

The operator performs VPS changes and Search Console ownership/submission. Keep staging nonindexable; only publish actual reviewed content. The success dashboard must use Search Console country/query/page clicks, indexed URLs, actual stored enquiries, qualified opportunities and closed projects. Track conversion rates using actual denominators; avoid fake metrics and ranking promises.

CI also runs `bash scripts/check-canonical-domain.sh` to reject retired domain references in active tracked text. Two already-applied SQL migrations are intentionally exempted so the historical migration checksums and existing installations remain intact. Do not edit historical migrations to make a text search clean. Verify operator-controlled database values, environment files and DNS separately.


### R2/R3 acquisition implementation and release evidence

The live release da768cc passed the operator's public crawl (62 public URLs, zero findings), canonical guard and ten VPS preflight checks. Preserve these existing canonical owners. Country-oriented search-result review: UK cleaning website providers commonly offer price calculators and booking; spreadsheet replacement providers in the UK and US compete on import, access and approval workflows; native QuickBooks connectors cover standard ecommerce imports. Focus the three existing problem guides on commercial survey routing, migration reconciliation and accounting exceptions respectively rather than duplicating the broad service pages. Research: https://www.freehandhq.com/industries/cleaning-companies ; https://appliediteration.com/services/replace-spreadsheets ; https://wellsoftsolutions.com/services/spreadsheet-replacement ; https://quickbooks.intuit.com/learn-support/en-us/help-article/sales-channels/migrate-new-quickbooks-online-e-commerce/L1yLsHvLk_US_en_US . These are directional web research, not localized rank tracking, measured demand or verified keyword difficulty. Validate actual Search Console country/query results before expanding content.

R3 adds optional structured enquiry context to existing records: entry point, guide slug and guide market, phone-country selection, budget currency, budget and timeline. Existing records retain their original messages and NULL context; no fabricated historical attribution. Both public entry points send context only at submission. No cookies, fingerprint, raw referrer, tracking ID or third-party analytics are introduced. The context is client supplied and is not proof of organic traffic, visitor location or campaign attribution. The protected inbox, notification and CSV include the new fields. Restrict CSV to authorized staff and handle it as personal data. Use Search Console aggregate clicks by page/country and actual enquiry counts by originating guide; do not calculate an organic conversion rate without a valid matching denominator.

**Upgrade gate:** migration 0009_enquiry_context is additive and required before starting the new backend. Back up the database, run the reviewed migration using the backend environment, test both form entry points and confirm the saved row and both actual email inbox deliveries. Never run test submissions against a real customer address. No production deployment or email verification is implied by CI.

The owner overview displays up to 20 highest-count entry-point/guide groups with stored enquiry counts, current qualified-or-later status counts and won counts. Older submissions are grouped as unknown, not relabelled as direct or organic. Export remains the full supported dataset within its existing row limit.


### R4 spreadsheet replacement assessment

The public `/tools/spreadsheet-replacement-assessment` page answers a decision-making intent distinct from the existing migration guide. Five bounded selections (team size, data structure, approvals, access and integration) generate a deterministic recommendation, requirements list, acceptance checks and a downloadable plain-text brief. It does not estimate development costs, savings or implementation dates. The visitor can transfer the result to the existing quote form using only enumerated answer keys; the server revalidates them and reconstructs an editable brief. No spreadsheet upload, account, persistent tracking or external API is needed. Personal information and free-text requirements are never included in the URL. The existing guide and custom software service link to the tool; canonical sitemap and llms catalogue include it. Test logic, invalid inputs, keyboard/mobile use, downloaded brief and quote prefill before release.

Assessment handoffs record `context.tool=spreadsheet-assessment` instead of claiming the visitor arrived from a guide. The existing JSONB migration supports the optional field without another database migration. Owner dashboard, inbox, notification and CSV distinguish the tool from guide context.


### R4 website development scope planner

The canonical `/tools/website-development-scope-planner` route complements the custom website and ecommerce service pages. Six enumerated selections cover goal, page/content structure, editing, integrations, launch type and budget currency preference. An undecided preference defaults the editable quote currency to GBP; it is not a claim about the visitor location. The shared planning interface produces a tailored requirements brief and acceptance checks; it never invents an estimate. A redesign includes URL inventory, redirects and migration verification; booking and commerce include capacity or payment/stock checks. The quote handoff reconstructs the brief server-side from validated selections and preselects the appropriate existing service and currency. The optional JSONB context distinguishes website-scope-planner from spreadsheet-assessment. No additional migration or visitor tracking. Both tools are discoverable from the guide directory, service pages and machine-readable catalogues. Tests cover all 729 combinations, invalid input, quote handoff, download, and the existing form response.

### Editorial, search health and analytics

Owners can open **Page editorial & preview** for existing public routes. A saved draft can be previewed privately, published, discarded or reset to the original page. Publication updates the visible heading, introduction, supplementary sections, FAQs, links, media, metadata and sitemap together. Existing service, guide, project and Insight editors remain available for their original content. The page editor uses self-canonicals and per-page indexing controls. Revision history restores prior content as a draft. Existing pages without a recorded publication date retain their original dates or omit unknown dates.

**Search health & analytics** checks published editorial fields and links against the known route inventory. It records manual Google, Bing and AI citation observations with their date and query. HTTP status, rendered metadata and external source availability still require the public crawler and operator review. Use `python3 scripts/audit-public.py` after deployment.

Analytics starts only after a visitor accepts it. First-party storage contains daily counts by public path and broad referral category, with no visitor ID, IP address or full referrer. Consented enquiries retain the category in their existing context. Views and enquiries have different coverage, so the report does not present them as a conversion rate. Configure the optional GA4 measurement ID and Bing verification token in the owner dashboard. Disable GA4 enhanced measurement features that collect query strings or automatic events in the Google property. Withdrawal disables subsequent tracking; existing provider data is governed by the provider's retention settings. Review the privacy policy and retention period before enabling analytics.

### Existing VPS upgrade

The upgrade script follows the private systemd topology described above. It stages a pinned main commit separately, builds with the dedicated Node runtime, backs up PostgreSQL and media, applies migrations, and switches the two HavocX services using systemd overrides. It requires sufficient disk and memory for a separate build. The operator should review the script, available resources, backup storage and installed unit configuration before use. If an off-host build is required, use the operator's reviewed release process and retain the same backup and promotion gates.

Migration `0010_aggregate_analytics` adds the daily aggregate table. Existing enquiries, content and migrations remain unchanged. A failed promotion restores the previous service overrides and restarts the prior release. The additive table may remain during application rollback. Restore a database backup only after assessing intervening writes and testing restoration in an isolated database. Keep backups encrypted and outside the web root. Check service health, the sitemap, consent choices, CMS preview/publish and enquiry delivery after promotion.

### Workflow automation planner

The public planner at `/tools/workflow-automation-planner` compares user-entered monthly workload and costs. The method and blank procurement template live at `/resources/workflow-automation-method`. Both use the existing owner page editorial workflow for copy, sources and related links. R4 tools remain independent and link to the planner where relevant. Calculations and editable briefs stay in browser memory. CSV and print exports are initiated by the visitor. Currency selection changes labels without conversion. Capacity value is not guaranteed cash savings. No migration or backend integration is required.

### Workflow dashboard refinement

The existing workflow planner compares baseline, SaaS and custom scenarios using user-entered costs and residual minutes. Its report exports all assumptions and edited requirements. Changed inputs preserve the existing brief until the visitor accepts individual suggestions. The two R4 tools, author profiles and editorial policy now use the existing page editor. Guide structured data follows published editorial overrides and known CMS publication dates. No new migration is required.
