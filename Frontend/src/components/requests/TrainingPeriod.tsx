import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { enSemesterType } from '../../types/enums';
import { academicYearOf } from '../../lib/format';
import { Input, Select } from '../ui';

interface Values {
  startDate: string;
  endDate: string;
  academicYear: string;
  semester: enSemesterType;
}
type Errors = Partial<Record<keyof Values, string>>;

const blank = (): Values => ({ startDate: '', endDate: '', academicYear: academicYearOf(), semester: enSemesterType.Summer });

/** When a training takes place. Shared by the student's request and the company's own assignment. */
export function useTrainingPeriod() {
  const { t } = useTranslation();
  const [values, setValues] = useState<Values>(blank);
  const [errors, setErrors] = useState<Errors>({});

  return {
    values,
    errors,
    set: (change: Partial<Values>) => {
      setValues((current) => ({ ...current, ...change }));
      setErrors((current) => Object.fromEntries(Object.entries(current).filter(([name]) => !(name in change))));
    },
    reset: () => {
      setValues(blank());
      setErrors({});
    },
    /** Shows what is missing. True when nothing is. */
    check: () => {
      const next: Errors = {};
      if (!values.startDate) next.startDate = t('student.form.errStart');
      if (!values.endDate) next.endDate = t('student.form.errEnd');
      else if (values.startDate && values.endDate <= values.startDate) next.endDate = t('student.form.errOrder');
      if (!values.academicYear.trim()) next.academicYear = t('form.required');
      setErrors(next);
      return Object.keys(next).length === 0;
    },
    toDto: () => ({ ...values, academicYear: values.academicYear.trim() }),
  };
}

export const TrainingPeriodFields: React.FC<{ period: ReturnType<typeof useTrainingPeriod> }> = ({ period: { values, errors, set } }) => {
  const { t } = useTranslation();
  return (
    <div className="grid gap-5 sm:grid-cols-2">
      <Input
        label={t('student.form.start')}
        type="date"
        value={values.startDate}
        onChange={(e) => set({ startDate: e.target.value })}
        error={errors.startDate}
      />
      <Input
        label={t('student.form.end')}
        type="date"
        min={values.startDate || undefined}
        value={values.endDate}
        onChange={(e) => set({ endDate: e.target.value })}
        error={errors.endDate}
      />
      <Input
        label={t('student.form.year')}
        value={values.academicYear}
        onChange={(e) => set({ academicYear: e.target.value })}
        dir="ltr"
        className="rtl:text-right"
        error={errors.academicYear}
      />
      <Select
        label={t('student.form.semester')}
        value={values.semester}
        onChange={(e) => set({ semester: e.target.value as enSemesterType })}
        options={[enSemesterType.Summer, enSemesterType.First, enSemesterType.Second].map((value) => ({ value, label: t(`semesters.${value}`) }))}
      />
    </div>
  );
};
