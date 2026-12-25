import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { UserPlus } from 'lucide-react';
import { toast } from 'sonner';
import { companyService } from '../../api/companyService';
import { CompanyStudentsListDto } from '../../types/dashboard';
import { useLinkParam } from '../../hooks/useLinkParam';
import { useLoad } from '../../hooks/useLoad';
import { trainingState } from '../../lib/status';
import { isolate, matches } from '../../lib/format';
import {
  Avatar,
  Button,
  Column,
  ConfirmModal,
  FilterTabs,
  LoadFailed,
  NoMatches,
  PageHeader,
  RowActions,
  RowTitle,
  SearchField,
  Table,
  TrainingStatus,
} from '../../components/ui';
import { StudentProfileSheet, StudentRef } from '../../components/people/StudentProfileSheet';
import { AssignTraineeForm } from './AssignTraineeForm';

type Trainee = CompanyStudentsListDto;
type Filter = 'all' | 'active' | 'completed' | 'ended';

const groupOf = (trainee: Trainee): Filter | null => {
  const state = trainingState(trainee.trainingStatus);
  if (state === 'active' || state === 'completed') return state;
  return state === 'terminated' || state === 'failed' ? 'ended' : null;
};

export const CompanyTraineesPage: React.FC = () => {
  const { t } = useTranslation();
  const { data: trainees, loading, failed, refreshing, reload } = useLoad(
    async () => (await companyService.getCompanyStudents()) ?? [],
    [] as Trainee[],
  );
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<Filter>('all');
  const [assigning, setAssigning] = useState(false);
  const [profile, setProfile] = useState<StudentRef | null>(null);
  const [ending, setEnding] = useState<Trainee | null>(null);
  const [busy, setBusy] = useState(false);

  // The overview links here to assign a trainee straight away.
  useLinkParam('new', !loading, () => setAssigning(true));

  const count = (group: Filter) => (group === 'all' ? trainees.length : trainees.filter((s) => groupOf(s) === group).length);
  const shown = trainees.filter(
    (s) => (filter === 'all' || groupOf(s) === filter) && matches(query, s.studentName, s.collegeName, s.major, s.studentPublicId),
  );

  const openProfile = (s: Trainee) => setProfile({ id: s.studentPublicId, name: s.studentName });

  const end = async () => {
    if (!ending) return;
    try {
      setBusy(true);
      await companyService.unlinkStudent(ending.studentPublicId);
      toast.success(t('company.trainees.endDone'));
      setEnding(null);
      reload();
    } catch (err) {
      console.error('Failed to end training:', err);
    } finally {
      setBusy(false);
    }
  };

  const columns: Column<Trainee>[] = [
    {
      header: t('company.trainees.trainee'),
      role: 'lead',
      cell: (s) => <RowTitle mark={<Avatar name={s.studentName} line="student" />} title={s.studentName} onOpen={() => openProfile(s)} />,
    },
    { header: t('company.trainees.college'), cell: (s) => <bdi>{s.collegeName || t('common.notGiven')}</bdi> },
    { header: t('company.trainees.major'), cell: (s) => <bdi>{s.major || t('common.notGiven')}</bdi> },
    { header: t('company.trainees.training'), cell: (s) => <TrainingStatus status={s.trainingStatus} /> },
    {
      header: t('common.actions'),
      role: 'actions',
      cell: (s) => (
        <RowActions>
          <Button variant="quiet" size="sm" onClick={() => openProfile(s)}>
            {t('company.trainees.profile')}
          </Button>
          {groupOf(s) === 'active' && (
            <Button
              variant="dangerQuiet"
              size="sm"
              aria-label={t('company.trainees.endNamed', { name: s.studentName })}
              onClick={() => setEnding(s)}
            >
              {t('company.trainees.end')}
            </Button>
          )}
        </RowActions>
      ),
    },
  ];

  const labels: Record<Filter, string> = {
    all: t('common.all'),
    active: t('status.training.active'),
    completed: t('status.training.completed'),
    ended: t('company.trainees.ended'),
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title={t('nav.trainees')}
        lead={loading || failed || trainees.length === 0 ? undefined : t('company.trainees.lead', { count: count('active') })}
        onRefresh={reload}
        actions={
          <Button icon={<UserPlus />} onClick={() => setAssigning(true)}>
            {t('company.assign.action')}
          </Button>
        }
      />

      {failed ? (
        <LoadFailed onRetry={reload} busy={refreshing} />
      ) : (
        <div className="panel">
          <div className="panel__bar">
            <FilterTabs
              label={t('company.trainees.filter')}
              value={filter}
              onChange={setFilter}
              options={(Object.keys(labels) as Filter[]).map((value) => ({ value, label: labels[value], count: count(value) }))}
            />
            <SearchField value={query} onChange={setQuery} placeholder={t('company.trainees.search')} />
          </div>
          {!loading && trainees.length > 0 && shown.length === 0 ? (
            <NoMatches
              onClear={() => {
                setQuery('');
                setFilter('all');
              }}
            />
          ) : (
            <Table
              label={t('nav.trainees')}
              columns={columns}
              data={shown}
              keyExtractor={(s) => s.studentPublicId}
              isLoading={loading}
              onRowClick={openProfile}
              empty={{ title: t('company.trainees.empty'), body: t('company.trainees.emptyBody') }}
            />
          )}
        </div>
      )}

      <AssignTraineeForm
        isOpen={assigning}
        onClose={() => setAssigning(false)}
        onAssigned={() => {
          setAssigning(false);
          reload();
        }}
      />
      <StudentProfileSheet student={profile} onClose={() => setProfile(null)} load={companyService.getStudentProfile} />
      <ConfirmModal
        isOpen={ending !== null}
        onClose={() => setEnding(null)}
        onConfirm={end}
        isLoading={busy}
        title={t('company.trainees.endTitle')}
        message={t('company.trainees.endBody', { name: isolate(ending?.studentName) })}
        confirmText={t('company.trainees.end')}
      />
    </div>
  );
};
