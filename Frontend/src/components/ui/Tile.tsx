import React from 'react';
import { cn } from '../../lib/cn';

export type TileTone = 'action' | 'student' | 'college' | 'company' | 'plain';

const tones: Record<TileTone, string> = {
  action: 'bg-action-soft text-action-text',
  student: 'bg-student-soft text-student-ink',
  college: 'bg-college-soft text-college-ink',
  company: 'bg-company-soft text-company-ink',
  plain: 'bg-haze-deep text-ink-soft',
};

/** An icon on a soft tint. The tint says which party it is about. */
export const Tile: React.FC<{ tone?: TileTone; className?: string; children: React.ReactNode }> = ({ tone = 'action', className, children }) => (
  <span className={cn('grid size-11 shrink-0 place-items-center rounded-xl [&_svg]:size-5.5', tones[tone], className)} aria-hidden>
    {children}
  </span>
);
