import React, { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { trainingService } from '../../api/trainingService';
import { lookupsService, LookupItem } from '../../api/lookupsService';
import { Button, FileInput, Input, Select, Sheet } from '../../components/ui';
import { TrainingPeriodFields, useTrainingPeriod } from '../../components/requests/TrainingPeriod';

const OTHER = 'other';

interface TrainingRequestFormProps {
  isOpen: boolean;
  onClose: () => void;
  onSent: () => void;
}

type FieldName = 'company' | 'companyName' | 'letter';

export const TrainingRequestForm: React.FC<TrainingRequestFormProps> = ({ isOpen, onClose, onSent }) => {
  const { t } = useTranslation();
  const [companies, setCompanies] = useState<LookupItem[]>([]);
  const [companyId, setCompanyId] = useState('');
  const [companyName, setCompanyName] = useState('');
  const period = useTrainingPeriod();
  const [letter, setLetter] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState<Partial<Record<FieldName, string>>>({});
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    lookupsService.getCompanies().then(setCompanies).catch(console.error);
  }, []);

  const clearError = (name: FieldName) => setErrors((current) => ({ ...current, [name]: undefined }));

  const validate = () => {
    const next: typeof errors = {};
    if (!companyId) next.company = t('student.form.errCompany');
    if (companyId === OTHER && !companyName.trim()) next.companyName = t('student.form.errCompanyName');
    if (!letter) next.letter = t('student.form.errLetter');
    setErrors(next);
    return period.check() && Object.keys(next).length === 0;
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) {
      // Wait for the messages to render, then take the student to the first one.
      requestAnimationFrame(() => formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus());
      return;
    }
    const custom = companyId === OTHER ? companyName.trim() : undefined;
    try {
      setSubmitting(true);
      await trainingService.submitRequest({
        companyId: custom ? undefined : Number(companyId),
        companyName: custom,
        suggestedCompanyName: custom,
        ...period.toDto(),
        acceptanceLetterFile: letter!,
      });
      toast.success(t('student.form.sent'));
      setCompanyId('');
      setCompanyName('');
      period.reset();
      setLetter(null);
      setErrors({});
      onSent();
    } catch (err) {
      console.error('Failed to submit training request:', err);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Sheet
      isOpen={isOpen}
      onClose={onClose}
      title={t('student.form.title')}
      subtitle={t('student.form.lead')}
      footer={
        <>
          <Button variant="quiet" onClick={onClose}>
            {t('common.cancel')}
          </Button>
          <Button type="submit" form="training-request" isLoading={submitting}>
            {t('student.form.submit')}
          </Button>
        </>
      }
    >
      <form id="training-request" ref={formRef} onSubmit={submit} noValidate className="grid gap-5 pt-2">
        <Select
          label={t('student.form.company')}
          value={companyId}
          onChange={(e) => {
            setCompanyId(e.target.value);
            clearError('company');
          }}
          placeholder={t('student.form.companyPlaceholder')}
          options={[...companies.map((c) => ({ value: c.id, label: c.name })), { value: OTHER, label: t('student.form.companyOther') }]}
          error={errors.company}
        />
        {companyId === OTHER && (
          <Input
            label={t('student.form.companyName')}
            hint={t('student.form.companyNameHint')}
            value={companyName}
            onChange={(e) => {
              setCompanyName(e.target.value);
              clearError('companyName');
            }}
            dir="auto"
            error={errors.companyName}
          />
        )}
        <TrainingPeriodFields period={period} />
        <FileInput
          label={t('student.form.letter')}
          hint={t('student.form.letterHint')}
          accept=".pdf,.png,.jpg,.jpeg"
          required
          file={letter}
          onChange={(file) => {
            setLetter(file);
            clearError('letter');
          }}
          error={errors.letter}
        />
      </form>
    </Sheet>
  );
};
