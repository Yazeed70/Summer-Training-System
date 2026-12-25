import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { userService } from '../../api/userService';
import { ConfirmModal } from '../ui';

interface CancelRoleRequestProps {
  /** The request to cancel. Closed while null. */
  requestId: string | null;
  onClose: () => void;
  onCancelled: () => void;
}

export const CancelRoleRequest: React.FC<CancelRoleRequestProps> = ({ requestId, onClose, onCancelled }) => {
  const { t } = useTranslation();
  const [busy, setBusy] = useState(false);

  const cancel = async () => {
    if (!requestId) return;
    try {
      setBusy(true);
      await userService.cancelUpgradeRequest(requestId);
      toast.success(t('roleRequest.cancelled'));
      onCancelled();
    } catch (err) {
      console.error('Failed to cancel role request:', err);
    } finally {
      setBusy(false);
      onClose();
    }
  };

  return (
    <ConfirmModal
      isOpen={requestId !== null}
      onClose={onClose}
      onConfirm={cancel}
      isLoading={busy}
      title={t('roleRequest.cancelTitle')}
      message={t('roleRequest.cancelBody')}
      confirmText={t('roleRequest.cancel')}
      cancelText={t('roleRequest.keep')}
    />
  );
};
