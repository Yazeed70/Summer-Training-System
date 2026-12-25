import React from 'react';
import { cn } from '../../lib/cn';

export interface FilterOption<T extends string> {
  value: T;
  label: string;
  count?: number;
}

interface FilterTabsProps<T extends string> {
  /** Name of the group for screen readers, such as "Filter by status". */
  label: string;
  value: T;
  onChange: (value: T) => void;
  options: FilterOption<T>[];
  className?: string;
}

/** Filters that carry their own counts, so the numbers do not need a row of cards. */
export function FilterTabs<T extends string>({ label, value, onChange, options, className }: FilterTabsProps<T>) {
  return (
    <div role="group" aria-label={label} className={cn('flex flex-wrap gap-1', className)}>
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={selected}
            onClick={() => onChange(option.value)}
            className={cn(
              'inline-flex h-10 items-center gap-2 rounded-full px-4 text-sm font-medium transition-colors duration-150',
              selected ? 'bg-ink text-canvas' : 'text-ink-soft hover:bg-haze-deep hover:text-ink',
            )}
          >
            {option.label}
            {option.count !== undefined && (
              <span className={cn('relative top-px font-display font-semibold', selected ? 'opacity-80' : 'text-ink')}>{option.count}</span>
            )}
          </button>
        );
      })}
    </div>
  );
}
