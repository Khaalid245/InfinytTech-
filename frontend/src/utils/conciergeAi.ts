export interface ConciergeAiReply {
  answer: string;
  suggestedAction: 'scope' | 'whatsapp';
}

export const CONCIERGE_QUICK_QUESTIONS: readonly string[] = [
  'What do you build?',
  'How fast can we launch an MVP?',
  'Do you build AI & Mobile apps?',
];

const RULES: Array<{
  keywords: string[];
  reply: ConciergeAiReply;
}> = [
  {
    keywords: ['mvp', 'fast', 'timeline', 'long', 'weeks', 'time', 'launch'],
    reply: {
      answer:
        'Most Rapid MVPs launch in 4–8 weeks depending on features like auth, payments, or AI. Try our Interactive Scope Estimator on the page to preview your exact roadmap!',
      suggestedAction: 'scope',
    },
  },
  {
    keywords: ['ai', 'bot', 'chatbot', 'llm', 'automation', 'mobile', 'flutter', 'ios', 'android', 'app'],
    reply: {
      answer:
        'Yes! We build cross-platform Mobile Apps (Flutter/iOS/Android) as well as practical AI solutions like smart assistants, RAG search, and workflow automation using Python, Django, and React.',
      suggestedAction: 'whatsapp',
    },
  },
  {
    keywords: ['build', 'service', 'do', 'offer', 'website', 'web', 'ecommerce', 'saas', 'stack'],
    reply: {
      answer:
        'InfinytTech engineers custom Web Platforms, Enterprise SaaS, E-Commerce Stores, Mobile Apps, and AI/Cloud systems (React, TypeScript, Django, MySQL, and Azure).',
      suggestedAction: 'scope',
    },
  },
  {
    keywords: ['price', 'cost', 'budget', 'quote', 'how much'],
    reply: {
      answer:
        'Every project is scoped to your exact goals and launch speed. Share your idea with us on WhatsApp or via the Scope Estimator and we will prepare a clear proposal.',
      suggestedAction: 'whatsapp',
    },
  },
];

export function getConciergeAiReply(rawQuestion: string): ConciergeAiReply {
  const q = rawQuestion.trim().toLowerCase();
  if (!q) {
    return {
      answer:
        'Ask anything about what we build, MVP timelines, or our tech stack — or connect with us directly on WhatsApp!',
      suggestedAction: 'whatsapp',
    };
  }

  for (const rule of RULES) {
    if (
      rule.keywords.some((kw) =>
        new RegExp(`\\b${kw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i').test(
          q
        )
      )
    ) {
      return rule.reply;
    }
  }

  return {
    answer:
      'Great question! We specialize in custom Web, Mobile, Cloud, and AI engineering. Chat with our team on WhatsApp so we can give you a tailored answer right away.',
    suggestedAction: 'whatsapp',
  };
}
