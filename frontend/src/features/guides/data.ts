export type Guide={publishedAt?:string;updatedAt?:string;slug:string;title:string;description:string;market:"UK"|"US";area:string;industry:string;service:string;focus:string;sections:{heading:string;body:string}[];sources:{label:string;url:string}[]};
const baseGuides:Guide[]=[
{slug:"london-trades-website-quote-system",title:"Website design for tradesmen: quote forms and enquiries in London",description:"Plan a website enquiry and quotation workflow for London plumbers, electricians and property maintenance teams, including postcode coverage and mobile forms.",market:"UK",area:"London",industry:"Trades & property services",service:"Custom Website Development",focus:"custom-website-development",sections:[
{heading:"Define where your team can actually work",body:"A London trades website should help potential customers determine whether a job fits your coverage before they complete an enquiry. Use an editable postcode coverage checker so the team can accept work in the areas it serves. Ask whether the property is residential or commercial, then allow the visitor to describe the work. For central London jobs, capture vehicle access, parking and travel requirements in the quote. Link to Transport for London’s road-charging information rather than hard-coding fees. Show an enquiry reference immediately and confirm the visit only once a staff member has approved the requested slot."},
{heading:"Build the enquiry around the job",body:"Design the first version around a short mobile form: type of work, postcode, a brief description, name and contact details. Use conditional fields only where they help the estimator. A boiler repair might need different information from a full refurbishment, for example. Offer a call option for urgent work if the business actually provides urgent assistance. GOV.UK's form design guidance is a useful reference for asking questions in manageable steps and making each field purposeful. Let customers review their entries before sending, preserve values after validation errors and avoid collecting identity documents or unrelated personal information. Keep telephone numbers and addresses out of public analytics logs."},
{heading:"Connect enquiries to the quotation workflow",body:"The server should validate the submitted fields and record a reference before showing a confirmation. Store a status such as new, reviewing, site visit required or quoted, so staff can distinguish an incoming request from an agreed job. A notification can include the reference and a secure admin link. If a CRM or scheduling tool is already used, map its available APIs, exports and webhooks into the integration specification. Test duplicate submissions, unavailable notification services, invalid postcodes, keyboard operation and small screens. A shared enquiry reference connects the website, estimator and customer correspondence."}
],sources:[{label:"GOV.UK Service Manual: structuring forms",url:"https://www.gov.uk/service-manual/design/form-structure"},{label:"Transport for London: road user charging",url:"https://tfl.gov.uk/modes/driving/pay-to-drive-in-london"}]},
{slug:"manchester-independent-retail-ecommerce-checkout",title:"E-commerce website development in Manchester: checkout and stock",description:"Scope a Manchester retail website around local collection, UK delivery, product stock and reliable online ordering.",market:"UK",area:"Manchester",industry:"Retail & e-commerce",service:"E-commerce Development",focus:"ecommerce-development",sections:[
{heading:"Separate collection from nationwide delivery",body:"Manchester’s city-centre Retail Core includes independent traders alongside international retailers. For a local shop, offer both nationwide delivery and click-and-collect when those fulfilment options suit its operations. Treat these as separate fulfilment choices, each with its own stock rules, cut-off times, customer instructions and price. Start with the product catalogue: variations, SKU identifiers, photographs, prices and stock quantities. Decide whether stock is shared across the shop and online store, or allocated separately. If an item is sold in the physical shop while someone is checking out online, the system needs a rule for reserving or rechecking availability. Publish the shop’s collection address, opening hours and the confirmed pickup instructions with each order."},
{heading:"Make the total understandable before payment",body:"For UK online sales, GOV.UK provides guidance about information a seller should display, including available payment and delivery options. Make payment methods, delivery charges and the final total visible before the order is placed. A customer selecting collection should not be forced to enter an unnecessary delivery address. A delivery customer should be able to enter their postcode, see eligible options and understand the total before paying. Use a payment provider's hosted or securely integrated checkout instead of building a database of raw card details. Treat payment callbacks as authoritative only after validating their signatures and reconciling the amount and order identifier. Show a pending state when payment is not yet confirmed."},
{heading:"Test the entire order lifecycle",body:"Test checkout through to fulfilment and confirmation. Create a test order for local collection, one for delivery, one for insufficient stock and one with a failed payment. Verify that order records, confirmation emails, stock changes and staff views agree. Test partial fulfilment, cancellations and refunds according to the merchant's actual policies. If migrating from an existing platform, inventory product variants and redirects before changing URLs. Decide who owns the catalogue, customer support and fulfilment operations after launch. Use these scenarios as the acceptance criteria for the online store."}
],sources:[{label:"GOV.UK: Online selling",url:"https://www.gov.uk/online-and-distance-selling-for-businesses/online-selling"},{label:"Manchester City Council: city-centre Retail Core",url:"https://www.manchester.gov.uk/planning-and-regeneration/regeneration/city-centre-growth-and-infrastructure/city-centre-regeneration-areas/retail-core"}]},
{slug:"new-york-city-restaurant-online-ordering-development",title:"Online ordering website development for New York City restaurants",description:"Design a restaurant ordering workflow for NYC pickup and delivery, menu availability, kitchen operations and reliable payment confirmation.",market:"US",area:"New York City",industry:"Restaurants & hospitality",service:"Web & App Engineering",focus:"web-app-engineering",sections:[
{heading:"Design for the restaurant's real service area",body:"A New York City restaurant may offer pickup, delivery within a defined radius or delivery through a third-party service. Model each fulfillment method separately instead of treating every address as eligible. A dense neighborhood can still have operational boundaries, so ask the restaurant how it defines coverage and delivery fees. Store hours, holiday closures, preparation capacity and menu availability as editable settings. For a multi-location operator, attach each menu and order to the correct kitchen. Make the customer select a location when it affects availability, pricing or pickup instructions. Never represent a submitted order as accepted until the restaurant's chosen workflow has actually confirmed it."},
{heading:"Make menus and order details usable",body:"Build menu items with explicit modifier groups, quantities and price adjustments. A customer should see which choices are required and which are optional, and the final amount should match the server's calculation. Keep menu descriptions readable on narrow mobile screens rather than requiring visitors to pinch and zoom a PDF. NYC’s Restaurant Resource Guide states that restaurants accepting online orders for pickup or delivery must link to the city's ABCEats restaurant grading website. Include that link in the ordering interface. Give staff editable ingredient and allergen information for each menu item."},
{heading:"Connect the order to kitchen operations",body:"Plan the integration with the existing POS or kitchen display before writing checkout logic. If the provider does not expose a usable API, a secure staff order view may be a better first release than an unreliable connector. Give each order a stable identifier and make repeated payment callbacks idempotent. Test unavailable menu items, invalid delivery areas, rejected payments, duplicate callbacks, kitchen acceptance and cancellation. Confirm that the customer and restaurant receive consistent order status information. A restaurant may choose to continue using third-party delivery alongside direct ordering, so scope the software around the actual service model and support arrangements to support both direct and third-party ordering."}
],sources:[{label:"NYC Small Business Services: Restaurant Resource Guide",url:"https://nyc-business.nyc.gov/nycbusiness/business-services/initiatives/nyc-restaurant-resource-guide"}]},
{slug:"austin-texas-b2b-saas-mvp-development",title:"Planning a B2B SaaS MVP in Austin, Texas",description:"A software-development brief for Austin founders building a B2B SaaS product: tenant boundaries, onboarding, permissions and launch readiness.",market:"US",area:"Austin, Texas",industry:"B2B SaaS",service:"SaaS & MVP Development",focus:"saas-mvp-development",sections:[
{heading:"Choose one business workflow for the first release",body:"An Austin founder evaluating a B2B SaaS product should start with the buyer, the daily user and the workflow that would justify adoption. The first version might replace a spreadsheet used by a property services team or centralize a distributor's order approvals. Pick one concrete workflow rather than start with a broad list of dashboards. Define the input data, steps, output and exceptions. Interview prospective Austin-area customers about their current workflow, delays and essential approval steps. The City of Austin’s small business resource directory offers a starting point for finding local business support and research resources. Set acceptance criteria for the trial and agree what would make an organization comfortable adopting the product. Avoid committing to features merely because they appear in competing products."},
{heading:"Decide who can access each organization's records",body:"B2B SaaS needs an explicit account and tenancy model. Map the organization, individual user, membership and role before writing the authorization rules. A user invited to one company should never be able to view another company's records by changing a URL or object identifier. Choose a data architecture appropriate to the sensitivity of the information and expected customer requirements. Plan onboarding, invitation expiry, password reset and staff offboarding. Include tests for both permitted and prohibited actions, including invalid and unauthorised requests. Use NIST’s Secure Software Development Framework to inform security requirements, development practices and vulnerability management."},
{heading:"Prepare the pilot to run outside a developer's laptop",body:"A practical MVP includes deployment configuration, a repeatable database migration process, logging without unnecessary personal data, and a recovery plan. If billing belongs in the initial release, model trial, active, past-due and cancelled states and reconcile payment-provider events before changing access. Document the support path and identify which events should trigger alerts. Test account creation, cross-tenant restrictions, failed integrations, subscription changes and restoration from backup. Budget for post-launch fixes and product learning, rather than treating the initial release as the end of engineering. These requirements form a development brief for estimating the architecture, implementation and pilot release."}
],sources:[{label:"NIST: Secure Software Development Framework",url:"https://csrc.nist.gov/Projects/ssdf"},{label:"City of Austin: small business resources",url:"https://www.austintexas.gov/economic-development/programs/small-business-resources"}]}
,
{
  "slug": "uk-commercial-cleaning-client-audit-portal",
  "title": "Commercial cleaning inspection software: custom client audit portals",
  "description": "Specify a cleaning client portal for site inspections, photographic evidence, corrective actions and contract reporting.",
  "market": "UK",
  "area": "West Midlands",
  "industry": "Commercial cleaning",
  "service": "Custom Software Development",
  "focus": "custom-software-development",
  "sections": [
    {
      "heading": "What should a cleaning audit portal contain?",
      "body": "For a commercial cleaning contractor managing offices, warehouses or multi-site contracts across the West Midlands, a client portal can connect inspection evidence with the contract that governs the work. Start with the customer, contract, premises, room or zone, inspection template and scheduled visit. Each inspection should identify the applicable checklist version and the person completing it. A client needs to see the latest approved results for their own premises, not the contractor’s entire operational dashboard."
    },
    {
      "heading": "Design the inspection and corrective-action workflow",
      "body": "An inspector records a pass, fail or not-applicable result against each checklist item, with notes and evidence where necessary. A failed item creates a corrective action assigned to a supervisor, with a due date and resolution evidence. Keep the original result rather than rewriting history when a defect is resolved. For example, a failed washroom check on Monday remains visible alongside the Tuesday reinspection. Give client managers a read-only view of outstanding actions and an approved report download. If the contract requires sign-off, capture the approval against a specific report revision."
    },
    {
      "heading": "Protect contract and photographic evidence",
      "body": "Authorise every request using the client's account and permitted site identifiers. A photograph URL must not bypass those permissions. Limit photography to evidence needed for the work, avoiding identifiable people or unrelated information, and define retention with the customer. The ICO's data minimisation guidance is relevant when evidence contains personal information. Use existing scheduling software if it can provide stable site and visit identifiers; a custom portal need not replace payroll, invoicing or staff scheduling."
    },
    {
      "heading": "What to include in a development quotation",
      "body": "Supply one anonymised inspection template, a sample monthly report, client access roles and the number of sites and inspectors expected at launch. Acceptance tests should cover failed inspections, reassignment, repeated uploads, customer isolation and downloadable reports. Compare an extension of existing cleaning software against a dedicated portal using the same requirements. A custom build is most useful where contract-specific audit rules and reporting cannot be configured reliably in the current system."
    }
  ],
  "sources": [
    {
      "label": "OWASP: Authorization Cheat Sheet",
      "url": "https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html"
    },
    {
      "label": "ICO: Data minimisation",
      "url": "https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/data-protection-principles/a-guide-to-the-data-protection-principles/data-minimisation/"
    }
  ]
},
{
  "slug": "birmingham-offline-property-inspection-app-development",
  "title": "Offline property inspection app development for Birmingham maintenance teams",
  "description": "Plan a mobile inspection app for maintenance teams working in basements, plant rooms and buildings with unreliable connectivity.",
  "market": "UK",
  "area": "Birmingham",
  "industry": "Property maintenance",
  "service": "Mobile App Development",
  "focus": "mobile-app-development",
  "sections": [
    {
      "heading": "Which inspection tasks must work offline?",
      "body": "A Birmingham property maintenance team may move between apartment blocks, commercial premises and plant rooms throughout a working day. The mobile app should let engineers open assigned jobs, identify equipment, complete checklists and save evidence even when mobile reception is unavailable. Download only the records assigned to the engineer and show when that information was last synchronised. Avoid a design that displays an empty job list whenever the network drops."
    },
    {
      "heading": "Separate local saves from server confirmation",
      "body": "Keep a durable local record for each inspection and give submitted actions a unique identifier. When connectivity returns, synchronise pending changes and retry interrupted photo uploads. A saved-on-device status is different from an inspection accepted by the server; show both states clearly. Android's offline-first architecture guidance describes using local and network data sources together. For this application, the local store drives the inspection screen while the backend remains responsible for final validation and access control."
    },
    {
      "heading": "Handle changes made by two engineers",
      "body": "Define which fields can be merged and which require review. If two engineers edit the same equipment reading, silently selecting whichever upload arrives last may produce a misleading report. Preserve the original values, timestamps and authorship and route the conflict to the appropriate supervisor. Attach each signed report to an immutable revision. Encrypt sensitive local records, restrict downloads to assigned sites and remove access when a device or staff account is revoked."
    },
    {
      "heading": "A practical mobile acceptance test",
      "body": "Ask for a representative inspection checklist, sample images, asset labels and the current scheduling process before requesting an estimate. Test a complete inspection in airplane mode, force-close and reopen the app, reconnect on a slow connection, interrupt an upload and confirm the final report contains each observation once. Repeat the workflow on the actual Android or iOS devices used by the team. Include distribution, device support and ongoing maintenance in the project scope."
    }
  ],
  "sources": [
    {
      "label": "Android Developers: Offline-first app architecture",
      "url": "https://developer.android.com/topic/architecture/data-layer/offline-first"
    },
    {
      "label": "OWASP: Authorization Cheat Sheet",
      "url": "https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html"
    }
  ]
},
{
  "slug": "bristol-multi-location-cms-publishing-approvals",
  "title": "Multi-location CMS approval workflows for Bristol service businesses",
  "description": "Design a custom CMS for businesses with several branches, shared website content, location-specific editors and controlled publishing.",
  "market": "UK",
  "area": "Bristol",
  "industry": "Multi-location services",
  "service": "CMS & Administration Systems",
  "focus": "cms-admin-systems",
  "sections": [
    {
      "heading": "What belongs to the central CMS and what belongs to each branch?",
      "body": "A Bristol-based service business expanding into nearby towns can benefit from one website and a shared content model rather than separate installations. Store service descriptions, brand assets and global navigation centrally. Give each branch its own address, contact details, opening hours, coverage and locally relevant information. Separate shared fields from local overrides so a centrally updated service description does not erase a branch’s legitimate details. Only create location pages for genuine operations or supported service areas."
    },
    {
      "heading": "Define publishing roles before building the admin panel",
      "body": "Create a permission matrix for branch editors, central reviewers and administrators. A branch editor should be able to propose changes to their assigned location but not edit another branch or global legal information. A reviewer approves a specific revision, and publishing makes that approved version visible. If an editor changes the content after approval, require a new approval rather than silently publishing different text. Follow OWASP's deny-by-default approach and enforce these rules in the server, not only by hiding buttons."
    },
    {
      "heading": "Keep website content and search signals consistent",
      "body": "Use stable identifiers for branches and pages, separate the page title from its URL slug and validate canonical links. When a legitimate page URL changes, create a permanent redirect to its replacement. Preview drafts in a protected environment and expose only published content in public navigation and XML sitemaps. An editor should be able to see whether a change affects one branch or all locations before saving."
    },
    {
      "heading": "Scope the CMS with real editing scenarios",
      "body": "Provide the current page inventory, sample branch pages, staff roles and the approval chain. Ask the development team to demonstrate a branch-hours update, a centrally managed service edit, a rejected change, revision rollback and an attempted cross-branch edit. Confirm how media, redirects and backups are managed. A structured CMS is preferable to an unrestricted page builder when consistent brand presentation and controlled publishing matter more than arbitrary layout freedom."
    }
  ],
  "sources": [
    {
      "label": "OWASP: Authorization Cheat Sheet",
      "url": "https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html"
    },
    {
      "label": "Google Search Central: Site moves with URL changes",
      "url": "https://developers.google.com/search/docs/crawling-indexing/site-move-with-url-changes"
    }
  ]
},
{
  "slug": "leeds-headless-cms-migration-redirect-checklist",
  "title": "Website redesign SEO checklist: headless CMS migration in Leeds",
  "description": "A technical migration specification for Leeds businesses replacing an existing website without losing valuable URLs, content or enquiry functionality.",
  "market": "UK",
  "area": "Leeds",
  "industry": "Professional services",
  "service": "Website & Software Maintenance",
  "focus": "software-maintenance",
  "sections": [
    {
      "heading": "What must be preserved when rebuilding an existing website?",
      "body": "For a Leeds professional services firm replacing an outdated CMS, the migration starts with an inventory of existing URLs, page titles, content, downloads, forms and important inbound links. Identify pages that still serve customers and preserve their addresses wherever possible. Record which pages are changing, merging or being removed. A headless rebuild is a technical change, not a reason to rewrite every useful page or discard its search history."
    },
    {
      "heading": "Make the redirect map a release deliverable",
      "body": "Where an address changes, map the old URL to the most relevant replacement. Use permanent server-side redirects for permanent moves and avoid chains through intermediate addresses. Return an appropriate not-found response for removed content that has no suitable replacement. Google Search Central explains the importance of accurate URL mapping, updating internal links and supplying a new sitemap during a migration. A spreadsheet of redirects is not enough: implement and test the actual HTTP responses."
    },
    {
      "heading": "Test the replacement before changing DNS",
      "body": "Compare rendered HTML for important pages between old and new sites. Check headings, canonicals, metadata, structured data, form submissions, downloadable files and mobile navigation. The protected staging site should not become publicly indexed. At launch, confirm the production site does not inherit staging noindex rules. Preserve a backup of the previous site, verify hosting and email DNS records independently, and agree rollback criteria before changing the public domain."
    },
    {
      "heading": "Handover and post-launch monitoring",
      "body": "Request a verified redirect map, crawl export, access to the new CMS and a clear maintenance plan. Monitor server errors and Search Console after release, with particular attention to pages that previously received enquiries or organic traffic. If an important URL fails, correct the routing or restore the relevant content instead of assuming ranking changes will resolve themselves. These deliverables help an existing website owner evaluate a maintenance or migration partner on practical release criteria."
    }
  ],
  "sources": [
    {
      "label": "Google Search Central: Site moves with URL changes",
      "url": "https://developers.google.com/search/docs/crawling-indexing/site-move-with-url-changes"
    }
  ]
},
{
  "slug": "chicago-wholesale-trade-pricing-erp-portal-development",
  "title": "B2B trade pricing portal development for Chicago wholesalers",
  "description": "Specify a customer ordering portal with account-specific pricing, case quantities, credit terms and ERP synchronisation for wholesale distributors.",
  "market": "US",
  "area": "Chicago, Illinois",
  "industry": "Wholesale distribution",
  "service": "CRM & ERP Systems",
  "focus": "crm-erp-development",
  "sections": [
    {
      "heading": "How should account-specific prices work?",
      "body": "A Chicago wholesale distributor serving independent retailers and regional trade accounts may negotiate different prices with different customers. The portal should identify the authenticated account and retrieve its permitted price list, pack sizes and ordering terms. Define whether a negotiated price overrides quantity breaks and promotional pricing. Calculate prices again on the server when an order is submitted; values displayed in the browser are not authoritative. Keep retail pricing separate from confidential wholesale agreements."
    },
    {
      "heading": "Decide which system owns products, inventory and credit",
      "body": "If an existing ERP controls stock and receivables, define it as the system of record for those fields. Use stable product and account identifiers so the portal does not create duplicate customers or stock items. A product sold by the case may need a different identifier or conversion rule from a single unit. GS1's guidance on GTINs helps distinguish product identifiers from their scannable representations. Agree whether stock availability is live, periodically refreshed or confirmed during order processing."
    },
    {
      "heading": "Design account access and purchase approvals",
      "body": "A trade buyer may be allowed to build an order but not approve purchases above a company threshold. Model the buyer, approver and finance roles separately. Restrict account-specific pricing, invoices and order history to authorised users. When credit is unavailable, send the order to a clearly labelled review state rather than silently accepting it. Preserve the submitted price and quantity snapshot so subsequent catalogue updates do not alter historical orders."
    },
    {
      "heading": "Specify the integration before commissioning a build",
      "body": "Provide anonymised product and price-list exports, sample purchase orders, ERP documentation and account approval rules. Test two customers ordering the same product at different agreed prices, a case quantity error, a credit exception and a retried order submission. A custom portal can sit alongside an ERP when the existing system supports the necessary integration. Confirm whether the proposal includes ERP configuration, data migration, user training and ongoing connector support."
    }
  ],
  "sources": [
    {
      "label": "GS1: GTINs and barcodes",
      "url": "https://support.gs1.org/support/solutions/articles/43000734095-how-do-gs1-gtins-and-barcodes-work-/"
    },
    {
      "label": "OWASP: Authorization Cheat Sheet",
      "url": "https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html"
    }
  ]
},
{
  "slug": "dallas-hvac-equipment-service-history-portal",
  "title": "HVAC equipment service history portal development in Dallas–Fort Worth",
  "description": "Plan an HVAC client portal that connects commercial sites, installed equipment, maintenance visits and service reports.",
  "market": "US",
  "area": "Dallas–Fort Worth, Texas",
  "industry": "HVAC & facilities maintenance",
  "service": "Web & App Engineering",
  "focus": "web-app-engineering",
  "sections": [
    {
      "heading": "What should the HVAC customer portal show?",
      "body": "For a commercial HVAC contractor serving properties across Dallas–Fort Worth, a customer may manage several buildings and dozens of units. The portal should organise information by customer, building, equipment and service visit. Each equipment record can hold its asset identifier, model, serial number, installation details when available and maintenance history. A property manager should be able to locate a particular unit and retrieve its approved service report without searching email threads."
    },
    {
      "heading": "Keep equipment history separate from dispatch notes",
      "body": "Technicians need internal notes for diagnostics, access and work preparation, but customers should receive only information appropriate to their account and contract. Separate internal observations from approved client reports. Record replacements as changes to the equipment inventory rather than overwriting the old unit’s history. Schedule planned maintenance against the current asset record and show whether a visit is scheduled, completed or awaiting approval. Only display warranty terms supplied by the contractor or manufacturer."
    },
    {
      "heading": "Use the existing field-service system where possible",
      "body": "Identify whether the contractor's current software already records customer, site, asset and work-order identifiers. If it supports a suitable API, reuse those records instead of maintaining a second dispatch calendar. Define what happens when a report is updated or an asset is retired. Apply server-side access checks to every report and attachment; a customer who knows another report's URL must not be able to open it. OWASP's authorization guidance is useful for designing this boundary."
    },
    {
      "heading": "Acceptance tests for a first release",
      "body": "Give the developer a sample asset list, maintenance report, property access hierarchy and expected customer roles. Demonstrate a property manager viewing all permitted sites, a site manager viewing just one building, an equipment replacement preserving history and a failed report upload that can be retried. Evaluate whether document downloads, invoice links and maintenance requests belong in the first release. The resulting scope supports a focused portal rather than a duplicate field-service platform."
    }
  ],
  "sources": [
    {
      "label": "OWASP: Authorization Cheat Sheet",
      "url": "https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html"
    }
  ]
},
{
  "slug": "houston-purchase-order-approval-quickbooks-integration",
  "title": "Custom purchase order approval and QuickBooks integration for Houston businesses",
  "description": "Design a purchase requisition and approval workflow that connects approved orders to QuickBooks Online without duplicate accounting records.",
  "market": "US",
  "area": "Houston, Texas",
  "industry": "Business operations",
  "service": "API & Systems Integration",
  "focus": "api-systems-integration",
  "sections": [
    {
      "heading": "When is a custom purchase approval workflow useful?",
      "body": "A Houston business purchasing materials across projects or departments may need approvals that depend on budget, project ownership and supplier terms. Start by distinguishing a purchase request, an approved purchase order, receipt of goods and supplier invoice. Do not treat those records as interchangeable. Define which employees may submit requests, who can approve each category and how exceptions are handled. If existing accounting or procurement software meets those requirements through configuration, use that option before building another system."
    },
    {
      "heading": "Define the accounting integration boundary",
      "body": "Keep the procurement workflow responsible for internal approvals and let the authorised accounting system own the financial records assigned to it. Map vendor, item, project and tax fields against the actual QuickBooks Online company configuration. Intuit's developer documentation describes webhook subscriptions for companies authorised through OAuth. Use notifications to trigger reconciliation where supported, and retrieve the necessary current record to obtain the full accounting transaction."
    },
    {
      "heading": "Prevent duplicate orders when requests are retried",
      "body": "Give every approved order an internal identifier and record its corresponding external identifier after a successful integration. If a request times out after being accepted, reconcile before creating a second record. Store a clear state for pending synchronisation, successful transfer and exceptions requiring finance review. Protect accounting tokens on the server, limit access to finance operations and record who approved a transaction. If the approved amount changes materially, route the changed order through the appropriate approval policy again."
    },
    {
      "heading": "What to give an integration developer",
      "body": "Prepare the approval matrix, example purchase orders, expected accounting fields and access to an authorised test company. Test an order below the approval threshold, one requiring additional approval, a rejected request, a connection failure, a duplicated event and an accounting record changed by finance staff. Include reconciliation, token renewal and error alerts in the maintenance scope. The result is a traceable purchasing workflow with approval and reconciliation records."
    }
  ],
  "sources": [
    {
      "label": "Intuit: Configure QuickBooks Online webhooks",
      "url": "https://static.developer.intuit.com/output_html/qbo/docs/develop/webhooks/configure-webhooks.html"
    },
    {
      "label": "OWASP: Authorization Cheat Sheet",
      "url": "https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html"
    }
  ]
},
{
  "slug": "new-jersey-warehouse-barcode-stock-reconciliation-software",
  "title": "Warehouse inventory software development: barcode stock reconciliation",
  "description": "A development brief for warehouse teams that need scan-based cycle counts, discrepancy review and inventory integration.",
  "market": "US",
  "area": "New Jersey",
  "industry": "Warehousing & logistics",
  "service": "Custom Software Development",
  "focus": "custom-software-development",
  "sections": [
    {
      "heading": "Design around the physical stock-count process",
      "body": "A New Jersey warehouse handling multiple customer accounts, storage locations or product categories needs counts that can be traced back to the relevant item and bin. Identify the current warehouse system, scanner devices, labels and location hierarchy. Decide whether the task is a full count, cycle count or exception check. A stock count is a recorded observation, not an immediate instruction to overwrite the inventory balance. Assign each count session a unique reference and retain the person, time and location associated with it."
    },
    {
      "heading": "Translate barcodes into unambiguous inventory records",
      "body": "Use a product catalogue that maps supported barcodes to the correct item and unit of measure. GS1 explains the relationship between product identifiers and scannable barcodes; your own bin labels or internal identifiers may need a separate mapping. If a code matches several packaging quantities, ask the operator to resolve it rather than guessing. Support unreadable labels and manually entered counts with appropriate validation. Keep lot or serial tracking separate when those attributes matter to the warehouse."
    },
    {
      "heading": "Review discrepancies before updating stock",
      "body": "Compare counted quantities against a clearly identified inventory snapshot. If goods moved during the count, reconcile the relevant transactions rather than attributing every difference to shrinkage. Give supervisors a queue for recounts and adjustments, including reason codes and approval history. Post an approved adjustment to the system of record once and record its external reference. Keep failed or pending adjustments visible so a retry does not create a second inventory change."
    },
    {
      "heading": "Test scanners, connectivity and reconciliation together",
      "body": "Supply representative labels, sample product exports, bin identifiers and inventory adjustment rules. Test duplicate scans, case-to-unit conversion, unknown barcodes, an interrupted count, a concurrent stock movement and a rejected adjustment. Verify the workflow on the actual warehouse devices and network. Include staff permissions, data export and error recovery in the estimate. These requirements distinguish a useful reconciliation system from a simple barcode scanning demonstration."
    }
  ],
  "sources": [
    {
      "label": "GS1: GTINs and barcodes",
      "url": "https://support.gs1.org/support/solutions/articles/43000734095-how-do-gs1-gtins-and-barcodes-work-/"
    },
    {
      "label": "Android Developers: Offline-first app architecture",
      "url": "https://developer.android.com/topic/architecture/data-layer/offline-first"
    }
  ]
}
,
{
  "slug": "sheffield-digital-job-traveller-machining-software",
  "title": "Digital job traveller software for Sheffield machining workshops",
  "description": "Plan a custom shop-floor work-order system that connects job travellers, operation sign-offs, drawing revisions and production exceptions.",
  "market": "UK",
  "area": "Sheffield",
  "industry": "Manufacturing",
  "service": "Custom Software Development",
  "focus": "custom-software-development",
  "sections": [
    {
      "heading": "What is a digital job traveller?",
      "body": "A digital job traveller is a work-order record that accompanies a part or batch through its production route. For a Sheffield machining workshop, it can replace paper job packs with a tablet or workstation interface showing the current operation, drawing revision, required checks and handover notes. Start by mapping the existing route from material preparation through machining, inspection and dispatch. Keep the work-order number separate from the traveller revision so an updated instruction does not create a second job."
    },
    {
      "heading": "Specify the workshop's actual production sequence",
      "body": "Each operation needs a work centre, planned sequence, prerequisite, assigned operator and completion status. The system must allow the supervisor to record a legitimate route change, such as subcontracted finishing, without erasing the previous plan. A job at inspection should not appear complete simply because machining has finished. Sage's manufacturing documentation provides an example of work-order records and printable job travellers; a custom interface can extend an existing ERP rather than replace its accounting or production planning functions."
    },
    {
      "heading": "Control drawings, sign-offs and nonconformities",
      "body": "Attach the released drawing revision and inspection instructions to the job. When engineering changes a drawing, identify which open jobs are affected and require the appropriate release decision. Record a measured result, operator and timestamp for each required check. A failed inspection can create a rework operation or hold the batch for review. Preserve the original observation and link the corrected result instead of replacing it. Give operators access to assigned work and reserve release permissions for authorised staff."
    },
    {
      "heading": "What to supply for a software quotation",
      "body": "Provide a redacted paper traveller, a typical operation route, sample material and inspection identifiers, and the ERP's supported integration options. Demonstrate a normal job, a changed drawing, a partial batch, a failed inspection and a network interruption. Establish whether tablets, barcode scanning or offline operation are required before choosing the architecture. Acceptance criteria should include a traceable completed job record and a clear work-centre queue. An initial release can focus on one production cell before expanding to other routes."
    }
  ],
  "sources": [
    {
      "label": "Sage: Manufacturing work orders",
      "url": "https://documentation.eu.erp.sage.com/en-GB/Manufacturing/Work_order.htm"
    },
    {
      "label": "OWASP: Authorization Cheat Sheet",
      "url": "https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html"
    }
  ]
},
{
  "slug": "bristol-dental-booking-widget-accessibility-development",
  "title": "Dental website development: accessible online appointment booking",
  "description": "Specify an accessible appointment booking journey for dental practice websites, including keyboard navigation, error states and third-party booking integration.",
  "market": "UK",
  "area": "Bristol",
  "industry": "Healthcare & clinics",
  "service": "Custom Website Development",
  "focus": "custom-website-development",
  "sections": [
    {
      "heading": "Which parts of dental booking need development?",
      "body": "A Bristol dental practice website should let patients identify the practice, understand available appointments and reach the correct booking system on a phone or desktop. Start with the existing appointment provider and determine whether it offers a hosted booking page, an embedded widget or an authorised API. The development scope should cover the complete patient journey, including the provider's screens and the return to the practice website. A website enquiry is not a confirmed appointment; make that distinction clear in every confirmation message."
    },
    {
      "heading": "Make appointment controls usable without a mouse",
      "body": "Every date, time and appointment-type control needs a visible purpose and an accessible name. W3C's forms guidance explains how labels associate controls with their meaning. Use native inputs where appropriate, clear keyboard focus indicators and text-based errors. When a date picker opens, provide predictable navigation and a way to close it. If no slots are available, offer an alternative date or the practice's actual contact route. Do not leave patients facing an empty widget or an unlabeled error icon."
    },
    {
      "heading": "Integrate only the data needed for booking",
      "body": "Keep general website enquiries separate from any clinical information collected by the authorised appointment system. Agree what details the practice needs and which system is responsible for storing them. Do not place patient names, contact details or treatment selections in public analytics URLs. Verify the provider's integration and privacy arrangements with the practice before implementation. Where an inaccessible third-party widget cannot be repaired by the website developer, use an accessible supported alternative or coordinate remediation with the vendor."
    },
    {
      "heading": "Test the patient journey before launch",
      "body": "Include mobile and desktop booking, keyboard-only navigation, screen-reader checks, unavailable slots, invalid fields, a failed provider request and a genuine confirmed booking in the authorised test environment. Test zoom, contrast and navigation when the provider opens a different origin. Supply a list of actual appointment types and the current booking provider when requesting a quotation. Deliverables include accessible website controls, booking integration and a documented set of accessibility test results."
    }
  ],
  "sources": [
    {
      "label": "W3C: Web Content Accessibility Guidelines",
      "url": "https://www.w3.org/TR/WCAG22/"
    },
    {
      "label": "W3C: Labelling form controls",
      "url": "https://www.w3.org/WAI/tutorials/forms/labels/"
    }
  ]
},
{
  "slug": "nottingham-shopify-b2b-quote-approval-workflow",
  "title": "Shopify B2B development: quote approvals and draft orders",
  "description": "Plan account-based quotation, buyer approval and draft order integration for a trade supplier using Shopify.",
  "market": "UK",
  "area": "Nottingham",
  "industry": "Retail & e-commerce",
  "service": "E-commerce Development",
  "focus": "ecommerce-development",
  "sections": [
    {
      "heading": "When does a trade storefront need quotation approval?",
      "body": "A Nottingham supplier selling materials or equipment to business customers may need to issue a quote before an order becomes payable. Model a quotation as a versioned proposal, not a completed order. Capture product identifiers, pack quantities, customer-specific prices, delivery assumptions and an expiry date. Define who can request, revise and accept a quote. A customer should be able to identify which version they accepted without comparing email attachments manually."
    },
    {
      "heading": "Use the existing commerce platform's B2B capabilities first",
      "body": "Shopify's developer documentation describes draft orders associated with a purchasing company. Depending on the merchant's plan and configuration, those capabilities may support the required workflow without replacing checkout. Determine which company and company location are purchasing, which catalogue is applicable and whether buyer approval is handled in Shopify or another system. Keep supplier-negotiated pricing and financial terms on the server rather than exposing them as editable browser fields."
    },
    {
      "heading": "Handle revisions, expiry and conversion to an order",
      "body": "Create a new quote revision when quantities, prices or delivery terms change. Acceptance must apply to the exact revision shown to the buyer. If a quote expires or a product becomes unavailable, show the reason and route the buyer to a revised proposal. On conversion, revalidate the eligible customer and stock rules, then create or reconcile the corresponding draft order. Use stable integration identifiers to prevent double creation when a network response is lost."
    },
    {
      "heading": "Define the acceptance tests for your integration",
      "body": "Provide an example trade account, sample price rules, approval requirements, Shopify plan and any existing ERP interface. Test a quote for two accounts with different prices, a revised quote, an expired acceptance, a failed draft-order request and a retry. Confirm which party owns the final order, payment and dispatch statuses. Estimate the custom development against available platform capabilities before committing to a replacement storefront. A well-defined integration should preserve the merchant's catalogue and established fulfilment operations."
    }
  ],
  "sources": [
    {
      "label": "Shopify developer documentation: B2B draft orders",
      "url": "https://shopify.dev/docs/apps/build/b2b/draft-orders"
    },
    {
      "label": "OWASP: Authorization Cheat Sheet",
      "url": "https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html"
    }
  ]
},
{
  "slug": "atlanta-equipment-rental-maintenance-blackout-booking-system",
  "title": "Equipment rental booking system development: availability and maintenance",
  "description": "Specify a rental availability engine for individual assets, maintenance windows, temporary holds and confirmed bookings.",
  "market": "US",
  "area": "Atlanta, Georgia",
  "industry": "Equipment rental",
  "service": "Web & App Engineering",
  "focus": "web-app-engineering",
  "sections": [
    {
      "heading": "What makes an equipment availability calendar reliable?",
      "body": "An Atlanta equipment rental operator may receive bookings for identical machines at different depots. Define whether a reservation is for a product category, a particular asset or an assembled kit. Availability depends on the requested dates, assigned location, current bookings, planned maintenance and turnaround time. The customer-facing calendar is a view of these records, not the authority for accepting a reservation. The backend must evaluate availability again when a customer confirms."
    },
    {
      "heading": "Prevent overlapping reservations and maintenance windows",
      "body": "Represent a confirmed rental and a maintenance blackout as time intervals with clear boundary rules. Decide when a temporary hold expires and how pickup, delivery and return buffers affect the interval. PostgreSQL's range-type documentation explains how exclusion constraints can prevent overlapping ranges. For individually assigned assets, a database-level constraint or equivalent transactional control can protect against concurrent reservations. Category-level stock and multi-asset kits require additional capacity and allocation rules."
    },
    {
      "heading": "Keep maintenance and booking statuses distinct",
      "body": "A returned machine may need inspection before being offered again. Record the return, inspection and release separately. A damaged asset should be unavailable until an authorised staff member clears it, even if its previous booking has ended. If maintenance conflicts with a confirmed future rental, flag the affected order for staff action and communicate an approved alternative to the customer. Do not silently move bookings between depots or promise equipment that has not been allocated."
    },
    {
      "heading": "Acceptance tests for a custom rental system",
      "body": "Supply the equipment list, depot rules, maintenance process, pricing model and current rental software. Test two customers attempting the same asset concurrently, a maintenance blackout, an expired hold, a late return and a cancelled order. Verify that a payment failure does not produce a confirmed rental. If existing software offers a suitable availability API, a customer-facing integration may be enough. Scope any custom engine around the rules the existing system cannot enforce."
    }
  ],
  "sources": [
    {
      "label": "PostgreSQL: Range types and non-overlapping constraints",
      "url": "https://www.postgresql.org/docs/current/rangetypes.html"
    },
    {
      "label": "OWASP: Authorization Cheat Sheet",
      "url": "https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html"
    }
  ]
},
{
  "slug": "phoenix-subcontractor-document-expiration-portal-development",
  "title": "Subcontractor document expiration portal development for Phoenix contractors",
  "description": "Design a construction vendor portal with document versions, expiration tracking, project permissions and exception review.",
  "market": "US",
  "area": "Phoenix, Arizona",
  "industry": "Construction",
  "service": "CMS & Administration Systems",
  "focus": "cms-admin-systems",
  "sections": [
    {
      "heading": "What should a subcontractor document portal track?",
      "body": "A Phoenix general contractor coordinating multiple projects may need to collect insurance certificates, contractual documents and other onboarding records from subcontractors. Define required document categories for each project and supplier type, including who decides whether a record is acceptable. Store the document version, issuer or reference where relevant, applicable company, project association and expiry date if one applies. A missing date should be handled explicitly rather than interpreted as permanent validity."
    },
    {
      "heading": "Build a review and renewal workflow",
      "body": "Allow a subcontractor to upload a replacement document while keeping the previous approved version available to authorised reviewers. Separate submitted, approved, rejected and expired states. Configure reminders before the expiry date according to the contractor's policy. An uploaded renewal should not automatically approve the vendor or override a reviewer’s decision. Show the project team which requirements are outstanding and give authorised staff an exception process with a recorded reason."
    },
    {
      "heading": "Protect vendor documents and project access",
      "body": "Apply server-side permission checks to every document request. OWASP's file upload guidance recommends validating uploaded files and isolating storage; restrict accepted types and sizes and scan files before making them available. A subcontractor must not access another company's documents by changing an identifier. Keep private attachments out of public media libraries and search indexes. Store only the records required by the actual onboarding process and set retention with the business."
    },
    {
      "heading": "Specify a useful first release",
      "body": "Provide the existing document checklist, anonymised sample files, reviewer roles and reminder rules. Test a new vendor, an expired certificate, a rejected renewal, an unauthorised download and a reminder delivery failure. Confirm whether vendor records should be synchronised with an existing construction or accounting platform. Define acceptance criteria for document visibility, expiry reminders, reviewer decisions and access permissions."
    }
  ],
  "sources": [
    {
      "label": "OWASP: File Upload Cheat Sheet",
      "url": "https://cheatsheetseries.owasp.org/cheatsheets/File_Upload_Cheat_Sheet.html"
    },
    {
      "label": "OWASP: Authorization Cheat Sheet",
      "url": "https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html"
    }
  ]
},
{
  "slug": "denver-multi-brand-franchise-website-design-system",
  "title": "Multi-brand franchise website design systems for Denver operators",
  "description": "Plan reusable accessible website components, brand tokens and location templates for a franchise group operating several brands.",
  "market": "US",
  "area": "Denver, Colorado",
  "industry": "Franchise businesses",
  "service": "Design Systems",
  "focus": "design-systems",
  "sections": [
    {
      "heading": "What should a multi-brand design system share?",
      "body": "A Denver franchise operator with several customer-facing brands can share engineering components without making every brand look identical. Begin with repeated website journeys: find a location, explore a service, view opening hours and contact the appropriate team. Identify which interaction patterns can be shared and which presentation rules differ. Define design tokens for typography, spacing, colors and component states, with controlled brand-level overrides. Keep accessible interaction behavior consistent across themes."
    },
    {
      "heading": "Design components around content and local operations",
      "body": "Create a location card, service information block, opening-hours component, navigation pattern and enquiry form with explicit content fields. Define how components behave when optional information is absent or a location name is long. Local teams can manage their actual contact information while central administrators maintain the approved component set. Avoid separate visual implementations for every branch. A shared component can support several brands when its content and theme contract are documented."
    },
    {
      "heading": "Validate accessibility across every theme",
      "body": "W3C's accessibility guidance covers keyboard interaction, labels, focus and contrast. Test each brand's actual token combinations to confirm readability and interaction in every theme. Provide visible focus states and meaningful error messages. Check mobile layouts, zoom, long content, keyboard navigation and third-party embeds. Maintain component examples with loading, error, empty and success states so new pages inherit predictable behavior."
    },
    {
      "heading": "Deliver a design system that developers can maintain",
      "body": "Request the brand assets, existing page inventory, local editing roles and the development stack. A useful engagement includes documented tokens, reusable component code, component examples and migration guidance. Pilot the system on one existing brand and one representative location before rolling it out more widely. Test navigation and content ownership across brands. Agree how reusable component code and design tokens are maintained, released and adopted."
    }
  ],
  "sources": [
    {
      "label": "W3C: Designing for web accessibility",
      "url": "https://www.w3.org/WAI/tips/designing/"
    },
    {
      "label": "W3C: Web Content Accessibility Guidelines",
      "url": "https://www.w3.org/TR/WCAG22/"
    }
  ]
},
{
  "slug": "cleaning-company-online-quote-calculator",
  "title": "How to add an online quote calculator to a cleaning company website",
  "description": "Plan a cleaning quote calculator that captures property size, frequency and extras, separates estimates from confirmed prices, and sends usable enquiries to your team.",
  "market": "UK",
  "area": "United Kingdom",
  "industry": "Cleaning & facilities services",
  "service": "Custom Website Development",
  "focus": "custom-website-development",
  "sections": [
    {
      "heading": "Can a cleaning website calculate a reliable quote?",
      "body": "Yes, when the cleaning company has a defined pricing model. A website can estimate a price from property type, size, frequency and optional extras, then send the details to the team for confirmation. For commercial sites, end-of-tenancy work or unusual conditions, use a request for a site survey rather than pretending that a short form can produce a binding quotation. Make the distinction between estimate and confirmed price visible before the customer submits. For example, a recurring office clean could collect floor area, visit frequency and access restrictions, then route requests outside the agreed size or coverage range to a survey. A domestic clean could use room counts and optional extras. The same website should let the manager change those rules independently, rather than applying a domestic price formula to a commercial contract."
    },
    {
      "heading": "Which questions should a cleaning quote form ask?",
      "body": "Start with service type and postcode, then show only questions needed for that service. A domestic clean may need bedroom and bathroom counts, while an office clean may need approximate floor area, operating hours and visit frequency. Ask whether supplies or specialist tasks are required only if they affect the estimate. Capture contact details after the customer understands the next step. Keep pricing assumptions editable so a manager can change rates without asking a developer to release the website."
    },
    {
      "heading": "How should estimates become actionable enquiries?",
      "body": "Use a pricing-rule version and record the selected inputs with every submission. Send the office a reference, service details, contact information and estimate; the customer should receive the same reference and a clear explanation of whether a survey or confirmation is required. Store the enquiry in an inbox rather than relying on email alone. Protect the price calculation on the server and test missing postcodes, unsupported services, invalid dimensions and repeated submissions."
    },
    {
      "heading": "When is bespoke development worth it?",
      "body": "A simple enquiry form is enough if almost every job needs an individual quotation. Choose a calculator when repeatable services have consistent rules and the team can maintain them. Custom development becomes more useful when commercial and domestic services require different flows, the quote needs to connect to scheduling or CRM, or staff must approve exceptions. The scope and cost depend on the rule complexity, existing systems and whether an administration interface is needed."
    },
    {
      "heading": "What to send a developer before requesting a quote",
      "body": "Prepare three real jobs with their expected prices, a service list, postcode coverage, the price rules you can share, exceptions that require a survey and examples of your current enquiry messages. Agree acceptance tests: the calculator must produce the expected estimate for each example, save one enquiry, survive a notification failure and remain usable on mobile. HavocX can scope a website and quotation workflow around these inputs, rather than selling a generic calculator."
    }
  ],
  "sources": [
    {
      "label": "GOV.UK Service Manual: structuring forms",
      "url": "https://www.gov.uk/service-manual/design/form-structure"
    }
  ]
},
{
  "slug": "replace-excel-spreadsheets-with-business-software",
  "title": "How to replace Excel spreadsheets with custom business software",
  "description": "A practical migration plan for businesses outgrowing shared spreadsheets: records, permissions, approvals, imports, reporting and when a custom web app makes sense.",
  "market": "US",
  "area": "United States",
  "industry": "Business operations",
  "service": "Custom Software Development",
  "focus": "custom-software-development",
  "sections": [
    {
      "heading": "What can replace a spreadsheet-based business process?",
      "body": "A custom web application can replace shared spreadsheets when several people need to edit the same records, follow approval rules or see a reliable audit trail. A spreadsheet is still a good choice for individual analysis or a stable, small process. Before commissioning software, compare a managed database tool, an industry product and a bespoke application. Build custom software only where the workflow or integration requirements justify the ownership and maintenance cost."
    },
    {
      "heading": "Turn the workbook into a data model",
      "body": "Inventory each sheet and mark which columns represent customers, jobs, products, transactions or calculated reports. Assign a durable identifier to each entity and identify duplicate records, missing values and formula dependencies. Do not simply reproduce the workbook as a web grid. Consider an illustrative service business where one tab holds customers, another holds jobs, and a third uses manually copied totals. The application can link each job to one customer ID, record the approved price and status once, and calculate the report from those records. The migration acceptance check is whether staff can trace a report total back to its source jobs, including corrected and cancelled records. Separate editable records from derived totals; make calculated values reproducible from stored inputs. Record which staff roles can create, approve or amend each type of record."
    },
    {
      "heading": "Migrate without losing operational history",
      "body": "Use a sample export to develop the importer and produce an exception report. Preserve the original file as a controlled backup, define a mapping for every required field, and reconcile counts and financial totals before accepting the import. Start with one representative workflow, run the old and new processes in parallel for an agreed period, and freeze changes to the old workbook only after the business has signed off the replacement. Protect personal data during testing."
    },
    {
      "heading": "What drives the cost of a replacement system?",
      "body": "The number of record types, validation rules, roles, reports, imports and external systems matters more than the number of spreadsheet tabs. A single approval workflow can be a sensible first release. A multi-department system with accounting synchronization, attachments and granular permissions needs a larger design and test scope. Budget separately for migration, hosting, backups, training and ongoing changes rather than treating the application as a one-off file conversion."
    },
    {
      "heading": "A brief for your software development partner",
      "body": "Share a sanitized workbook, a sample of duplicate or conflicting records, the decisions staff make from it and the reports management relies on. Define five acceptance scenarios, such as two simultaneous edits, a rejected approval, an invalid import, a report reconciliation and recovery after a failed write. HavocX can help identify the smallest useful application and a staged route away from the spreadsheet."
    }
  ],
  "sources": [
    {
      "label": "OWASP: Authorization Cheat Sheet",
      "url": "https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html"
    }
  ]
},
{
  "slug": "customer-portal-for-job-progress-and-documents",
  "title": "How to give customers a portal to track jobs and download documents",
  "description": "Design a customer portal for service businesses that reduces routine status calls while protecting job records, documents and client-specific access.",
  "market": "UK",
  "area": "United Kingdom",
  "industry": "Local service businesses",
  "service": "Web & App Engineering",
  "focus": "web-app-engineering",
  "sections": [
    {
      "heading": "What should customers be able to see in a job portal?",
      "body": "A customer portal gives clients a secure place to see their own jobs, agreed milestones, service reports and documents. Start with the information customers repeatedly request by phone or email. Do not expose internal staff notes, draft prices or information belonging to other clients. A portal is particularly useful when a business manages repeat visits, maintenance jobs or multiple contacts at the same customer organisation."
    },
    {
      "heading": "Design the status history before the interface",
      "body": "Define a small set of meaningful states, such as requested, scheduled, in progress, awaiting customer action and completed. Keep a dated event history and distinguish internal workflow events from customer-visible updates. A customer should understand the next action without needing to interpret internal codes. Connect each document to the correct job and version, and decide whether a replacement document supersedes an older file or whether both must remain visible."
    },
    {
      "heading": "Keep every customer's records separate",
      "body": "Apply access checks to every job lookup, document download and action on the server. A difficult-to-guess link is not an access-control mechanism. Support the roles the business actually needs: staff, a customer contact and perhaps an organisation administrator. Test access using two unrelated customer accounts, a revoked account and a user whose role changes while signed in. Record sensitive document actions and define retention and deletion rules."
    },
    {
      "heading": "Should you buy a portal or commission a custom one?",
      "body": "If a field-service or CRM product already exposes the required statuses and documents, its existing portal may be faster to deploy. Bespoke development is more appropriate when the business uses several systems, needs its own customer experience or must apply a specific set of permissions and approval rules. Price the integration and operational support alongside the interface; the portal needs reliable source data, not just a new screen."
    },
    {
      "heading": "What to include in the project enquiry",
      "body": "List the five questions customers ask most often, a sample service report with sensitive details removed, existing job statuses and the systems that hold the records. Agree the first three self-service actions and a safe fallback when data is temporarily unavailable. HavocX can help scope the web application, data integrations and access boundaries from this brief."
    }
  ],
  "sources": [
    {
      "label": "OWASP: Authorization Cheat Sheet",
      "url": "https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html"
    }
  ]
},
{
  "slug": "connect-website-orders-to-quickbooks-without-duplicates",
  "title": "How to connect website orders to QuickBooks without duplicate records",
  "description": "Plan a custom QuickBooks integration that maps order data, handles failed synchronization, prevents duplicate accounting records and reconciles results.",
  "market": "US",
  "area": "United States",
  "industry": "Retail & e-commerce",
  "service": "API & Systems Integration",
  "focus": "api-systems-integration",
  "sections": [
    {
      "heading": "Can an online store send orders to QuickBooks automatically?",
      "body": "Yes, provided the store and the chosen QuickBooks edition expose the necessary integration capabilities. A connector can transfer order, customer and item information according to agreed accounting rules. Start by deciding which system owns each record and which event should trigger accounting activity: an accepted order, captured payment, shipment or another approved milestone. Confirm the appropriate accounting object with your accountant before implementation."
    },
    {
      "heading": "Map the business rules, not just the fields",
      "body": "Document product identifiers, customer matching, tax handling, discounts, shipping charges, currencies and refunds. Decide how to handle a product missing from the accounting catalogue and whether a customer can be created automatically. Map a handful of real order scenarios, including partial refunds and cancelled orders. Use the current QuickBooks developer documentation to verify the authorized API operations and account requirements."
    },
    {
      "heading": "Prevent repeated requests from creating duplicate entries",
      "body": "Store an integration record keyed to the source order and the intended accounting operation. Where the destination provides an idempotency mechanism, use it according to its documented contract. On an ambiguous timeout, reconcile the destination before retrying a create operation. For example, a store might send order 1042, lose the response and then receive the same webhook again. The integration should identify that order and its intended accounting operation, inspect the existing mapping or supported destination lookup, and send uncertain cases to review rather than creating a second transaction. A separate refund event must have its own operation identity; it is not a reason to overwrite the original sale. Queue recoverable failures, keep a controlled manual review path and never mark an order synchronized merely because an HTTP request was sent."
    },
    {
      "heading": "Test synchronization and reconciliation",
      "body": "Use test company data before connecting production accounts. Verify a normal order, repeated webhook, expired authorization, unavailable provider, corrected item mapping and refund. Compare the source totals and destination records after processing. Provide an administrator with the source reference, destination reference, last synchronization result and actionable error information without exposing tokens or payment details."
    },
    {
      "heading": "What determines integration scope and cost?",
      "body": "Complexity depends on the commerce platform, accounting edition, number of stores, exception rules and expected reconciliation workflow. A supported off-the-shelf connector may already cover standard orders. A custom integration makes sense when rules or systems are not supported by an existing connector. Share the platforms, sample order data and accounting workflow with HavocX to scope the API integration."
    }
  ],
  "sources": [
    {
      "label": "QuickBooks Online developer documentation",
      "url": "https://developer.intuit.com/app/developer/qbo/docs/"
    }
  ]
},
{
  "slug": "online-booking-system-for-service-businesses",
  "title": "How to build an online booking system that avoids double bookings",
  "description": "Scope a booking website or application around staff availability, service duration, time zones, cancellation rules and safe confirmation.",
  "market": "US",
  "area": "United States",
  "industry": "Local service businesses",
  "service": "Web & App Engineering",
  "focus": "web-app-engineering",
  "sections": [
    {
      "heading": "How does an online booking system prevent double bookings?",
      "body": "The availability displayed in a browser is only a snapshot. A reliable booking system rechecks capacity on the server when the customer confirms and records the reservation through a transaction or another concurrency-safe mechanism. If two customers request the final slot, one must receive a clear alternative rather than both receiving a confirmation. For appointment requests that require manual approval, show a pending state instead of a confirmed reservation."
    },
    {
      "heading": "Define the resources and availability rules",
      "body": "Decide what is being reserved: a staff member, room, vehicle, location or a combination of resources. Specify service duration, travel or cleanup buffers, opening hours, holidays and capacity. Store times consistently and display them in the customer's intended time zone. If your team operates across regions, test daylight-saving changes and clarify which local time is used for each location."
    },
    {
      "heading": "Handle changes, deposits and cancellations safely",
      "body": "Define whether a customer can reschedule, how long a temporary hold lasts and when capacity becomes available again. If deposits are required, use a supported payment provider and separate the booking state from the payment state. Verify provider notifications before marking a deposit paid, and reconcile ambiguous payment outcomes before retrying. Send a confirmation only after the agreed booking conditions have been satisfied."
    },
    {
      "heading": "Choose an existing scheduler or custom development",
      "body": "An established scheduling product is often sufficient for fixed appointments and a small team. Consider a custom booking application when resource combinations, territory rules, pricing, capacity or existing system integrations are not supported. The quote should include administration tools, availability management, notification failures and testing concurrent requests, not merely a calendar design."
    },
    {
      "heading": "Prepare a useful booking-system brief",
      "body": "List the services, durations, staff or assets, location rules, cancellation policy and existing calendar or payment tools. Give examples of a valid appointment, overlapping appointment, blocked resource and rescheduled visit. HavocX can use those scenarios to define the booking architecture and first release. Keep customer data collection limited to what the service needs."
    }
  ],
  "sources": [
    {
      "label": "GOV.UK Service Manual: structuring forms",
      "url": "https://www.gov.uk/service-manual/design/form-structure"
    },
    {
      "label": "OWASP: Authorization Cheat Sheet",
      "url": "https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html"
    }
  ]
},
{
  "slug": "replace-email-job-requests-with-approval-system",
  "title": "How to replace email-based job requests with a digital approval system",
  "description": "Plan a request and approval workflow for teams losing jobs in shared inboxes: routing, priorities, permissions, handovers and reporting.",
  "market": "UK",
  "area": "United Kingdom",
  "industry": "Business operations",
  "service": "CRM & ERP Systems",
  "focus": "crm-erp-development",
  "sections": [
    {
      "heading": "What is a better way to manage job requests than email?",
      "body": "Use a central request record with an owner, status and next action when work regularly gets lost in shared inboxes. Email can remain an intake or notification channel, but it should not be the only record of whether work has been approved or completed. A structured application can show outstanding requests, route them to the correct team and retain the decision history."
    },
    {
      "heading": "Agree the request types and approval rules",
      "body": "Start with the highest-volume request type. Capture only information that affects routing or approval, then define the reviewer, the criteria for escalation and what happens when a request is incomplete. Avoid copying every exception in the existing email process into version one. Use a clear status model and allow authorized staff to return a request for clarification rather than creating conflicting copies."
    },
    {
      "heading": "Create an inbox that supports handovers",
      "body": "Give each request a durable reference, assigned owner and relevant due date. Provide filters for new, waiting, approved and completed work, and record changes as events rather than overwriting the history. Separate private notes from any customer-visible response. Establish permissions for submitting, approving and reporting, and test staff transfers and revoked access."
    },
    {
      "heading": "Integrate only where it reduces real work",
      "body": "A CRM may already hold customer records, while an accounting or ERP product may own financial transactions. Decide which system is authoritative before building a connection. Start with one reliable integration, handle exceptions in a review queue and avoid silently copying stale information into several systems. An existing workflow tool may be preferable if the business has standard rules."
    },
    {
      "heading": "How to scope a custom workflow project",
      "body": "Prepare anonymised examples of requests, approval emails and management reports. Identify the people responsible for each decision and describe the failures the new system must prevent. Measure current processing time and missed handovers so the business can compare results after release. HavocX can scope a small request-management or CRM extension around the actual process."
    }
  ],
  "sources": [
    {
      "label": "GOV.UK Service Manual: structuring forms",
      "url": "https://www.gov.uk/service-manual/design/form-structure"
    },
    {
      "label": "OWASP: Authorization Cheat Sheet",
      "url": "https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html"
    }
  ]
}
];

