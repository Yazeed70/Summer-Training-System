import React from 'react';
import { FileText } from 'lucide-react';

/** A stored file with its date and what can be done with it. Runs to the edges of its panel. */
export const DocumentRow: React.FC<{ title: string; meta?: React.ReactNode; actions?: React.ReactNode }> = ({ title, meta, actions }) => (
  <li className="flex flex-wrap items-center gap-x-4 gap-y-2 px-(--pad) py-3.5">
    <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-action-soft text-action-text" aria-hidden>
      <FileText className="size-5" />
    </span>
    <div className="min-w-0 flex-1 basis-48">
      <bdi className="font-medium break-words">{title}</bdi>
      {meta && <p className="text-sm text-ink-soft">{meta}</p>}
    </div>
    {actions && <div className="flex items-center gap-1">{actions}</div>}
  </li>
);
