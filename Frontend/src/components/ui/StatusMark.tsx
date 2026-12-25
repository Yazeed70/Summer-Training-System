import React from 'react';
import { cn } from '../../lib/cn';

/**
 * A stop on a line.
 *   wait: an open ring in the colour of whoever has to act next
 *   now:  happening right now
 *   done: finished
 *   stop: turned back
 *   off:  not in use, or not started
 */
export type MarkKind = 'wait' | 'now' | 'done' | 'stop' | 'off';
export type MarkLine = 'student' | 'college' | 'company' | 'ink';

const lineColor: Record<MarkLine, string> = {
  student: 'text-student',
  college: 'text-college',
  company: 'text-company',
  ink: 'text-ink',
};

export const Mark: React.FC<{ kind: MarkKind; line?: MarkLine; className?: string }> = ({
  kind,
  line = 'ink',
  className,
}) => {
  const color = kind === 'done' ? 'text-ink' : kind === 'stop' ? 'text-stop' : kind === 'off' ? 'text-field' : lineColor[line];
  return (
    <svg viewBox="0 0 16 16" className={cn('size-4 shrink-0', color, className)} aria-hidden>
      {kind === 'wait' && <circle cx="8" cy="8" r="5.75" fill="none" stroke="currentColor" strokeWidth="3.5" />}
      {kind === 'now' && (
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

export const StatusMark: React.FC<StatusMarkProps> = ({ kind, line, children, className }) => (
  <span className={cn('inline-flex items-center gap-2 whitespace-nowrap align-middle text-sm', kind === 'off' ? 'text-ink-soft' : 'text-ink', className)}>
    <Mark kind={kind} line={line} />
    <span>{children}</span>
  </span>
);
