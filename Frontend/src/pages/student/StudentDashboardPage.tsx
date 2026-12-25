import React, { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { FileText, Plus } from 'lucide-react';
import { studentService } from '../../api/studentService';
import { trainingService } from '../../api/trainingService';
import { reportsService } from '../../api/reportsService';
import { StudentProfileResponseDto } from '../../types/dashboard';
import { MyTrainingRequestDto, PendingTrainingRequestDto } from '../../types/training';
import { useDetails } from '../../hooks/useDetails';
import { useLoad } from '../../hooks/useLoad';
import { requestState, trainingState } from '../../lib/status';
import { daysUntil, formatDate, formatDateRange, isolate } from '../../lib/format';
import {
  Avatar,
  Button,
  Column,
  EmptyState,
  FilterTabs,
  LoadFailed,
  PageHeader,
  RequestStatus,
  RowTitle,
  Section,
  Sign,
  Skeleton,
  Table,
} from '../../components/ui';
import { TrainingStage, TrainingTrack } from '../../components/tracking/TrainingTrack';
import { TrainingRequestSheet } from '../../components/requests/TrainingRequestSheet';
import { TrainingRequestForm } from './TrainingRequestForm';

type Filter = 'all' | 'pending' | 'approved' | 'rejected';

/** The latest training wins over the latest request, because it is the later stop on the line. */
const readStage = (training: StudentProfileResponseDto['activeTraining'], latest?: PendingTrainingRequestDto): TrainingStage => {
  const state = trainingState(training?.trainingStatus);
  if (state === 'completed') return 'completed';
  if (state === 'active') {
    if ((daysUntil(training?.startDate) ?? 0) > 0) return 'soon';
    if ((daysUntil(training?.endDate) ?? 0) < 0) return 'ended';
    return 'active';
  }
  if (!latest) return 'none';
  const request = requestState(latest.status);
  return request === 'approved' ? 'approved' : request === 'pending' ? 'pending' : request === 'rejected' ? 'rejected' : 'none';
};

export const StudentDashboardPage: React.FC = () => {
  const { t } = useTranslation();
  const [filter, setFilter] = useState<Filter>('all');
  const [formOpen, setFormOpen] = useState(false);
  // The list already holds most of a request, so show that when the rest cannot be loaded.
  const opened = useDetails((r: PendingTrainingRequestDto) => trainingService.getPendingRequest(r.id).catch((): MyTrainingRequestDto => ({ ...r })));

  const { data, loading, failed, refreshing, reload } = useLoad(
    async () => {
      const [profile, requests] = await Promise.all([
        studentService.getMyProfile().catch(() => null),
        trainingService.getStudentPendingRequests().catch(() => null),
      ]);
      if (!profile && !requests) throw new Error('Neither the profile nor the requests could be loaded');
      return { profile, requests: requests ?? [] };
    },
    { profile: null as StudentProfileResponseDto | null, requests: [] as PendingTrainingRequestDto[] },
  );
  const { profile, requests } = data;

  const training = profile?.activeTraining;
  const latest = requests[0];
  const stage = readStage(training, latest);
  const onLine = ['soon', 'active', 'ended', 'completed'].includes(stage);
  const company = (onLine ? training?.companyName : latest?.companyName) ?? '';
  const hasPending = requests.some((r) => requestState(r.status) === 'pending');

  const values = {
    company: isolate(company),
    week: training?.currentWeek ?? 1,
    weeks: training?.durationInWeeks,
    date: formatDate(stage === 'soon' ? training?.startDate : training?.endDate),
  };
  const knowsWeeks = Boolean(training?.durationInWeeks && training?.currentWeek);
  const headline = stage === 'active' && !knowsWeeks ? t('student.home.activeTitleShort', values) : t(`student.home.${stage}Title`, values);

  const counts = useMemo(() => {
    const by = (state: Filter) => requests.filter((r) => requestState(r.status) === state).length;
    return { all: requests.length, pending: by('pending'), approved: by('approved'), rejected: by('rejected') };
  }, [requests]);
  const shown = filter === 'all' ? requests : requests.filter((r) => requestState(r.status) === filter);

  const columns: Column<PendingTrainingRequestDto>[] = [
    {
      header: t('student.requests.company'),
      role: 'lead',
      cell: (r) => <RowTitle mark={<Avatar place name={r.companyName} line="company" />} title={r.companyName || t('student.requests.noCompany')} onOpen={() => opened.open(r)} />,
    },
    { header: t('student.requests.dates'), cell: (r) => formatDateRange(r.startDate, r.endDate) || t('common.notGiven') },
    { header: t('student.requests.sent'), cell: (r) => formatDate(r.createdAt, t('common.notGiven')) },
    {
      header: t('student.requests.letter'),
      cell: (r) =>
        r.acceptanceLetterPath ? (
          <span className="inline-flex items-center gap-1.5 align-middle">
            <FileText className="size-4 text-ink-soft" aria-hidden />
            {t('student.requests.attached')}
          </span>
        ) : (
          t('common.none')
        ),
    },
    { header: t('common.status'), cell: (r) => <RequestStatus status={r.status} /> },
  ];

  if (failed) return <LoadFailed onRetry={reload} busy={refreshing} />;

  return (
    <div className="space-y-6">
      <Sign>
        {loading ? (
          <div aria-busy="true">
            <PageHeader title={t('nav.myTraining')} />
            <Skeleton className="mt-3 h-5 w-72 max-w-full" />
          </div>
        ) : (
          <PageHeader
            title={headline}
            tabTitle={t('nav.myTraining')}
            lead={t(`student.home.${stage}Lead`, values)}
            actions={
              !hasPending && (
                <Button icon={<Plus />} onClick={() => setFormOpen(true)}>
                  {t('student.requests.new')}
                </Button>
              )
            }
          />
        )}

        <div className="mt-10 sm:mt-12">
          {loading ? (
            <Skeleton className="h-24 w-full" />
          ) : (
            <TrainingTrack
              stage={stage}
              company={company}
              requestedAt={latest?.createdAt}
              startDate={onLine ? training?.startDate : latest?.startDate}
              endDate={onLine ? training?.endDate : latest?.endDate}
              weeks={training?.durationInWeeks}
              currentWeek={training?.currentWeek}
            />
          )}
        </div>
      </Sign>

      <Section
        flush
        title={t('student.requests.title')}
        actions={
          requests.length > 0 && (
            <FilterTabs
              label={t('student.requests.filter')}
              value={filter}
              onChange={setFilter}
              options={(['all', 'pending', 'approved', 'rejected'] as Filter[]).map((value) => ({
                value,
                label: value === 'all' ? t('common.all') : t(`status.request.${value}`),
                count: counts[value],
              }))}
            />
          )
        }
      >
        {!loading && requests.length > 0 && shown.length === 0 ? (
          <EmptyState title={t('student.requests.emptyFilter')} body={t('student.requests.emptyFilterBody')} />
        ) : (
          <Table
            label={t('student.requests.title')}
            columns={columns}
            data={shown}
            keyExtractor={(r) => r.id}
            isLoading={loading}
            onRowClick={opened.open}
            empty={{ title: t('student.requests.empty'), body: t('student.requests.emptyBody') }}
          />
        )}
      </Section>

      <TrainingRequestForm
        isOpen={formOpen}
        onClose={() => setFormOpen(false)}
        onSent={() => {
          setFormOpen(false);
          reload();
        }}
      />

      <TrainingRequestSheet
        isOpen={opened.row !== null}
        onClose={opened.close}
        request={opened.details}
        heading="company"
        studentName={profile?.name}
        fetchLetter={(request) =>
          request.id ? studentService.getProofFileBlob(request.id) : reportsService.downloadAttachmentBlob(request.acceptanceLetterPath ?? '')
        }
      />
    </div>
  );
};
