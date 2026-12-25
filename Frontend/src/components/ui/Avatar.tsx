import React from 'react';
import { cn } from '../../lib/cn';
import { initials } from '../../lib/format';

/** Initials: round for a person, square for a college or a company. */
export const Avatar: React.FC<{ name?: string | null; place?: boolean; size?: 'md' | 'lg'; className?: string }> = ({
  name,
  place,
  size = 'md',
  className,
}) => (
  <span
    className={cn(
      'grid shrink-0 place-items-center bg-action-soft leading-none font-semibold text-action-text select-none',
      size === 'lg' ? 'size-14 text-lg' : 'size-10 text-sm',
      place ? (size === 'lg' ? 'rounded-2xl' : 'rounded-xl') : 'rounded-full',
      className,
    )}
    aria-hidden
  >
    {initials(name)}
  </span>
);
