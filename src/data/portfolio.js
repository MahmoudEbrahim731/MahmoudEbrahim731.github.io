export const PROFILE = {
  name: 'Mahmoud Ibrahim',
  fullName: 'Mahmoud Ibrahim Hassan',
  eyebrow: 'Business Analysis · Data Intelligence & AI-Assisted Prototyping',
  headline: 'Turning business requirements and raw data into clear decisions.',
  bio: 'Business Analysis student at Alexandria University. I structure data workflows with SQL, Python, Excel, and Power BI—and use AI-assisted development to turn product specs into working prototypes.',
  email: 'mahmoudibrahim20066@gmail.com',
  github: 'https://github.com/MahmoudEbrahim731',
  linkedin: 'https://www.linkedin.com/in/mahmoud-ibrahim-1a7989250',
  // Set to '/assets/Mahmoud_Ibrahim_CV.pdf' once your CV PDF is placed in public/assets/
  cvUrl: null,
  portrait: {
    src: '/assets/mahmoud.jpg',
    alt: 'Mahmoud Ibrahim portrait',
    indexLabel: 'PORTRAIT · 01',
    locationTag: 'ALEX, EG',
  },
  datum: [
    { label: 'Base', value: 'Alexandria, Egypt', mono: false },
    { label: 'Focus', value: 'Business Analysis, BI & Rapid Prototyping', mono: false },
    { label: 'Datum', value: '31.2001° N, 29.9187° E', mono: true },
  ],
}

export const NAV_LINKS = [
  { label: 'Approach', href: '#approach', external: false },
  { label: 'Work', href: '#work', external: false },
  { label: 'Credentials', href: '#credentials', external: false },
  { label: 'Contact', href: '#contact', external: false },
  { label: 'GitHub', href: 'https://github.com/MahmoudEbrahim731', external: true },
]

export const WORKFLOW_STAGES = [
  {
    id: 'collect',
    step: '01',
    title: 'Collect',
    shortRole: 'Gather raw operational tables, stakeholder goals & business rules.',
    summary:
      'Eliciting stakeholder requirements, BPMN process boundaries, and raw transactional data.',
    detail:
      'Mapping As-Is operational workflows and assembling multi-table sources before writing any SQL or dashboard logic—catching ambiguous definitions early.',
    artifacts: ['BPMN 2.0 / Camunda 8', 'BRD & Scope Specs', 'Raw Data Inventory'],
  },
  {
    id: 'clean',
    step: '02',
    title: 'Clean',
    shortRole: 'Normalize dirty strings, resolve join mismatches & verify keys.',
    summary:
      'Profiling nulls, trimming inconsistent text, and enforcing referential integrity.',
    detail:
      'Eliminating silent data loss—such as collapsing 10 whitespace variants in Manager names or casting timestamped sales dates to DATE so zero fact rows drop.',
    artifacts: ['Python (pandas)', 'Power Query Profiling', 'Key & Join Audits'],
  },
  {
    id: 'analyze',
    step: '03',
    title: 'Analyze',
    shortRole: 'Model Star Schemas, SQL aggregations & campaign/channel ROI.',
    summary:
      'Structuring Star Schemas, SQL CTEs/window functions, and DAX KPI measures.',
    detail:
      'Evaluating revenue efficiency (ROAS), segment contribution, and chronological seasonality across millions of records instead of vanity totals alone.',
    artifacts: ['SQL Server (SSMS)', 'Star Schema & DAX', 'Excel SUMIFS Models'],
  },
  {
    id: 'decide',
    step: '04',
    title: 'Decide',
    shortRole: 'Deliver clear executive KPIs & rapid AI-assisted product specs.',
    summary:
      'Translating verified findings into decisions, recommendations, or functional prototypes.',
    detail:
      'Presenting defensible executive takeaways—and directing AI-assisted coding workflows as Product Spec & QA Owner when a problem calls for custom tooling.',
    artifacts: ['Power BI Dashboards', 'Strategic Recommendations', 'AI-Assisted Specs & QA'],
  },
]

