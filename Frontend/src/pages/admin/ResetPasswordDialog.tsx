import React, { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { adminService } from '../../api/adminService';
import { Button, Dialog, Input } from '../../components/ui';

interface ResetPasswordDialogProps {
  /** Whose password to replace. Closed while null. */
  account: { id: string; name: string } | null;
  onClose: () => void;
}

export const ResetPasswordDialog: React.FC<ResetPasswordDialogProps> = ({ account, onClose }) => {
  const { t } = useTranslation();
  const [password, setPassword] = useState('');
  const [short, setShort] = useState(false);
  const [busy, setBusy] = useState(false);
  const fieldRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setPassword('');
    setShort(false);
  }, [account]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!account) return;
    if (password.length < 6) {
      setShort(true);
      fieldRef.current?.focus();
      return;
    }
    try {
      setBusy(true);
      await adminService.resetUserPassword(account.id, { newPassword: password });
      toast.success(t('account.passwordSaved'));
      onClose();
    } catch (err) {
      console.error('Failed to reset password:', err);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Dialog
      isOpen={account !== null}
      onClose={onClose}
      size="sm"
      title={t('admin.users.reset')}
      subtitle={<bdi>{account?.name}</bdi>}
      footer={
        <>
          <Button variant="quiet" onClick={onClose} disabled={busy}>
            {t('common.cancel')}
          </Button>
          <Button type="submit" form="reset-password" isLoading={busy}>
            {t('admin.users.reset')}
          </Button>
        </>
      }
    >
      <form id="reset-password" onSubmit={submit} noValidate>
        <Input
          ref={fieldRef}
          data-autofocus
          type="password"
          label={t('account.newPassword')}
          hint={t('admin.users.resetHint')}
          error={short ? t('account.errShort') : undefined}
          autoComplete="new-password"
          value={password}
          onChange={(e) => {
            setPassword(e.target.value);
            setShort(false);
          }}
        />
      </form>
    </Dialog>
  );
};
