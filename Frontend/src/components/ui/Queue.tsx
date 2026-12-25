import React from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { buttonClass } from './Button';
import { SkeletonRows } from './Skeleton';

export interface QueueItem {
  key: string | number;
  title: string;
  sub?: React.ReactNode;
  /** Opens this very record. */
  to: string;
}

interface QueueProps {
  title: string;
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

/** What waits for your answer, as open stops on a line. */
export const Queue: React.FC<QueueProps> = ({ title, items, loading, action, to, empty, limit = 3 }) => {
  const { t } = useTranslation();
  return (
    <section className="panel min-w-0 p-(--pad)">
      <h2 className="flex items-center gap-2.5 text-xl font-bold">
        {title}
        {!loading && items.length > 0 && (
          <span className="grid h-7 min-w-7 place-items-center rounded-full bg-action-soft px-2 text-sm leading-none text-action-text">{items.length}</span>
        )}
      </h2>
      {loading ? (
        <SkeletonRows rows={2} className="mt-2" />
      ) : items.length === 0 ? (
        <p className="mt-2 text-ink-soft">{empty}</p>
      ) : (
        <>
          <ol className="queue mt-3">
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
