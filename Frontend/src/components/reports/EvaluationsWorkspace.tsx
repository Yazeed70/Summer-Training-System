import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { CollegeStudentReportDto, CompanyStudentReportDto } from '../../types/reports';
import { useLinkParam } from '../../hooks/useLinkParam';
import { useLoad } from '../../hooks/useLoad';
import { gradeOf, gradeValue } from '../../lib/status';
import { formatDate, matches } from '../../lib/format';
import {
  Avatar,
  Button,
  Column,
  FilterTabs,
  LoadFailed,
  NoMatches,
  PageHeader,
  ReportStatus,
  RowActions,
  RowTitle,
  SearchField,
  Table,
} from '../ui';
import { StudentReportAnswersViewer } from '../dynamic-form/StudentReportAnswersViewer';
import type { Evaluator } from './Grade';
import { bySubmission, Submission, toSubmission } from './submissions';

type Filter = 'all' | 'toGrade' | 'graded';

interface EvaluationsWorkspaceProps {
  evaluator: Evaluator;
  load: () => Promise<(CollegeStudentReportDto | CompanyStudentReportDto)[]>;
}

/** The reports a college or a company received, and the grades it gave. */
export const EvaluationsWorkspace: React.FC<EvaluationsWorkspaceProps> = ({ evaluator, load }) => {
  const { t } = useTranslation();
  const { data: reports, loading, failed, refreshing, reload } = useLoad(
    async () => ((await load()) ?? []).map((r) => toSubmission(r, evaluator)).sort(bySubmission),
    [] as Submission[],
  );
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<Filter>('all');
  const [opened, setOpened] = useState<Submission | null>(null);

  // Links from the overview name the report to grade.
  useLinkParam('open', !loading, (id) => setOpened(reports.find((r) => r.id === id) ?? null));

  const toGrade = reports.filter((r) => r.toGrade);
  const graded = reports.filter((r) => r.score);
  const values = graded.map((r) => gradeValue(r.score)).filter((v): v is number => v !== null);
  const average = values.length ? values.reduce((sum, v) => sum + v, 0) / values.length : null;

  const inFilter = filter === 'toGrade' ? toGrade : filter === 'graded' ? graded : reports;
  const shown = inFilter.filter((r) => matches(query, r.student, r.title, r.organisation));

  const columns: Column<Submission>[] = [
    {
      header: t('reports.student'),
      role: 'lead',
      cell: (r) => (
        <RowTitle
          mark={<Avatar name={r.student} line="student" />}
          title={r.student}
          sub={r.organisation && <bdi>{r.organisation}</bdi>}
          onOpen={() => setOpened(r)}
        />
      ),
    },
    {
      header: t('reports.one'),
      cell: (r) => (
        <div>
          <p>
            <bdi>{r.title}</bdi>
          </p>
          {r.submittedAt && <p className="text-ink-soft">{t('reports.evaluations.submitted', { date: formatDate(r.submittedAt) })}</p>}
        </div>
      ),
    },
    { header: t('common.status'), cell: (r) => <ReportStatus status={r.status} viewer={evaluator} /> },
    {
      header: t('reports.evaluations.yourGrade'),
      className: 'md:w-[26%]',
      cell: (r) => {
        const grade = gradeOf(r.score);
        return grade ? (
          <div>
            <p className="font-medium">{t(`grades.${grade}`)}</p>
            {r.comment && (
              <p className="line-clamp-2 text-ink-soft">
                <bdi>{r.comment}</bdi>
              </p>
            )}
          </div>
        ) : (
          <span className="text-ink-soft">{t('grades.none')}</span>
        );
      },
    },
    {
      header: t('common.actions'),
      role: 'actions',
      cell: (r) => (
        <RowActions>
          {r.toGrade ? (
            <Button
              size="sm"
              className="max-md:ms-3.5 md:me-2"
              aria-label={t('reports.evaluations.gradeNamed', { name: r.student })}
              onClick={() => setOpened(r)}
            >
              {t('reports.evaluations.grade')}
            </Button>
          ) : (
            <Button size="sm" variant="quiet" onClick={() => setOpened(r)}>
              {t(r.score ? 'reports.evaluations.change' : 'reports.answers.view')}
            </Button>
          )}
        </RowActions>
      ),
    },
  ];

  const empty =
    filter === 'all'
      ? {
          title: t('reports.evaluations.empty'),
          body: t(evaluator === 'college' ? 'reports.evaluations.emptyBodyCollege' : 'reports.evaluations.emptyBodyCompany'),
        }
      : { title: t(`reports.evaluations.${filter}Empty`), body: t(`reports.evaluations.${filter}EmptyBody`) };

  return (
    <div className="space-y-6">
      <PageHeader
        title={t('nav.reports')}
        lead={
          loading || failed
            ? undefined
            : [
                t('reports.evaluations.lead', { count: toGrade.length }),
                average !== null && t('reports.evaluations.average', { value: average.toFixed(1).replace('.0', '') }),
              ]
                .filter(Boolean)
                .join(' ')
        }
        onRefresh={reload}
      />

      {failed ? (
        <LoadFailed onRetry={reload} busy={refreshing} />
      ) : (
        <div className="panel">
          <div className="panel__bar">
            <FilterTabs
              label={t('reports.filter')}
              value={filter}
              onChange={setFilter}
              options={[
                { value: 'all', label: t('common.all'), count: reports.length },
                { value: 'toGrade', label: t('reports.evaluations.toGrade'), count: toGrade.length },
                { value: 'graded', label: t('reports.evaluations.graded'), count: graded.length },
              ]}
            />
            <SearchField value={query} onChange={setQuery} placeholder={t('reports.evaluations.search')} />
          </div>
          {!loading && inFilter.length > 0 && shown.length === 0 ? (
            <NoMatches onClear={() => setQuery('')} />
          ) : (
            <Table label={t('nav.reports')} columns={columns} data={shown} keyExtractor={(r) => r.id} isLoading={loading} onRowClick={setOpened} empty={empty} />
          )}
        </div>
      )}

      <StudentReportAnswersViewer
        studentReportPublicId={opened?.id ?? null}
        title={opened?.title}
        onClose={() => setOpened(null)}
        evaluator={evaluator}
        onEvaluated={() => {
          setOpened(null);
          reload();
        }}
      />
    </div>
  );
};
