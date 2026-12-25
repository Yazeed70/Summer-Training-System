import React from 'react';
import { cn } from '../../lib/cn';

/**
 * A stop on a line.
 *   wait: an open ring in the colour of whoever has to act next
 *   now:  happening right now
 *   on:   in use
 *   done: finished
 *   stop: turned back
 *   off:  not in use, or not started
 */
export type MarkKind = 'wait' | 'now' | 'on' | 'done' | 'stop' | 'off';
export type MarkLine = 'student' | 'college' | 'company' | 'ink';

const lineColor: Record<MarkLine, string> = {
  student: 'text-student',
  college: 'text-college',
  company: 'text-company',
  ink: 'text-ink-soft',
};

const lineTint: Record<MarkLine, string> = {
  student: 'bg-student-soft text-student-ink',
  college: 'bg-college-soft text-college-ink',
  company: 'bg-company-soft text-company-ink',
  ink: 'bg-haze-deep text-ink',
};

export const Mark: React.FC<{ kind: MarkKind; line?: MarkLine; className?: string }> = ({
  kind,
  line = 'ink',
  className,
}) => {
  const color = kind === 'done' || kind === 'on' ? 'text-college' : kind === 'stop' ? 'text-stop' : kind === 'off' ? 'text-field' : lineColor[line];
  return (
    <svg viewBox="0 0 16 16" className={cn('size-4 shrink-0', color, className)} aria-hidden>
      {kind === 'wait' && <circle cx="8" cy="8" r="5.75" fill="none" stroke="currentColor" strokeWidth="3.5" />}
      {(kind === 'now' || kind === 'on') && (
        <>
          <circle cx="8" cy="8" r="7.5" fill="currentColor" />
          <circle cx="8" cy="8" r="2.5" className="fill-canvas" />
        </>
      )}
      {kind === 'done' && (
        <>
          <circle cx="8" cy="8" r="7.5" fill="currentColor" />
          <path d="m4.75 8.25 2.25 2.25 4.25-4.75" fill="none" className="stroke-canvas" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
        </>
      )}
      {kind === 'stop' && (
        <>
          <circle cx="8" cy="8" r="7.5" fill="currentColor" />
          <path d="m5.5 5.5 5 5m0-5-5 5" fill="none" className="stroke-canvas" strokeWidth="1.75" strokeLinecap="round" />
        </>
      )}
      {kind === 'off' && <circle cx="8" cy="8" r="6" fill="none" stroke="currentColor" strokeWidth="1.75" strokeDasharray="2.6 2.1" />}
    </svg>
  );
};

export interface StatusMarkProps {
  kind: MarkKind;
  line?: MarkLine;
  children: React.ReactNode;
  className?: string;
}

/** Green is through or in use, red is turned back, and a wait has the colour of whoever answers it. */
const tint = (kind: MarkKind, line: MarkLine) =>
  kind === 'done' || kind === 'on' ? lineTint.college : kind === 'stop' ? 'bg-stop-soft text-stop-ink' : kind === 'off' ? 'bg-haze-deep text-ink-soft' : lineTint[line];

export const StatusMark: React.FC<StatusMarkProps> = ({ kind, line = 'ink', children, className }) => (
  <span
    className={cn(
      'inline-flex items-center gap-1.5 rounded-full py-1 ps-1.5 pe-3 align-middle text-sm leading-5 font-medium whitespace-nowrap',
      tint(kind, line),
      className,
    )}
  >
    <Mark kind={kind} line={line} />
    <span>{children}</span>
  </span>
);
