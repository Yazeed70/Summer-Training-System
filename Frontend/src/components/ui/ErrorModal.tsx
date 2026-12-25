import React, { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { copyText } from '../../lib/clipboard';
import { Dialog } from './Overlay';
import { Button, IconButton } from './Button';

export interface ErrorModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  message?: string;
  errorCode?: string;
  traceId?: string;
  status?: number;
  validationErrors?: string[];
  confirmText?: string;
  onRetry?: () => void;
  isLoading?: boolean;
}

export const ErrorModal: React.FC<ErrorModalProps> = ({
  isOpen,
  onClose,
  title,
  message,
  errorCode,
  traceId,
  validationErrors,
  confirmText,
  onRetry,
  isLoading = false,
}) => {
  const { t } = useTranslation();
  const [copied, setCopied] = useState(false);

  const copyTraceId = async () => {
    if (!traceId || !(await copyText(traceId))) return;
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <Dialog
      isOpen={isOpen}
      onClose={onClose}
      title={title || t('errors.title')}
      size="sm"
      footer={
        <>
          {onRetry && (
            <Button variant="outline" onClick={onRetry} disabled={isLoading}>
              {t('errors.retry')}
            </Button>
          )}
          <Button onClick={onClose} disabled={isLoading} data-autofocus>
            {confirmText || t('errors.dismiss')}
          </Button>
        </>
      }
    >
      <p className="whitespace-pre-line">{message || t('errors.unexpected')}</p>

      {validationErrors && validationErrors.length > 0 && (
        <ul className="mt-3 list-disc space-y-1 ps-5 text-start">
          {validationErrors.map((error, index) => (
            <li key={index}>
              <bdi>{error}</bdi>
            </li>
          ))}
        </ul>
      )}

      {(errorCode || traceId) && (
        <dl className="mt-5 grid gap-2 rounded-xl bg-haze px-4 py-3 text-sm">
          {errorCode && (
            <div className="flex items-center justify-between gap-4">
              <dt className="text-ink-soft">{t('errors.code')}</dt>
              <dd dir="ltr" className="truncate font-medium">
                {errorCode}
              </dd>
            </div>
          )}
          {traceId && (
            <div className="flex items-center justify-between gap-4">
              <dt className="shrink-0 text-ink-soft">{t('errors.traceId')}</dt>
              <dd className="flex min-w-0 items-center gap-1">
                <span dir="ltr" className="truncate font-medium">
                  {traceId}
                </span>
                <IconButton label={t('errors.copyTraceId')} onClick={copyTraceId} className="-me-2 size-9">
                  {copied ? <Check /> : <Copy />}
                </IconButton>
              </dd>
            </div>
          )}
        </dl>
      )}
    </Dialog>
  );
};
