import {
  calculateScopeEstimate,
  type FeatureOption,
  type ProjectTypeOption,
} from '../data/scopeEstimator.ts';

export interface ConciergeAiContext {
  companyName?: string;
  email?: string;
  serviceNames?: string[];
  projectTitles?: string[];
}

export interface ConciergeAiReply {
  answer: string;
  suggestedAction: 'scope' | 'whatsapp' | 'work';
  recommendedStack?: string[];
  timelineLabel?: string;
}

export const CONCIERGE_QUICK_QUESTIONS: readonly string[] = [
  'What does InfinytTech build?',
  'How fast can we launch an MVP?',
  'Do you build AI & Mobile apps?',
  'Can I see your recent work?',
];

function hasWord(text: string, words: readonly string[]): boolean {
  return words.some((kw) =>
    new RegExp(`\\b${kw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i').test(
      text
    )
  );
}

function detectProjectRecommendation(
  q: string
): {
  typeId: ProjectTypeOption['id'];
  features: FeatureOption['id'][];
  speed: 'mvp' | 'full-scale';
} | null {
  const isIdeaPrompt = hasWord(q, [
    'build',
    'create',
    'need',
    'want',
    'looking for',
    'develop',
    'platform',
    'portal',
    'store',
    'ecommerce',
    'pharmacy',
    'delivery',
    'chatbot',
    'saas',
    'mobile',
  ]);
  if (!isIdeaPrompt) return null;

  let typeId: ProjectTypeOption['id'] = 'web-app';
  if (hasWord(q, ['mobile', 'flutter', 'ios', 'android', 'delivery'])) {
    typeId = 'mobile-app';
  } else if (hasWord(q, ['ecommerce', 'store', 'shop', 'pharmacy', 'checkout'])) {
    typeId = 'ecommerce';
  } else if (hasWord(q, ['ai', 'chatbot', 'llm', 'rag', 'automation'])) {
    typeId = 'ai-automation';
  }

  const features: FeatureOption['id'][] = [];
  if (hasWord(q, ['login', 'auth', 'accounts', 'users', 'roles'])) {
    features.push('auth');
  }
  if (hasWord(q, ['payment', 'payments', 'stripe', 'checkout', 'billing'])) {
    features.push('payments');
  }
  if (hasWord(q, ['admin', 'cms', 'dashboard', 'manage'])) {
    features.push('admin-cms');
  }
  if (hasWord(q, ['ai', 'chat', 'chatbot', 'search'])) {
    features.push('ai-assistant');
  }
  if (hasWord(q, ['analytics', 'reports', 'metrics'])) {
    features.push('analytics');
  }
  if (hasWord(q, ['api', 'integration', 'integrations', 'webhook'])) {
    features.push('integrations');
  }

  const speed = hasWord(q, ['enterprise', 'scale', 'full']) ? 'full-scale' : 'mvp';
  return { typeId, features, speed };
}

export function getConciergeAiReply(
  rawQuestion: string,
  context: ConciergeAiContext = {}
): ConciergeAiReply {
  const q = rawQuestion.trim().toLowerCase();
  const company = context.companyName || 'InfinytTech';

  if (!q) {
    return {
      answer: `Ask ${company} about our services, MVP timelines, recent case studies, or describe your project idea for an instant architecture recommendation.`,
      suggestedAction: 'whatsapp',
    };
  }

  // 1. Portfolio / Case Studies (grounded in live CMS projects when available)
  if (hasWord(q, ['work', 'portfolio', 'case', 'project', 'projects', 'examples', 'clients'])) {
    const liveProjects = context.projectTitles?.filter(Boolean).slice(0, 3) ?? [];
    const projectList =
      liveProjects.length > 0
        ? `Featured live work includes ${liveProjects.join(', ')}.`
        : 'Featured work includes N3LEFA Online Pharmacy, Enterprise SaaS Financial Gateway ($14M+ settled), and AI Customer Support.';
    return {
      answer: `${projectList} You can inspect full case studies in our Portfolio or scope a similar build.`,
      suggestedAction: 'work',
    };
  }

  // 2. MVP & Timeline
  if (hasWord(q, ['mvp', 'fast', 'timeline', 'long', 'weeks', 'time', 'launch', 'deadline'])) {
    return {
      answer:
        'Most Rapid MVPs launch in 4–8 weeks, while full-scale platforms run 8–14 weeks in transparent weekly milestones. Use our Scope Estimator to preview your roadmap.',
      suggestedAction: 'scope',
    };
  }

  // 3. Pricing / Budget
  if (hasWord(q, ['price', 'cost', 'budget', 'quote', 'how much', 'pricing'])) {
    return {
      answer:
        'Every engagement is scoped to your exact goals—either a Focused MVP Sprint or a Full-Cycle Engineering Pod. Message us on WhatsApp for a tailored proposal.',
      suggestedAction: 'whatsapp',
    };
  }

  // 4. Security / Cloud / Support
  if (hasWord(q, ['security', 'cloud', 'azure', 'aws', 'devops', 'support', 'maintenance', 'scale'])) {
    return {
      answer:
        'All systems ship with TLS encryption, role-based access control, automated CI/CD, and Azure/AWS cloud deployment, backed by ongoing post-launch support.',
      suggestedAction: 'whatsapp',
    };
  }

  // 5. Contact / Availability (grounded in live email when available)
  if (hasWord(q, ['book', 'call', 'meeting', 'contact', 'email', 'hello', 'hi', 'hey'])) {
    const emailNote = context.email ? ` or email ${context.email}` : '';
    return {
      answer: `We are accepting Q1 2027 projects with 2 studio slots open. Start a WhatsApp chat right away${emailNote}.`,
      suggestedAction: 'whatsapp',
    };
  }

  // 6. General Services Overview ("What does InfinytTech build?")
  if (
    (hasWord(q, ['offer', 'services', 'service', 'stack', 'capabilities']) ||
      /what\s+(do\s+you|does\s+\w+)\s+(build|do|offer)/i.test(q)) &&
    !hasWord(q, ['payment', 'delivery', 'pharmacy', 'chatbot'])
  ) {
    const liveServices = context.serviceNames?.filter(Boolean).slice(0, 4) ?? [];
    const servicesLine =
      liveServices.length > 0
        ? `Core capabilities include ${liveServices.join(', ')}.`
        : `${company} builds Web Platforms, Mobile Apps, E-Commerce Stores, and AI/Cloud systems (React, TypeScript, Django, MySQL, Azure).`;
    return {
      answer: servicesLine,
      suggestedAction: 'scope',
    };
  }

  // 6b. About InfinytTech / Team
  if (hasWord(q, ['who', 'about', 'company', 'team', 'infinyttech', 'studio'])) {
    return {
      answer: `${company} is a software engineering studio building custom Web Platforms, Mobile Apps, E-Commerce, and AI/Cloud systems—focused on fast, reliable business outcomes.`,
      suggestedAction: 'work',
    };
  }

  // 7. Project Idea -> Real Architecture & Timeline Recommendation
  const rec = detectProjectRecommendation(q);
  if (rec) {
    const estimate = calculateScopeEstimate(rec.typeId, rec.features, rec.speed);
    return {
      answer: `Recommended setup: ${estimate.projectType.label} (${estimate.timelineLabel}, ${estimate.speed.label}). We can tailor this exact stack in our Scope Estimator or discuss it on WhatsApp.`,
      suggestedAction: 'scope',
      recommendedStack: estimate.recommendedStack.slice(0, 5),
      timelineLabel: estimate.timelineLabel,
    };
  }

  return {
    answer: `I'm the ${company} Assistant—I can help with our services, MVP timelines, case studies, or scoping a project. For anything else, feel free to chat with our team directly on WhatsApp.`,
    suggestedAction: 'whatsapp',
  };
}
