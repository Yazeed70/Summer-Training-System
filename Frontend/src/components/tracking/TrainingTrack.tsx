import React from 'react';
import { Check, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { formatDate, formatDateRange, isolate } from '../../lib/format';

/** How far along the student is. */
export type TrainingStage = 'none' | 'pending' | 'rejected' | 'approved' | 'soon' | 'active' | 'ended' | 'completed';

export interface TrainingTrackProps {
  stage: TrainingStage;
  company?: string;
  requestedAt?: string;
  startDate?: string;
  endDate?: string;
  weeks?: number;
  currentWeek?: number | null;
}

type StopState = 'done' | 'passed' | 'now' | 'stopped' | 'ahead';

const Leg: React.FC<{
  state: StopState;
  /** Whose turn it is while the stop is open. */
  line: 'student' | 'college';
  /** How much of the way to the next stop is behind the student, in percent. */
  done?: number;
  title: string;
  children: React.ReactNode;
  wide?: boolean;
  /** The student is somewhere between this stop and the next. */
  here?: boolean;
}> = ({ state, line, done = 0, title, children, wide, here }) => (
  <li className="track__leg" data-leg={wide ? 'training' : undefined} aria-current={state === 'now' || here ? 'step' : undefined}>
    <span className="track__rail" style={{ '--done': `${done}%` } as React.CSSProperties} aria-hidden>
      <i />
      {here && <span className="track__here" />}
    </span>
    <span className="track__stop" data-state={state} data-line={line} aria-hidden>
      {state === 'done' && <Check className="size-3.5" strokeWidth={3.5} />}
      {state === 'stopped' && <X className="size-3.5" strokeWidth={3.5} />}
    </span>
    <h3 className="font-medium">{title}</h3>
    {children}
  </li>
);

const Note: React.FC<{ children: React.ReactNode }> = ({ children }) => <p className="text-sm text-ink-soft">{children}</p>;

/** The student's own line: request, college approval, the training weeks, final evaluation. */
export const TrainingTrack: React.FC<TrainingTrackProps> = ({ stage, company, requestedAt, startDate, endDate, weeks = 0, currentWeek }) => {
  const { t } = useTranslation();
  const approved = ['approved', 'soon', 'active', 'ended', 'completed'].includes(stage);
  const finishedWeeks = stage === 'ended' || stage === 'completed';
  const week = Math.min(currentWeek ?? 0, weeks);
  const progress = finishedWeeks ? 100 : stage === 'active' && weeks ? ((week - 0.5) / weeks) * 100 : 0;

  return (
    <ol className="track" aria-label={t('student.track.label')}>
      <Leg
        state={stage === 'none' ? 'now' : 'done'}
        line="student"
        done={stage === 'none' ? 0 : 100}
        title={t('student.track.request')}
      >
        <Note>
          {stage === 'none'
            ? t('student.track.requestNone')
            : requestedAt
              ? t('student.track.requestSent', { date: formatDate(requestedAt) })
              : t('student.track.requestDone')}
        </Note>
      </Leg>

      <Leg
        state={approved ? 'done' : stage === 'pending' ? 'now' : stage === 'rejected' ? 'stopped' : 'ahead'}
        line="college"
        done={approved ? 100 : 0}
        title={t('student.track.approval')}
      >
        <Note>
          {approved
            ? t('student.track.approvalDone')
            : stage === 'pending'
              ? t('student.track.approvalNow')
              : stage === 'rejected'
                ? t('student.track.approvalStopped')
                : t('student.track.approvalAhead')}
        </Note>
      </Leg>

      <Leg
        state={finishedWeeks ? 'done' : stage === 'active' ? 'passed' : stage === 'soon' ? 'now' : 'ahead'}
        line="student"
        done={progress}
        here={stage === 'active' && progress > 0}
        wide
        title={approved && company ? t('student.track.trainingAt', { company: isolate(company) }) : t('student.track.training')}
      >
        <Note>{startDate && approved ? formatDateRange(startDate, endDate) : t('student.track.trainingAhead')}</Note>
        {approved && weeks > 0 && weeks <= 20 && (
          <ol className="track__weeks" aria-label={t('student.track.weeks')}>
            {Array.from({ length: weeks }, (_, i) => {
              const n = i + 1;
              const state = finishedWeeks || n < week ? 'done' : n === week && stage === 'active' ? 'now' : undefined;
              return (
                <li key={n} className="track__week" data-state={state} aria-current={state === 'now' ? 'step' : undefined}>
                  {n}
                </li>
              );
            })}
          </ol>
        )}
      </Leg>

      <Leg state={stage === 'completed' ? 'done' : stage === 'ended' ? 'now' : 'ahead'} line="college" title={t('student.track.final')}>
        <Note>
          {stage === 'completed' ? t('student.track.finalDone') : stage === 'ended' ? t('student.track.finalNow') : t('student.track.finalAhead')}
        </Note>
      </Leg>
    </ol>
  );
};
