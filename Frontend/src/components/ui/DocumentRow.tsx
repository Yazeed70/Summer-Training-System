import React from 'react';
import { FileText } from 'lucide-react';

/** A stored file with its date and what can be done with it. */
export const DocumentRow: React.FC<{ title: string; meta?: React.ReactNode; actions?: React.ReactNode }> = ({ title, meta, actions }) => (
  <li className="flex flex-wrap items-center gap-x-4 gap-y-1 py-3.5">
    <FileText className="size-5 shrink-0 text-ink-soft" aria-hidden />
    <div className="min-w-0 flex-1 basis-48">
      <bdi className="font-medium break-words">{title}</bdi>
      {meta && <p className="text-sm text-ink-soft">{meta}</p>}
    </div>
    {actions && <div className="flex items-center gap-1">{actions}</div>}
  </li>
);
