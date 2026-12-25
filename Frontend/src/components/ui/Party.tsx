import React from 'react';
import { cn } from '../../lib/cn';
import type { MarkLine } from './StatusMark';

export type PartyLine = MarkLine | 'none';

const colors: Record<PartyLine, string> = {
  student: 'bg-student',
  college: 'bg-college',
  company: 'bg-company',
  ink: 'bg-ink-soft',
  none: 'bg-field',
};

/** Whose side someone or something is on: a short piece of that party's line before the words. */
export const Party: React.FC<{ line: PartyLine; className?: string; children: React.ReactNode }> = ({ line, className, children }) => (
  <span className={cn('inline-flex items-center gap-2 align-middle', className)}>
    <span className={cn('h-4 w-1.5 shrink-0 rounded-full', colors[line])} aria-hidden />
    <span>{children}</span>
  </span>
);
