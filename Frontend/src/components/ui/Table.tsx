import React from 'react';
import { FileText } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { cn } from '../../lib/cn';
import { Button, IconButton, IconButtonProps } from './Button';
import { EmptyState } from './EmptyState';

export interface Column<T> {
  header: string;
  cell: (item: T) => React.ReactNode;
  className?: string;
  /**
   * How the cell behaves when the row stacks on a small screen.
   *   lead:    the heading of the record
   *   actions: the row of buttons at the end
   *   plain:   full width, without its column name
   */
  role?: 'lead' | 'actions' | 'plain';
}

export interface TableProps<T> {
  columns: Column<T>[];
  data: T[];
  keyExtractor: (item: T) => string | number;
  /** Read by screen readers as the name of the table. */
  label: string;
  isLoading?: boolean;
  empty?: { title: string; body?: string; action?: React.ReactNode };
  className?: string;
  onRowClick?: (item: T) => void;
}

export function Table<T>({ columns, data, keyExtractor, label, isLoading = false, empty, className, onRowClick }: TableProps<T>) {
  const { t } = useTranslation();

  if (!isLoading && data.length === 0) {
    return <EmptyState title={empty?.title ?? t('common.noData')} body={empty?.body} action={empty?.action} />;
  }

  return (
    <div className={cn('w-full overflow-x-auto rounded-b-[17px]', className)} aria-busy={isLoading || undefined}>
      <table className="records" aria-label={label}>
        <thead>
          <tr>
            {columns.map((column, index) => (
              <th key={index} scope="col" className={column.className}>
                {column.role === 'actions' ? <span className="sr-only">{column.header}</span> : column.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {isLoading
            ? Array.from({ length: 5 }, (_, row) => (
                <tr key={row}>
                  {columns.map((column, index) => (
                    <td key={index} data-plain className={column.className}>
                      <div className={cn('skeleton h-4', index === 0 ? 'w-4/5' : 'w-3/5')} />
                    </td>
                  ))}
                </tr>
              ))
            : data.map((item) => (
                <tr
                  key={keyExtractor(item)}
                  data-clickable={onRowClick ? '' : undefined}
                  onClick={onRowClick ? () => onRowClick(item) : undefined}
                >
                  {columns.map((column, index) => (
                    <td
                      key={index}
                      data-label={column.header}
                      data-lead={column.role === 'lead' ? '' : undefined}
                      data-actions={column.role === 'actions' ? '' : undefined}
                      data-plain={column.role === 'plain' ? '' : undefined}
                      className={column.className}
                      onClick={onRowClick && column.role === 'actions' ? (e) => e.stopPropagation() : undefined}
                    >
                      {column.cell(item)}
                    </td>
                  ))}
                </tr>
              ))}
        </tbody>
      </table>
    </div>
  );
}

/** The name of a record, after the initials of whoever it belongs to. With onOpen it is the keyboard way into the row. */
export const RowTitle: React.FC<{ title: React.ReactNode; sub?: React.ReactNode; mark?: React.ReactNode; onOpen?: () => void }> = ({
  title,
  sub,
  mark,
  onOpen,
}) => (
  <div className="flex items-center gap-3">
    {mark}
    <div className="min-w-0">
      {onOpen ? (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onOpen();
          }}
          className="text-start text-base font-medium underline decoration-transparent underline-offset-4 transition-colors hover:decoration-field"
        >
          <bdi>{title}</bdi>
        </button>
      ) : (
        <p className="text-base font-medium">
          <bdi>{title}</bdi>
        </p>
      )}
      {sub && <div className="text-sm text-ink-soft">{sub}</div>}
    </div>
  </div>
);

/** Opens a file from a table cell. Whose file it is only gets read aloud. */
export const RowFile: React.FC<{ label: string; onOpen: () => void }> = ({ label, onOpen }) => {
  const { t } = useTranslation();
  return (
    <Button
      variant="quiet"
      size="sm"
      icon={<FileText />}
      aria-label={label}
      title={label}
      className="-mx-3.5"
      onClick={(e) => {
        e.stopPropagation();
        onOpen();
      }}
    >
      {t('common.view')}
    </Button>
  );
};

/** An action at the end of a row: an icon with a tooltip, or its name in words once the row is stacked. */
export const RowIcon: React.FC<IconButtonProps & { text: string }> = ({ text, tone, className, children, ...props }) => (
  <IconButton
    tone={tone}
    className={cn(
      'max-md:inline-flex max-md:h-9 max-md:w-auto max-md:items-center max-md:px-3.5 max-md:text-sm max-md:font-medium',
      tone === 'danger' ? 'max-md:text-stop-ink' : 'max-md:text-ink',
      className,
    )}
    {...props}
  >
    <span className="contents max-md:hidden">{children}</span>
    <span className="md:hidden">{text}</span>
  </IconButton>
);

/** Buttons at the end of a table row. */
export const RowActions: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div className="-ms-3.5 flex flex-wrap items-center gap-1 md:-me-2 md:ms-0 md:justify-end">{children}</div>
);
