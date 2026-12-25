import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Plus, UserPlus } from 'lucide-react';
import { companyService } from '../../api/companyService';
import { reportsService } from '../../api/reportsService';
import { CompanyDetailsDto, CompanyStudentsListDto } from '../../types/dashboard';
import { useLoad } from '../../hooks/useLoad';
import { formatDate, isolate, matches } from '../../lib/format';
import {
  Aside,
  Avatar,
  buttonClass,
  Column,
  DetailList,
  Figures,
  LoadFailed,
  NoMatches,
  Notice,
  PageHeader,
  Queue,
  RowTitle,
  SearchField,
  Section,
  Sign,
  Skeleton,
  StatusMark,
  Table,
  TrainingStatus,
} from '../../components/ui';
import { StudentProfileSheet, StudentRef } from '../../components/people/StudentProfileSheet';
import { bySubmission, Submission, toSubmission } from '../../components/reports/submissions';

const PREVIEW = 5;
const REPORTS = '/company/evaluations';

interface CompanyOverview {
  profile: CompanyDetailsDto | null;
  trainees: CompanyStudentsListDto[];
  templates: number;
  reports: Submission[];
}

export const CompanyDashboardPage: React.FC = () => {
  const { t } = useTranslation();
  const { data, loading, failed, refreshing, reload } = useLoad<CompanyOverview>(
    async () => {
      const [profile, trainees, templates, reports] = await Promise.all([
        companyService.getCompanyProfile().catch(() => null),
        companyService.getCompanyStudents().catch(() => null),
        reportsService.getCompanyTemplates().catch(() => null),
        reportsService.getCompanyReports().catch(() => null),
      ]);
      if (!profile && !trainees && !templates && !reports) throw new Error('No company data');
      return {
        profile,
        trainees: trainees ?? [],
        templates: templates?.length ?? 0,
        reports: (reports ?? []).map((r) => toSubmission(r, 'company')).sort(bySubmission),
      };
    },
    { profile: null, trainees: [], templates: 0, reports: [] },
  );
  const { profile, trainees, templates, reports } = data;
  const [query, setQuery] = useState('');
  const [student, setStudent] = useState<StudentRef | null>(null);

  const toGrade = reports.filter((r) => r.toGrade);
  const found = trainees.filter((s) => matches(query, s.studentName, s.collegeName, s.major));
  const openProfile = (s: CompanyStudentsListDto) => setStudent({ id: s.studentPublicId, name: s.studentName });

  const columns: Column<CompanyStudentsListDto>[] = [
    {
      header: t('company.trainees.trainee'),
      role: 'lead',
      cell: (s) => <RowTitle mark={<Avatar name={s.studentName} line="student" />} title={s.studentName} onOpen={() => openProfile(s)} />,
    },
    { header: t('company.trainees.college'), cell: (s) => <bdi>{s.collegeName || t('common.notGiven')}</bdi> },
    { header: t('company.trainees.major'), cell: (s) => <bdi>{s.major || t('common.notGiven')}</bdi> },
    { header: t('company.trainees.training'), cell: (s) => <TrainingStatus status={s.trainingStatus} /> },
  ];

  if (failed) {
    return (
      <div className="space-y-6">
        <PageHeader title={t('nav.overview')} />
        <LoadFailed onRetry={reload} busy={refreshing} />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Sign>
        <PageHeader
          title={loading ? t('nav.overview') : profile?.name || t('nav.overview')}
          tabTitle={t('nav.overview')}
          lead={loading ? undefined : t('reports.evaluations.lead', { count: toGrade.length })}
          onRefresh={reload}
          actions={
            <>
              <Link to="/company/templates?new=1" className={buttonClass('outline')}>
                <Plus className="size-[1.125em]" aria-hidden />
                {t('college.home.newTemplate')}
              </Link>
              <Link to="/company/trainees?new=1" className={buttonClass()}>
                <UserPlus className="size-[1.125em]" aria-hidden />
                {t('company.assign.action')}
              </Link>
            </>
          }
        />
        <Figures
          board
          loading={loading}
          items={[
            { label: t('nav.trainees'), value: trainees.length, to: '/company/trainees' },
            { label: t('nav.templates'), value: templates, to: '/company/templates' },
            { label: t('company.home.reports'), value: reports.length, to: REPORTS },
          ]}
        />
      </Sign>

      {profile && !profile.isApproved && (
        <Notice tone="company" title={t('organisation.company.pending')}>
          {t('organisation.company.pendingBody')}
        </Notice>
      )}

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <Queue
          title={t('company.home.toGrade')}
          line="company"
          loading={loading}
          action={t('company.home.grade')}
          to={REPORTS}
          empty={t('company.home.toGradeEmpty')}
          items={toGrade.map((r) => ({
            key: r.id,
            title: r.student,
            sub: r.submittedAt ? t('company.home.toGradeSub', { report: isolate(r.title), date: formatDate(r.submittedAt) }) : r.title,
            to: `${REPORTS}?open=${r.id}`,
          }))}
        />

        <Aside title={t('nav.companyProfile')}>
          {loading ? (
            <div className="space-y-4" aria-busy="true">
              <Skeleton className="h-5 w-2/3" />
              <Skeleton className="h-5 w-1/2" />
              <Skeleton className="h-5 w-3/5" />
            </div>
          ) : (
            <DetailList
              stacked
              items={[
                { label: t('organisation.address'), value: <bdi>{profile?.address || t('common.notGiven')}</bdi> },
                { label: t('organisation.email'), value: <bdi className="break-all">{profile?.contactEmail || t('common.notGiven')}</bdi> },
                Boolean(profile) && {
                  label: t('organisation.company.status'),
                  value: (
                    <StatusMark kind={profile?.isApproved ? 'done' : 'wait'}>
                      {t(profile?.isApproved ? 'organisation.company.accredited' : 'organisation.company.pending')}
                    </StatusMark>
                  ),
                },
              ]}
            />
          )}
          <Link to="/company/profile" className={buttonClass('outline', 'sm', 'mt-6')}>
            {t('company.home.edit')}
          </Link>
        </Aside>
      </div>

      <Section
        flush
        title={t('organisation.company.trainees')}
        actions={trainees.length > 0 && <SearchField value={query} onChange={setQuery} placeholder={t('company.trainees.search')} />}
      >
        {!loading && trainees.length > 0 && found.length === 0 ? (
          <NoMatches onClear={() => setQuery('')} />
        ) : (
          <>
            <Table
              label={t('organisation.company.trainees')}
              columns={columns}
              data={found.slice(0, PREVIEW)}
              keyExtractor={(s) => s.studentPublicId}
              isLoading={loading}
              onRowClick={openProfile}
              empty={{ title: t('company.trainees.empty'), body: t('company.trainees.emptyBody') }}
            />
            {trainees.length > PREVIEW && (
              <Link
                to="/company/trainees"
                className="inline-block px-(--pad) py-4 text-sm font-medium underline decoration-field underline-offset-4 hover:decoration-ink"
              >
                {t('common.seeAll', { count: trainees.length })}
              </Link>
            )}
          </>
        )}
      </Section>

      <StudentProfileSheet student={student} onClose={() => setStudent(null)} load={companyService.getStudentProfile} />
    </div>
  );
};
