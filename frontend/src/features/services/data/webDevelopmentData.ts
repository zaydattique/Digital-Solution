import type { ServiceDetail } from "@/src/features/services/types";

export type WebDevService = ServiceDetail;

export const webDevServices: readonly WebDevService[] = [
  /* ───────────────────────── 1. Web & App Engineering ───────────────────────── */
  {
    title: "Web & App Engineering",
    slug: "web-app-engineering",
    shortDescription:
      "High‑performance websites, progressive web apps, and native mobile applications built with modern frameworks and pixel‑perfect UI.",
    heroSubtitle: "Craft blazing‑fast digital experiences.",
    deliverables: [
      { title: "Responsive Web Applications", desc: "Server‑rendered or SPA apps optimised for every screen size and device.", iconName: "Globe" },
      { title: "Progressive Web Apps", desc: "Offline‑capable, installable PWAs with push notifications and app‑like UX.", iconName: "Zap" },
      { title: "Native & Cross‑Platform Mobile", desc: "React Native and Flutter apps shipped to iOS and Android simultaneously.", iconName: "Layout" },
      { title: "Design System & Component Library", desc: "Reusable, accessible component libraries that enforce brand consistency.", iconName: "Code2" },
    ],
    workflowSteps: [
      { step: "01", title: "Discovery & Scoping", desc: "Define requirements, user personas, and technical feasibility." },
      { step: "02", title: "UI/UX & Prototyping", desc: "Wireframes, interactive prototypes, and design‑system tokens." },
      { step: "03", title: "Agile Development", desc: "Sprint‑based builds with continuous demos and feedback loops." },
      { step: "04", title: "QA & Launch", desc: "Automated testing, performance audits, and zero‑downtime deployment." },
    ],
    techStack: ["Next.js", "React", "React Native", "Flutter", "TypeScript", "Tailwind CSS", "Vercel", "Figma"],
    faq: [
      { question: "Do you build native mobile apps too?", answer: "Yes — we deliver native iOS/Android or cross‑platform apps with React Native and Flutter." },
      { question: "Can you work with our existing design system?", answer: "Absolutely. We can adopt, extend, or build a new design system from scratch." },
      { question: "How do you handle SEO for SPAs?", answer: "We select appropriate rendering strategies and validate HTML, indexing signals and performance in the deployed application." },
    ],
  },

  /* ───────────────────────── 2. AI Product Development ───────────────────────── */
  {
    title: "AI Product Development",
    slug: "ai-product-development",
    shortDescription:
      "End‑to‑end AI‑powered products — from intelligent chatbots and recommendation engines to computer vision pipelines and LLM integrations.",
    heroSubtitle: "Turn artificial intelligence into real business value.",
    deliverables: [
      { title: "Custom LLM Integrations", desc: "Fine‑tuned GPT, Claude, or open‑source models embedded in your product workflow.", iconName: "Brain" },
      { title: "Intelligent Chatbots & Agents", desc: "Conversational AI with RAG pipelines, tool‑use, and memory for support and sales.", iconName: "Zap" },
      { title: "Recommendation & Personalization", desc: "ML‑driven recommendation engines that boost engagement and revenue.", iconName: "TrendingUp" },
      { title: "Computer Vision Pipelines", desc: "Image classification, object detection, and video analytics solutions.", iconName: "Target" },
    ],
    workflowSteps: [
      { step: "01", title: "Problem Framing", desc: "Identify use cases, define success metrics, and evaluate data readiness." },
      { step: "02", title: "Data Engineering", desc: "Collect, clean, and pipeline data for training and evaluation." },
      { step: "03", title: "Model Development", desc: "Train, fine‑tune, and benchmark models against baselines." },
      { step: "04", title: "Productionisation", desc: "Deploy with monitoring, A/B testing, and continuous retraining." },
    ],
    techStack: ["Python", "PyTorch", "TensorFlow", "LangChain", "OpenAI API", "Pinecone", "FastAPI", "Hugging Face"],
    faq: [
      { question: "Do you work with proprietary data?", answer: "Yes — all data stays within your infrastructure. We sign NDAs and follow strict data governance." },
      { question: "Can you fine‑tune open‑source models?", answer: "Absolutely. We regularly fine‑tune Llama, Mistral, and other open‑weight models." },
      { question: "How do you ensure model reliability?", answer: "Comprehensive evaluation suites, red‑teaming, guardrails, and automated monitoring." },
    ],
  },

  /* ───────────────────────── 3. API & Systems Integration ───────────────────────── */
  {
    title: "API & Systems Integration",
    slug: "api-systems-integration",
    shortDescription:
      "Seamless connectivity between your tools, platforms, and data sources through robust REST/GraphQL APIs, middleware, and event‑driven architecture.",
    heroSubtitle: "Connect every system into one intelligent ecosystem.",
    deliverables: [
      { title: "Custom REST & GraphQL APIs", desc: "Production‑grade APIs with OpenAPI specs, versioning, and rate limiting.", iconName: "Database" },
      { title: "Third‑Party Integrations", desc: "CRM, ERP, payment gateways, and SaaS connectors built to spec.", iconName: "Share2" },
      { title: "Event‑Driven Architecture", desc: "Real‑time data flows with Kafka, RabbitMQ, or AWS EventBridge.", iconName: "Zap" },
      { title: "Legacy System Modernisation", desc: "Wrap legacy systems with modern APIs without disrupting operations.", iconName: "Cpu" },
    ],
    workflowSteps: [
      { step: "01", title: "System Audit", desc: "Map existing systems, data flows, and integration pain points." },
      { step: "02", title: "Architecture Design", desc: "Design API contracts, event schemas, and middleware topology." },
      { step: "03", title: "Build & Integrate", desc: "Develop connectors, transformers, and orchestration logic." },
      { step: "04", title: "Monitor & Scale", desc: "Deploy observability dashboards and auto‑scaling policies." },
    ],
    techStack: ["Node.js", "Express", "GraphQL", "Kafka", "RabbitMQ", "PostgreSQL", "Redis", "Docker"],
    faq: [
      { question: "Can you integrate with our legacy ERP?", answer: "Yes — we build adapter layers and APIs around legacy systems without touching core logic." },
      { question: "Do you support real‑time data sync?", answer: "We assess integration requirements and choose appropriate synchronization methods, including event-driven patterns where suitable." },
      { question: "How do you handle API security?", answer: "OAuth2, API keys, rate limiting, request signing, and comprehensive audit logging." },
    ],
  },

  /* ───────────────────────── 4. Cloud & DevOps ───────────────────────── */
  {
    title: "Cloud & DevOps",
    slug: "cloud-devops",
    shortDescription:
      "Cloud deployment, CI/CD automation and infrastructure planning with practical reliability and rollback considerations.",
    heroSubtitle: "Ship faster. Scale infinitely. Sleep soundly.",
    deliverables: [
      { title: "CI/CD Pipeline Engineering", desc: "Automated build, test, and deploy pipelines with GitHub Actions, GitLab CI, or Jenkins.", iconName: "Code2" },
      { title: "Container Orchestration", desc: "Production Kubernetes clusters with Helm charts, auto‑scaling, and self‑healing.", iconName: "Cpu" },
      { title: "Infrastructure as Code", desc: "Terraform and Pulumi modules for reproducible, auditable cloud environments.", iconName: "FileText" },
      { title: "Observability & SRE", desc: "Prometheus, Grafana, and PagerDuty setups with SLOs and automated alerting.", iconName: "Bell" },
    ],
    workflowSteps: [
      { step: "01", title: "Cloud Assessment", desc: "Evaluate current infrastructure and identify migration or optimisation paths." },
      { step: "02", title: "Architecture Blueprint", desc: "Design VPC topology, networking, IAM, and multi‑region strategy." },
      { step: "03", title: "Provision & Automate", desc: "Deploy IaC modules, configure CI/CD, and containerise workloads." },
      { step: "04", title: "Operate & Optimise", desc: "Cost monitoring, performance tuning, and continuous security hardening." },
    ],
    techStack: ["AWS", "Azure", "GCP", "Terraform", "Kubernetes", "Docker", "GitHub Actions", "Prometheus"],
    faq: [
      { question: "Which cloud providers do you work with?", answer: "AWS, Azure, GCP, and multi‑cloud / hybrid setups." },
      { question: "Can you migrate our on‑prem infrastructure?", answer: "Yes — we plan and execute lift‑and‑shift, re‑platform, or re‑architect migrations." },
      { question: "Do you provide 24/7 support?", answer: "Support arrangements depend on project scope and must be confirmed before an engagement." },
    ],
  },

  /* ───────────────────────── 5. Quality Automation ───────────────────────── */
  {
    title: "Quality Automation",
    slug: "quality-automation",
    shortDescription:
      "Automated testing frameworks, performance benchmarks, and continuous quality gates that catch bugs before your users do.",
    heroSubtitle: "Ship confidently with automated quality at every layer.",
    deliverables: [
      { title: "E2E Test Automation", desc: "Playwright and Cypress suites covering critical user journeys with visual regression.", iconName: "CheckCircle2" },
      { title: "API & Contract Testing", desc: "Automated API validation with Pact, Postman, or custom frameworks.", iconName: "Database" },
      { title: "Performance & Load Testing", desc: "k6 and Locust scripts simulating real‑world traffic and identifying bottlenecks.", iconName: "BarChart3" },
      { title: "CI Quality Gates", desc: "Automated linting, security scanning, and coverage thresholds in every pipeline.", iconName: "Target" },
    ],
    workflowSteps: [
      { step: "01", title: "Quality Audit", desc: "Assess current testing gaps, flakiness, and coverage blind spots." },
      { step: "02", title: "Strategy & Framework", desc: "Design test pyramid, select tools, and define quality KPIs." },
      { step: "03", title: "Automate & Integrate", desc: "Build test suites and wire them into CI/CD as mandatory gates." },
      { step: "04", title: "Report & Iterate", desc: "Dashboards, trend analysis, and continuous test maintenance." },
    ],
    techStack: ["Playwright", "Cypress", "Jest", "k6", "Postman", "Pact", "SonarQube", "GitHub Actions"],
    faq: [
      { question: "Can you automate tests for our existing app?", answer: "Yes — we retrofit automation onto legacy and modern codebases alike." },
      { question: "Do you handle mobile app testing?", answer: "Absolutely — Appium and Detox for native, Playwright for mobile web." },
      { question: "How do you reduce flaky tests?", answer: "Isolation, deterministic data, retry policies, and root‑cause analysis for every flake." },
    ],
  },
{
  "slug": "custom-website-development",
  "title": "Custom Website Development",
  "heroSubtitle": "A website built around your business, not a template.",
  "shortDescription": "Responsive, accessible websites with editable content, search-friendly rendering and clearly defined conversion journeys.",
  "deliverables": [
    {
      "title": "Content architecture",
      "desc": "Map navigation, page types and editorial ownership.",
      "iconName": "Code2"
    },
    {
      "title": "Website implementation",
      "desc": "Build responsive layouts with semantic markup and reusable components.",
      "iconName": "Code2"
    },
    {
      "title": "Publishing and handover",
      "desc": "Configure editable content, permissions and practical handover documentation.",
      "iconName": "Code2"
    },
    {
      "title": "Launch checks",
      "desc": "Review redirects, form handling and performance before release.",
      "iconName": "Code2"
    }
  ],
  "workflowSteps": [
    {
      "step": "01",
      "title": "Discovery",
      "desc": "Identify audience, content and objectives."
    },
    {
      "step": "02",
      "title": "Structure",
      "desc": "Agree information architecture and representative layouts."
    },
    {
      "step": "03",
      "title": "Implementation",
      "desc": "Build pages and connected forms."
    },
    {
      "step": "04",
      "title": "Release preparation",
      "desc": "Test responsive layouts, accessibility and redirects."
    }
  ],
  "techStack": [
    "Next.js",
    "React",
    "TypeScript"
  ],
  "faq": [
    {
      "question": "Can you replace an existing website?",
      "answer": "Yes, after a review of current URLs, hosting and integration requirements. A redirect plan can form part of the migration."
    },
    {
      "question": "Can our team edit the site?",
      "answer": "A CMS can be included so authorised editors manage content without code changes."
    }
  ]
},
{
  "slug": "mobile-app-development",
  "title": "Mobile App Development",
  "heroSubtitle": "Build the mobile experience around the task it needs to solve.",
  "shortDescription": "Mobile applications for customers and operational teams, with agreed device support, secure account flows and backend integrations.",
  "deliverables": [
    {
      "title": "Product flows",
      "desc": "Define onboarding, permissions and core mobile journeys.",
      "iconName": "Code2"
    },
    {
      "title": "Application development",
      "desc": "Implement screens, state, networking and accessibility for agreed platforms.",
      "iconName": "Code2"
    },
    {
      "title": "Backend integration",
      "desc": "Connect authenticated endpoints and handle network failures.",
      "iconName": "Code2"
    },
    {
      "title": "Release preparation",
      "desc": "Prepare device testing, store submission materials and support procedures.",
      "iconName": "Code2"
    }
  ],
  "workflowSteps": [
    {
      "step": "01",
      "title": "Scope",
      "desc": "Confirm platforms, devices, offline needs and data handling."
    },
    {
      "step": "02",
      "title": "Prototype",
      "desc": "Validate key flows on representative screens."
    },
    {
      "step": "03",
      "title": "Build",
      "desc": "Implement app and backend contracts in increments."
    },
    {
      "step": "04",
      "title": "Device QA",
      "desc": "Check permissions, network conditions and store requirements."
    }
  ],
  "techStack": [],
  "faq": [
    {
      "question": "Do we need separate iOS and Android apps?",
      "answer": "The approach depends on device features, budget and maintenance. We assess native and cross-platform options before development."
    },
    {
      "question": "Can an app connect to our existing system?",
      "answer": "Yes, where suitable APIs and authorisation are available; existing interfaces are reviewed first."
    }
  ]
},
{
  "slug": "custom-software-development",
  "title": "Custom Software Development",
  "heroSubtitle": "Software shaped by the way your organisation operates.",
  "shortDescription": "Custom business software for workflows that do not fit existing products, including role-based administration, integrations and reporting.",
  "deliverables": [
    {
      "title": "Workflow specification",
      "desc": "Document current processes, exceptions and acceptance criteria.",
      "iconName": "Code2"
    },
    {
      "title": "Business application",
      "desc": "Build agreed modules, permissions and validation rules.",
      "iconName": "Code2"
    },
    {
      "title": "Data and reporting",
      "desc": "Design persistent records, queryable reports and exports.",
      "iconName": "Code2"
    },
    {
      "title": "Operational handover",
      "desc": "Document maintenance, deployment and recovery.",
      "iconName": "Code2"
    }
  ],
  "workflowSteps": [
    {
      "step": "01",
      "title": "Analyse",
      "desc": "Map business rules and manual bottlenecks."
    },
    {
      "step": "02",
      "title": "Architect",
      "desc": "Define modules, data relationships and security boundaries."
    },
    {
      "step": "03",
      "title": "Implement",
      "desc": "Build workflows in reviewable releases."
    },
    {
      "step": "04",
      "title": "Validate",
      "desc": "Test realistic scenarios and data integrity."
    }
  ],
  "techStack": [
    "TypeScript",
    "Node.js",
    "PostgreSQL"
  ],
  "faq": [
    {
      "question": "When is bespoke software worthwhile?",
      "answer": "When important workflows cannot be addressed reliably by existing products or integrations. Compare build and buy options during scoping."
    },
    {
      "question": "Can you migrate existing data?",
      "answer": "A migration may be included after inspecting data quality, formats and retention needs."
    }
  ]
},
{
  "slug": "saas-mvp-development",
  "title": "SaaS & MVP Development",
  "heroSubtitle": "Validate the product with a focused, maintainable first release.",
  "shortDescription": "SaaS and MVP builds that prioritise core user workflows, account boundaries, data integrity and extensible architecture.",
  "deliverables": [
    {
      "title": "MVP scope",
      "desc": "Define the smallest useful product and how to assess it.",
      "iconName": "Code2"
    },
    {
      "title": "Account and product flows",
      "desc": "Implement agreed onboarding, permissions and core product features.",
      "iconName": "Code2"
    },
    {
      "title": "Service foundations",
      "desc": "Establish APIs, database relationships and operational boundaries.",
      "iconName": "Code2"
    },
    {
      "title": "Release readiness",
      "desc": "Review testing, monitoring and deployment before onboarding users.",
      "iconName": "Code2"
    }
  ],
  "workflowSteps": [
    {
      "step": "01",
      "title": "Validate",
      "desc": "Identify the target user and essential problem."
    },
    {
      "step": "02",
      "title": "Prioritise",
      "desc": "Separate release-critical features from later work."
    },
    {
      "step": "03",
      "title": "Build",
      "desc": "Implement core journeys and supporting services."
    },
    {
      "step": "04",
      "title": "Evaluate",
      "desc": "Review feedback and operational issues before the next release."
    }
  ],
  "techStack": [
    "Next.js",
    "TypeScript",
    "PostgreSQL"
  ],
  "faq": [
    {
      "question": "Can we start with an MVP and expand later?",
      "answer": "Yes. The first release should have a clear scope and data architecture that can be extended."
    },
    {
      "question": "Is billing included?",
      "answer": "Only if scoped; pricing rules, refunds and provider credentials need separate review."
    }
  ]
},
{
  "slug": "ecommerce-development",
  "title": "E-commerce Development",
  "heroSubtitle": "Make the journey from product discovery to confirmed order work reliably.",
  "shortDescription": "Online stores and commerce systems with catalogue management, checkout, order persistence and operational administration.",
  "deliverables": [
    {
      "title": "Catalogue and inventory",
      "desc": "Define variants, stock handling and content.",
      "iconName": "Code2"
    },
    {
      "title": "Cart and checkout",
      "desc": "Implement price validation, customer details and agreed payment methods.",
      "iconName": "Code2"
    },
    {
      "title": "Order administration",
      "desc": "Provide order records, statuses and fulfilment information.",
      "iconName": "Code2"
    },
    {
      "title": "Commerce integration",
      "desc": "Connect payment, delivery or stock systems when required.",
      "iconName": "Code2"
    }
  ],
  "workflowSteps": [
    {
      "step": "01",
      "title": "Discovery",
      "desc": "Map catalogue, fulfilment, taxes and payment requirements."
    },
    {
      "step": "02",
      "title": "Journey design",
      "desc": "Review discovery, cart and checkout flow."
    },
    {
      "step": "03",
      "title": "Implementation",
      "desc": "Build catalogue, order storage and integrations."
    },
    {
      "step": "04",
      "title": "Transaction QA",
      "desc": "Exercise valid, rejected and interrupted order paths."
    }
  ],
  "techStack": [
    "React",
    "Node.js",
    "PostgreSQL"
  ],
  "faq": [
    {
      "question": "Can you integrate an existing payment provider?",
      "answer": "We review its documentation, region, merchant account and required transaction states first."
    },
    {
      "question": "Can the store support cash on delivery?",
      "answer": "Yes, where this is part of the agreed order and fulfilment rules."
    }
  ]
},
{
  "slug": "cms-admin-systems",
  "title": "CMS & Administration Systems",
  "heroSubtitle": "Give authorised teams control over their content and operations.",
  "shortDescription": "Content management and administration systems with structured records, roles, editing workflows, media and publishing controls.",
  "deliverables": [
    {
      "title": "Structured content",
      "desc": "Model pages, services, products or other managed entities.",
      "iconName": "Code2"
    },
    {
      "title": "Editor workspace",
      "desc": "Build forms, filters, search and media selection around editor tasks.",
      "iconName": "Code2"
    },
    {
      "title": "Publishing controls",
      "desc": "Define draft, preview, approval and revision requirements.",
      "iconName": "Code2"
    },
    {
      "title": "Access boundaries",
      "desc": "Implement server-side validation, authorisation and audit requirements.",
      "iconName": "Code2"
    }
  ],
  "workflowSteps": [
    {
      "step": "01",
      "title": "Editor research",
      "desc": "Identify roles, content types and review needs."
    },
    {
      "step": "02",
      "title": "Model",
      "desc": "Define fields, relations, permissions and migrations."
    },
    {
      "step": "03",
      "title": "Develop",
      "desc": "Build admin interfaces and public content consumers."
    },
    {
      "step": "04",
      "title": "Verify",
      "desc": "Test permissions, publishing, persistence and rollback."
    }
  ],
  "techStack": [
    "Next.js",
    "Express",
    "PostgreSQL",
    "Drizzle ORM"
  ],
  "faq": [
    {
      "question": "Will we need to redeploy to edit content?",
      "answer": "Routine changes should be managed through the CMS wherever the public rendering supports it."
    },
    {
      "question": "Can you extend our existing CMS?",
      "answer": "Yes, after reviewing its data model, authentication and migration constraints."
    }
  ]
},
{
  "slug": "crm-erp-development",
  "title": "CRM & ERP Systems",
  "heroSubtitle": "Connect records and operational workflows without losing accountability.",
  "shortDescription": "Custom CRM and ERP modules for customer records, quotations, inventory, approvals and internal reporting.",
  "deliverables": [
    {
      "title": "Process and data mapping",
      "desc": "Identify ownership, lifecycle stages and dependencies.",
      "iconName": "Code2"
    },
    {
      "title": "Operational modules",
      "desc": "Implement agreed customer, inventory or quotation workflows.",
      "iconName": "Code2"
    },
    {
      "title": "Permissions and history",
      "desc": "Define access rules and changes that require an audit trail.",
      "iconName": "Code2"
    },
    {
      "title": "Reporting and integrations",
      "desc": "Build useful exports and connect existing systems where appropriate.",
      "iconName": "Code2"
    }
  ],
  "workflowSteps": [
    {
      "step": "01",
      "title": "Discovery",
      "desc": "Map current tools and manual work."
    },
    {
      "step": "02",
      "title": "Data design",
      "desc": "Agree identifiers, relationships and migration rules."
    },
    {
      "step": "03",
      "title": "Build",
      "desc": "Deliver role-based workflows in stages."
    },
    {
      "step": "04",
      "title": "Operational QA",
      "desc": "Test exceptions, reconciliation and access before rollout."
    }
  ],
  "techStack": [
    "Node.js",
    "PostgreSQL"
  ],
  "faq": [
    {
      "question": "Can you integrate rather than replace our ERP?",
      "answer": "Existing API access and process requirements determine whether integration or replacement is appropriate."
    },
    {
      "question": "Can we migrate spreadsheets?",
      "answer": "Yes, if mappings, duplicate handling and validation are agreed first."
    }
  ]
},
{
  "slug": "software-maintenance",
  "title": "Website & Software Maintenance",
  "heroSubtitle": "Keep existing software usable, secure and maintainable.",
  "shortDescription": "Ongoing technical support for existing websites and applications, covering agreed fixes, dependency reviews and operational reliability.",
  "deliverables": [
    {
      "title": "Technical review",
      "desc": "Inspect code, dependencies, hosting and known incidents.",
      "iconName": "Code2"
    },
    {
      "title": "Maintenance work",
      "desc": "Implement scoped fixes and updates with regression checks.",
      "iconName": "Code2"
    },
    {
      "title": "Operational monitoring",
      "desc": "Agree health checks, logging and incident escalation.",
      "iconName": "Code2"
    },
    {
      "title": "Release documentation",
      "desc": "Record changes, deployment steps and rollback procedures.",
      "iconName": "Code2"
    }
  ],
  "workflowSteps": [
    {
      "step": "01",
      "title": "Baseline",
      "desc": "Establish access and reproducible issues."
    },
    {
      "step": "02",
      "title": "Prioritise",
      "desc": "Assess impact, risks and maintenance backlog."
    },
    {
      "step": "03",
      "title": "Resolve",
      "desc": "Make reviewable changes with relevant tests."
    },
    {
      "step": "04",
      "title": "Review",
      "desc": "Track remaining work and confirm production behaviour with permission."
    }
  ],
  "techStack": [],
  "faq": [
    {
      "question": "Can you maintain software you did not build?",
      "answer": "Yes, after verifying access, licensing, architecture and current code condition."
    },
    {
      "question": "Does maintenance include new features?",
      "answer": "New development is scoped separately unless explicitly included."
    }
  ]
},
] as const;
