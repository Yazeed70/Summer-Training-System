import React from 'react';
import { useTranslation } from 'react-i18next';
import { cn } from '../../lib/cn';

/** Three lines meeting at one interchange: student, college, company. */
export const LogoMark: React.FC<{ className?: string }> = ({ className }) => (
  <svg viewBox="0 0 40 40" className={cn('size-9 rounded-[10px] bg-brand rtl:-scale-x-100', className)} aria-hidden>
    <g fill="none" strokeWidth="5.5">
      <path d="M0 20h20" stroke="oklch(0.86 0.06 82)" />
      <path d="M20 20 42 -2" stroke="oklch(0.84 0.05 166)" />
      <path d="m20 20 22 22" stroke="oklch(0.84 0.045 275)" />
    </g>
    <circle cx="20" cy="20" r="7.25" className="fill-brand" stroke="#fff" strokeWidth="4.25" />
  </svg>
);

export const Logo: React.FC<{ className?: string }> = ({ className }) => {
  const { t } = useTranslation();
  return (
    <span className={cn('inline-flex items-center gap-2.5', className)}>
      <LogoMark />
      <span className="leading-tight font-bold sm:text-[1.0625rem]">{t('common.appName')}</span>
    </span>
  );
};
