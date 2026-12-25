import React from 'react';
import { useTranslation } from 'react-i18next';
import { cn } from '../../lib/cn';

/** Three lines meeting at one interchange: student, college, company. */
export const LogoMark: React.FC<{ className?: string }> = ({ className }) => (
  <svg viewBox="0 0 40 40" className={cn('size-10 rtl:-scale-x-100', className)} aria-hidden>
    <g fill="none" strokeWidth="7" strokeLinecap="round">
      <path d="M4 20h16" className="stroke-student" />
      <path d="M20 20 32 8" className="stroke-college" />
      <path d="m20 20 12 12" className="stroke-company" />
    </g>
    <circle cx="20" cy="20" r="7.25" className="fill-canvas stroke-ink" strokeWidth="4.5" />
  </svg>
);

export const Logo: React.FC<{ className?: string }> = ({ className }) => {
  const { t } = useTranslation();
  return (
    <span className={cn('inline-flex items-center gap-2.5', className)}>
      <LogoMark />
      <span className="font-display leading-tight font-semibold sm:text-lg">{t('common.appName')}</span>
    </span>
  );
};
