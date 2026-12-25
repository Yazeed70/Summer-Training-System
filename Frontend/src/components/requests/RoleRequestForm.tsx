import React, { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { userService } from '../../api/userService';
import { LookupItem } from '../../api/lookupsService';
import { enRoles } from '../../types/enums';
import { isEmail } from '../../lib/format';
import { Button, Choices, FileInput, Input, Select, Sheet } from '../ui';

export type RoleRequestKind = 'student' | 'representative';

interface RoleRequestFormProps {
  /** Which role is asked for. Closed while null. */
  kind: RoleRequestKind | null;
  onClose: () => void;
  onSent: () => void;
  colleges: LookupItem[];
  companies: LookupItem[];
}

type FieldName = 'organisation' | 'email' | 'proof';

export const RoleRequestForm: React.FC<RoleRequestFormProps> = ({ kind, onClose, onSent, colleges, companies }) => {
  const { t } = useTranslation();
  const [side, setSide] = useState<'college' | 'company'>('college');
  const [organisationId, setOrganisationId] = useState('');
  const [email, setEmail] = useState('');
  const [proof, setProof] = useState<File | null>(null);
  const [errors, setErrors] = useState<Partial<Record<FieldName, string>>>({});
  const [submitting, setSubmitting] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);

  const student = kind === 'student';
  const forCollege = student || side === 'college';

  useEffect(() => {
    if (!kind) return;
    setSide('college');
    setOrganisationId('');
    setEmail('');
    setProof(null);
    setErrors({});
  }, [kind]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const next: typeof errors = {};
    if (!organisationId) next.organisation = t(forCollege ? 'roleRequest.form.errCollege' : 'roleRequest.form.errCompany');
    if (!isEmail(email)) next.email = t('roleRequest.form.errEmail');
    if (!proof) next.proof = t('form.fileRequired');
    setErrors(next);
    if (Object.keys(next).length > 0) {
      requestAnimationFrame(() => formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus());
      return;
    }
    try {
      setSubmitting(true);
      const common = { officialEmail: email.trim(), proofFile: proof! };
      if (student) {
        await userService.upgradeToStudent({ requestedRoleId: enRoles.Student, collegeId: Number(organisationId), ...common });
      } else {
        await userService.upgradeRequest({
          requestedRoleId: forCollege ? enRoles.CollegeRep : enRoles.CompanyRep,
          collegeId: forCollege ? Number(organisationId) : undefined,
          companyId: forCollege ? undefined : Number(organisationId),
          ...common,
        });
      }
      toast.success(t('roleRequest.form.sent'));
      onSent();
    } catch (err) {
      console.error('Failed to send role request:', err);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Sheet
      isOpen={kind !== null}
      onClose={onClose}
      title={t(student ? 'roleRequest.student.title' : 'roleRequest.representative.title')}
      subtitle={t(student ? 'roleRequest.form.studentLead' : 'roleRequest.form.representativeLead')}
      footer={
        <>
          <Button variant="quiet" onClick={onClose}>
            {t('common.cancel')}
          </Button>
          <Button type="submit" form="role-request" isLoading={submitting}>
            {t('roleRequest.form.submit')}
          </Button>
        </>
      }
    >
      <form id="role-request" ref={formRef} onSubmit={submit} noValidate className="grid gap-5 pt-2">
        {!student && (
          <Choices
            inline
            label={t('roleRequest.form.side')}
            value={side}
            onChange={(value) => {
              setSide(value as typeof side);
              setOrganisationId('');
              setErrors({});
            }}
            options={[
              { value: 'college', label: t('roleRequest.college') },
              { value: 'company', label: t('roleRequest.company') },
            ]}
          />
        )}
        <Select
          label={t(forCollege ? 'roleRequest.college' : 'roleRequest.company')}
          value={organisationId}
          onChange={(e) => setOrganisationId(e.target.value)}
          placeholder={t(forCollege ? 'roleRequest.form.chooseCollege' : 'roleRequest.form.chooseCompany')}
          options={(forCollege ? colleges : companies).map((item) => ({ value: item.id, label: item.name }))}
          error={errors.organisation}
        />
        <Input
          label={t(student ? 'roleRequest.form.studentEmail' : 'roleRequest.form.workEmail')}
          type="email"
          autoComplete="email"
          dir="ltr"
          className="rtl:text-right"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          error={errors.email}
        />
        <FileInput
          label={t(student ? 'roleRequest.form.studentProof' : 'roleRequest.form.workProof')}
          hint={t('roleRequest.form.proofHint')}
          accept=".pdf,.png,.jpg,.jpeg,.doc,.docx"
          required
          file={proof}
          onChange={setProof}
          error={errors.proof}
        />
      </form>
    </Sheet>
  );
};
