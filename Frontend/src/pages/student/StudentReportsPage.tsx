import React, { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { reportsService } from '../../api/reportsService';
import { StudentAnswerDto, StudentReportSummaryDto, TemplateDetailsDto } from '../../types/reports';
import { useLoad } from '../../hooks/useLoad';
import { reportState } from '../../lib/status';
import { daysUntil, formatDate, matches } from '../../lib/format';
import {
  Button,
  Column,
  Dialog,
  FilterTabs,
  LoadFailed,
  NoMatches,
  PageHeader,
  ReportStatus,
  RowActions,
  RowTitle,
  SearchField,
  Sheet,
  Table,
} from '../../components/ui';
import { DynamicReportFormRunner } from '../../components/dynamic-form/DynamicReportFormRunner';
import { StudentReportAnswersViewer } from '../../components/dynamic-form/StudentReportAnswersViewer';
import { Evaluation, PartyGrade } from '../../components/reports/Grade';
import { cn } from '../../lib/cn';

type Filter = 'all' | 'draft' | 'review' | 'completed';

const groupOf = (report: StudentReportSummaryDto): Filter => {
  const state = reportState(report.status);
  if (state === 'company' || state === 'college') return 'review';
  return state === 'completed' ? 'completed' : 'draft';
};

const hasFeedback = (r: StudentReportSummaryDto) => Boolean(r.companyScore || r.collegeScore || r.companyFeedback || r.collegeFeedback);

const Due: React.FC<{ report: StudentReportSummaryDto }> = ({ report }) => {
  const { t } = useTranslation();
  if (groupOf(report) !== 'draft' && report.submittedAt) {
    return (
      <div>
        <p>{t('reports.submitted')}</p>
        <p className="text-ink-soft">{formatDate(report.submittedAt)}</p>
      </div>
    );
  }
  const days = daysUntil(report.dueDate);
  if (days === null) return <span className="text-ink-soft">{t('reports.due.none')}</span>;
  return (
    <div>
      <p className={cn(days < 0 ? 'font-medium text-stop-ink' : days <= 3 && 'font-medium')}>
        {days < 0 ? t('reports.due.overdue') : t('reports.due.in', { count: days })}
      </p>
      <p className="text-ink-soft">{formatDate(report.dueDate)}</p>
    </div>
  );
};

export const StudentReportsPage: React.FC = () => {
  const { t } = useTranslation();
  const { data: reports, loading, failed, refreshing, reload } = useLoad(async () => (await reportsService.getMyReports()) ?? [], [] as StudentReportSummaryDto[]);
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<Filter>('all');

  const [template, setTemplate] = useState<TemplateDetailsDto | null>(null);
  const [opening, setOpening] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [viewing, setViewing] = useState<StudentReportSummaryDto | null>(null);
  const [feedbackOn, setFeedbackOn] = useState<StudentReportSummaryDto | null>(null);

  const counts = useMemo(() => {
    const by = (group: Filter) => reports.filter((r) => groupOf(r) === group).length;
    return { all: reports.length, draft: by('draft'), review: by('review'), completed: by('completed') };
  }, [reports]);

  const shown = reports.filter((r) => (filter === 'all' || groupOf(r) === filter) && matches(query, r.templateTitle, r.description));

  const next = reports
    .filter((r) => groupOf(r) === 'draft' && r.dueDate && (daysUntil(r.dueDate) ?? -1) >= 0)
    .sort((a, b) => a.dueDate!.localeCompare(b.dueDate!))[0];

  const openForm = async (report: StudentReportSummaryDto) => {
    try {
      setOpening(report.templatePublicId);
      setTemplate(await reportsService.getTemplateDetails(report.templatePublicId));
    } catch (err) {
      console.error(err);
      toast.error(t('reports.form.openFailed'));
    } finally {
      setOpening(null);
    }
  };

  const open = (report: StudentReportSummaryDto) => {
    if (groupOf(report) !== 'draft' && report.studentReportPublicId) setViewing(report);
    else openForm(report);
  };

  const submit = async (answers: StudentAnswerDto[]) => {
    if (!template) return;
    try {
      setSubmitting(true);
      await reportsService.submitReport({ templatePublicId: template.templatePublicId, answers });
      toast.success(t('reports.form.submitted'));
      setTemplate(null);
      reload();
    } catch (err) {
      console.error('Failed to submit report:', err);
    } finally {
      setSubmitting(false);
    }
  };

  const columns: Column<StudentReportSummaryDto>[] = [
    {
      header: t('reports.one'),
      role: 'lead',
      className: 'md:w-[30%]',
      cell: (r) => (
        <RowTitle
          title={r.templateTitle}
          onOpen={() => open(r)}
          sub={
            <>
              {r.description && (
                <span className="line-clamp-2">
                  <bdi>{r.description}</bdi>
                </span>
              )}
              {Boolean(r.questionsCount) && <span className="block">{t('reports.questions', { count: r.questionsCount })}</span>}
            </>
          }
        />
      ),
    },
    { header: t('reports.dueColumn'), cell: (r) => <Due report={r} /> },
    { header: t('common.status'), cell: (r) => <ReportStatus status={r.status} /> },
    {
      header: t('reports.grades'),
      cell: (r) =>
        r.companyScore || r.collegeScore ? (
          <div className="grid gap-1 max-md:justify-items-end">
            {r.companyScore && <PartyGrade by="company" score={r.companyScore} />}
            {r.collegeScore && <PartyGrade by="college" score={r.collegeScore} />}
          </div>
        ) : (
          <span className="text-ink-soft">{t('grades.none')}</span>
        ),
    },
    {
      header: t('common.actions'),
      role: 'actions',
      cell: (r) => (
        <RowActions>
          {groupOf(r) === 'draft' ? (
            <Button size="sm" onClick={() => openForm(r)} isLoading={opening === r.templatePublicId} className="max-md:ms-3.5 md:me-2">
              {t('reports.form.fill')}
            </Button>
          ) : (
            <>
              {hasFeedback(r) && (
                <Button size="sm" variant="quiet" onClick={() => setFeedbackOn(r)}>
                  {t('reports.feedback')}
                </Button>
              )}
              <Button size="sm" variant="quiet" onClick={() => open(r)} isLoading={opening === r.templatePublicId}>
                {t('reports.answers.view')}
              </Button>
            </>
          )}
        </RowActions>
      ),
    },
  ];

  return (
    <div className="space-y-9">
      <PageHeader
        title={t('nav.reports')}
        lead={
          loading || failed
            ? undefined
            : counts.draft === 0
              ? t('reports.mine.leadNone')
              : [t('reports.mine.lead', { count: counts.draft }), next && t('reports.mine.next', { date: formatDate(next.dueDate) })].filter(Boolean).join(' ')
        }
        onRefresh={reload}
      />

      {failed ? (
        <LoadFailed onRetry={reload} busy={refreshing} />
      ) : (
        <div>
          <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
            <FilterTabs
              label={t('reports.filter')}
              value={filter}
              onChange={setFilter}
              options={[
                { value: 'all', label: t('common.all'), count: counts.all },
                { value: 'draft', label: t('status.report.draft'), count: counts.draft },
                { value: 'review', label: t('reports.inReview'), count: counts.review },
                { value: 'completed', label: t('status.report.completed'), count: counts.completed },
              ]}
            />
            <SearchField value={query} onChange={setQuery} placeholder={t('reports.search')} />
          </div>
          {!loading && reports.length > 0 && shown.length === 0 ? (
            <NoMatches
              onClear={() => {
                setQuery('');
                setFilter('all');
              }}
            />
          ) : (
            <Table
              label={t('nav.reports')}
              columns={columns}
              data={shown}
              keyExtractor={(r) => r.studentReportPublicId || r.templatePublicId}
              isLoading={loading}
              onRowClick={open}
              empty={{ title: t('reports.mine.empty'), body: t('reports.mine.emptyBody') }}
            />
          )}
        </div>
      )}

      <Sheet
        isOpen={template !== null}
        onClose={() => setTemplate(null)}
        size="lg"
        title={<bdi>{template?.title}</bdi>}
        subtitle={template?.description && <span dir="auto">{template.description}</span>}
        footer={
          <>
            <Button variant="quiet" onClick={() => setTemplate(null)}>
              {t('common.cancel')}
            </Button>
            <Button type="submit" form="report-form" isLoading={submitting}>
              {t('reports.form.submit')}
            </Button>
          </>
        }
      >
        {template && (
          <div className="pt-3">
            <DynamicReportFormRunner key={template.templatePublicId} id="report-form" questions={template.questions} onSubmit={submit} />
          </div>
        )}
      </Sheet>

      <StudentReportAnswersViewer
        studentReportPublicId={viewing?.studentReportPublicId ?? null}
        title={viewing?.templateTitle}
        onClose={() => setViewing(null)}
        showDeleteButton
        onDeleteSubmission={() => {
          setViewing(null);
          reload();
        }}
      />

      <Dialog
        isOpen={feedbackOn !== null}
        onClose={() => setFeedbackOn(null)}
        title={t('reports.feedbackTitle')}
        subtitle={feedbackOn && <bdi>{feedbackOn.templateTitle}</bdi>}
      >
        {feedbackOn && (
          <div className="grid gap-3 pt-1">
            <Evaluation by="company" score={feedbackOn.companyScore} comment={feedbackOn.companyFeedback} />
            <Evaluation by="college" score={feedbackOn.collegeScore} comment={feedbackOn.collegeFeedback} />
          </div>
        )}
      </Dialog>
    </div>
  );
};
