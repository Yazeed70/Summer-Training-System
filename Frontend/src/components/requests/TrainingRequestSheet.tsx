import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { FileText } from 'lucide-react';
import { MyTrainingRequestDto } from '../../types/training';
import { requestState, semesterKey } from '../../lib/status';
import { formatDate } from '../../lib/format';
import { Avatar, Button, DetailList, FileViewerModal, Notice, RequestStatus, Sheet, Skeleton, TextButton } from '../ui';

interface TrainingRequestSheetProps {
  isOpen: boolean;
  onClose: () => void;
  /** Null while it loads. */
  request: MyTrainingRequestDto | null;
  /** The student reads about their company, the college about its student. */
  heading: 'company' | 'student';
  /** Used when the request came without the name of its student. */
  studentName?: string;
  fetchLetter: (request: MyTrainingRequestDto) => Promise<Blob>;
  onOpenStudent?: () => void;
  onOpenCompany?: () => void;
  /** Buttons for whoever answers the request. */
  actions?: React.ReactNode;
}

/** Everything about one training request, with the company's acceptance letter. */
export const TrainingRequestSheet: React.FC<TrainingRequestSheetProps> = ({
  isOpen,
  onClose,
  request,
  heading,
  studentName,
  fetchLetter,
  onOpenStudent,
  onOpenCompany,
  actions,
}) => {
  const { t } = useTranslation();
  const [letterOpen, setLetterOpen] = useState(false);
  const notGiven = t('common.notGiven');
  const rejected = requestState(request?.status) === 'rejected';
  const semester = semesterKey(request?.semester);
  const comment = request?.comment || request?.rejectionReason;
  const student = request?.studentName || studentName || '';
  const company = request?.companyName || '';
  const forCollege = heading === 'student';

  const studentRow = {
    label: t('student.requests.student'),
    value: onOpenStudent && student ? <TextButton onClick={onOpenStudent}><bdi>{student}</bdi></TextButton> : <bdi>{student || notGiven}</bdi>,
    wide: true,
  };
  const companyRow = {
    label: t('student.requests.company'),
    value: onOpenCompany && company ? <TextButton onClick={onOpenCompany}><bdi>{company}</bdi></TextButton> : <bdi>{company || notGiven}</bdi>,
    wide: true,
  };

  return (
    <>
      <Sheet
        isOpen={isOpen}
        onClose={onClose}
        mark={forCollege ? student && <Avatar size="lg" name={student} line="student" /> : company && <Avatar place size="lg" name={company} line="company" />}
        title={
          request ? <bdi>{forCollege ? student || t('student.requests.one') : company || t('student.requests.noCompany')}</bdi> : t('student.requests.one')
        }
        subtitle={request && <RequestStatus status={request.status} />}
        footer={
          request &&
          (actions || request.acceptanceLetterPath) && (
            <>
              {request.acceptanceLetterPath && (
                <Button variant="outline" icon={<FileText />} onClick={() => setLetterOpen(true)} className="sm:me-auto">
                  {t('student.requests.viewLetter')}
                </Button>
              )}
              {actions}
            </>
          )
        }
      >
        {!request ? (
          <div className="space-y-4 pt-2" aria-busy="true">
            <Skeleton className="h-5 w-2/3" />
            <Skeleton className="h-5 w-1/2" />
            <Skeleton className="h-5 w-3/5" />
          </div>
        ) : (
          <div className="space-y-7 pt-2">
            {comment && (
              <Notice
                tone={rejected ? 'stop' : 'college'}
                title={t(rejected ? 'student.requests.whyRejected' : forCollege ? 'college.requests.note' : 'student.requests.note')}
              >
                <p dir="auto" className="whitespace-pre-line">
                  {comment}
                </p>
              </Notice>
            )}
            <DetailList
              items={[
                ...(forCollege ? [companyRow, onOpenStudent && studentRow] : [studentRow]),
                { label: t('student.form.start'), value: formatDate(request.startDate, notGiven) },
                { label: t('student.form.end'), value: formatDate(request.endDate, notGiven) },
                Boolean(request.durationInWeeks) && {
                  label: t('student.requests.duration'),
                  value: t('common.weeks', { count: request.durationInWeeks }),
                },
                { label: t('student.form.semester'), value: semester ? t(`semesters.${semester}`) : notGiven },
                { label: t('student.form.year'), value: <bdi dir="ltr">{request.academicYear || notGiven}</bdi> },
                { label: t('student.requests.sent'), value: formatDate(request.createdAt ?? request.submittedAt, notGiven) },
                Boolean(request.reviewedByUserName) && {
                  label: t('student.requests.reviewedBy'),
                  value: <bdi>{request.reviewedByUserName}</bdi>,
                },
                Boolean(request.reviewedAt) && { label: t('student.requests.reviewedOn'), value: formatDate(request.reviewedAt) },
              ]}
            />
          </div>
        )}
      </Sheet>
      <FileViewerModal
        isOpen={letterOpen && request !== null}
        onClose={() => setLetterOpen(false)}
        title={t('student.form.letter')}
        fileName={`Acceptance_Letter_${(forCollege ? student : company) || 'Document'}`}
        fetchBlob={() => fetchLetter(request!)}
      />
    </>
  );
};