export const DATA_PROJECTS = [
  {
    id: 'marketing-star-schema',
    index: '01',
    title: 'Retail Marketing & Sales Analytics',
    badge: 'Core Hands-On · Star Schema',
    year: '2026',
    category: 'Data & BI · SQL Server + Power BI',
    summary:
      'End-to-end 1M-transaction Star Schema audit across 100K customers, 500 stores, and 50 marketing campaigns.',
    problem:
      'Leadership lacked visibility into store-format performance, true seasonal demand, and campaign ROI across 1,000,000 transactions—compounded by a SQL equality join on timestamped dates that dropped 99.9988% of rows.',
    data:
      '1M-row Fact_Sales ($2.75B FY 2024 revenue) modeled against 6 dimension tables: Customers (100K), Products (210), Stores (500), Salespersons (2K), Dates (366), and Campaigns (50).',
    method:
      'SQL Server CTEs & window functions (fixing Q4 with CAST(sales_date AS DATE), adding Q11 ROAS & Q12 orphan-customer audit), Python pandas verification, and Power BI DAX.',
    insights: [
      'Fixed date-join bug to restore all 1,000,000 rows, revealing October 2024 ($422.9M, 153.3K orders) as the true revenue peak rather than August.',
      'Supermarkets lead store formats ($952.0M · 34.6%), while Green Weekend Deals (CAMP_023) achieved 521.3x ROAS ($55.16M on $105.8K budget).',
      '10 behavioral customer segments split evenly (~10% each), flagging high-spend buyers currently mislabeled under Churn Risk.',
    ],
    metrics: [
      { target: 1000000, suffix: '', label: 'Audited Rows' },
      { value: '$2.75B', label: 'Verified Revenue' },
      { value: '521.3x', label: 'Top Campaign ROAS' },
    ],
    stack: ['SQL Server (SSMS)', 'Power BI & DAX', 'Power Query', 'Python (pandas)'],
    previewImage: '/assets/projects/sql-powerbi-marketing.png',
    previewWidth: 1600,
    previewHeight: 1000,
    previewAlt:
      'Obsidian and silver executive analytics visual showing $2.75B revenue across 1M orders, October peak, and top ROAS campaigns',
    links: [
      {
        label: 'GitHub Repo',
        href: 'https://github.com/MahmoudEbrahim731/sql-powerbi-marketing-analytics',
        primary: true,
      },
    ],
  },
  {
    id: 'excel-sales-analysis',
    index: '02',
    title: 'European QSR Sales & Channel Audit',
    badge: 'Core Hands-On · Excel & BI',
    year: '2026',
    category: 'Data & BI · Excel + Power BI',
    summary:
      'Cleaned multi-city restaurant sales dataset, dynamic Excel KPI model, and chronological demand audit.',
    problem:
      'The original workbook had 10 dirty whitespace variants in Manager names, no dynamic Revenue formulas or summary tab, and a dashboard sorting weekdays descending instead of Mon–Sun.',
    data:
      '254 unique orders (Nov 7 – Dec 29, 2022) across 5 European cities (Lisbon, London, Madrid, Berlin, Paris), 5 product lines, 3 purchase channels, and 3 payment methods.',
    method:
      'Python openpyxl & pandas audit, normalized categorical strings into Cleaned_Sales_Data, built dynamic SUMIF/COUNTIF Executive_Summary formulas, and rebuilt a dark-mode visual.',
    insights: [
      'Verified $769,515.86 total revenue ($3,029.59 AOV, 116,995 units) with +31.7% month-over-month growth from November ($332.1K) to December ($437.4K).',
      'Confirmed strict 1:1 City-to-Manager mapping; Lisbon (Joao Silva) and London (Tom Jackson) generate 58.8% ($452.9K) of total revenue.',
      'Burgers drive 49.0% ($377.0K) of revenue, Online leads channels at 39.7% ($305.2K), and demand peaks Wed ($117.8K) – Thu ($116.2K).',
    ],
    metrics: [
      { value: '$769.5K', label: 'Verified Revenue' },
      { target: 254, suffix: '', label: 'Cleaned Orders' },
      { value: '+31.7%', label: 'Nov → Dec Growth' },
    ],
    stack: ['Excel Formulas (SUMIF / COUNTIF)', 'Power Query', 'Python (pandas / openpyxl)', 'Power BI'],
    previewImage: '/assets/projects/excel-sales-dashboard.png',
    previewWidth: 1600,
    previewHeight: 1000,
    previewAlt:
      'Obsidian and silver executive dashboard showing $769.5K QSR revenue, chronological Mon–Sun trend, and city/channel splits',
    links: [
      {
        label: 'GitHub Repo',
        href: 'https://github.com/MahmoudEbrahim731/excel-sales-analysis',
        primary: true,
      },
    ],
  },
]

