import React, { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { collegeService } from '../../api/collegeService';
import { trainingService } from '../../api/trainingService';
import { reportsService } from '../../api/reportsService';
import { CollegeStudentsListDto, CollegeStudentsUpgradeRequestsListDto } from '../../types/dashboard';
import { MyTrainingRequestDto, PendingTrainingRequestDto } from '../../types/training';
import { useDetails } from '../../hooks/useDetails';
import { useLinkParam } from '../../hooks/useLinkParam';
import { useLoad } from '../../hooks/useLoad';
import { requestState } from '../../lib/status';
import { formatDate, formatDateRange, isolate, matches } from '../../lib/format';
import {
  Avatar,
  Button,
  Column,
  FileViewerModal,
  FilterTabs,
  LoadFailed,
  NoMatches,
  PageHeader,
  RequestStatus,
  RowActions,
  RowFile,
  RowTitle,
  SearchField,
  Table,
  Tabs,
  TextButton,
  TrainingStatus,
} from '../../components/ui';
import { Decision, DecisionButtons, DecisionDialog } from '../../components/requests/DecisionDialog';
import { RoleRequestSheet } from '../../components/requests/RoleRequest';
import { TrainingRequestSheet } from '../../components/requests/TrainingRequestSheet';
import { StudentProfileSheet, StudentRef } from '../../components/people/StudentProfileSheet';
import { CompanyDialog, CompanyInfo } from '../../components/people/CompanyDialog';

type Kind = 'join' | 'training';
type Answer = 'waiting' | 'answered';
type JoinRequest = CollegeStudentsUpgradeRequestsListDto;
type TrainingRequest = PendingTrainingRequestDto;

interface RequestsData {
  join: JoinRequest[];
  training: TrainingRequest[];
  students: CollegeStudentsListDto[];
}

const answerOf = (request: JoinRequest | TrainingRequest): Answer => (requestState(request.status) === 'pending' ? 'waiting' : 'answered');

export const CollegePendingRequestsPage: React.FC = () => {
  const { t } = useTranslation();
  const [params, setParams] = useSearchParams();
  const kind: Kind = params.get('list') === 'training' ? 'training' : 'join';

  const { data, loading, failed, refreshing, reload } = useLoad<RequestsData>(
    async () => {
      const [waiting, answered, training, students] = await Promise.all([
        collegeService.getPendingStudentRequests().catch(() => null),
        collegeService.getHandledStudentRequests().catch(() => null),
        trainingService.getCollegePendingRequests().catch(() => null),
        collegeService.getCollegeStudents().catch(() => null),
      ]);
      if (!waiting && !answered && !training) throw new Error('No requests could be loaded');
      return { join: [...(waiting ?? []), ...(answered ?? [])], training: training ?? [], students: students ?? [] };
    },
    { join: [], training: [], students: [] },
  );
  const { join, training, students } = data;

  const [answer, setAnswer] = useState<Answer>('waiting');
  const [query, setQuery] = useState('');

  const joinSheet = useDetails((r: JoinRequest) => collegeService.getStudentRequestDetails(r.publicId));
  // The list already holds most of a training request, so show that when the rest cannot be loaded.
  const trainingSheet = useDetails((r: TrainingRequest) => trainingService.getPendingRequest(r.id).catch((): MyTrainingRequestDto => ({ ...r })));

  const [decision, setDecision] = useState<Decision | null>(null);
  const [target, setTarget] = useState<{ id: string; name: string; message: string } | null>(null);
  const [file, setFile] = useState<{ title: string; name: string; fetch: () => Promise<Blob> } | null>(null);
  const [student, setStudent] = useState<StudentRef | null>(null);
  const [company, setCompany] = useState<CompanyInfo | null>(null);

  const list: (JoinRequest | TrainingRequest)[] = kind === 'join' ? join : training;
  const waitingIn = (rows: (JoinRequest | TrainingRequest)[]) => rows.filter((r) => answerOf(r) === 'waiting').length;
  const waitingCount = waitingIn(join) + waitingIn(training);

  // Links from the overview name the request to open.
  useLinkParam('open', !loading, (id) => {
    if (kind === 'join') {
      const request = join.find((r) => r.publicId === id);
      if (request) joinSheet.open(request);
    } else {
      const request = training.find((r) => r.id === id);
      if (request) trainingSheet.open(request);
    }
  });

  const decideJoin = (next: Decision, request: JoinRequest) => {
    setTarget({ id: request.publicId, name: request.studentName, message: t('college.requests.approveJoin', { name: isolate(request.studentName) }) });
    setDecision(next);
  };

  const decideTraining = (next: Decision, request: TrainingRequest) => {
    const dates = formatDateRange(request.startDate, request.endDate);
    const names = { name: isolate(request.studentName), company: isolate(request.companyName) || t('student.requests.noCompany') };
    setTarget({
      id: request.id,
      name: request.studentName,
      message: dates ? t('college.requests.approveTraining', { ...names, dates }) : t('college.requests.approveTrainingShort', names),
    });
    setDecision(next);
  };

  const confirm = async (approve: boolean, reason?: string) => {
    if (!target) return;
    if (kind === 'join') await collegeService.handleStudentRequest(target.id, { isApproved: approve, comment: reason });
    else await trainingService.processRequest({ requestPublicId: target.id, isApproved: approve, rejectionReason: reason });
    toast.success(t(approve ? 'decision.approved' : 'decision.rejected'));
    setDecision(null);
    joinSheet.close();
    trainingSheet.close();
    reload();
  };

  /** Training requests carry only the student's name, so match it against the college's list. */
  const showStudent = (name: string) => {
    const found = students.filter((s) => s.studentName === name);
    setStudent({ id: found.length === 1 ? found[0].publicId : undefined, name });
  };

  const showCompany = (name: string) =>
    setCompany({
      name,
      students: students
        .filter((s) => s.activeTraining?.companyName === name)
        .map((s) => ({ key: s.publicId, name: s.studentName, status: <TrainingStatus status={s.activeTraining?.trainingStatus} /> })),
    });

  const viewProof = (request: JoinRequest) =>
    setFile({ title: t('roleRequest.proof'), name: `Proof_${request.studentName}`, fetch: () => collegeService.getProofFileBlob(request.publicId) });

  const viewLetter = (request: TrainingRequest) =>
    setFile({
      title: t('student.form.letter'),
      name: `Acceptance_Letter_${request.studentName}`,
      fetch: () => reportsService.downloadAttachmentBlob(request.acceptanceLetterPath ?? ''),
    });

  const waiting = answer === 'waiting';
  const detailsButton = (open: () => void) => (
    <Button size="sm" variant="quiet" onClick={open}>
      {t('common.details')}
    </Button>
  );

  const joinColumns: Column<JoinRequest>[] = [
    {
      header: t('college.requests.student'),
      role: 'lead',
      cell: (r) => <RowTitle mark={<Avatar name={r.studentName} line="student" />} title={r.studentName} onOpen={() => joinSheet.open(r)} />,
    },
    {
      header: t('college.requests.proof'),
      cell: (r) =>
        r.filePath ? (
          <RowFile label={t('college.requests.viewProofOf', { name: r.studentName })} onOpen={() => viewProof(r)} />
        ) : (
          <span className="text-ink-soft">{t('roleRequest.noProof')}</span>
        ),
    },
    ...(waiting ? [] : [{ header: t('common.status'), cell: (r: JoinRequest) => <RequestStatus status={r.status} /> }]),
    {
      header: t('common.actions'),
      role: 'actions',
      cell: (r) => <RowActions>{waiting ? <DecisionButtons inRow onDecide={(next) => decideJoin(next, r)} /> : detailsButton(() => joinSheet.open(r))}</RowActions>,
    },
  ];

  const trainingColumns: Column<TrainingRequest>[] = [
    {
      header: t('college.requests.student'),
      role: 'lead',
      cell: (r) => <RowTitle mark={<Avatar name={r.studentName} line="student" />} title={r.studentName} onOpen={() => trainingSheet.open(r)} />,
    },
    {
      header: t('college.requests.company'),
      cell: (r) =>
        r.companyName ? (
          <TextButton
            onClick={(e) => {
              e.stopPropagation();
              showCompany(r.companyName!);
            }}
          >
            <bdi>{r.companyName}</bdi>
          </TextButton>
        ) : (
          t('common.notGiven')
        ),
    },
    { header: t('college.requests.dates'), cell: (r) => formatDateRange(r.startDate, r.endDate) || t('common.notGiven') },
    { header: t('college.requests.sent'), cell: (r) => formatDate(r.createdAt ?? r.submittedAt, t('common.notGiven')) },
    {
      header: t('college.requests.letter'),
      cell: (r) =>
        r.acceptanceLetterPath ? (
          <RowFile label={t('college.requests.viewLetterOf', { name: r.studentName })} onOpen={() => viewLetter(r)} />
        ) : (
          <span className="text-ink-soft">{t('common.none')}</span>
        ),
    },
    ...(waiting ? [] : [{ header: t('common.status'), cell: (r: TrainingRequest) => <RequestStatus status={r.status} /> }]),
    {
      header: t('common.actions'),
      role: 'actions',
      cell: (r) => (
        <RowActions>{waiting ? <DecisionButtons inRow onDecide={(next) => decideTraining(next, r)} /> : detailsButton(() => trainingSheet.open(r))}</RowActions>
      ),
    },
  ];

  const joinRow = joinSheet.row;
  const trainingRow = trainingSheet.row;

  const inAnswer = list.filter((r) => answerOf(r) === answer);
  const shownJoin = join.filter((r) => answerOf(r) === answer && matches(query, r.studentName, r.studentId, r.collegeName));
  const shownTraining = training.filter((r) => answerOf(r) === answer && matches(query, r.studentName, r.companyName, r.id));
  const shownCount = kind === 'join' ? shownJoin.length : shownTraining.length;
  const emptyKey = waiting ? `${kind}Waiting` : 'answered';
  const empty = { title: t(`college.requests.${emptyKey}Empty`), body: t(`college.requests.${emptyKey}EmptyBody`) };

  return (
    <div className="space-y-6">
      <PageHeader title={t('nav.requests')} lead={loading || failed ? undefined : t('college.waiting', { count: waitingCount })} onRefresh={reload} />

      {failed ? (
        <LoadFailed onRetry={reload} busy={refreshing} />
      ) : (
        <Tabs
          label={t('college.requests.kinds')}
          value={kind}
          onChange={(next) => {
            setParams(next === 'training' ? { list: 'training' } : {}, { replace: true });
            setQuery('');
          }}
          options={[
            { value: 'join', label: t('college.requests.join'), count: loading ? undefined : waitingIn(join) },
            { value: 'training', label: t('college.requests.training'), count: loading ? undefined : waitingIn(training) },
          ]}
        >
          <div className="panel">
            <div className="panel__bar">
              <FilterTabs
                label={t('college.requests.answerFilter')}
                value={answer}
                onChange={setAnswer}
                options={[
                  { value: 'waiting', label: t('college.requests.waiting'), count: waitingIn(list) },
                  { value: 'answered', label: t('college.requests.answered'), count: list.length - waitingIn(list) },
                ]}
              />
              <SearchField
                value={query}
                onChange={setQuery}
                placeholder={t(kind === 'join' ? 'college.requests.searchJoin' : 'college.requests.searchTraining')}
              />
            </div>
            {!loading && inAnswer.length > 0 && shownCount === 0 ? (
              <NoMatches onClear={() => setQuery('')} />
            ) : kind === 'join' ? (
              <Table
                label={t('college.requests.join')}
                columns={joinColumns}
                data={shownJoin}
                keyExtractor={(r) => r.publicId}
                isLoading={loading}
                onRowClick={joinSheet.open}
                empty={empty}
              />
            ) : (
              <Table
                label={t('college.requests.training')}
                columns={trainingColumns}
                data={shownTraining}
                keyExtractor={(r) => r.id}
                isLoading={loading}
                onRowClick={trainingSheet.open}
                empty={empty}
              />
            )}
          </div>
        </Tabs>
      )}

      <RoleRequestSheet
        isOpen={joinRow !== null}
        onClose={joinSheet.close}
        request={joinSheet.details}
        accountId={joinRow?.studentId}
        fetchProof={() => collegeService.getProofFileBlob(joinRow!.publicId)}
        actions={joinRow && answerOf(joinRow) === 'waiting' && <DecisionButtons onDecide={(next) => decideJoin(next, joinRow)} />}
      />

      <TrainingRequestSheet
        isOpen={trainingRow !== null}
        onClose={trainingSheet.close}
        request={trainingSheet.details}
        heading="student"
        studentName={trainingRow?.studentName}
        fetchLetter={(request) => reportsService.downloadAttachmentBlob(request.acceptanceLetterPath ?? '')}
        onOpenStudent={() => showStudent(trainingRow!.studentName)}
        onOpenCompany={() => showCompany(trainingRow!.companyName ?? '')}
        actions={trainingRow && answerOf(trainingRow) === 'waiting' && <DecisionButtons onDecide={(next) => decideTraining(next, trainingRow)} />}
      />

      <DecisionDialog
        decision={decision}
        onClose={() => setDecision(null)}
        name={target?.name ?? ''}
        approveMessage={target?.message}
        onConfirm={confirm}
      />

      <FileViewerModal
        isOpen={file !== null}
        onClose={() => setFile(null)}
        title={file?.title}
        fileName={file?.name}
        fetchBlob={() => file!.fetch()}
      />
      <StudentProfileSheet student={student} onClose={() => setStudent(null)} load={collegeService.getStudentProfile} />
      <CompanyDialog company={company} onClose={() => setCompany(null)} />
    </div>
  );
};
