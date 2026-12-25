import React, { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ArrowDown, ArrowUp, Copy, Plus, Trash2, X } from 'lucide-react';
import { CreateQuestionDto, SaveTemplateDto, TemplateDetailsDto } from '../../types/reports';
import { enQuestionType } from '../../types/enums';
import { Button, Checkbox, IconButton, Input, Notice, Select } from '../ui';
import { TemplateAboutFields, TemplateOwner, TemplateRuleFields, useTemplateSettings } from '../templates/TemplateSettings';

interface ReportTemplateBuilderProps {
  /** Lets a save button outside the form send it. */
  id: string;
  owner: TemplateOwner;
  /** The template to change. Leave it out to make a new one. */
  initialData?: TemplateDetailsDto | null;
  onSave: (dto: SaveTemplateDto) => void;
}

interface QuestionDraft {
  key: number;
  text: string;
  type: enQuestionType;
  required: boolean;
  options: string[];
}

const TYPES = [
  enQuestionType.Text,
  enQuestionType.MultipleChoice,
  enQuestionType.Dropdown,
  enQuestionType.RatingScale,
  enQuestionType.Boolean,
  enQuestionType.Date,
  enQuestionType.Time,
  enQuestionType.FileUpload,
];

const hasOptions = (type: enQuestionType) =>
  type === enQuestionType.MultipleChoice || type === enQuestionType.Dropdown || type === enQuestionType.Checkbox;

const readOptions = (question: CreateQuestionDto): string[] => {
  if (question.options?.length) return question.options;
  try {
    return question.optionsPayload ? JSON.parse(question.optionsPayload) : [];
  } catch {
    return [];
  }
};

const filled = (options: string[]) => options.map((o) => o.trim()).filter(Boolean);

let lastKey = 0;
const draft = (question?: CreateQuestionDto): QuestionDraft => ({
  key: ++lastKey,
  text: question?.questionText ?? '',
  type: question?.questionType ?? enQuestionType.Text,
  required: question?.isRequired ?? true,
  options: question ? readOptions(question) : [],
});

