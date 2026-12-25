import React from 'react';
import { useTranslation } from 'react-i18next';
import { cn } from '../../lib/cn';

/** Three lines meeting at one interchange: student, college, company. */
export const LogoMark: React.FC<{ onDark?: boolean; className?: string }> = ({ onDark, className }) => (
  <svg viewBox="0 0 40 40" className={cn('size-10 rtl:-scale-x-100', !onDark && 'rounded-[11px]', className)} aria-hidden>
    {!onDark && <rect width="40" height="40" fill="#0f3d3e" />}
    <g fill="none" strokeWidth="6" strokeLinecap="round">
      <path d={onDark ? 'M4 20h16' : 'M-4 20h24'} stroke="#ffbd43" />
      <path d={onDark ? 'M20 20 32 8' : 'M20 20 44-4'} stroke="#37c799" />
      <path d={onDark ? 'm20 20 12 12' : 'm20 20 24 24'} stroke="#66b1f1" />
    </g>
    <circle cx="20" cy="20" r="7.5" fill={onDark ? 'var(--header)' : '#0f3d3e'} stroke="#fff" strokeWidth="4.5" />
  </svg>
);

export const Logo: React.FC<{ onDark?: boolean; className?: string }> = ({ onDark, className }) => {
  const { t } = useTranslation();
  return (
    <span className={cn('inline-flex items-center gap-3', className)}>
      <LogoMark onDark={onDark} />
      <span className={cn('font-display leading-tight font-semibold sm:text-lg', onDark ? 'text-header-ink' : 'text-ink')}>{t('common.appName')}</span>
    </span>
  );
};
