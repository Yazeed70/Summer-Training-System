import React from 'react';
import { useTranslation } from 'react-i18next';
import { cn } from '../../lib/cn';

/** A summer sun rising behind a graduation cap. The same drawing as public/favicon.svg. */
export const LogoMark: React.FC<{ className?: string }> = ({ className }) => (
  <svg viewBox="0 0 40 40" className={cn('size-9 rounded-[9px] bg-brand', className)} aria-hidden>
    <g className="fill-[#f0d49b] stroke-[#f0d49b]">
      <path d="M20 4v3M9.3 7.6l1.9 2.3M30.7 7.6l-1.9 2.3" strokeWidth="3" strokeLinecap="round" />
      <path d="M12 18a8 8 0 0 1 16 0Z" stroke="none" />
    </g>
    <path d="M20 14.5 36 21.5 20 28.5 4 21.5Z" fill="#fff" className="stroke-brand" strokeWidth="2.2" strokeLinejoin="round" paintOrder="stroke" />
    <path d="M11 27v4c0 2.3 4 4 9 4s9-1.7 9-4v-4l-9 4Z" fill="#fff" />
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
