import React from 'react';
import { cn } from '../../lib/cn';

interface StepsProps {
  /** Whose line it is. Representatives work for either the college or the company. */
  line: 'student' | 'college' | 'company' | 'representative';
  items: { title: string; body?: React.ReactNode }[];
  className?: string;
}

/** What happens, in order, drawn as stops on a line. */
export const Steps: React.FC<StepsProps> = ({ line, items, className }) => (
  <ol className={cn('steps', className)} data-line={line}>
    {items.map(({ title, body }) => (
      <li key={title}>
        <p className="font-medium">{title}</p>
        {body && <div className="mt-0.5 text-sm text-ink-soft">{body}</div>}
      </li>
    ))}
  </ol>
);
