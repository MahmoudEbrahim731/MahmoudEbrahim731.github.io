export const PROFILE = {
  name: 'Mahmoud Ibrahim',
  fullName: 'Mahmoud Ibrahim Hassan',
  eyebrow: 'Business Analysis · Data Intelligence & Product Building',
  headline: 'Bridging business logic, data, and working software.',
  bio: 'Business Analysis student at Alexandria University. I translate operational requirements and raw data into structured BI insights, clear workflows, and practical desktop & web products.',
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
    { label: 'Focus', value: 'Business Analysis, BI & Software', mono: false },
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
    id: 'requirements',
    step: '01',
    title: 'Requirements & Process',
    summary:
      'Translating stakeholder goals, BPMN workflows, and edge cases into clear specs.',
    detail:
      'Mapping As-Is and To-Be operational flows, surfacing ambiguity early, and structuring testable functional rules before writing a single line of code or SQL.',
    artifacts: ['BPMN 2.0 / Camunda 8', 'BRD & User Stories', 'Edge-Case Specs'],
  },
  {
    id: 'bi-modeling',
    step: '02',
    title: 'Data Modeling & BI',
    summary:
      'Structuring SQL schemas, Python cleaning pipelines, and executive Power BI metrics.',
    detail:
      'Transforming raw operational tables into clean star schemas, repeatable Power Query / pandas pipelines, and decision-ready KPI views.',
    artifacts: ['SQL (SSMS)', 'Power BI & DAX', 'Python (pandas)'],
  },
  {
    id: 'shipped-software',
    step: '03',
    title: 'Shipped Software',
    summary:
      'Building fast desktop & web tools that turn analysis into daily operational value.',
    detail:
      'Closing the last mile between insight and execution by shipping lightweight, keyboard-first utilities and structured web applications.',
    artifacts: ['React & TypeScript', 'Electron Desktop', 'Clean Web Systems'],
  },
]

export const PROJECTS = [
  {
    id: 'velt',
    index: '01',
    title: 'Velt',
    version: 'v1.2.1',
    year: '2026',
    category: 'Windows Desktop Utility',
    summary:
      'Offline Windows clipboard manager, screen OCR tool, and text utility engineered for speed and minimal RAM footprint.',
    overview:
      'Built to solve repetitive context-switching and manual text-capture bottlenecks in analytical and engineering workflows. Velt pairs deterministic offline storage (up to 3,000 entries) with instant Arabic/English OCR and direct PDF, Excel, and Image exports.',
    features: [
      '3,000-item searchable offline history with pinning and auto-expiration rules',
      'Built-in offline screen OCR and bidirectional Arabic / English text toolkit',
      'Direct PDF, Excel (.xlsx), and Image export for rapid reporting handoffs',
      'Keyboard-first navigation (Ctrl+K, quick-index 1–9) with GitHub auto-updates',
    ],
    metrics: [
      { target: 3000, suffix: '+', label: 'History Items' },
      { value: 'Offline-First', label: 'Zero Cloud Latency' },
      { target: 3, suffix: '', label: 'Export Formats' },
    ],
    stack: ['Electron', 'React', 'TypeScript', 'Tailwind CSS'],
    previewImage: '/assets/projects/velt-app.png',
    // Set to '/assets/projects/velt-preview.mp4' if a muted preview clip is added
    previewVideo: null,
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
    index: '02',
    title: 'MAREN',
    version: null,
    year: '2026',
    category: "Men's Apparel E-Commerce",
    summary:
      'Streetwear & casual storefront set in Alexandria built from scratch with zero frameworks (HTML5 · CSS3 · Vanilla JS).',
    overview:
      'Structured around clear e-commerce business rules: category-specific sizing logic, multi-colorway SKU states, free-shipping threshold calculation, and deterministic promo validation—executed in pure HTML5, CSS3, and Vanilla JS with zero runtime bloat.',
    features: [
      'Multi-angle product galleries with live color-swatch and category-specific sizing',
      'Persistent cart, wishlist, and order state managed cleanly in client storage',
      'Working promo code engine (FIT15 / MAREN10) and shipping threshold rules',
      'Pixel-matched dark and light themes with zero framework or CDN overhead',
    ],
    metrics: [
      { target: 0, suffix: '', label: 'Frameworks' },
      { value: 'Multi-Variant', label: 'Sizing Engine' },
      { value: 'Live', label: 'Promo Rules' },
    ],
    stack: ['HTML5', 'CSS3', 'Vanilla JS'],
    previewImage: '/assets/projects/maren-store.png',
    previewVideo: null,
    previewAlt: 'MAREN menswear storefront dark-mode hero showcase',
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
      'Power BI',
      'SQL (SSMS)',
      'Python (pandas)',
      'Excel Power Query',
      'Tableau',
    ],
  },
  {
    category: 'Development',
    items: ['HTML5', 'CSS3', 'JavaScript', 'TypeScript', 'React', 'Electron', 'Git'],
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
  degree: 'B.Sc. Computer Science (Business Analytics)',
  institution: 'Faculty of Computer Science, Alexandria University',
  status: '3rd Year',
}
