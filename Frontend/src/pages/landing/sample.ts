import { toDateInput } from '../../lib/format';

/** The stops of a training, in the order they happen. */
export const STEPS = ['account', 'college', 'request', 'approval', 'reports', 'grades'] as const;
export type Step = (typeof STEPS)[number];

const at = (year: number, month: number, day: number) => toDateInput(new Date(year, month - 1, day));

/** Eight made-up weeks in the summer that comes next, so that the pictures never show an old date. */
export const nextSummer = (today = new Date()) => {
  const year = today.getMonth() >= 7 ? today.getFullYear() + 1 : today.getFullYear();
  return { sent: at(year, 5, 16), start: at(year, 6, 6), end: at(year, 7, 29) };
};
