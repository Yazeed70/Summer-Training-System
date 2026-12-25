import React, { useId, useRef } from 'react';
import { cn } from '../../lib/cn';

export interface TabOption<T extends string> {
  value: T;
  label: string;
  count?: number;
}

interface TabsProps<T extends string> {
  /** Name of the group for screen readers. */
  label: string;
  value: T;
  onChange: (value: T) => void;
  options: TabOption<T>[];
  children: React.ReactNode;
}

/** Switches between two lists of a different kind. To narrow one list down, use FilterTabs. */
export function Tabs<T extends string>({ label, value, onChange, options, children }: TabsProps<T>) {
  const id = useId();
  const listRef = useRef<HTMLDivElement>(null);

  const onKeyDown = (e: React.KeyboardEvent) => {
    const at = options.findIndex((o) => o.value === value);
    const forward = document.documentElement.dir === 'rtl' ? 'ArrowLeft' : 'ArrowRight';
    const back = forward === 'ArrowRight' ? 'ArrowLeft' : 'ArrowRight';
    const next =
      e.key === forward
        ? (at + 1) % options.length
        : e.key === back
          ? (at - 1 + options.length) % options.length
          : e.key === 'Home'
            ? 0
            : e.key === 'End'
              ? options.length - 1
              : -1;
    if (next < 0) return;
    e.preventDefault();
    onChange(options[next].value);
    listRef.current?.querySelectorAll<HTMLElement>('[role="tab"]')[next]?.focus();
  };

  return (
    <div>
      <div ref={listRef} role="tablist" aria-label={label} onKeyDown={onKeyDown} className="flex gap-6 overflow-x-auto shadow-[inset_0_-1px_var(--rule)] sm:gap-9">
        {options.map((option) => {
          const selected = option.value === value;
          return (
            <button
              key={option.value}
              type="button"
              role="tab"
              id={`${id}-${option.value}`}
              aria-selected={selected}
              aria-controls={`${id}-panel`}
              tabIndex={selected ? 0 : -1}
              onClick={() => onChange(option.value)}
              className={cn(
                'flex items-baseline gap-2 border-b-4 pb-2.5 font-display font-medium whitespace-nowrap sm:text-lg transition-colors duration-150 focus-visible:-outline-offset-3',
                selected ? 'border-action text-ink' : 'border-transparent text-ink-soft hover:text-ink',
              )}
            >
              {option.label}
              {option.count !== undefined && <span className="font-semibold sm:text-base">{option.count}</span>}
            </button>
          );
        })}
      </div>
      <div role="tabpanel" id={`${id}-panel`} aria-labelledby={`${id}-${value}`} className="pt-6">
        {children}
      </div>
    </div>
  );
}
