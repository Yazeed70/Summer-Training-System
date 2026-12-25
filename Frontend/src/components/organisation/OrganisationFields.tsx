import React, { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { CreateCollegeDto } from '../../types/dashboard';
import { isEmail } from '../../lib/format';
import { Input } from '../ui';

export type OrganisationKind = 'college' | 'company';

/** What the API sends for a college or a company. */
export type OrganisationSource = Partial<CreateCollegeDto> | null | undefined;

type Values = Record<'name' | 'contactEmail' | 'address', string>;

const read = (source: OrganisationSource): Values => ({
  name: source?.name ?? '',
  contactEmail: source?.contactEmail ?? '',
  address: source?.address ?? '',
});

/** Name, contact email and address, with their checks. The same for a representative and an administrator. */
export const useOrganisationForm = (kind: OrganisationKind, source: OrganisationSource) => {
  const { t } = useTranslation();
  const formRef = useRef<HTMLFormElement>(null);
  const saved = read(source);
  const [values, setValues] = useState<Values>(saved);
  const [checked, setChecked] = useState(false);

  const reset = () => {
    setValues(saved);
    setChecked(false);
  };
  // Start over when another record, or a newer copy of this one, comes in.
  const { name, contactEmail, address } = saved;
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(reset, [name, contactEmail, address]);

  const errors: Partial<Record<keyof Values, string>> = {
    name: values.name.trim() ? undefined : t(`organisation.${kind}.errName`),
    contactEmail: !values.contactEmail.trim() || isEmail(values.contactEmail) ? undefined : t('organisation.errEmail'),
    address: kind === 'college' || values.address.trim() ? undefined : t('organisation.company.errAddress'),
  };

  /** The data to send, or null after pointing out what is missing. */
  const collect = () => {
    if (Object.values(errors).some(Boolean)) {
      setChecked(true);
      requestAnimationFrame(() => formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus());
      return null;
    }
    return {
      name: values.name.trim(),
      contactEmail: values.contactEmail.trim() || undefined,
      address: values.address.trim(),
    };
  };

  return {
    formRef,
    values,
    errors: checked ? errors : {},
    dirty: (Object.keys(saved) as (keyof Values)[]).some((key) => values[key] !== saved[key]),
    set: (key: keyof Values, value: string) => setValues((v) => ({ ...v, [key]: value })),
    reset,
    collect,
  };
};

export const OrganisationFields: React.FC<{ kind: OrganisationKind; form: ReturnType<typeof useOrganisationForm> }> = ({ kind, form }) => {
  const { t } = useTranslation();
  const { values, errors, set } = form;
  return (
    <div className="grid gap-5">
      <Input
        data-autofocus
        label={t(`organisation.${kind}.name`)}
        hint={t(`organisation.${kind}.nameHint`)}
        error={errors.name}
        dir="auto"
        value={values.name}
        onChange={(e) => set('name', e.target.value)}
      />
      <Input
        type="email"
        optional
        label={t('organisation.email')}
        hint={t(`organisation.${kind}.emailHint`)}
        error={errors.contactEmail}
        dir="ltr"
        value={values.contactEmail}
        onChange={(e) => set('contactEmail', e.target.value)}
      />
      <Input
        optional={kind === 'college'}
        label={t('organisation.address')}
        hint={t(`organisation.${kind}.addressHint`)}
        error={errors.address}
        dir="auto"
        value={values.address}
        onChange={(e) => set('address', e.target.value)}
      />
    </div>
  );
};
