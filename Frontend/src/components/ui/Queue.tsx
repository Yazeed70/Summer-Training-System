import React from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { buttonClass } from './Button';
import { SkeletonRows } from './Skeleton';
import type { MarkLine } from './StatusMark';

export interface QueueItem {
  key: string | number;
  title: string;
  sub?: React.ReactNode;
  /** Opens this very record. */
  to: string;
}

interface QueueProps {
  title: string;
  /** Whose answer the records wait for. */
  line: MarkLine;
  items: QueueItem[];
  loading?: boolean;
  /** What the button on every record says. */
  action: string;
  /** The page with the whole list. */
  to: string;
  /** Said when nothing is waiting. */
  empty: string;
  limit?: number;
}

/** What waits for someone's answer, as open stops on their line. */
export const Queue: React.FC<QueueProps> = ({ title, line, items, loading, action, to, empty, limit = 3 }) => {
  const { t } = useTranslation();
  return (
    <section className="panel min-w-0 p-(--pad)">
      <h2 className="flex items-center gap-2.5 font-display text-xl font-semibold">
        {title}
        {!loading && items.length > 0 && (
          <span className="grid h-7 min-w-7 place-items-center rounded-full bg-action px-2 pt-0.5 text-sm leading-none text-action-ink">{items.length}</span>
        )}
      </h2>
      {loading ? (
        <SkeletonRows rows={2} className="mt-2" />
      ) : items.length === 0 ? (
        <p className="mt-2 text-ink-soft">{empty}</p>
      ) : (
        <>
          <ol className="queue mt-3" data-line={line}>
            {items.slice(0, limit).map((item) => (
              <li key={item.key}>
                <div className="min-w-0 flex-1">
                  <p className="font-medium">
                    <bdi>{item.title}</bdi>
                  </p>
                  {item.sub && <p className="text-sm text-ink-soft">{item.sub}</p>}
                </div>
                <Link to={item.to} className={buttonClass('outline', 'sm')} aria-label={`${action}: ${item.title}`}>
                  {action}
                </Link>
              </li>
            ))}
          </ol>
          {items.length > limit && (
            <Link to={to} className="mt-2 inline-block ps-9 text-sm font-medium underline decoration-field underline-offset-4 hover:decoration-ink">
              {t('common.seeAll', { count: items.length })}
            </Link>
          )}
        </>
      )}
    </section>
  );
};
