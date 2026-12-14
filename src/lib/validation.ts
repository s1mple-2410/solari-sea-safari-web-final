const EMAIL_SYNTAX =
  /^[a-zA-Z0-9](?:[a-zA-Z0-9._%+-]{0,62}[a-zA-Z0-9])?@[a-zA-Z0-9-]+(?:\.[a-zA-Z0-9-]+)*\.[a-zA-Z]{2,}$/;

const DOMAIN_TYPOS: Record<string, string> = {
  'gmial.com': 'gmail.com',
  'gamil.com': 'gmail.com',
  'gmal.com': 'gmail.com',
  'gmai.com': 'gmail.com',
  'gmaill.com': 'gmail.com',
  'gmail.co': 'gmail.com',
  'gmail.cm': 'gmail.com',
  'gmail.om': 'gmail.com',
  'gmail.con': 'gmail.com',
  'yahooo.com': 'yahoo.com',
  'yaho.com': 'yahoo.com',
  'hotmal.com': 'hotmail.com',
  'hotmial.com': 'hotmail.com',
  'outlok.com': 'outlook.com',
};

export const PHONE_MIN_DIGITS = 7;
export const PHONE_MAX_DIGITS = 15;

export function sanitizePhoneInput(value: string): string {
  const trimmed = value.trimStart();
  const hasLeadingPlus = trimmed.startsWith('+');
  const digits = trimmed.replace(/\D/g, '').slice(0, PHONE_MAX_DIGITS);
  return hasLeadingPlus ? `+${digits}` : digits;
}

export function validatePhone(value: string, required = true): string | null {
  const cleaned = value.trim();
  if (!cleaned) {
    return required ? 'Please enter your phone number.' : null;
  }
  if (!/^\+?\d+$/.test(cleaned)) {
    return 'Phone number may only start with + and contain digits (0–9).';
  }
  const digits = cleaned.startsWith('+') ? cleaned.slice(1) : cleaned;
  if (digits.length < PHONE_MIN_DIGITS || digits.length > PHONE_MAX_DIGITS) {
    return `Phone number must be between ${PHONE_MIN_DIGITS} and ${PHONE_MAX_DIGITS} digits.`;
  }
  return null;
}

export function validateEmail(raw: string): string | null {
  const email = raw.trim();
  if (!email) {
    return 'Please enter your email address.';
  }
  if (!EMAIL_SYNTAX.test(email) || email.includes('..')) {
    return 'Please enter a valid email address (e.g. name@gmail.com).';
  }

  const atIdx = email.lastIndexOf('@');
  const local = email.slice(0, atIdx);
  const domain = email.slice(atIdx + 1).toLowerCase();

  const suggestion = DOMAIN_TYPOS[domain];
  if (suggestion) {
    return `Please check your email domain — did you mean @${suggestion}?`;
  }

  if (domain === 'gmail.com' || domain === 'googlemail.com') {
    const baseUser = local.split('+')[0];
    if (baseUser.length < 6 || baseUser.length > 30) {
      return 'Gmail address must have 6–30 characters before @gmail.com.';
    }
    if (!/^[a-zA-Z0-9.]+$/.test(baseUser) || baseUser.startsWith('.') || baseUser.endsWith('.')) {
      return 'Gmail usernames may only use letters, numbers, and single dots.';
    }
  }

  return null;
}
