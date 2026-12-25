import React from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { cn } from '../../lib/cn';
import { Logo } from './Logo';
import { Preferences } from './Preferences';

/** The bar over every page that can be read without signing in. */
export const PublicHeader: React.FC<{ children?: React.ReactNode; className?: string }> = ({ children, className }) => {
  const { t } = useTranslation();
  return (
    <header className={cn('sticky top-0 z-30 border-b border-rule bg-page/85 backdrop-blur-md', className)}>
      <div className="flex h-(--bar-height) items-center justify-between gap-3 px-(--gutter)">
        <Link to="/" className="flex rounded-xl" aria-label={t('common.appName')}>
          <Logo className={children ? 'max-sm:[&>span:last-child]:sr-only' : undefined} />
        </Link>
        <div className={cn('flex items-center gap-1 sm:gap-2', !children && '-me-2.5')}>
          <Preferences />
          {children}
        </div>
      </div>
    </header>
  );
};
