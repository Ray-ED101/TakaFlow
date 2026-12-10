// Pure helpers shared by the TakaFlow web app and its test suite.
// Keep this module free of DOM, Firebase, and browser-global access so it can
// run unchanged in the browser and under Node's built-in test runner.

export function escapeHtml(value) {
  return String(value ?? '').replace(
    /[&<>"'\\/]/g,
    (character) =>
      ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;',
        '/': '&#x2F;',
      })[character],
  );
}

// IDs are interpolated into inline event handlers, so only allow characters
// that cannot break out of the quoted argument.
export function safeId(value) {
  return String(value ?? '').replace(/[^A-Za-z0-9_-]/g, '');
}

export function sanitizeText(value, maxLength = 200) {
  return String(value ?? '')
    .trim()
    .slice(0, maxLength);
}

export function sanitizeDate(value, fallback) {
  const text = String(value || '');
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(text);
  if (!match) return fallback;

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(Date.UTC(year, month - 1, day));

  const isRealDate =
    date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day;

  return isRealDate ? text : fallback;
}

export function sanitizeAmount(value) {
  const amount = Number(value);
  return Number.isFinite(amount) ? amount : 0;
}

export function formatMoney(amount, { symbol = '৳', code = 'BDT' } = {}) {
  const number = Number(amount) || 0;
  const sign = number < 0 ? '-' : '';
  const locale = code === 'BDT' || code === 'INR' ? 'en-IN' : 'en-US';
  const formatted = Math.abs(number).toLocaleString(locale, {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  });
  return `${sign}${symbol}${formatted}`;
}

const REQUIRED_FIREBASE_FIELDS = ['apiKey', 'authDomain', 'projectId', 'appId'];
const OPTIONAL_FIREBASE_FIELDS = ['storageBucket', 'messagingSenderId'];

export function validateFirebaseConfig(config) {
  if (!config || typeof config !== 'object' || Array.isArray(config)) {
    return { valid: false, errors: ['Firebase config must be an object.'], config: null };
  }

  const errors = [];
  const cleanConfig = {};

  for (const field of REQUIRED_FIREBASE_FIELDS) {
    const value = config[field];
    if (typeof value !== 'string' || !value.trim()) {
      errors.push(`Firebase config is missing ${field}.`);
    } else if (value.includes('PASTE-') || value.includes('YOUR-')) {
      errors.push(`Firebase config still contains a placeholder for ${field}.`);
    } else {
      cleanConfig[field] = value.trim();
    }
  }

  for (const field of OPTIONAL_FIREBASE_FIELDS) {
    const value = config[field];
    if (value === undefined || value === null || value === '') continue;
    if (typeof value !== 'string') {
      errors.push(`Firebase config field ${field} must be a string.`);
    } else {
      cleanConfig[field] = value.trim();
    }
  }

  if (cleanConfig.authDomain && !/^[a-z0-9.-]+\.[a-z]{2,}$/i.test(cleanConfig.authDomain)) {
    errors.push('Firebase config authDomain must be a domain name.');
  }

  if (cleanConfig.projectId && !/^[a-z0-9-]+$/i.test(cleanConfig.projectId)) {
    errors.push('Firebase config projectId contains invalid characters.');
  }

  return {
    valid: errors.length === 0,
    errors,
    config: errors.length === 0 ? cleanConfig : null,
  };
}

export function parseFirebaseConfig(rawConfig) {
  if (!rawConfig) return null;

  let parsed = rawConfig;
  if (typeof rawConfig === 'string') {
    try {
      parsed = JSON.parse(rawConfig);
    } catch {
      return null;
    }
  }

  const result = validateFirebaseConfig(parsed);
  return result.valid ? result.config : null;
}
