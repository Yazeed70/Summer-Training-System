import React, { useId } from 'react';
import { useTranslation } from 'react-i18next';
import { GRADES, gradeOf } from '../../lib/status';
import { enEvaluationScore } from '../../types/enums';
import { cn } from '../../lib/cn';
import { Party } from '../ui';

interface ScaleProps {
  /** 1 to 5, or null while nothing is picked. */
  value: number | null;
  onChange: (value: number) => void;
  /** Word under each stop, first to last. An empty word leaves only the number. */
  words: string[];
  line: 'student' | 'college' | 'company';
  labelledBy?: string;
  label?: string;
  invalid?: boolean;
  describedBy?: string;
}

/** Five stops on a line. Behaves as a radio group. */
export const Scale: React.FC<ScaleProps> = ({ value, onChange, words, line, labelledBy, label, invalid, describedBy }) => {
  const name = useId();
  return (
    <div
      role="radiogroup"
      aria-labelledby={labelledBy}
      aria-label={label}
      aria-invalid={invalid || undefined}
      aria-describedby={describedBy}
      className="scale"
      data-line={line}
    >
      <span className="scale__rail" style={{ '--done': `${value ? (value - 1) * 25 : 0}%` } as React.CSSProperties} aria-hidden>
        <i />
      </span>
      {words.map((word, i) => {
        const n = i + 1;
        return (
          <label key={n} className="scale__stop cursor-pointer" data-on={value && n <= value ? '' : undefined} data-picked={n === value ? '' : undefined}>
            <input
              type="radio"
              name={name}
              value={n}
              checked={n === value}
              onChange={() => onChange(n)}
              aria-label={word ? `${n}, ${word}` : String(n)}
              className="absolute inset-0 size-full cursor-pointer opacity-0"
            />
            <span className="scale__dot" aria-hidden>
              {n}
            </span>
            {word && <span aria-hidden>{word}</span>}
          </label>
        );
      })}
    </div>
  );
};

export const useGradeWords = () => {
  const { t } = useTranslation();
  return GRADES.map((grade) => t(`grades.${grade}`));
};

export const gradeFromNumber = (n: number) => GRADES[n - 1] as enEvaluationScore;

export type Evaluator = 'company' | 'college';

/** One evaluator's grade in a line of text, marked with that party's colour. */
export const PartyGrade: React.FC<{ by: Evaluator; score: unknown; className?: string }> = ({ by, score, className }) => {
  const { t } = useTranslation();
  const grade = gradeOf(score);
  return (
    <Party line={by} className={className}>
      <span className="text-ink-soft">{t(`reports.by.${by}`)}</span> <span className="font-medium">{grade ? t(`grades.${grade}`) : t('grades.none')}</span>
    </Party>
  );
};

export interface EvaluationProps {
  by: Evaluator;
  score?: unknown;
  comment?: string | null;
  evaluator?: string | null;
  date?: string;
}

/** An evaluator's grade with the comment they left. */
export const Evaluation: React.FC<EvaluationProps> = ({ by, score, comment, evaluator, date }) => {
  const { t } = useTranslation();
  const grade = gradeOf(score);
  return (
    <section className={cn('rounded-xl px-4 py-3.5', by === 'company' ? 'bg-company-soft' : 'bg-college-soft')}>
      <div className="flex flex-wrap items-baseline justify-between gap-x-4">
        <h3 className="text-sm font-medium">{t(`reports.evaluationBy.${by}`)}</h3>
        <p className="font-display text-lg font-semibold">{grade ? t(`grades.${grade}`) : t('grades.none')}</p>
      </div>
      {comment ? (
        <p dir="auto" className="mt-1 whitespace-pre-line">
          {comment}
        </p>
      ) : (
        <p className="mt-1 text-sm text-ink-soft">{t('reports.noComment')}</p>
      )}
      {(evaluator || date) && (
        <p className="mt-2 text-sm text-ink-soft">
          {evaluator && <bdi>{evaluator}</bdi>}
          {evaluator && date && ', '}
          {date}
        </p>
      )}
    </section>
  );
};
