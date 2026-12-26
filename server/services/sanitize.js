const EMAIL_REGEX = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/gi;
const PHONE_REGEX = /(?:\+?\d{1,3}[\s.-]?)?(?:\(?\d{2,4}\)?[\s.-]?)?\d{3,4}[\s.-]?\d{4}/g;

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export function sanitizeCandidateText(rawText, userName = '', maxLength = 4000) {
  if (typeof rawText !== 'string') return '';

  let cleaned = rawText
    .replace(/\r\n/g, '\n')
    .replace(EMAIL_REGEX, '[EMAIL]')
    .replace(PHONE_REGEX, '[PHONE]');

  const trimmedName = typeof userName === 'string' ? userName.trim() : '';
  if (trimmedName.length >= 2) {
    const fullNameRegex = new RegExp(`\\b${escapeRegex(trimmedName)}\\b`, 'gi');
    cleaned = cleaned.replace(fullNameRegex, '[CANDIDATE]');

    const parts = trimmedName.split(/\s+/).filter((p) => p.length >= 2);
    for (const part of parts) {
      const partRegex = new RegExp(`\\b${escapeRegex(part)}\\b`, 'gi');
      cleaned = cleaned.replace(partRegex, '[CANDIDATE]');
    }
  }

  return cleaned.replace(/\s+/g, ' ').trim().slice(0, maxLength);
}
