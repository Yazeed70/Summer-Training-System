import React, { useId } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { cn } from '../../lib/cn';
import { useOverlay } from '../../hooks/useOverlay';
import { IconButton } from './Button';

interface OverlayProps {
  isOpen: boolean;
  onClose: () => void;
  title: React.ReactNode;
  /** Sits under the title, for a name, a date or a status. */
  subtitle?: React.ReactNode;
  /** Sits before the title: the initials of whoever this is about. */
  mark?: React.ReactNode;
  children: React.ReactNode;
  /** Stays in view at the bottom while the content scrolls. */
  footer?: React.ReactNode;
  className?: string;
}

const Header: React.FC<Pick<OverlayProps, 'title' | 'subtitle' | 'mark' | 'onClose'> & { id: string }> = ({ id, title, subtitle, mark, onClose }) => {
  const { t } = useTranslation();
  return (
    <header className="flex shrink-0 items-start justify-between gap-4 px-5 pt-5 pb-4 sm:px-7 sm:pt-6">
      <div className="flex min-w-0 items-center gap-4">
        {mark}
        <div className="min-w-0">
          <h2 id={id} className="text-xl font-bold text-ink">
            {title}
          </h2>
          {subtitle && <div className="mt-1 text-sm text-ink-soft">{subtitle}</div>}
        </div>
      </div>
      <IconButton label={t('common.close')} onClick={onClose} className="-me-2 -mt-1">
        <X />
      </IconButton>
    </header>
  );
};

const Footer: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <footer className="flex shrink-0 flex-wrap items-center justify-end gap-2 border-t border-rule px-5 py-4 sm:px-7">{children}</footer>
);

const dialogWidths = { sm: 'max-w-md', md: 'max-w-xl', lg: 'max-w-3xl', xl: 'max-w-6xl' };

/** Centred box for a short form or a decision. */
export const Dialog: React.FC<OverlayProps & { size?: keyof typeof dialogWidths }> = ({
  isOpen,
  onClose,
  title,
  subtitle,
  mark,
  children,
  footer,
  size = 'md',
  className,
}) => {
  const id = useId();
  const { panel, scrim } = useOverlay(isOpen, onClose);
  if (!isOpen) return null;

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-6">
      <div className="overlay-scrim absolute inset-0 bg-scrim" {...scrim} aria-hidden />
      <div
        {...panel}
        role="dialog"
        aria-modal="true"
        aria-labelledby={id}
        tabIndex={-1}
        className={cn(
          'overlay-dialog relative flex max-h-[92dvh] w-full flex-col rounded-t-[20px] bg-canvas shadow-overlay outline-none sm:max-h-[88dvh] sm:rounded-[20px]',
          dialogWidths[size],
          className,
        )}
      >
        <Header id={id} title={title} subtitle={subtitle} mark={mark} onClose={onClose} />
        <div className="min-h-0 flex-1 overflow-y-auto px-5 pb-6 sm:px-7">{children}</div>
        {footer && <Footer>{footer}</Footer>}
      </div>
    </div>,
    document.body,
  );
};

const sheetWidths = { md: 'sm:max-w-[34rem]', lg: 'sm:max-w-[46rem]', xl: 'sm:max-w-[60rem]' };

/** Panel from the end edge. The list behind it keeps its place. */
export const Sheet: React.FC<OverlayProps & { size?: keyof typeof sheetWidths }> = ({
  isOpen,
  onClose,
  title,
  subtitle,
  mark,
  children,
  footer,
  size = 'md',
  className,
}) => {
  const id = useId();
  const { panel, scrim } = useOverlay(isOpen, onClose);
  if (!isOpen) return null;

  return createPortal(
    <div className="fixed inset-0 z-50 flex justify-end">
      <div className="overlay-scrim absolute inset-0 bg-scrim" {...scrim} aria-hidden />
      <div
        {...panel}
        role="dialog"
        aria-modal="true"
        aria-labelledby={id}
        tabIndex={-1}
        className={cn(
          'overlay-sheet relative flex h-dvh w-full flex-col bg-canvas outline-none shadow-overlay sm:rounded-s-[20px]',
          sheetWidths[size],
          className,
        )}
      >
        <Header id={id} title={title} subtitle={subtitle} mark={mark} onClose={onClose} />
        <div className="min-h-0 flex-1 overflow-y-auto px-5 pb-8 sm:px-7">{children}</div>
        {footer && <Footer>{footer}</Footer>}
      </div>
    </div>,
    document.body,
  );
};
