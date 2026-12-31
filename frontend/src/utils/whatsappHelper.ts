export interface WhatsAppTopic {
  id: string;
  label: string;
  message: string;
}

export const WHATSAPP_QUICK_TOPICS: readonly WhatsAppTopic[] = [
  {
    id: 'new-project',
    label: 'Start a New Project',
    message:
      "Hi InfinytTech! I'd like to discuss starting a new software project.",
  },
  {
    id: 'consultation',
    label: 'Book a Quick Call',
    message:
      "Hi InfinytTech! I'd love to schedule a quick discovery call with your team.",
  },
  {
    id: 'customer-care',
    label: 'Customer Care & Support',
    message: 'Hi InfinytTech! I have a quick question for your team.',
  },
];

/**
 * Formats a WhatsApp number (from SiteSettings) into a safe wa.me URL.
 * Returns null if the number is missing or invalid.
 */
export function buildWhatsAppUrl(
  rawNumber?: string | null,
  message?: string
): string | null {
  if (!rawNumber) return null;
  const digits = rawNumber.replace(/[^0-9]/g, '');
  if (digits.length < 7) return null;

  const baseUrl = `https://wa.me/${digits}`;
  if (message && message.trim().length > 0) {
    return `${baseUrl}?text=${encodeURIComponent(message.trim())}`;
  }
  return baseUrl;
}
