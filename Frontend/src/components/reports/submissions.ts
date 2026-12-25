import { CollegeStudentReportDto, CompanyStudentReportDto } from '../../types/reports';
import { reportState } from '../../lib/status';
import type { Evaluator } from './Grade';

type Source = Partial<CollegeStudentReportDto & CompanyStudentReportDto> & Pick<CollegeStudentReportDto, 'studentReportPublicId' | 'studentName' | 'status'>;

/** A sent report as its evaluator sees it. */
export interface Submission {
  id: string;
  student: string;
  title: string;
  /** The other organisation: the student's college for a company, and the company for a college. */
  organisation?: string;
  submittedAt?: string;
  status: unknown;
  /** The evaluator's own grade, not the other party's. */
  score?: unknown;
  comment?: string;
  gradedAt?: string;
  toGrade: boolean;
}

export const toSubmission = (report: Source, evaluator: Evaluator): Submission => {
  const score = report.evaluationScore ?? (evaluator === 'company' ? report.companyScore : report.collegeScore);
  return {
    id: report.studentReportPublicId,
    student: report.studentName,
    title: report.reportTitle || report.templateTitle || '',
    organisation: evaluator === 'company' ? report.collegeName : report.companyName,
    submittedAt: report.submissionDate ?? report.submittedAt,
    status: report.status,
    score,
    comment: report.evaluationComments ?? (evaluator === 'company' ? report.companyFeedback : report.collegeFeedback),
    gradedAt: report.evaluatedAt,
    toGrade: !score && reportState(report.status) === evaluator,
  };
};

/** What still needs a grade first, then the newest. */
export const bySubmission = (a: Submission, b: Submission) =>
  Number(b.toGrade) - Number(a.toGrade) || (b.submittedAt ?? '').localeCompare(a.submittedAt ?? '');
