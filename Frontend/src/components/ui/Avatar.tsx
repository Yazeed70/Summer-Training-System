import React from 'react';
import { cn } from '../../lib/cn';
import { initials } from '../../lib/format';
import type { PartyLine } from './Party';

const tints: Record<PartyLine, string> = {
  student: 'bg-student-soft text-student-ink',
  college: 'bg-college-soft text-college-ink',
  company: 'bg-company-soft text-company-ink',
  ink: 'bg-ink text-canvas',
  none: 'bg-haze-deep text-ink-soft',
};

/** Initials in the colour of the party they belong to: round for a person, square for a college or a company. */
export const Avatar: React.FC<{ name?: string | null; line: PartyLine; place?: boolean; size?: 'md' | 'lg'; className?: string }> = ({
  name,
  line,
  place,
  size = 'md',
  className,
}) => (
  <span
    className={cn(
      'grid shrink-0 place-items-center pt-0.5 font-display leading-none font-semibold select-none',
      size === 'lg' ? 'size-14 text-lg' : 'size-10 text-sm',
      place ? (size === 'lg' ? 'rounded-2xl' : 'rounded-xl') : 'rounded-full',
      tints[line],
      className,
    )}
    aria-hidden
  >
    {initials(name)}
  </span>
);