export const PROTOTYPE_PROJECTS = [
  {
    id: 'velt',
    index: '03',
    title: 'Velt',
    badge: 'AI-Assisted Build · Product Spec & QA',
    version: 'v1.2.1',
    year: '2026',
    category: 'Software & Product · Spec & QA Ownership',
    summary:
      'Offline Windows clipboard manager, screen OCR tool, and text utility where I defined the user workflow, feature specs, and QA testing while directing AI coding tools for implementation.',
    problem:
      'Analytical and daily desktop workflows suffer from repetitive context switching and lost snippets without a fast, zero-cloud clipboard history and Arabic/English OCR utility.',
    data:
      'Local structured clipboard store supporting up to 3,000 persistent items across text, code, links, hex colors, images, and file paths.',
    method:
      'Authored functional requirements, keyboard-first UX flows, export specifications (PDF, Excel, Image), auto-expiration rules, and multi-pass QA while directing AI-assisted Electron/React builds.',
    insights: [
      'Specified 3,000-item searchable offline history with pinning, quick-index 1–9 paste, and auto-expiration rules.',
      'Defined direct PDF, Excel (.xlsx), and Image export workflows alongside offline Arabic/English OCR.',
      'Verified keyboard-first navigation (Ctrl+K) and GitHub Releases auto-update behavior across release builds.',
    ],
    metrics: [
      { target: 3000, suffix: '+', label: 'History Items' },
      { value: 'Offline-First', label: 'Zero Cloud Latency' },
      { target: 3, suffix: '', label: 'Export Formats' },
    ],
    stack: ['Requirements & UX Spec', 'Manual & Edge-Case QA', 'AI-Assisted Electron / React'],
    previewImage: '/assets/projects/velt-app.png',
    previewWidth: 1054,
    previewHeight: 726,
    previewAlt: 'Velt dark-mode desktop interface showing clipboard history and preview pane',
    links: [
      {
        label: 'GitHub Repo',
        href: 'https://github.com/MahmoudEbrahim731/velt',
        primary: true,
      },
      {
        label: 'Latest Release',
        href: 'https://github.com/MahmoudEbrahim731/velt/releases/latest',
        primary: false,
      },
    ],
  },
  {
    id: 'maren',
    index: '04',
    title: 'MAREN',
    badge: 'Concept Store · AI-Assisted Business-Rules Prototype',
    version: null,
    year: '2026',
    category: 'Software & Product · Business Rules Model',
    summary:
      'Demo menswear storefront directed via AI-assisted development to model e-commerce business rules: catalog variants, category-specific sizing logic, persistent cart state, and promotional pricing rules.',
    problem:
      'Modeled a complete menswear retail customer journey—requiring strict category-specific sizing constraints, SKU colorways, free-shipping thresholds, and deterministic discount rules.',
    data:
      '64-piece structured apparel catalog spanning 7 categories, multi-angle colorway assets, and client-persisted cart/order states.',
    method:
      'Defined e-commerce domain rules, variant state transitions, promo validation logic (FIT15 / MAREN10), and responsive UX acceptance criteria while directing AI-assisted HTML/CSS/JS builds.',
    insights: [
      'Enforced category-specific sizing matrices and live color-swatch state updates across product galleries.',
      'Implemented deterministic promo code calculations and $200 free-shipping threshold rules in cart/checkout.',
      'Verified dual-theme parity and GitHub Pages subpath deployment with zero framework runtime overhead.',
    ],
    metrics: [
      { target: 64, suffix: '', label: 'Catalog SKUs' },
      { value: 'Multi-Variant', label: 'Sizing Logic' },
      { value: 'Live', label: 'Promo Rules' },
    ],
    stack: ['Business Rules & Domain Spec', 'HTML5 / CSS3 / JS Foundations', 'AI-Assisted Prototyping'],
    previewImage: '/assets/projects/maren-store.png',
    previewWidth: 1280,
    previewHeight: 800,
    previewAlt: 'MAREN demo menswear storefront dark-mode hero showcase',
    links: [
      {
        label: 'Live Store',
        href: 'https://mahmoudebrahim731.github.io/maren-store/',
        primary: true,
      },
      {
        label: 'GitHub Repo',
        href: 'https://github.com/MahmoudEbrahim731/maren-store',
        primary: false,
      },
    ],
  },
]

export const TOOL_GROUPS = [
  {
    category: 'Business Analysis & BI',
    items: [
      'Requirements & Process Modeling (BPMN / Camunda 8)',
      'SQL (SSMS)',
      'Power BI',
      'Python (pandas)',
      'Excel & Power Query',
      'Tableau',
    ],
  },
  {
    category: 'Prototyping & Web Foundations',
    items: [
      'HTML5',
      'CSS3',
      'JavaScript (Foundations)',
      'AI-Assisted Product Prototyping',
      'Git & GitHub',
    ],
  },
  {
    category: 'Cloud',
    items: ['AWS Cloud Foundations'],
  },
]

export const CREDENTIALS = [
  {
    id: 'techtrek-da-bi',
    title: 'Data Analysis & Business Intelligence',
    issuer: 'Tech Trek',
    meta: '120 Hours · ID: CERT_000702 · Jul–Sep 2026',
    image: '/assets/certs/techtrek-da-bi.png',
    imageAlt: 'Tech Trek Data Analysis and Business Intelligence Certificate (CERT_000702)',
    externalUrl: null,
    externalLabel: null,
  },
  {
    id: 'aws-cloud-foundations',
    title: 'AWS Academy Graduate – Cloud Foundations',
    issuer: 'AWS Academy',
    meta: '20 Hours · Apr 2026',
    image: '/assets/certs/aws-cloud-foundations.png',
    imageAlt: 'AWS Academy Graduate Cloud Foundations Certificate',
    externalUrl: 'https://www.credly.com/go/bog6Pv46',
    externalLabel: 'Credly',
  },
]

export const EDUCATION = {
  degree: 'B.Sc. Computer Science (Business Analysis)',
  institution: 'Faculty of Computer Science, Alexandria University',
  status: '3rd Year',
}
