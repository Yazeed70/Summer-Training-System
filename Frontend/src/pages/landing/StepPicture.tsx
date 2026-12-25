import React from 'react';
import { useTranslation } from 'react-i18next';
import { Calendar, ChevronDown, FileText, Paperclip } from 'lucide-react';
import { cn } from '../../lib/cn';
import { formatDate } from '../../lib/format';
import { Avatar, buttonClass, ReportStatus, RequestStatus, StatusMark } from '../../components/ui';
import { Evaluation } from '../../components/reports/Grade';
import { enEvaluationScore, enReportStatus, enRequestStatus } from '../../types/enums';
import { nextSummer, type Step } from './sample';

/** A field as it looks once it is filled in. */
const Filled: React.FC<{ label: string; icon?: React.ReactNode; children: React.ReactNode; dashed?: boolean }> = ({ label, icon, children, dashed }) => (
  <div className="min-w-0">
    <p className="mb-1 text-xs font-medium">{label}</p>
    <p
      className={cn(
        'flex h-9 items-center gap-2 rounded-[10px] border px-2.5 text-sm [&_svg]:size-4 [&_svg]:shrink-0 [&_svg]:text-ink-soft',
        dashed ? 'border-dashed border-field bg-haze' : 'border-field/70',
      )}
    >
      {dashed && icon}
      <span className="min-w-0 flex-1 truncate">{children}</span>
      {!dashed && icon}
    </p>
  </div>
);

const Fake: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className }) => (
  <span className={buttonClass('primary', 'sm', className)}>{children}</span>
);

const Row: React.FC<{ title: string; sub: string; children: React.ReactNode }> = ({ title, sub, children }) => (
  <div className="flex items-center justify-between gap-3 border-b border-rule py-2.5 last:border-0">
    <span className="min-w-0">
      <span className="block truncate text-sm font-medium">{title}</span>
      <span className="block truncate text-xs text-ink-soft">{sub}</span>
    </span>
    <span className="shrink-0">{children}</span>
  </div>
);

const AccountPicture: React.FC = () => {
  const { t } = useTranslation();
  return (
    <div className="grid gap-3">
      <Filled label={t('auth.fullName')}>{t('landing.sample.student')}</Filled>
      <Filled label={t('auth.username')}>
        <bdi dir="ltr">{t('landing.sample.username')}</bdi>
      </Filled>
      <Filled label={t('auth.password')}>
        <span className="tracking-widest">••••••••</span>
      </Filled>
      <Fake className="mt-1">{t('auth.createAccount')}</Fake>
    </div>
  );
};

const CollegePicture: React.FC = () => {
  const { t } = useTranslation();
  return (
    <div className="grid gap-3">
      <Filled label={t('roleRequest.college')} icon={<ChevronDown />}>
        {t('landing.sample.college')}
      </Filled>
      <Filled label={t('roleRequest.form.studentProof')} icon={<Paperclip />} dashed>
        <bdi dir="ltr">student-card.pdf</bdi>
      </Filled>
      <div className="mt-1 flex items-center justify-between gap-2 border-t border-rule pt-3.5">
        <span className="text-sm font-medium whitespace-nowrap">{t('landing.sample.role')}</span>
        <RequestStatus status={enRequestStatus.Pending} />
      </div>
    </div>
  );
};

const RequestPicture: React.FC = () => {
  const { t } = useTranslation();
  const dates = nextSummer();
  return (
    <div className="grid gap-3">
      <Filled label={t('student.form.company')} icon={<ChevronDown />}>
        {t('landing.sample.company')}
      </Filled>
      <div className="grid grid-cols-2 gap-2.5">
        <Filled label={t('student.form.start')} icon={<Calendar className="@max-[17rem]:hidden" />}>
          {formatDate(dates.start)}
        </Filled>
        <Filled label={t('student.form.end')} icon={<Calendar className="@max-[17rem]:hidden" />}>
          {formatDate(dates.end)}
        </Filled>
      </div>
      <Filled label={t('student.form.letter')} icon={<Paperclip />} dashed>
        <bdi dir="ltr">acceptance-letter.pdf</bdi>
      </Filled>
    </div>
  );
};

const ApprovalPicture: React.FC = () => {
  const { t } = useTranslation();
  return (
    <>
      <div className="flex items-center gap-2.5">
        <Avatar place name={t('landing.sample.company')} className="size-9 text-sm" />
        <span className="min-w-0 flex-1">
          <span className="block truncate font-bold">{t('landing.sample.company')}</span>
          <span className="block truncate text-xs text-ink-soft">{t('student.requests.one')}</span>
        </span>
        <RequestStatus status={enRequestStatus.Approved} />
      </div>
      <div className="mt-4 rounded-xl bg-haze-deep/70 px-3.5 py-3 text-sm">
        <p className="font-medium">{t('student.requests.note')}</p>
        <p className="mt-0.5 text-ink-soft">{t('landing.sample.note')}</p>
      </div>
      <p className="mt-4 flex items-center gap-2 text-sm text-ink-soft">
        <FileText className="size-4" />
        {t('student.requests.viewLetter')}
      </p>
    </>
  );
};

const ReportsPicture: React.FC = () => {
  const { t } = useTranslation();
  return (
    <div className="-my-2.5">
      <Row title={t('landing.sample.weekLog', { week: 3 })} sub={t('reports.due.in', { count: 2 })}>
        <Fake>{t('reports.form.fill')}</Fake>
      </Row>
      <Row title={t('landing.sample.weekLog', { week: 2 })} sub={t('reports.submitted')}>
        <ReportStatus status={enReportStatus.PendingCompanyReview} />
      </Row>
      <Row title={t('landing.sample.weekLog', { week: 1 })} sub={t('reports.submitted')}>
        <StatusMark kind="done">{t('status.report.completed')}</StatusMark>
      </Row>
    </div>
  );
};

const GradesPicture: React.FC = () => {
  const { t } = useTranslation();
  return (
    <div className="-mx-1 grid gap-2.5">
      <Evaluation by="company" score={enEvaluationScore.Excellent} comment={t('landing.sample.comment')} />
      <Evaluation by="college" score={enEvaluationScore.VeryGood} comment={t('landing.sample.commentCollege')} />
    </div>
  );
};

const pictures: Record<Step, React.FC> = {
  account: AccountPicture,
  college: CollegePicture,
  request: RequestPicture,
  approval: ApprovalPicture,
  reports: ReportsPicture,
  grades: GradesPicture,
};

/** A piece of the portal with sample data in it. It cannot be used, and screen readers skip it. */
export const StepPicture: React.FC<{ step: Step }> = ({ step }) => {
  const Content = pictures[step];
  return (
    <div className="journey__picture" aria-hidden inert>
      <div className="journey__screen">
        <Content />
      </div>
    </div>
  );
};
