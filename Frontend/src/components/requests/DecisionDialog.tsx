import React, { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Button, Dialog, Textarea } from '../ui';

export type Decision = 'approve' | 'reject';

/** The two answers, at the end of a row or at the foot of a panel. */
export const DecisionButtons: React.FC<{ onDecide: (decision: Decision) => void; inRow?: boolean }> = ({ onDecide, inRow }) => {
  const { t } = useTranslation();
  const size = inRow ? 'sm' : 'md';
  return (
    <>
      <Button size={size} variant="dangerQuiet" onClick={() => onDecide('reject')}>
        {t('decision.reject')}
      </Button>
      <Button size={size} onClick={() => onDecide('approve')} className={inRow ? 'max-md:order-first max-md:ms-3.5 md:me-2' : undefined}>
        {t('decision.approve')}
      </Button>
    </>
  );
};

interface DecisionDialogProps {
  /** Closed while null. */
  decision: Decision | null;
  onClose: () => void;
  /** Who asked, so the answer goes to the right person. */
  name: string;
  /** What approving does. */
  approveMessage: React.ReactNode;
  /** Resolves once the answer is saved. A failure keeps the dialog open. */
  onConfirm: (approve: boolean, reason?: string) => Promise<void>;
}

/** Approve a request, or reject it with a reason. */
export const DecisionDialog: React.FC<DecisionDialogProps> = ({ decision, onClose, name, approveMessage, onConfirm }) => {
  const { t } = useTranslation();
  const [reason, setReason] = useState('');
  const [missing, setMissing] = useState(false);
  const [busy, setBusy] = useState(false);
  const fieldRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (!decision) return;
    setReason('');
    setMissing(false);
  }, [decision]);

  const rejecting = decision === 'reject';

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (rejecting && !reason.trim()) {
      setMissing(true);
      fieldRef.current?.focus();
      return;
    }
    try {
      setBusy(true);
      await onConfirm(!rejecting, rejecting ? reason.trim() : undefined);
    } catch (err) {
      console.error('Failed to answer the request:', err);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Dialog
      isOpen={decision !== null}
      onClose={onClose}
      size={rejecting ? 'md' : 'sm'}
      title={t(rejecting ? 'decision.rejectTitle' : 'decision.approveTitle')}
      subtitle={<bdi>{name}</bdi>}
      footer={
        <>
          <Button variant="quiet" onClick={onClose} disabled={busy}>
            {t('common.cancel')}
          </Button>
          <Button type="submit" form="decision-form" variant={rejecting ? 'danger' : 'primary'} isLoading={busy}>
            {t(rejecting ? 'decision.reject' : 'decision.approve')}
          </Button>
        </>
      }
    >
      <form id="decision-form" onSubmit={submit} noValidate>
        {rejecting ? (
          <Textarea
            ref={fieldRef}
            data-autofocus
            label={t('decision.reason')}
            hint={t('decision.reasonHint')}
            error={missing ? t('decision.reasonMissing') : undefined}
            dir="auto"
            rows={4}
            value={reason}
            onChange={(e) => {
              setReason(e.target.value);
              setMissing(false);
            }}
          />
        ) : (
          <p className="text-ink-soft">{approveMessage}</p>
        )}
      </form>
    </Dialog>
  );
};
