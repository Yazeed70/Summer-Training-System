import React from 'react';
import { useTranslation } from 'react-i18next';
import { StatusMark, type MarkKind, type MarkLine } from './StatusMark';
import { reportState, requestState, trainingState, type ReportState, type RequestState, type TrainingState } from '../../lib/status';

const request: Record<RequestState, MarkKind> = { pending: 'wait', approved: 'done', rejected: 'stop', deleted: 'off' };

/** Status of a training or role request. The ring takes the colour of whoever answers it. */
export const RequestStatus: React.FC<{ status: unknown; by?: MarkLine }> = ({ status, by = 'college' }) => {
  const { t } = useTranslation();
  const state = requestState(status);
  return (
    <StatusMark kind={request[state]} line={by}>
      {t(`status.request.${state}`)}
    </StatusMark>
  );
};

const training: Record<TrainingState, MarkKind> = {
  none: 'off',
  notStarted: 'off',
  active: 'now',
  completed: 'done',
  terminated: 'stop',
  failed: 'stop',
};

export const TrainingStatus: React.FC<{ status: unknown }> = ({ status }) => {
  const { t } = useTranslation();
  const state = trainingState(status);
  return (
    <StatusMark kind={training[state]} line="student">
      {t(`status.training.${state}`)}
    </StatusMark>
  );
};

const report: Record<ReportState, [MarkKind, MarkLine?]> = {
  draft: ['wait', 'student'],
  company: ['wait', 'company'],
  college: ['wait', 'college'],
  completed: ['done'],
  rejected: ['stop'],
};

/** Where a report is. For the party that has to act next it reads "With you". */
export const ReportStatus: React.FC<{ status: unknown; viewer?: MarkLine }> = ({ status, viewer }) => {
  const { t } = useTranslation();
  const state = reportState(status);
  const [kind, line] = report[state];
  return (
    <StatusMark kind={kind} line={line}>
      {t(state === viewer ? 'status.report.you' : `status.report.${state}`)}
    </StatusMark>
  );
};
