import React, { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { adminService } from '../../api/adminService';
import { LookupItem, lookupsService } from '../../api/lookupsService';
import { Button, Choices, Input, Select, Sheet } from '../../components/ui';

interface AddRepresentativeFormProps {
  isOpen: boolean;
  onClose: () => void;
  onAdded: () => void;
}

type Party = 'college' | 'company';
type Field = 'name' | 'username' | 'password' | 'organisation';

const DEFAULT_PASSWORD = '123456';
const EMPTY: Record<Field, string> = { name: '', username: '', password: '', organisation: '' };

/** Creates a ready account for someone who represents a college or a company. */
export const AddRepresentativeForm: React.FC<AddRepresentativeFormProps> = ({ isOpen, onClose, onAdded }) => {
  const { t } = useTranslation();
  const [party, setParty] = useState<Party>('college');
  const [lists, setLists] = useState<Record<Party, LookupItem[]>>({ college: [], company: [] });
  const [values, setValues] = useState(EMPTY);
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});
  const [busy, setBusy] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);

  // Loaded on every opening, so that a company accredited a moment ago is in the list.
  useEffect(() => {
    if (!isOpen) return;
    setParty('college');
    setValues(EMPTY);
    setErrors({});
    const fill = (key: Party) => (items: LookupItem[]) => setLists((all) => ({ ...all, [key]: items }));
    lookupsService.getColleges().then(fill('college')).catch(console.error);
    lookupsService.getCompanies().then(fill('company')).catch(console.error);
  }, [isOpen]);

  const set = (field: Field, value: string) => {
    setValues((v) => ({ ...v, [field]: value }));
    setErrors((all) => ({ ...all, [field]: undefined }));
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const next: typeof errors = {};
    if (!values.name.trim()) next.name = t('admin.addRep.errName');
    if (!values.username.trim()) next.username = t('admin.addRep.errUsername');
    if (values.password && values.password.length < 6) next.password = t('account.errShort');
    if (!values.organisation) next.organisation = t(party === 'college' ? 'admin.addRep.errCollege' : 'admin.addRep.errCompany');
    setErrors(next);
    if (Object.keys(next).length > 0) {
      requestAnimationFrame(() => formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus());
      return;
    }
    const password = values.password || DEFAULT_PASSWORD;
    const account = { name: values.name.trim(), username: values.username.trim(), password, confirmPassword: password };
    try {
      setBusy(true);
      if (party === 'college') await adminService.createCollegeRep({ ...account, collegeName: values.organisation });
      else await adminService.createCompanyRep({ ...account, companyName: values.organisation });
      toast.success(t('admin.addRep.done'));
      onAdded();
    } catch (err) {
      console.error('Failed to add representative:', err);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Sheet
      isOpen={isOpen}
      onClose={onClose}
      title={t('admin.addRep.action')}
      subtitle={t('admin.addRep.lead')}
      footer={
        <>
          <Button variant="quiet" onClick={onClose} disabled={busy}>
            {t('common.cancel')}
          </Button>
          <Button type="submit" form="add-representative" isLoading={busy}>
            {t('admin.addRep.submit')}
          </Button>
        </>
      }
    >
      <form id="add-representative" ref={formRef} onSubmit={submit} noValidate className="grid gap-5 pt-2">
        <Choices
          inline
          label={t('admin.addRep.represents')}
          value={party}
          onChange={(value) => {
            setParty(value as Party);
            set('organisation', '');
          }}
          options={[
            { value: 'college', label: t('admin.addRep.college') },
            { value: 'company', label: t('admin.addRep.company') },
          ]}
        />
        <Select
          key={party}
          label={t(`organisation.${party}.name`)}
          hint={party === 'company' ? t('admin.addRep.companyHint') : undefined}
          placeholder={t(party === 'college' ? 'admin.addRep.errCollege' : 'admin.addRep.errCompany')}
          options={lists[party].map((item) => ({ value: item.name, label: item.name }))}
          value={values.organisation}
          onChange={(e) => set('organisation', e.target.value)}
          error={errors.organisation}
        />
        <Input
          data-autofocus
          label={t('account.fullName')}
          dir="auto"
          autoComplete="off"
          value={values.name}
          onChange={(e) => set('name', e.target.value)}
          error={errors.name}
        />
        <Input
          label={t('account.username')}
          hint={t('admin.addRep.usernameHint')}
          dir="ltr"
          spellCheck={false}
          autoCapitalize="none"
          autoComplete="off"
          value={values.username}
          onChange={(e) => set('username', e.target.value)}
          error={errors.username}
        />
        <Input
          type="password"
          optional
          label={t('admin.addRep.password')}
          hint={t('admin.addRep.passwordHint')}
          autoComplete="new-password"
          value={values.password}
          onChange={(e) => set('password', e.target.value)}
          error={errors.password}
        />
      </form>
    </Sheet>
  );
};
