export type ContactServiceValue = 'design' | 'engineering' | 'strategy' | 'ai';

export interface ProjectTypeOption {
  id: 'web-app' | 'mobile-app' | 'ecommerce' | 'ai-automation';
  label: string;
  tagline: string;
  baseMinWeeks: number;
  baseMaxWeeks: number;
  baseMinBudget: number;
  baseMaxBudget: number;
  contactService: ContactServiceValue;
  defaultStack: string[];
}

export interface FeatureOption {
  id: 'auth' | 'payments' | 'admin-cms' | 'ai-assistant' | 'analytics' | 'integrations';
  label: string;
  weeksDelta: number;
  budgetDelta: number;
  stackTags: string[];
}

export interface DeliverySpeedOption {
  id: 'mvp' | 'full-scale';
  label: string;
  description: string;
  weekMultiplier: number;
  budgetMultiplier: number;
}

export interface ScopeEstimateResult {
  projectType: ProjectTypeOption;
  selectedFeatures: FeatureOption[];
  speed: DeliverySpeedOption;
  minWeeks: number;
  maxWeeks: number;
  timelineLabel: string;
  minBudget: number;
  maxBudget: number;
  budgetLabel: string;
  recommendedStack: string[];
  phases: string[];
  contactService: ContactServiceValue;
  summaryText: string;
}

export const PROJECT_TYPES: readonly ProjectTypeOption[] = [
  {
    id: 'web-app',
    label: 'Web Application',
    tagline: 'SaaS platforms, portals & custom dashboards',
    baseMinWeeks: 4,
    baseMaxWeeks: 6,
    baseMinBudget: 4500,
    baseMaxBudget: 7500,
    contactService: 'engineering',
    defaultStack: ['React', 'TypeScript', 'Django', 'MySQL', 'Azure'],
  },
  {
    id: 'mobile-app',
    label: 'Mobile App',
    tagline: 'Cross-platform iOS & Android experiences',
    baseMinWeeks: 5,
    baseMaxWeeks: 8,
    baseMinBudget: 6000,
    baseMaxBudget: 9500,
    contactService: 'engineering',
    defaultStack: ['Flutter', 'Dart', 'Django REST', 'Azure'],
  },
  {
    id: 'ecommerce',
    label: 'E-Commerce Store',
    tagline: 'High-converting storefronts & order workflows',
    baseMinWeeks: 4,
    baseMaxWeeks: 7,
    baseMinBudget: 5000,
    baseMaxBudget: 8500,
    contactService: 'design',
    defaultStack: ['React', 'Django', 'PostgreSQL / MySQL', 'Stripe'],
  },
  {
    id: 'ai-automation',
    label: 'AI & Automation',
    tagline: 'Smart assistants, RAG search & workflow agents',
    baseMinWeeks: 3,
    baseMaxWeeks: 6,
    baseMinBudget: 5500,
    baseMaxBudget: 9000,
    contactService: 'ai',
    defaultStack: ['Python', 'Django', 'OpenAI / Gemini', 'React'],
  },
];

export const FEATURE_OPTIONS: readonly FeatureOption[] = [
  {
    id: 'auth',
    label: 'User Auth & Roles',
    weeksDelta: 1,
    budgetDelta: 800,
    stackTags: ['JWT / RBAC'],
  },
  {
    id: 'payments',
    label: 'Online Payments',
    weeksDelta: 1,
    budgetDelta: 1200,
    stackTags: ['Stripe / Checkout'],
  },
  {
    id: 'admin-cms',
    label: 'Admin & CMS Panel',
    weeksDelta: 1,
    budgetDelta: 1000,
    stackTags: ['Admin Portal'],
  },
  {
    id: 'ai-assistant',
    label: 'AI Chat / Search',
    weeksDelta: 2,
    budgetDelta: 1800,
    stackTags: ['LLM Integration'],
  },
  {
    id: 'analytics',
    label: 'Analytics Dashboard',
    weeksDelta: 1,
    budgetDelta: 1000,
    stackTags: ['Telemetry & KPIs'],
  },
  {
    id: 'integrations',
    label: '3rd-Party APIs',
    weeksDelta: 1,
    budgetDelta: 1100,
    stackTags: ['REST / Webhooks'],
  },
];

export const DELIVERY_SPEEDS: readonly DeliverySpeedOption[] = [
  {
    id: 'mvp',
    label: 'Rapid MVP',
    description: 'Launch core features fast to validate with users',
    weekMultiplier: 1,
    budgetMultiplier: 1,
  },
  {
    id: 'full-scale',
    label: 'Full Scale',
    description: 'Hardened architecture, QA automation & scale-ready cloud',
    weekMultiplier: 1.35,
    budgetMultiplier: 1.4,
  },
];

const formatCurrency = (amount: number): string =>
  `$${Math.round(amount / 100) * 100 >= 1000 ? (Math.round(amount / 100) * 100).toLocaleString('en-US') : amount}`;

export function calculateScopeEstimate(
  projectTypeId: ProjectTypeOption['id'],
  featureIds: readonly FeatureOption['id'][],
  speedId: DeliverySpeedOption['id']
): ScopeEstimateResult {
  const projectType =
    PROJECT_TYPES.find((p) => p.id === projectTypeId) ?? PROJECT_TYPES[0];
  const selectedFeatures = FEATURE_OPTIONS.filter((f) =>
    featureIds.includes(f.id)
  );
  const speed =
    DELIVERY_SPEEDS.find((s) => s.id === speedId) ?? DELIVERY_SPEEDS[0];

  const extraWeeks = selectedFeatures.reduce((sum, f) => sum + f.weeksDelta, 0);
  const extraBudget = selectedFeatures.reduce((sum, f) => sum + f.budgetDelta, 0);

  const minWeeks = Math.max(
    2,
    Math.round((projectType.baseMinWeeks + extraWeeks * 0.6) * speed.weekMultiplier)
  );
  const maxWeeks = Math.max(
    minWeeks + 1,
    Math.round((projectType.baseMaxWeeks + extraWeeks) * speed.weekMultiplier)
  );

  const minBudget = Math.round(
    (projectType.baseMinBudget + extraBudget) * speed.budgetMultiplier
  );
  const maxBudget = Math.round(
    (projectType.baseMaxBudget + extraBudget * 1.2) * speed.budgetMultiplier
  );

  const stackSet = new Set<string>(projectType.defaultStack);
  selectedFeatures.forEach((f) => f.stackTags.forEach((tag) => stackSet.add(tag)));

  const timelineLabel = `${minWeeks}–${maxWeeks} Weeks`;
  const budgetLabel = `${formatCurrency(minBudget)} – ${formatCurrency(maxBudget)}`;

  const phases = [
    '1. Discovery, UX & Architecture',
    '2. Core Engineering & Integrations',
    speed.id === 'full-scale'
      ? '3. Automated QA, Security & Cloud Scale'
      : '3. QA Verification & Production Launch',
  ];

  const featureSummary =
    selectedFeatures.length > 0
      ? selectedFeatures.map((f) => f.label).join(', ')
      : 'Core essentials only';

  const summaryText = [
    `Project Type: ${projectType.label}`,
    `Delivery Track: ${speed.label}`,
    `Key Features: ${featureSummary}`,
    `Estimated Timeline: ${timelineLabel}`,
  ].join('\n');

  return {
    projectType,
    selectedFeatures,
    speed,
    minWeeks,
    maxWeeks,
    timelineLabel,
    minBudget,
    maxBudget,
    budgetLabel,
    recommendedStack: Array.from(stackSet),
    phases,
    contactService: projectType.contactService,
    summaryText,
  };
}
