import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { UserPlus } from 'lucide-react';
import { toast } from 'sonner';
import { collegeService } from '../../api/collegeService';
import { CollegeStudentsListDto } from '../../types/dashboard';
import { useLoad } from '../../hooks/useLoad';
import { trainingState } from '../../lib/status';
import { isAccountId, isolate, matches } from '../../lib/format';
import {
  Avatar,
  Button,
  Column,
  ConfirmModal,
  Dialog,
  FilterTabs,
  Input,
  LoadFailed,
  NoMatches,
  PageHeader,
  RowActions,
  RowTitle,
  SearchField,
  Table,
  TextButton,
  TrainingStatus,
} from '../../components/ui';
import { StudentProfileSheet, StudentRef } from '../../components/people/StudentProfileSheet';
import { CompanyDialog, CompanyInfo } from '../../components/people/CompanyDialog';

type Student = CollegeStudentsListDto;
type Filter = 'all' | 'active' | 'completed' | 'none';

const groupOf = (student: Student): Filter => {
  const state = trainingState(student.activeTraining?.trainingStatus);
  return state === 'active' || state === 'completed' ? state : 'none';
};

const AddStudentDialog: React.FC<{ isOpen: boolean; onClose: () => void; onAdded: () => void }> = ({ isOpen, onClose, onAdded }) => {
  const { t } = useTranslation();
  const [id, setId] = useState('');
  const [error, setError] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setId('');
    setError(false);
  }, [isOpen]);

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!isAccountId(id)) {
      setError(true);
      e.currentTarget.querySelector('input')?.focus();
      return;
    }
    try {
      setBusy(true);
      await collegeService.linkStudent(id.trim());
      toast.success(t('college.students.added'));
      onAdded();
    } catch (err) {
      console.error('Failed to add student:', err);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Dialog
      isOpen={isOpen}
      onClose={onClose}
      title={t('college.students.addTitle')}
      subtitle={t('college.students.addLead')}
      footer={
        <>
          <Button variant="quiet" onClick={onClose} disabled={busy}>
            {t('common.cancel')}
          </Button>
          <Button type="submit" form="add-student-form" isLoading={busy}>
            {t('college.students.add')}
          </Button>
        </>
      }
    >
      <form id="add-student-form" onSubmit={submit} noValidate>
        <Input
          data-autofocus
          label={t('college.students.accountId')}
          hint={t('college.students.accountIdHint')}
          error={error ? t('college.students.errId') : undefined}
          dir="ltr"
          spellCheck={false}
          autoComplete="off"
          value={id}
          onChange={(e) => {
            setId(e.target.value);
            setError(false);
          }}
        />
      </form>
    </Dialog>
  );
};

