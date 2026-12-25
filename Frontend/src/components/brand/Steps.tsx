import React from 'react';
import { cn } from '../../lib/cn';

interface StepsProps {
  items: { title: string; body?: React.ReactNode }[];
  className?: string;
}

/** What happens, in order, drawn as stops on a line. */
export const Steps: React.FC<StepsProps> = ({ items, className }) => (
  <ol className={cn('steps', className)}>
    {items.map(({ title, body }) => (
      <li key={title}>
        <p className="font-medium">{title}</p>
        {body && <div className="mt-0.5 text-sm text-ink-soft">{body}</div>}
      </li>
    ))}
  </ol>
);
