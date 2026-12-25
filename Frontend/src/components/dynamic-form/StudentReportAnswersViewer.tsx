import React, { useEffect, useId, useRef, useState } from 'react';
import { Download, Paperclip, Trash2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { reportsService } from '../../api/reportsService';
import { ReportAnswerDetailDto, StudentReportDetailsDto } from '../../types/reports';
import { gradeOf, gradeValue, reportState } from '../../lib/status';
import { fileNameOf, formatDate } from '../../lib/format';
import { saveBlob } from '../../lib/download';
import {
  Button,
  ConfirmModal,
  DetailList,
  EmptyState,
  FileViewerModal,
  IconButton,
  Mark,
  ReportStatus,
  Sheet,
  Skeleton,
  SkeletonRows,
  Textarea,
} from '../ui';
import { Evaluation, Evaluator, gradeFromNumber, Scale, useGradeWords } from '../reports/Grade';

interface StudentReportAnswersViewerProps {
  /** The report to show. The panel is closed while this is null. */
  studentReportPublicId: string | null;
  /** Shown while the report loads. */
  title?: string;
  onClose: () => void;
  showDeleteButton?: boolean;
  onDeleteSubmission?: () => void;
  /** Adds the grading form for this party when it is their turn, or to change a grade they gave. */
  evaluator?: Evaluator;
  onEvaluated?: () => void;
}

type AnswerKind = 'text' | 'choice' | 'rating' | 'boolean' | 'date' | 'file';

/** Older responses sent the question type as a number. */
const kinds: Record<string, AnswerKind> = {
  text: 'text',
  '1': 'text',
  multiplechoice: 'choice',
  '2': 'choice',
  checkbox: 'choice',
  '3': 'choice',
  dropdown: 'choice',
  '4': 'choice',
  ratingscale: 'rating',
  '5': 'rating',
  date: 'date',
  '6': 'date',
  time: 'text',
  '7': 'text',
  fileupload: 'file',
  '8': 'file',
  boolean: 'boolean',
  '9': 'boolean',
};

const Answer: React.FC<{ answer: ReportAnswerDetailDto; onOpenFile: (path: string) => void }> = ({ answer, onOpenFile }) => {
  const { t } = useTranslation();
  const [downloading, setDownloading] = useState(false);
  const value = answer.answerValue || '';
  const attachment = answer.attachmentPath || '';
  const kind = attachment ? 'file' : (kinds[String(answer.questionType).toLowerCase()] ?? 'text');

  if (!value && !attachment) return <p className="text-ink-soft">{t('reports.answers.none')}</p>;

  if (kind === 'file') {
    const path = attachment || value;
    const name = fileNameOf(path) || t('reports.answers.attachment');
    const download = async () => {
      try {
        setDownloading(true);
        saveBlob(await reportsService.downloadAttachmentBlob(path), name);
      } catch (err) {
        console.error('Failed to download attachment:', err);
        toast.error(t('reports.answers.downloadFailed'));
      } finally {
        setDownloading(false);
      }
    };
    return (
      <div className="flex items-center gap-2 rounded-[10px] bg-haze py-1.5 ps-3.5 pe-1.5">
        <Paperclip className="size-5 shrink-0 text-ink-soft" aria-hidden />
        <bdi className="min-w-0 flex-1 truncate font-medium">{name}</bdi>
        <Button variant="quiet" size="sm" onClick={() => onOpenFile(path)}>
          {t('common.view')}
        </Button>
        <IconButton label={t('viewer.download')} onClick={download} disabled={downloading}>
          <Download />
        </IconButton>
      </div>
    );
  }

  if (kind === 'rating') {
    const n = Number(value);
    const grade = gradeOf(value);
    return (
      <p className="flex items-center gap-3">
        <span className="flex gap-1" aria-hidden>
          {[1, 2, 3, 4, 5].map((i) => (
            <Mark key={i} kind={i <= n ? 'now' : 'off'} line="student" />
          ))}
        </span>
        <span className="font-medium">{t('reports.answers.rating', { value: n, word: grade ? t(`grades.${grade}`) : '' })}</span>
      </p>
    );
  }

  if (kind === 'boolean') {
    const yes = ['yes', 'true'].includes(value.toLowerCase());
    return <p className="font-medium">{t(yes ? 'reports.form.Yes' : 'reports.form.No')}</p>;
  }
  if (kind === 'date') return <p className="font-medium">{formatDate(value, value)}</p>;
  if (kind === 'choice') {
    return (
      <p className="font-medium">
        <bdi>{value}</bdi>
      </p>
    );
  }
  return (
    <p dir="auto" className="max-w-[70ch] whitespace-pre-line">
      {value}
    </p>
  );
};

const GradingForm: React.FC<{ id: string; report: StudentReportDetailsDto; by: Evaluator; onBusy: (busy: boolean) => void; onDone: () => void }> = ({
  id,
  report,
  by,
  onBusy,
  onDone,
}) => {
  const { t } = useTranslation();
  const words = useGradeWords();
  const labelId = useId();
  const [score, setScore] = useState(gradeValue(by === 'company' ? report.companyScore : report.collegeScore));
  const [comment, setComment] = useState((by === 'company' ? report.companyFeedback : report.collegeFeedback) ?? '');
  const [missing, setMissing] = useState(false);
  const gradedAt = by === 'company' ? report.companyEvaluatedAt : report.collegeEvaluatedAt;

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!score) {
      setMissing(true);
      e.currentTarget.querySelector('input')?.focus();
      return;
    }
    const comments = comment.trim() || undefined;
    try {
      onBusy(true);
      await reportsService.evaluateReport({
        studentReportPublicId: report.studentReportPublicId,
        score: gradeFromNumber(score),
        comments,
        feedback: comments,
      });
      toast.success(t('reports.grading.saved'));
      onDone();
    } catch (err) {
      console.error('Failed to submit evaluation:', err);
    } finally {
      onBusy(false);
    }
  };

  return (
    <form id={id} onSubmit={submit} noValidate className="rounded-[18px] bg-haze p-5">
      <h3 id={labelId} className="font-display text-lg font-semibold">
        {t('reports.grading.title')}
      </h3>
      {gradedAt && <p className="text-sm text-ink-soft">{t('reports.grading.gradedOn', { date: formatDate(gradedAt) })}</p>}
      <div className="mt-4">
        <Scale
          value={score}
          onChange={(n) => {
            setScore(n);
            setMissing(false);
          }}
          words={words}
          line={by}
          labelledBy={labelId}
          invalid={missing}
          describedBy={missing ? `${labelId}-note` : undefined}
        />
      </div>
      {missing && (
        <p id={`${labelId}-note`} role="alert" className="mt-3 text-sm font-medium text-stop-ink">
          {t('reports.grading.choose')}
        </p>
      )}
      <div className="mt-6">
        <Textarea
          label={t('reports.grading.comment')}
          hint={by === 'company' ? t('reports.grading.commentHintCompany') : t('reports.grading.commentHintCollege')}
          optional
          rows={4}
          dir="auto"
          value={comment}
          onChange={(e) => setComment(e.target.value)}
        />
      </div>
    </form>
  );
};

