import React, { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { SaveTemplateDto } from '../../types/reports';
import { daysFromNow, toDateInput } from '../../lib/format';
import { Button, Checkbox, Choices, Input, Textarea } from '../ui';
import { Graders, GradersRoute, gradersOf, gradersToDto } from './Graders';

export type TemplateOwner = 'college' | 'company';

interface TemplateSource {
  title: string;
  description?: string;
  dueDate: string;
  isAvailable: boolean;
  requiresCompanyEvaluation: boolean;
  requiresCollegeEvaluation: boolean;
}

export interface TemplateValues {
  title: string;
  description: string;
  dueDate: string;
  isAvailable: boolean;
  graders: Graders;
}

const PRESETS = [7, 14, 30] as const;

/** Title, instructions, due date, visibility and graders: everything about a template but its questions. */
export const useTemplateSettings = (owner: TemplateOwner, source?: TemplateSource | null) => {
  const { t } = useTranslation();
  const formRef = useRef<HTMLFormElement>(null);
  const [checked, setChecked] = useState(false);
  const [values, setValues] = useState<TemplateValues>(() => ({
    title: source?.title ?? '',
    description: source?.description ?? '',
    dueDate: (source && toDateInput(source.dueDate)) || daysFromNow(7),
    isAvailable: source?.isAvailable ?? true,
    graders: source ? gradersOf(source) : owner,
  }));

  const errors: { title?: string; dueDate?: string } = {
    title: values.title.trim() ? undefined : t('templates.form.errTitle'),
    dueDate: values.dueDate ? undefined : t('templates.form.errDue'),
  };

  return {
    owner,
    formRef,
    values,
    set: (next: Partial<TemplateValues>) => setValues((v) => ({ ...v, ...next })),
    checked,
    errors: checked ? errors : {},
    /** Shows what is missing and moves to the first of it. Returns whether the form can be sent. */
    check: (alsoValid = true) => {
      if (!errors.title && !errors.dueDate && alsoValid) return true;
      setChecked(true);
      requestAnimationFrame(() => formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"], [data-invalid]')?.focus());
      return false;
    },
    toDto: (): Omit<SaveTemplateDto, 'questions'> => ({
      templateTitle: values.title.trim(),
      title: values.title.trim(),
      description: values.description.trim(),
      dueDate: new Date(values.dueDate).toISOString(),
      isAvailable: values.isAvailable,
      ...gradersToDto(values.graders),
    }),
  };
};

type SettingsForm = ReturnType<typeof useTemplateSettings>;

export const TemplateAboutFields: React.FC<{ form: SettingsForm }> = ({ form: { values, errors, set } }) => {
  const { t } = useTranslation();
  return (
    <div className="grid gap-5">
      <Input
        data-autofocus
        label={t('templates.form.title')}
        hint={t('templates.form.titleHint')}
        error={errors.title}
        dir="auto"
        value={values.title}
        onChange={(e) => set({ title: e.target.value })}
      />
      <Textarea
        optional
        label={t('templates.form.description')}
        hint={t('templates.form.descriptionHint')}
        dir="auto"
        rows={3}
        value={values.description}
        onChange={(e) => set({ description: e.target.value })}
      />
    </div>
  );
};

export const TemplateRuleFields: React.FC<{ form: SettingsForm }> = ({ form: { owner, values, errors, set } }) => {
  const { t } = useTranslation();
  const choices: Graders[] = owner === 'college' ? ['college', 'company', 'both', 'none'] : ['company', 'college', 'both', 'none'];
  return (
    <div className="grid gap-6">
      <div>
        <Input
          type="date"
          label={t('templates.form.due')}
          error={errors.dueDate}
          value={values.dueDate}
          onChange={(e) => set({ dueDate: e.target.value })}
        />
        <div role="group" aria-label={t('templates.form.presets')} className="mt-2.5 flex flex-wrap gap-1.5">
          {PRESETS.map((days) => (
            <Button key={days} variant="outline" size="sm" className="bg-canvas px-3" onClick={() => set({ dueDate: daysFromNow(days) })}>
              {t(`templates.form.in${days}`)}
            </Button>
          ))}
        </div>
      </div>
      <Checkbox
        checked={values.isAvailable}
        onChange={(isAvailable) => set({ isAvailable })}
        label={t('templates.form.available')}
        hint={t(values.isAvailable ? 'templates.form.availableHint' : 'templates.form.hiddenHint')}
      />
      <Choices
        label={t('templates.form.graders')}
        hint={t(`templates.graders.${values.graders}Hint`)}
        value={values.graders}
        onChange={(graders) => set({ graders: graders as Graders })}
        options={choices.map((value) => ({ value, label: t(`templates.graders.${value}`), art: <GradersRoute graders={value} /> }))}
      />
    </div>
  );
};
