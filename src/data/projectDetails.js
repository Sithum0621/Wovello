const projectDetails = [
  {
    id: 'ecommerce-platform',
    title: 'E-Commerce Platform',
    tagline: 'Scaling multi-vendor commerce with speed and reliability.',
    cardDescription:
      'Modular storefronts with high-speed checkout, synchronized inventory across sellers, and merchant analytics—engineered for peak traffic without losing reliability.',
    category: 'Commerce Infrastructure',
    image:
      'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=1600&q=80',
    problem:
      'The client had fragmented storefront systems, slow checkout performance, and no reliable real-time inventory sync across sellers.',
    solution:
      'Wovello delivered a modular commerce architecture with high-speed checkout flows, synchronized inventory services, and resilient order orchestration.',
    techStack: ['React', 'Node.js', 'Supabase', 'PostgreSQL', 'Redis'],
    clientLabel: 'a luxury retail ecosystem',
    features: [
      { icon: 'AI', title: 'Smart Catalog', description: 'Automated catalog enrichment and search relevance optimization.' },
      { icon: 'CL', title: 'Cloud Checkout', description: 'Low-latency checkout services with failover and retry protection.' },
      { icon: 'AN', title: 'Live Analytics', description: 'Merchant dashboards for revenue, inventory, and funnel metrics.' },
      { icon: 'SC', title: 'Secure Payments', description: 'Tokenized payment workflows and role-based transaction controls.' },
    ],
    architecture: [
      'Event-driven service mesh for inventory, checkout, and fulfillment.',
      'Regional failover strategy with edge caching for low-latency checkout.',
      'Centralized access controls and audit events for every merchant action.',
    ],
    results: ['42% faster checkout completion', '31% increase in repeat orders', '99.95% platform uptime'],
    walkthroughMedia: {
      type: 'video',
      title: 'Commerce workflow walkthrough (placeholder)',
      summary: 'A short product walkthrough highlights storefront, checkout, and merchant operations.',
    },
    liveLink: 'https://example.com',
  },
  {
    id: 'ai-analytics-tool',
    title: 'AI Analytics Tool',
    tagline: 'Real-time intelligence for faster executive decisions.',
    cardDescription:
      'Streaming analytics with predictive models, anomaly alerts, and executive-ready dashboards—so leadership moves on live signal instead of stale spreadsheets.',
    category: 'AI & Decision Systems',
    image:
      'https://images.unsplash.com/photo-1551281044-8b0a7e0beea5?auto=format&fit=crop&w=1600&q=80',
    problem:
      'Leadership teams were operating on stale reports with no proactive alerting, slowing down critical decisions.',
    solution:
      'We built a predictive analytics engine with live pipelines, anomaly detection, and personalized executive insight dashboards.',
    techStack: ['React', 'Node.js', 'Python', 'Supabase', 'OpenAI API'],
    clientLabel: 'an enterprise analytics division',
    features: [
      { icon: 'ML', title: 'Predictive Models', description: 'Forecasting models tuned for business KPI volatility.' },
      { icon: 'RT', title: 'Real-time Pipelines', description: 'Stream ingestion with near-instant transformation and delivery.' },
      { icon: 'AL', title: 'Signal Alerts', description: 'Intelligent thresholding and instant notifications for anomalies.' },
      { icon: 'BI', title: 'Executive Views', description: 'Role-based reporting surfaces with actionable recommendations.' },
    ],
    architecture: [
      'Streaming ingestion layer feeding a near-real-time feature store.',
      'Model scoring services with monitored drift and alert orchestration.',
      'Isolated tenant workspaces with strict role-based visualization access.',
    ],
    results: ['68% faster decision cycles', '54% reduction in manual reporting', '24/7 anomaly visibility'],
    walkthroughMedia: {
      type: 'video',
      title: 'AI dashboard walkthrough (placeholder)',
      summary: 'Executive dashboard, anomaly alerting, and forecasting views are demonstrated.',
    },
    liveLink: 'https://example.com',
  },
  {
    id: 'cloud-erp-suite',
    title: 'Cloud ERP Suite',
    tagline: 'Unifying finance, HR, and operations in one platform.',
    cardDescription:
      'Cloud-native ERP with unified data, workflow automation for approvals, and strict role controls—closing the gap between finance, HR, and day-to-day operations.',
    category: 'Enterprise Systems',
    image:
      'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&w=1600&q=80',
    problem:
      'Department-level systems were disconnected, creating reporting drift, delayed approvals, and costly manual reconciliation.',
    solution:
      'Wovello engineered a cloud-native ERP with shared domain models, workflow automation, and robust access governance.',
    techStack: ['React', 'Node.js', 'Supabase', 'TypeScript', 'Docker'],
    clientLabel: 'a global operations enterprise',
    features: [
      { icon: 'WF', title: 'Workflow Engine', description: 'Configurable approval chains for finance and HR actions.' },
      { icon: 'RB', title: 'Role Controls', description: 'Granular permissions with secure audit trails and logs.' },
      { icon: 'DB', title: 'Unified Data Core', description: 'Single source of truth for cross-functional reporting.' },
      { icon: 'AP', title: 'Automation Layer', description: 'Automated recurring operations and scheduled business rules.' },
    ],
    architecture: [
      'Domain-driven modules for finance, HR, and logistics with shared core services.',
      'Workflow orchestration layer with configurable process controls.',
      'Immutable audit trails and approval lineage across all business units.',
    ],
    results: ['45% faster month-end operations', '38% fewer manual tasks', 'Single-pane executive reporting'],
    walkthroughMedia: {
      type: 'image',
      title: 'ERP operations board (placeholder)',
      summary: 'A visual overview of approvals, staffing, and financial workflows in one console.',
    },
    liveLink: '',
  },
  {
    id: 'secure-health-portal',
    title: 'Secure Health Portal',
    tagline: 'Compliance-first patient experiences at enterprise scale.',
    cardDescription:
      'Encrypted patient portal with hardened identity flows, guided triage, and protected records access—built for regulated healthcare without slowing care teams down.',
    category: 'HealthTech Security',
    image:
      'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=1600&q=80',
    problem:
      'The provider needed a secure digital patient experience with strict privacy compliance and no user-friction during care workflows.',
    solution:
      'Our team built an encrypted portal with secure identity flows, guided triage, and protected records access across devices.',
    techStack: ['React', 'Supabase', 'Node.js', 'JWT', 'Cloudflare'],
    clientLabel: 'a regulated healthcare provider',
    features: [
      { icon: 'ID', title: 'Identity Security', description: 'MFA-ready authentication with secure token lifecycle handling.' },
      { icon: 'EN', title: 'Encrypted Records', description: 'Protected data storage and encrypted transmission end-to-end.' },
      { icon: 'UX', title: 'Guided Triage', description: 'Smart intake flows to reduce patient wait and routing errors.' },
      { icon: 'CM', title: 'Compliance Monitoring', description: 'Action logging and traceability for regulatory reporting.' },
    ],
    architecture: [
      'Zero-trust access model for care teams, admins, and patients.',
      'Encrypted document services with strict retention and lifecycle policies.',
      'Compliance telemetry pipeline for reporting and forensic traceability.',
    ],
    results: ['61% faster intake completion', 'Improved compliance posture across workflows', 'Higher patient satisfaction scores'],
    walkthroughMedia: {
      type: 'video',
      title: 'Patient flow walkthrough (placeholder)',
      summary: 'Secure onboarding, triage routing, and records access are showcased end-to-end.',
    },
    liveLink: '',
  },
]

export default projectDetails