/** A submitted report: who sent it, the grades so far, every answer, and the grading form when it applies. */
export const StudentReportAnswersViewer: React.FC<StudentReportAnswersViewerProps> = ({
  studentReportPublicId: id,
  title,
  onClose,
  showDeleteButton = false,
  onDeleteSubmission,
  evaluator,
  onEvaluated,
}) => {
  const { t } = useTranslation();
  const formId = useId();
  const [report, setReport] = useState<StudentReportDetailsDto | null>(null);
  const [failed, setFailed] = useState(false);
  const [file, setFile] = useState<string | null>(null);
  const [confirming, setConfirming] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [grading, setGrading] = useState(false);
  const latest = useRef<string | null>(null);

  useEffect(() => {
    latest.current = id;
    setReport(null);
    setFailed(false);
    if (!id) return;
    reportsService
      .getStudentReportDetails(id)
      .then((data) => latest.current === id && setReport(data))
      .catch((err) => {
        console.error('Failed to load report submission details:', err);
        if (latest.current === id) setFailed(true);
      });
  }, [id]);

  const remove = async () => {
    if (!id) return;
    try {
      setDeleting(true);
      await reportsService.deleteStudentReport(id);
      toast.success(t('reports.answers.deleted'));
      setConfirming(false);
      onDeleteSubmission?.();
    } catch (err) {
      console.error('Failed to delete report submission:', err);
      setConfirming(false);
    } finally {
      setDeleting(false);
    }
  };

  const own = report && evaluator ? (evaluator === 'company' ? report.companyScore : report.collegeScore) : null;
  const canGrade = Boolean(report && evaluator && (own || reportState(report.status) === evaluator));
  const canDelete = Boolean(showDeleteButton && report?.canDelete);
  // The grading form already shows the evaluator's own grade.
  const showCompany = Boolean(report && (report.companyScore || report.companyFeedback) && !(canGrade && evaluator === 'company'));
  const showCollege = Boolean(report && (report.collegeScore || report.collegeFeedback) && !(canGrade && evaluator === 'college'));

  const main = report && (
    <div className="min-w-0 space-y-8">
      <DetailList
        items={[
          Boolean(report.studentName) && { label: t('reports.student'), value: <bdi>{report.studentName}</bdi> },
          Boolean(report.submissionDate) && { label: t('reports.submitted'), value: formatDate(report.submissionDate) },
          Boolean(report.companyName) && { label: t('reports.company'), value: <bdi>{report.companyName}</bdi> },
          Boolean(report.collegeName) && { label: t('reports.college'), value: <bdi>{report.collegeName}</bdi> },
        ]}
      />
      {(showCompany || showCollege) && (
        <div className="grid gap-3">
          {showCompany && (
            <Evaluation
              by="company"
              score={report.companyScore}
              comment={report.companyFeedback}
              evaluator={report.companyEvaluatorName}
              date={formatDate(report.companyEvaluatedAt)}
            />
          )}
          {showCollege && (
            <Evaluation
              by="college"
              score={report.collegeScore}
              comment={report.collegeFeedback}
              evaluator={report.collegeEvaluatorName}
              date={formatDate(report.collegeEvaluatedAt)}
            />
          )}
        </div>
      )}
      <section>
        <h3 className="font-display text-lg font-semibold">{t('reports.answers.title')}</h3>
        <ol className="mt-1 divide-y divide-rule">
          {(report.answers ?? []).map((answer, index) => (
            <li key={answer.questionId || index} className="flex gap-3 py-5">
              <span className="relative top-px font-display font-semibold text-ink-soft">{index + 1}</span>
              <div className="min-w-0 flex-1 space-y-1.5">
                <p className="text-sm text-ink-soft">
                  <bdi>{answer.questionText || t('reports.answers.question', { n: index + 1 })}</bdi>
                </p>
                <Answer answer={answer} onOpenFile={setFile} />
              </div>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );

  return (
    <>
      <Sheet
        isOpen={id !== null}
        onClose={onClose}
        size={canGrade ? 'xl' : 'lg'}
        title={<bdi>{report?.templateTitle || title || t('reports.one')}</bdi>}
        subtitle={report ? <ReportStatus status={report.status} viewer={evaluator} /> : undefined}
        footer={
          canGrade ? (
            <>
              <Button variant="quiet" onClick={onClose}>
                {t('common.cancel')}
              </Button>
              <Button type="submit" form={formId} isLoading={grading}>
                {own ? t('reports.grading.update') : t('reports.grading.submit')}
              </Button>
            </>
          ) : (
            canDelete && (
              <Button variant="dangerQuiet" icon={<Trash2 />} onClick={() => setConfirming(true)}>
                {t('reports.answers.delete')}
              </Button>
            )
          )
        }
      >
        {failed ? (
          <EmptyState title={t('reports.answers.failed')} body={t('reports.answers.failedBody')} />
        ) : !report ? (
          <div className="pt-2" aria-busy="true">
            <Skeleton className="h-5 w-2/3" />
            <SkeletonRows rows={5} className="mt-6" />
          </div>
        ) : canGrade && evaluator ? (
          <div className="grid items-start gap-8 pt-2 lg:grid-cols-[minmax(0,1fr)_22rem]">
            {main}
            <div className="lg:sticky lg:top-2">
              <GradingForm
                key={report.studentReportPublicId}
                id={formId}
                report={report}
                by={evaluator}
                onBusy={setGrading}
                onDone={() => onEvaluated?.()}
              />
            </div>
          </div>
        ) : (
          <div className="pt-2">
            {report.templateDescription && <p className="mb-7 max-w-[70ch] text-ink-soft">{report.templateDescription}</p>}
            {main}
          </div>
        )}
      </Sheet>

      <FileViewerModal
        isOpen={file !== null}
        onClose={() => setFile(null)}
        title={t('reports.answers.attachment')}
        fileName={fileNameOf(file)}
        fetchBlob={() => reportsService.downloadAttachmentBlob(file ?? '')}
      />

      <ConfirmModal
        isOpen={confirming}
        onClose={() => setConfirming(false)}
        onConfirm={remove}
        isLoading={deleting}
        title={t('reports.answers.confirmTitle')}
        message={t('reports.answers.confirmBody')}
        confirmText={t('reports.answers.delete')}
      />
    </>
  );
};