export const CollegeStudentsPage: React.FC = () => {
  const { t } = useTranslation();
  const { data: students, loading, failed, refreshing, reload } = useLoad(
    async () => (await collegeService.getCollegeStudents()) ?? [],
    [] as Student[],
  );
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<Filter>('all');
  const [adding, setAdding] = useState(false);
  const [profile, setProfile] = useState<StudentRef | null>(null);
  const [company, setCompany] = useState<CompanyInfo | null>(null);
  const [removing, setRemoving] = useState<Student | null>(null);
  const [busy, setBusy] = useState(false);

  const count = (group: Filter) => (group === 'all' ? students.length : students.filter((s) => groupOf(s) === group).length);
  const shown = students.filter(
    (s) => (filter === 'all' || groupOf(s) === filter) && matches(query, s.studentName, s.activeTraining?.companyName, s.publicId),
  );

  const openProfile = (s: Student) => setProfile({ id: s.publicId, name: s.studentName });

  const openCompany = (name: string) =>
    setCompany({
      name,
      students: students
        .filter((s) => s.activeTraining?.companyName === name)
        .map((s) => ({ key: s.publicId, name: s.studentName, status: <TrainingStatus status={s.activeTraining?.trainingStatus} /> })),
    });

  const remove = async () => {
    if (!removing) return;
    try {
      setBusy(true);
      await collegeService.unlinkStudent(removing.publicId);
      toast.success(t('college.students.removed'));
      setRemoving(null);
      reload();
    } catch (err) {
      console.error('Failed to remove student:', err);
    } finally {
      setBusy(false);
    }
  };

  const columns: Column<Student>[] = [
    {
      header: t('college.students.student'),
      role: 'lead',
      cell: (s) => <RowTitle mark={<Avatar name={s.studentName} line="student" />} title={s.studentName} onOpen={() => openProfile(s)} />,
    },
    {
      header: t('college.students.company'),
      cell: (s) =>
        s.activeTraining?.companyName ? (
          <TextButton
            onClick={(e) => {
              e.stopPropagation();
              openCompany(s.activeTraining!.companyName);
            }}
          >
            <bdi>{s.activeTraining.companyName}</bdi>
          </TextButton>
        ) : (
          <span className="text-ink-soft">{t('common.none')}</span>
        ),
    },
    { header: t('college.students.training'), cell: (s) => <TrainingStatus status={s.activeTraining?.trainingStatus} /> },
    {
      header: t('college.students.reports'),
      cell: (s) => <span className="relative top-px font-display text-base font-medium">{s.completedReports ?? 0}</span>,
    },
    {
      header: t('common.actions'),
      role: 'actions',
      cell: (s) => (
        <RowActions>
          <Button variant="quiet" size="sm" onClick={() => openProfile(s)}>
            {t('college.students.profile')}
          </Button>
          <Button
            variant="dangerQuiet"
            size="sm"
            aria-label={t('college.students.removeNamed', { name: s.studentName })}
            onClick={() => setRemoving(s)}
          >
            {t('college.students.remove')}
          </Button>
        </RowActions>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title={t('nav.students')}
        lead={loading || failed || students.length === 0 ? undefined : t('college.students.lead', { count: count('active') })}
        onRefresh={reload}
        actions={
          <Button icon={<UserPlus />} onClick={() => setAdding(true)}>
            {t('college.students.add')}
          </Button>
        }
      />

      {failed ? (
        <LoadFailed onRetry={reload} busy={refreshing} />
      ) : (
        <div className="panel">
          <div className="panel__bar">
            <FilterTabs
              label={t('college.students.filter')}
              value={filter}
              onChange={setFilter}
              options={(['all', 'active', 'completed', 'none'] as Filter[]).map((value) => ({
                value,
                label: value === 'all' ? t('common.all') : t(`status.training.${value}`),
                count: count(value),
              }))}
            />
            <SearchField value={query} onChange={setQuery} placeholder={t('college.students.search')} />
          </div>
          {!loading && students.length > 0 && shown.length === 0 ? (
            <NoMatches
              onClear={() => {
                setQuery('');
                setFilter('all');
              }}
            />
          ) : (
            <Table
              label={t('nav.students')}
              columns={columns}
              data={shown}
              keyExtractor={(s) => s.publicId}
              isLoading={loading}
              onRowClick={openProfile}
              empty={{ title: t('college.students.empty'), body: t('college.students.emptyBody') }}
            />
          )}
        </div>
      )}

      <AddStudentDialog
        isOpen={adding}
        onClose={() => setAdding(false)}
        onAdded={() => {
          setAdding(false);
          reload();
        }}
      />
      <StudentProfileSheet student={profile} onClose={() => setProfile(null)} load={collegeService.getStudentProfile} />
      <CompanyDialog company={company} onClose={() => setCompany(null)} />
      <ConfirmModal
        isOpen={removing !== null}
        onClose={() => setRemoving(null)}
        onConfirm={remove}
        isLoading={busy}
        title={t('college.students.removeTitle')}
        message={t('college.students.removeBody', { name: isolate(removing?.studentName) })}
        confirmText={t('college.students.remove')}
      />
    </div>
  );
};
