import React from 'react';
import { useTranslation } from 'react-i18next';
import { cn } from '../../lib/cn';
import { Button } from './Button';

export interface EmptyStateProps {
  title: string;
  body?: string;
  action?: React.ReactNode;
  className?: string;
}

/** A line that is planned but has no stop on it yet. Padded for a panel. */
export const EmptyState: React.FC<EmptyStateProps> = ({ title, body, action, className }) => (
  <div className={cn('px-(--pad) py-10', className)}>
    <svg viewBox="0 0 148 24" className="h-6 w-37 text-field rtl:-scale-x-100" aria-hidden>
      <path d="M2 12h52M80 12h64" fill="none" stroke="currentColor" strokeWidth="4" strokeDasharray="8 7" strokeLinecap="round" />
      <circle cx="67" cy="12" r="9" fill="none" stroke="currentColor" strokeWidth="4" />
    </svg>
    <p className="mt-4 text-lg font-medium">{title}</p>
    {body && <p className="mt-1 max-w-prose text-ink-soft">{body}</p>}
    {action && <div className="mt-5">{action}</div>}
  </div>
);

/** Shown in place of the content when a page could not load. */
export const LoadFailed: React.FC<{ onRetry: () => void; busy?: boolean }> = ({ onRetry, busy }) => {
  const { t } = useTranslation();
  return (
    <EmptyState
      className="panel"
      title={t('common.loadFailed')}
      body={t('common.loadFailedBody')}
      action={
        <Button variant="outline" onClick={onRetry} isLoading={busy}>
          {t('common.retry')}
        </Button>
      }
    />
  );
};

/** Shown when a search or filter leaves nothing. */
export const NoMatches: React.FC<{ onClear: () => void; className?: string }> = ({ onClear, className }) => {
  const { t } = useTranslation();
  return (
    <EmptyState
      className={className}
      title={t('common.noMatches')}
      body={t('common.noMatchesBody')}
      action={
        <Button variant="outline" onClick={onClear}>
          {t('common.clearFilters')}
        </Button>
      }
    />
  );
};
