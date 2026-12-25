import i18n from '../i18n';

const locale = () => (i18n.language === 'ar' ? 'ar-SA-u-ca-gregory-nu-latn' : 'en-GB');

const toDate = (value?: string | null) => {
  if (!value) return null;
  // Plain dates (2027-01-05) are calendar days, so keep them out of time zones.
  const plain = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  const date = plain ? new Date(+plain[1], +plain[2] - 1, +plain[3]) : new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
};

export const formatDate = (value?: string | null, fallback = '') => {
  const date = toDate(value);
  return date
    ? new Intl.DateTimeFormat(locale(), { day: 'numeric', month: 'short', year: 'numeric' }).format(date)
    : fallback;
};

export const formatDateRange = (start?: string | null, end?: string | null) => {
  const a = formatDate(start);
  const b = formatDate(end);
  if (a && b) return i18n.t('common.dateRange', { start: a, end: b });
  return a || b;
};

/** Whole days from today until the date. Negative once it has passed. */
export const daysUntil = (value?: string | null) => {
  const date = toDate(value);
  return date ? Math.ceil((date.getTime() - Date.now()) / 86_400_000) : null;
};

/** The date as YYYY-MM-DD for a date input. */
export const toDateInput = (value: string | Date = new Date()) => {
  const date = typeof value === 'string' ? toDate(value) : value;
  if (!date) return '';
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
};

export const daysFromNow = (days: number) => {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return toDateInput(date);
};

export const fileNameOf = (path?: string | null) => path?.split(/[\\/]/).pop() ?? '';

export const matches = (query: string, ...fields: (string | null | undefined)[]) => {
  const q = query.trim().toLowerCase();
  return !q || fields.some((field) => field?.toLowerCase().includes(q));
};

/** Keeps a name from the database in its own direction inside a translated sentence. */
export const isolate = (value?: string | null) => (value ? `\u2068${value}\u2069` : '');

/** The academic year a date falls in, such as 2026/2027. A new year starts in August. */
export const academicYearOf = (date = new Date()) => {
  const start = date.getMonth() >= 7 ? date.getFullYear() : date.getFullYear() - 1;
  return `${start}/${start + 1}`;
};

/** Account ids are GUIDs, copied from the account page. */
export const isAccountId = (value: string) => /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(value.trim());

export const isEmail = (value: string) => /^\S+@\S+\.\S+$/.test(value.trim());

const TITLES = new Set(['of', 'and', 'the', 'for', 'college', 'faculty', 'company', 'dr', 'eng', 'mr', 'mrs', 'ms', 'prof', 'كلية', 'شركة', 'د', 'أ', 'م']);

/** "Abdullah Al-Zahrani" is AZ and "College of Computer Science" is CS. */
export const initials = (name?: string | null) => {
  const words = (name ?? '')
    .split(/\s+/)
    .map((word) => word.replace(/^(al|el)-/i, '').replace(/^ال(?=..)/, '').replace(/[^\p{L}\p{N}]/gu, ''))
    .filter((word) => word && !TITLES.has(word.toLowerCase()));
  const [first] = words;
  if (!first) return '?';
  // Arabic letters would join into a word of their own, so one is enough.
  if (/\p{Script=Arabic}/u.test(first)) return first[0];
  return (first[0] + (words.length > 1 ? words[words.length - 1][0] : '')).toUpperCase();
};
