import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { RefreshCw } from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '../../lib/cn';
import { IconButton } from './Button';
import { Skeleton } from './Skeleton';

const RefreshButton: React.FC<{ onRefresh: () => Promise<boolean> }> = ({ onRefresh }) => {
  const { t } = useTranslation();
  const [busy, setBusy] = useState(false);
  const refresh = async () => {
    setBusy(true);
    if (await onRefresh()) toast.success(t('common.refreshed'));
    setBusy(false);
  };
  return (
    <IconButton label={t('common.refresh')} onClick={refresh} disabled={busy} className="-my-1 ms-1.5 align-baseline">
      <RefreshCw className={cn(busy && 'animate-spin')} />
    </IconButton>
  );
};

interface PageHeaderProps {
  title: string;
  /** One sentence that says where things stand. */
  lead?: React.ReactNode;
  actions?: React.ReactNode;
  /** Browser tab title, when it should differ from the heading. */
  tabTitle?: string;
  /** Adds a refresh button next to the heading. Resolves to whether the data was loaded. */
  onRefresh?: () => Promise<boolean>;
}

export const PageHeader: React.FC<PageHeaderProps> = ({ title, lead, actions, tabTitle, onRefresh }) => {
  const { t } = useTranslation();
  const name = tabTitle ?? title;
  const app = t('common.appName');
  useEffect(() => {
    document.title = name ? `${name} | ${app}` : app;
  }, [name, app]);

  return (
    <header className="flex flex-col gap-x-8 gap-y-5 md:flex-row md:items-end md:justify-between">
      <div className="min-w-0">
        {/* Inline, so that the refresh button follows the last word when a long name wraps. */}
        <div className="font-display text-2xl font-semibold text-balance sm:text-3xl">
          <h1 className="inline">{title}</h1>
          {onRefresh && <RefreshButton onRefresh={onRefresh} />}
        </div>
        {lead && <div className="mt-2 max-w-[62ch] text-ink-soft">{lead}</div>}
      </div>
      {actions && <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>}
    </header>
  );
};

interface SectionProps {
  title: string;
  hint?: React.ReactNode;
  actions?: React.ReactNode;
  className?: string;
  children: React.ReactNode;
  id?: string;
  /** The content runs to the edges of the panel, as a table does. */
  flush?: boolean;
}

export const Section: React.FC<SectionProps> = ({ title, hint, actions, className, children, id, flush }) => (
  <section id={id} className={cn('panel min-w-0', !flush && 'p-(--pad)', className)}>
    <div className={cn('flex flex-wrap items-center justify-between gap-x-6 gap-y-3', flush ? 'px-(--pad) pt-5 pb-4' : 'mb-5')}>
      <div className="min-w-0">
        <h2 className="font-display text-xl font-semibold">{title}</h2>
        {hint && <p className="mt-1 max-w-[62ch] text-sm text-ink-soft">{hint}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
    {children}
  </section>
);

/** Supporting information next to the main content. */
export const Aside: React.FC<{ title?: string; className?: string; children: React.ReactNode }> = ({ title, className, children }) => (
  <aside className={cn('panel p-(--pad)', className)}>
    {title && <h2 className="mb-3 font-display text-lg font-semibold">{title}</h2>}
    {children}
  </aside>
);

/** The top of an overview: where you are and what is waiting, on a sign in the colour of your line. */
export const Sign: React.FC<{ children: React.ReactNode }> = ({ children }) => <div className="sign">{children}</div>;

export interface Figure {
  label: string;
  value: React.ReactNode;
  to?: string;
}

/** Counts, each a way into its list. On a sign they share its full width. */
export const Figures: React.FC<{ items: Figure[]; loading?: boolean; board?: boolean; className?: string }> = ({ items, loading, board, className }) => (
  <dl
    className={cn(
      'grid grid-cols-2 gap-x-8 gap-y-6',
      board ? 'sign__board sm:auto-cols-fr sm:grid-flow-col sm:grid-cols-none' : 'sm:flex sm:flex-wrap sm:gap-x-12',
      className,
    )}
  >
    {items.map(({ label, value, to }) => (
      <div key={label} className="relative flex flex-col">
        <dt className="order-2 text-sm text-ink-soft">
          {to ? (
            <Link
              to={to}
              className="underline decoration-field decoration-1 underline-offset-4 after:absolute after:inset-0 hover:text-ink hover:decoration-ink"
            >
              {label}
            </Link>
          ) : (
            label
          )}
        </dt>
        <dd className={cn('order-1 font-display font-semibold', board ? 'text-4xl leading-tight' : 'text-3xl')}>{loading ? <Skeleton className="my-1.5 h-7 w-12" /> : value}</dd>
      </div>
    ))}
  </dl>
);

export interface Detail {
  label: string;
  value: React.ReactNode;
  wide?: boolean;
}

export const DetailList: React.FC<{
  items: (Detail | false | null | undefined)[];
  /** One per row, for a narrow column next to the content. */
  stacked?: boolean;
  className?: string;
}> = ({ items, stacked, className }) => (
  <dl className={cn('grid gap-x-8 gap-y-4 sm:grid-cols-2', stacked && 'lg:grid-cols-1', className)}>
    {items
      .filter((item): item is Detail => Boolean(item))
      .map(({ label, value, wide }) => (
        <div key={label} className={cn('min-w-0', wide && 'sm:col-span-2', wide && stacked && 'lg:col-span-1')}>
          <dt className="text-sm text-ink-soft">{label}</dt>
          <dd className="mt-0.5 font-medium break-words">{value}</dd>
        </div>
      ))}
  </dl>
);

const noticeTones = {
  plain: 'bg-haze',
  student: 'bg-student-soft',
  college: 'bg-college-soft',
  company: 'bg-company-soft',
  stop: 'bg-stop-soft',
};

export const Notice: React.FC<{ tone?: keyof typeof noticeTones; title?: string; className?: string; children?: React.ReactNode }> = ({
  tone = 'plain',
  title,
  className,
  children,
}) => (
  <div className={cn('rounded-xl px-4 py-3.5 text-sm', noticeTones[tone], className)}>
    {title && <p className="font-semibold">{title}</p>}
    {children && <div className={cn(title && 'mt-0.5')}>{children}</div>}
  </div>
);