const projectBriefs:Record<string,[string,string]>={
  "london-trades-website-quote-system": [
    "Website quote system: scope of work",
    "A first release can include a responsive service website, postcode coverage checker, conditional quote form and an enquiry inbox with status updates. Prepare a sample postcode list, job categories and quote routing rules. Test a London postcode inside and outside coverage, an incomplete request and a notification failure."
  ],
  "manchester-independent-retail-ecommerce-checkout": [
    "E-commerce development brief for click-and-collect",
    "Specify product variants, stock synchronisation, delivery postcode rules and collection instructions. A first release should support one complete delivery order and one collection order from basket through fulfilment. Include a handover for catalogue editing, inventory adjustments and refund handling."
  ],
  "new-york-city-restaurant-online-ordering-development": [
    "Direct restaurant ordering system scope",
    "Start with one location, a maintained menu, modifier pricing, pickup slots and an order dashboard. Add delivery only when coverage and fees are defined. Acceptance should include an unavailable menu item, a kitchen rejection and a reconciled payment. Identify the POS provider and authorised integration access."
  ],
  "austin-texas-b2b-saas-mvp-development": [
    "B2B SaaS MVP deliverables",
    "A focused MVP should include the core workflow, organisation onboarding, role-based access and a deployment-ready data model. A trial with a representative business should exercise account invitations, completion of the workflow, exporting records and support escalation. Agree a pilot success measure before adding billing or advanced reporting."
  ],
  "uk-commercial-cleaning-client-audit-portal": [
    "Commercial cleaning audit portal deliverables",
    "Build a site register, inspection templates, evidence uploads, corrective-action queue and client-specific reports. Include client sign-off and a supervisor view where contracts require them. Accept the release only after two separate customer accounts can view their own reports without accessing each other's records."
  ],
  "birmingham-offline-property-inspection-app-development": [
    "Offline mobile inspection app scope",
    "The minimum useful inspection app includes an assigned-job cache, locally saved checklists, queued photo uploads and clear sync status. Add a supervisor conflict-review screen for overlapping edits. Test the selected phone models without connectivity and demonstrate one completed inspection after reconnection."
  ],
  "bristol-multi-location-cms-publishing-approvals": [
    "Multi-location website CMS deliverables",
    "Start with a branch directory, centrally managed service content, branch-specific permissions and an approval queue. Include a version history and a protected preview of changes. Demonstrate a branch opening-hours edit that updates only its assigned page, then publish a global content change across all applicable locations."
  ],
  "leeds-headless-cms-migration-redirect-checklist": [
    "Headless CMS migration deliverables",
    "Require a URL inventory, content migration map, redirect implementation, validated canonical metadata and a tested enquiry journey. Deliver a production crawl and a post-launch monitoring checklist. Keep the previous deployment available for rollback until the new routing and data have been checked."
  ],
  "chicago-wholesale-trade-pricing-erp-portal-development": [
    "Wholesale ordering and ERP integration scope",
    "The first release can include company accounts, account-specific price lists, case quantities, purchase order submission and ERP order reconciliation. Include a finance review screen for credit exceptions. Demonstrate two approved trade accounts receiving the correct prices and one retried order that produces a single ERP record."
  ],
  "dallas-hvac-equipment-service-history-portal": [
    "HVAC asset history portal deliverables",
    "Create a customer and site hierarchy, equipment register, approved maintenance reports and a property-manager search interface. Link reports to stable equipment identifiers and retain the history of replaced units. Test a site-limited user, a retired asset and a repeat report upload."
  ],
  "houston-purchase-order-approval-quickbooks-integration": [
    "Purchase approval integration scope",
    "Deliver a requisition form, approval matrix, purchase order record, authorised QuickBooks connection and a reconciliation queue. Include explicit mapping for vendors and accounting fields. Demonstrate an approval exception, a retried synchronisation and a financial record corrected through the authorised accounting workflow."
  ],
  "new-jersey-warehouse-barcode-stock-reconciliation-software": [
    "Warehouse cycle counting software deliverables",
    "Provide a bin and item lookup, barcode count session, discrepancy review and approved inventory adjustment integration. Capture unit conversions and unknown labels as exceptions. Demonstrate an interrupted count, a duplicate scan and a supervisor-approved adjustment using representative stock records."
  ],
  "sheffield-digital-job-traveller-machining-software": [
    "Machining job traveller software scope",
    "Include job routing, work-centre queues, drawing revisions, operator sign-offs and nonconformity records. Connect the job identifier to the existing ERP when its integration supports it. Demonstrate a held batch, an approved rework operation and a completed traveller with its original inspection history intact."
  ],
  "bristol-dental-booking-widget-accessibility-development": [
    "Dental appointment integration deliverables",
    "Specify an accessible appointment entry point, integration with the practice's authorised scheduler, labelled controls and clear error states. Include a test plan for keyboard use, narrow screens and failed provider responses. Separate general website enquiries from appointment or clinical records."
  ],
  "nottingham-shopify-b2b-quote-approval-workflow": [
    "B2B quotation and draft order scope",
    "Deliver company-linked quote requests, versioned proposals, expiry handling and controlled conversion to a Shopify draft order. Test negotiated prices for two companies, a revised quote and a retried conversion. Confirm the merchant's plan and authorised API capabilities before choosing the implementation."
  ],
  "atlanta-equipment-rental-maintenance-blackout-booking-system": [
    "Rental booking engine deliverables",
    "Build an equipment catalogue, date-based availability service, temporary reservation holds and maintenance blackout management. Test simultaneous reservations, an expired hold, an overdue return and release after inspection. Agree the allocation model and payment-confirmation workflow before enabling real reservations."
  ],
  "phoenix-subcontractor-document-expiration-portal-development": [
    "Contractor document portal scope",
    "Provide a subcontractor directory, project-specific document requirements, restricted uploads, expiry reminders and a reviewer dashboard. Record each approval against the exact document version. Test a renewal, a rejected submission, a restricted download and an unavailable notification provider."
  ],
  "denver-multi-brand-franchise-website-design-system": [
    "Franchise design system deliverables",
    "Deliver shared interface components, brand token sets, responsive location templates and documented editing rules. Test two real brand themes, a long branch name and a missing optional field. Include keyboard and contrast checks with the component examples so new locations inherit a consistent interface."
  ]
};
const buyerChecks:Record<string,[string,string]> = {
 "cleaning-company-online-quote-calculator":["When a quote calculator needs custom development","If the price depends only on bedrooms and visit frequency, compare a configurable calculator first. For commercial cleaning, scope a separate survey-request path for floor area, site access, cleaning specification and contract frequency. Test that a domestic estimate cannot accidentally become a confirmed commercial price. Provide your existing price matrix, minimum visit value and an example of a request that needs a survey."],
 "replace-excel-spreadsheets-with-business-software":["What should a spreadsheet replacement proposal include?","Ask for a migration plan with sample record counts, duplicate detection and a reconciliation report. Compare a standard low-code approval workflow with a custom app only after testing your actual permission rules and spreadsheet formulas. Specify which outputs must still export to Excel, which records need an audit history, and how staff can revert to a verified export if the first release fails."],
 "connect-website-orders-to-quickbooks-without-duplicates":["When do native ecommerce connectors stop being enough?","Review the supported QuickBooks Online connector for your store before commissioning custom work. If you need nonstandard item mapping, multi-store order identities or manual review for split refunds, document those exceptions with anonymised sample orders. Ask for a reconciliation report and a demonstration of a repeated event that does not create another financial record."],
};
export const guides:Guide[]=baseGuides.map(guide=>{const brief=projectBriefs[guide.slug]||buyerChecks[guide.slug];return brief?{...guide,sections:[...guide.sections,{heading:brief[0],body:brief[1]}]}:guide;});
