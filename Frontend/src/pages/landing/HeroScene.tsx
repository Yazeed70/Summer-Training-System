import React from 'react';
import { useTranslation } from 'react-i18next';
import { Check } from 'lucide-react';
import { formatDate, formatDateRange } from '../../lib/format';
import { Avatar, StatusMark } from '../../components/ui';
import { nextSummer } from './sample';

const WEEKS = 8;
const WEEK = 4;
const CHIP = 'gap-[0.4em] py-[0.25em] ps-[0.4em] pe-[0.8em] text-[0.85em] leading-[1.5] [&_svg]:size-[1.1em]';

/**
 * How a training begins, in one picture: the company's acceptance letter gets the stamp of
 * the college, the request turns from waiting to approved, and the weeks start to fill.
 */
export const HeroScene: React.FC = () => {
  const { t } = useTranslation();
  const dates = nextSummer();
  const company = t('landing.sample.company');
  const student = t('landing.sample.student');

  return (
    <div className="scene" aria-hidden>
      <div className="scene__stage">
        <div className="scene__letter">
          <div className="flex items-center gap-[0.7em]">
            <Avatar place name={company} className="size-[2.7em] rounded-[0.7em] bg-company-soft text-[0.95em] text-company-ink" />
            <span>
              <span className="block text-[1.05em] leading-tight font-bold">{company}</span>
              <span className="block text-[0.85em] leading-snug text-ink-soft">{t('landing.sample.city')}</span>
            </span>
          </div>
          <p className="mt-[1.15em] text-[1.4em] leading-tight font-bold">{t('student.requests.letter')}</p>
          <p className="mt-[0.75em] leading-[1.7] text-ink-soft">
            {t('landing.sample.letter', { student, start: formatDate(dates.start), end: formatDate(dates.end) })}
          </p>
          <div className="mt-[1.4em] w-[8em]">
            <svg viewBox="0 0 120 34" className="h-[2.2em] text-action-text rtl:-scale-x-100" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M3 24C11 5 21 1 20 13c-1 9-9 15-10 9-1-7 14-13 19-9 4 4-4 12 2 11s7-11 11-11-2 11 4 10c5-1 6-9 10-9s0 9 5 9c8 0 10-14 21-15-5 5-6 15 2 13 9-2 14-8 28-9" />
            </svg>
            <p className="mt-[0.4em] border-t border-rule pt-[0.4em] text-[0.85em] leading-snug text-ink-soft">{t('landing.sample.signer')}</p>
          </div>
          <div className="scene__stamp">
            <Check strokeWidth={3} />
            {t('status.request.approved')}
          </div>
        </div>

        <div className="scene__request">
          <div className="flex items-center gap-[0.75em]">
            <Avatar name={student} className="size-[2.7em] text-[0.95em]" />
            <span className="min-w-0 flex-1">
              <span className="block truncate leading-snug font-bold">{student}</span>
              <span className="block truncate text-[0.85em] leading-snug text-ink-soft">{t('student.requests.one')}</span>
            </span>
            <span className="scene__status">
              <StatusMark kind="wait" line="college" className={CHIP}>
                {t('student.track.approvalNow')}
              </StatusMark>
              <StatusMark kind="done" className={CHIP}>
                {t('status.request.approved')}
              </StatusMark>
            </span>
          </div>
          <div className="scene__line">
            <i />
            {Array.from({ length: WEEKS }, (_, i) => (
              <span key={i} data-state={i + 1 < WEEK ? 'done' : i + 1 === WEEK ? 'now' : undefined} />
            ))}
          </div>
          <p className="mt-[0.8em] flex items-baseline justify-between gap-[1em] text-[0.9em]">
            <span className="scene__week font-bold">{t('landing.sample.week', { week: WEEK, weeks: WEEKS })}</span>
            <span className="text-ink-soft">{formatDateRange(dates.start, dates.end)}</span>
          </p>
        </div>
      </div>
    </div>
  );
};
