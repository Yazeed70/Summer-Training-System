import React, { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { QuestionDto, StudentAnswerDto } from '../../types/reports';
import { enQuestionType } from '../../types/enums';
import { reportsService } from '../../api/reportsService';
import { Choices, FileInput, Input, Select, Textarea } from '../ui';
import { Scale, useGradeWords } from '../reports/Grade';

interface Answer {
  answerValue?: string;
  attachmentPath?: string;
  /** The file's name on the student's device. The server stores it under another name. */
  fileName?: string;
}

interface DynamicReportFormRunnerProps {
  /** Lets a submit button outside the form send it. */
  id?: string;
  questions: QuestionDto[];
  onSubmit?: (answers: StudentAnswerDto[]) => void;
  /** Try the form without sending or uploading anything. */
  preview?: boolean;
}

/** Yes and No are stored in English whatever the language on screen. */
const YES_NO = ['Yes', 'No'] as const;

export const DynamicReportFormRunner: React.FC<DynamicReportFormRunnerProps> = ({ id, questions, onSubmit, preview = false }) => {
  const { t } = useTranslation();
  const words = useGradeWords();
  const formRef = useRef<HTMLFormElement>(null);
  const [answers, setAnswers] = useState<Record<number, Answer>>({});
  const [uploading, setUploading] = useState<number | null>(null);
  const [missing, setMissing] = useState<number[]>([]);

  const setAnswer = (questionId: number, next: Answer) => {
    setAnswers((prev) => ({ ...prev, [questionId]: { ...prev[questionId], ...next } }));
    setMissing((prev) => prev.filter((other) => other !== questionId));
  };

  const upload = async (questionId: number, file: File | null) => {
    if (!file) return;
    if (preview) {
      setAnswer(questionId, { answerValue: file.name, attachmentPath: file.name, fileName: file.name });
      return;
    }
    try {
      setUploading(questionId);
      const { filePath } = await reportsService.uploadReportAttachment(file);
      setAnswer(questionId, { answerValue: filePath, attachmentPath: filePath, fileName: file.name });
      toast.success(t('reports.form.uploaded'));
    } catch (err) {
      console.error(err);
      toast.error(t('reports.form.uploadFailed'));
    } finally {
      setUploading(null);
    }
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const empty = questions
      .filter((q) => q.isRequired && !(answers[q.id]?.answerValue?.trim() || answers[q.id]?.attachmentPath?.trim()))
      .map((q) => q.id);
    setMissing(empty);
    if (empty.length > 0) {
      const first = formRef.current?.querySelector<HTMLElement>(`#question-${empty[0]}`);
      first?.scrollIntoView({ block: 'center' });
      first?.querySelector<HTMLElement>('input, textarea, select')?.focus({ preventScroll: true });
      return;
    }
    onSubmit?.(
      questions.map((q) => {
        const answer = answers[q.id];
        return {
          questionId: q.id,
          answerValue: answer?.answerValue ?? answer?.attachmentPath ?? '',
          attachmentPath: answer?.attachmentPath,
        };
      }),
    );
  };

  return (
    <form id={id} ref={formRef} onSubmit={submit} noValidate>
      <ol className="space-y-9">
        {questions.map((q, index) => {
          const value = answers[q.id]?.answerValue ?? '';
          const labelId = `question-${q.id}-label`;
          const noteId = `question-${q.id}-note`;
          const invalid = missing.includes(q.id);
          const common = {
            'aria-labelledby': labelId,
            'aria-describedby': invalid ? noteId : undefined,
            'aria-invalid': invalid || undefined,
          };
          const set = (next: string) => setAnswer(q.id, { answerValue: next });

          return (
            <li key={q.id} id={`question-${q.id}`}>
              <p id={labelId} className="mb-3 flex gap-2.5 font-medium">
                <span className="font-semibold text-ink-soft">{index + 1}</span>
                <span className="min-w-0">
                  <bdi>{q.questionText}</bdi>
                  {!q.isRequired && <span className="ms-2 text-sm font-normal text-ink-soft">{t('form.optional')}</span>}
                </span>
              </p>

              {q.questionType === enQuestionType.Text && <Textarea dir="auto" value={value} onChange={(e) => set(e.target.value)} {...common} />}

              {(q.questionType === enQuestionType.MultipleChoice || q.questionType === enQuestionType.Checkbox) && (
                <Choices
                  options={(q.options || []).map((option) => ({ value: option, label: option }))}
                  value={value}
                  onChange={set}
                  invalid={invalid}
                  labelledBy={labelId}
                  describedBy={invalid ? noteId : undefined}
                />
              )}

              {q.questionType === enQuestionType.Dropdown && (
                <Select
                  value={value}
                  onChange={(e) => set(e.target.value)}
                  placeholder={t('reports.form.choose')}
                  options={(q.options || []).map((option) => ({ value: option, label: option }))}
                  {...common}
                />
              )}

              {q.questionType === enQuestionType.RatingScale && (
                <Scale
                  value={value ? Number(value) : null}
                  onChange={(n) => set(String(n))}
                  words={words}
                  line="student"
                  labelledBy={labelId}
                  invalid={invalid}
                  describedBy={invalid ? noteId : undefined}
                />
              )}

              {q.questionType === enQuestionType.Boolean && (
                <Choices
                  inline
                  options={YES_NO.map((option) => ({ value: option, label: t(`reports.form.${option}`) }))}
                  value={value}
                  onChange={set}
                  invalid={invalid}
                  labelledBy={labelId}
                  describedBy={invalid ? noteId : undefined}
                />
              )}

              {q.questionType === enQuestionType.Date && (
                <Input type="date" value={value} onChange={(e) => set(e.target.value)} wrapClassName="max-w-60" {...common} />
              )}

              {q.questionType === enQuestionType.Time && (
                <Input type="time" value={value} onChange={(e) => set(e.target.value)} wrapClassName="max-w-60" {...common} />
              )}

              {q.questionType === enQuestionType.FileUpload && (
                <FileInput
                  labelledBy={labelId}
                  file={null}
                  onChange={(file) => upload(q.id, file)}
                  storedName={answers[q.id]?.fileName}
                  busy={uploading === q.id}
                  invalid={invalid}
                />
              )}

              {invalid && (
                <p id={noteId} className="mt-2 text-sm font-medium text-stop-ink">
                  {t('reports.form.answerThis')}
                </p>
              )}
            </li>
          );
        })}
      </ol>
    </form>
  );
};
