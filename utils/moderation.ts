const CONTACT_PATTERNS = {
  phone: /(\b\d{3}[-.]?\d{3}[-.]?\d{4}\b|\b\+?\d{1,3}[-.\s]?\(?\d{1,4}\)?[-.\s]?\d{1,4}[-.\s]?\d{1,9}\b)/gi,
  email: /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/gi,
  social: /@\w+|whatsapp|telegram|instagram|facebook|snapchat|twitter|tiktok|discord/gi,
  website: /(https?:\/\/[^\s]+|www\.[^\s]+)/gi,
};

const INAPPROPRIATE_WORDS = [
  'hookup',
  'casual',
  'fwb',
  'nudes',
];

export interface ModerationResult {
  isBlocked: boolean;
  reason?: string;
  detectedPatterns: string[];
}

export function moderateMessage(message: string): ModerationResult {
  const detectedPatterns: string[] = [];
  let isBlocked = false;
  let reason = '';

  if (CONTACT_PATTERNS.phone.test(message)) {
    detectedPatterns.push('phone_number');
    isBlocked = true;
    reason = 'Phone numbers are not allowed';
  }

  if (CONTACT_PATTERNS.email.test(message)) {
    detectedPatterns.push('email');
    isBlocked = true;
    reason = 'Email addresses are not allowed';
  }

  if (CONTACT_PATTERNS.social.test(message)) {
    detectedPatterns.push('social_media');
    isBlocked = true;
    reason = 'Social media handles are not allowed';
  }

  if (CONTACT_PATTERNS.website.test(message)) {
    detectedPatterns.push('website');
    isBlocked = true;
    reason = 'External links are not allowed';
  }

  const lowerMessage = message.toLowerCase();
  for (const word of INAPPROPRIATE_WORDS) {
    if (lowerMessage.includes(word)) {
      detectedPatterns.push('inappropriate_content');
      isBlocked = true;
      reason = 'Inappropriate content detected';
      break;
    }
  }

  return {
    isBlocked,
    reason,
    detectedPatterns,
  };
}

export function getBlockedMessage(): string {
  return 'For your safety, sharing phone numbers, emails, or social media handles is not allowed. Please keep all communication within the app.';
}

export function shouldFlagForReview(message: string): boolean {
  const flags = [
    /meet\s+outside/gi,
    /personal\s+number/gi,
    /call\s+me/gi,
    /text\s+me/gi,
  ];

  return flags.some(pattern => pattern.test(message));
}