/** Questions that can no longer change, because reports already answer them. */
const LockedQuestions: React.FC<{ questions: QuestionDraft[] }> = ({ questions }) => {
  const { t } = useTranslation();
  return (
    <ol className="divide-y divide-rule border-y border-rule">
      {questions.map((q, index) => (
        <li key={q.key} className="flex gap-3 py-4">
          <span className="relative top-px font-display font-semibold text-ink-soft">{index + 1}</span>
          <div className="min-w-0">
            <p className="font-medium">
              <bdi>{q.text}</bdi>
            </p>
            <p className="text-sm text-ink-soft">
              {t(`templates.types.${q.type}`)}
              {!q.required && ` (${t('templates.form.optionalQuestion')})`}
            </p>
            {hasOptions(q.type) && (
              <ul className="mt-1 list-disc ps-5 text-sm">
                {q.options.map((option) => (
                  <li key={option}>
                    <bdi>{option}</bdi>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </li>
      ))}
    </ol>
  );
};

/** Makes or changes a report template: what it is, when it is due, who grades it, and its questions. */
export const ReportTemplateBuilder: React.FC<ReportTemplateBuilderProps> = ({ id, owner, initialData, onSave }) => {
  const { t } = useTranslation();
  const form = useTemplateSettings(owner, initialData);
  const listRef = useRef<HTMLOListElement>(null);
  const [questions, setQuestions] = useState<QuestionDraft[]>(() =>
    initialData?.questions?.length ? initialData.questions.map(draft) : [draft()],
  );
  const received = initialData?.submissionsCount || (initialData?.hasSubmissions ? 1 : 0);
  const locked = received > 0;

  const focusOn = (selector: string) => requestAnimationFrame(() => listRef.current?.querySelector<HTMLElement>(selector)?.focus());

  const change = (key: number, next: Partial<QuestionDraft>) => setQuestions((all) => all.map((q) => (q.key === key ? { ...q, ...next } : q)));

  const insert = (at: number, question: QuestionDraft) => {
    setQuestions((all) => [...all.slice(0, at), question, ...all.slice(at)]);
    focusOn(`[data-question="${question.key}"] input`);
  };

  const move = (index: number, by: 1 | -1) => {
    setQuestions((all) => {
      const next = [...all];
      const [moved] = next.splice(index, 1);
      next.splice(index + by, 0, moved);
      return next;
    });
    // Keep hold of the question, on the other arrow when this one runs out.
    const { key } = questions[index];
    const atEnd = by === -1 ? index - 1 === 0 : index + 1 === questions.length - 1;
    const arrow = (by === -1) === !atEnd ? 'up' : 'down';
    focusOn(`[data-question="${key}"] [data-move="${arrow}"]`);
  };

  const remove = (index: number) => {
    const next = questions[index + 1] ?? questions[index - 1];
    setQuestions((all) => all.filter((_, i) => i !== index));
    if (next) focusOn(`[data-question="${next.key}"] input`);
  };

  const textError = (q: QuestionDraft) => (q.text.trim() ? undefined : t('templates.form.errQuestion'));
  const optionsError = (q: QuestionDraft) => (hasOptions(q.type) && filled(q.options).length < 2 ? t('templates.form.errOptions') : undefined);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.check(locked || questions.every((q) => !textError(q) && !optionsError(q)))) return;
    onSave({
      templatePublicId: initialData?.templatePublicId,
      ...form.toDto(),
      questions: questions.map((q, index) => ({
        questionText: q.text.trim(),
        questionType: q.type,
        isRequired: q.required,
        options: hasOptions(q.type) ? filled(q.options) : [],
        order: index + 1,
      })),
    });
  };

  return (
    <form
      id={id}
      ref={form.formRef}
      onSubmit={submit}
      noValidate
      className="grid items-start gap-x-10 gap-y-9 pt-2 lg:grid-cols-[minmax(0,1fr)_19.5rem] lg:grid-rows-[auto_1fr]"
    >
      <TemplateAboutFields form={form} />

      <div className="rounded-[18px] bg-haze p-5 lg:col-start-2 lg:row-span-2 lg:row-start-1">
        <TemplateRuleFields form={form} />
      </div>

      <section>
        <h3 className="mb-4 font-display text-lg font-semibold">
          {t('templates.form.questions')} <span className="ms-1 text-ink-soft">{questions.length}</span>
        </h3>

        {locked ? (
          <>
            <Notice className="mb-5" title={t('templates.form.locked', { count: received })}>
              {t('templates.form.lockedBody')}
            </Notice>
            <LockedQuestions questions={questions} />
          </>
        ) : (
          <>
            <ol ref={listRef} className="divide-y divide-rule border-y border-rule">
              {questions.map((q, index) => {
                const n = index + 1;
                const badOptions = form.checked ? optionsError(q) : undefined;
                return (
                  <li key={q.key} data-question={q.key} className="py-5">
                    <div className="mb-2 flex items-center justify-between gap-3">
                      <h4 id={`${id}-q${q.key}`} className="text-sm font-medium">
                        {t('templates.form.question', { n })}
                      </h4>
                      <div className="-me-2 flex">
                        <IconButton data-move="up" label={t('templates.form.moveUp', { n })} disabled={index === 0} onClick={() => move(index, -1)}>
                          <ArrowUp />
                        </IconButton>
                        <IconButton
                          data-move="down"
                          label={t('templates.form.moveDown', { n })}
                          disabled={index === questions.length - 1}
                          onClick={() => move(index, 1)}
                        >
                          <ArrowDown />
                        </IconButton>
                        <IconButton
                          label={t('templates.form.duplicate', { n })}
                          onClick={() => insert(n, { ...q, key: ++lastKey, text: q.text && t('templates.form.copyOf', { text: q.text }), options: [...q.options] })}
                        >
                          <Copy />
                        </IconButton>
                        <IconButton
                          tone="danger"
                          label={questions.length === 1 ? t('templates.form.removeLast') : t('templates.form.remove', { n })}
                          disabled={questions.length === 1}
                          onClick={() => remove(index)}
                        >
                          <Trash2 />
                        </IconButton>
                      </div>
                    </div>

                    <div className="grid items-start gap-3 sm:grid-cols-[minmax(0,1fr)_12.5rem]">
                      <Input
                        aria-labelledby={`${id}-q${q.key}`}
                        placeholder={t('templates.form.questionPlaceholder')}
                        error={form.checked ? textError(q) : undefined}
                        dir="auto"
                        value={q.text}
                        onChange={(e) => change(q.key, { text: e.target.value })}
                      />
                      <Select
                        aria-label={t('templates.form.type', { n })}
                        value={q.type}
                        onChange={(e) => {
                          const type = e.target.value as enQuestionType;
                          change(q.key, { type, options: hasOptions(type) && q.options.length === 0 ? ['', ''] : q.options });
                        }}
                        options={(TYPES.includes(q.type) ? TYPES : [...TYPES, q.type]).map((type) => ({ value: type, label: t(`templates.types.${type}`) }))}
                      />
                    </div>

                    {hasOptions(q.type) && (
                      <fieldset className="mt-4 border-s-4 border-rule ps-4">
                        <legend className="sr-only">{t('templates.form.options')}</legend>
                        <ul className="grid gap-2">
                          {q.options.map((option, i) => (
                            <li key={i} className="flex items-center gap-1">
                              <Input
                                aria-label={t('templates.form.option', { n: i + 1 })}
                                aria-invalid={badOptions && !option.trim() ? true : undefined}
                                placeholder={t('templates.form.option', { n: i + 1 })}
                                data-option={i}
                                dir="auto"
                                className="h-10"
                                value={option}
                                onChange={(e) => change(q.key, { options: q.options.map((o, j) => (j === i ? e.target.value : o)) })}
                              />
                              <IconButton
                                label={t('templates.form.removeOption', { n: i + 1 })}
                                onClick={() => change(q.key, { options: q.options.filter((_, j) => j !== i) })}
                              >
                                <X />
                              </IconButton>
                            </li>
                          ))}
                        </ul>
                        {badOptions && <p className="mt-1.5 text-sm font-medium text-stop-ink">{badOptions}</p>}
                        <Button
                          variant="quiet"
                          size="sm"
                          icon={<Plus />}
                          className="-ms-3.5 mt-1"
                          data-invalid={badOptions && q.options.every((o) => o.trim()) ? '' : undefined}
                          onClick={() => {
                            change(q.key, { options: [...q.options, ''] });
                            focusOn(`[data-question="${q.key}"] [data-option="${q.options.length}"]`);
                          }}
                        >
                          {t('templates.form.addOption')}
                        </Button>
                      </fieldset>
                    )}

                    <div className="mt-4">
                      <Checkbox checked={q.required} onChange={(required) => change(q.key, { required })} label={t('templates.form.required')} />
                    </div>
                  </li>
                );
              })}
            </ol>
            <Button variant="outline" icon={<Plus />} className="mt-5" onClick={() => insert(questions.length, draft())}>
              {t('templates.form.addQuestion')}
            </Button>
          </>
        )}
      </section>
    </form>
  );
};
