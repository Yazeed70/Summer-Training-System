import React from 'react';
import { cn } from '../../lib/cn';

export const Skeleton: React.FC<{ className?: string }> = ({ className }) => <div className={cn('skeleton', className)} aria-hidden />;

/** Placeholder rows for a list that is loading. */
export const SkeletonRows: React.FC<{ rows?: number; className?: string }> = ({ rows = 3, className }) => (
  <div className={cn('divide-y divide-rule', className)}>
    {Array.from({ length: rows }, (_, i) => (
      <div key={i} className="py-4">
        <Skeleton className="h-4 w-2/5" />
        <Skeleton className="mt-2.5 h-3.5 w-3/5" />
      </div>
    ))}
  </div>
);
