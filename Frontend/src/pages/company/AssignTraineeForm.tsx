import React, { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { companyService } from '../../api/companyService';
import { enTrainingStatus } from '../../types/enums';
import { isAccountId } from '../../lib/format';
import { Button, Input, Sheet } from '../../components/ui';
import { TrainingPeriodFields, useTrainingPeriod } from '../../components/requests/TrainingPeriod';

interface AssignTraineeFormProps {
  isOpen: boolean;
  onClose: () => void;
  onAssigned: () => void;
}

/** Starts a training for a student who did not come through a request. */
export const AssignTraineeForm: React.FC<AssignTraineeFormProps> = ({ isOpen, onClose, onAssigned }) => {
  const { t } = useTranslation();
  const [id, setId] = useState('');
  const [badId, setBadId] = useState(false);
  const [busy, setBusy] = useState(false);
  const period = useTrainingPeriod();
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (isOpen) return;
    setId('');
    setBadId(false);
    period.reset();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const idOk = isAccountId(id);
    setBadId(!idOk);
    if (!period.check() || !idOk) {
      requestAnimationFrame(() => formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus());
      return;
    }
    try {
      setBusy(true);
      await companyService.linkStudent({ studentPublicId: id.trim(), ...period.toDto(), status: enTrainingStatus.Active });
      toast.success(t('company.assign.done'));
      onAssigned();
    } catch (err) {
      console.error('Failed to assign trainee:', err);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Sheet
      isOpen={isOpen}
      onClose={onClose}
      title={t('company.assign.action')}
      subtitle={t('company.assign.lead')}
      footer={
        <>
          <Button variant="quiet" onClick={onClose} disabled={busy}>
            {t('common.cancel')}
          </Button>
          <Button type="submit" form="assign-trainee" isLoading={busy}>
            {t('company.assign.submit')}
          </Button>
        </>
      }
    >
      <form id="assign-trainee" ref={formRef} onSubmit={submit} noValidate className="grid gap-5 pt-2">
        <Input
          data-autofocus
          label={t('college.students.accountId')}
          hint={t('college.students.accountIdHint')}
          error={badId ? t('college.students.errId') : undefined}
          dir="ltr"
          spellCheck={false}
          autoComplete="off"
          value={id}
          onChange={(e) => {
            setId(e.target.value);
            setBadId(false);
          }}
        />
        <TrainingPeriodFields period={period} />
      </form>
    </Sheet>
  );
};
