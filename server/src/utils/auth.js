import jwt from 'jsonwebtoken';

const SUPPORTED_LANGUAGES = new Set(['en', 'ta', 'hi']);

/**
 * Normalizes a phone number string to 10 digits, stripping spaces, dashes, and optional +91 prefix.
 */
export function normalizePhone(rawPhone) {
  if (typeof rawPhone !== 'string') return '';
  let digits = rawPhone.replace(/[\s()-]/g, '');
  if (digits.startsWith('+91') && digits.length === 13) {
    digits = digits.slice(3);
  } else if (digits.startsWith('91') && digits.length === 12) {
    digits = digits.slice(2);
  }
  return /^\d{10}$/.test(digits) ? digits : '';
}

export function isValidPin(pin) {
  return typeof pin === 'string' && /^\d{4}$/.test(pin);
}

export function isValidLanguage(lang) {
  return typeof lang === 'string' && SUPPORTED_LANGUAGES.has(lang);
}

export function getJwtSecret() {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error('JWT_SECRET is not configured');
  }
  return secret;
}

export function signAuthToken(userId) {
  return jwt.sign({ sub: String(userId) }, getJwtSecret(), {
    expiresIn: '7d',
  });
}

export function toPublicUser(user) {
  return {
    id: String(user._id),
    phone: user.phone,
    name: user.name,
    state: user.state || '',
    preferredLanguage: user.preferredLanguage || 'en',
    skillLevel: user.skillLevel || 'unskilled',
    employmentCategory: user.employmentCategory || 'Construction / Building Operations',
    createdAt: user.createdAt,
  };
}
