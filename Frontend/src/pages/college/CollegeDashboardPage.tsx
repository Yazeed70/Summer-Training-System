import React, { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Plus } from 'lucide-react';
import { collegeService } from '../../api/collegeService';
import { trainingService } from '../../api/trainingService';
import { reportsService } from '../../api/reportsService';
import { CollegeDetailsDto, CollegeDocumentDto, CollegeStudentsUpgradeRequestsListDto } from '../../types/dashboard';
import { PendingTrainingRequestDto } from '../../types/training';
import { useLoad } from '../../hooks/useLoad';
import { requestState } from '../../lib/status';
import { formatDateRange, isolate } from '../../lib/format';
import { buttonClass, Figures, LoadFailed, PageHeader, Queue, Sign } from '../../components/ui';
import { CollegeDocuments } from '../../components/documents/CollegeDocuments';

const REQUESTS = '/college/pending-requests';

interface CollegeOverview {
  profile: CollegeDetailsDto | null;
  documents: CollegeDocumentDto[];
  joining: CollegeStudentsUpgradeRequestsListDto[];
  training: PendingTrainingRequestDto[];
  templates: number;
}

export const CollegeDashboardPage: React.FC = () => {
  const { t } = useTranslation();
  const { hash, key } = useLocation();
  const { data, loading, failed, refreshing, reload } = useLoad<CollegeOverview>(
    async () => {
      const [profile, documents, joining, training, templates] = await Promise.all([
        collegeService.getCollegeProfile().catch(() => null),
        collegeService.getDocuments().catch(() => null),
        collegeService.getPendingStudentRequests().catch(() => null),
        trainingService.getCollegePendingRequests().catch(() => null),
        reportsService.getCollegeTemplates().catch(() => null),
      ]);
      if (!profile && !documents && !joining && !training && !templates) throw new Error('No college data');
      return {
        profile,
        documents: documents ?? [],
        joining: joining ?? [],
        training: (training ?? []).filter((r) => requestState(r.status) === 'pending'),
        templates: templates?.length ?? 0,
      };
    },
    { profile: null, documents: [], joining: [], training: [], templates: 0 },
  );
  const { profile, documents, joining, training, templates } = data;
  const waiting = joining.length + training.length;

  // The sections above the documents only get their height once the data is here.
  useEffect(() => {
    if (!loading && hash) document.getElementById(hash.slice(1))?.scrollIntoView();
  }, [loading, hash, key]);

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
          lead={loading ? undefined : t('college.waiting', { count: waiting })}
          onRefresh={reload}
          actions={
            <>
              <Link to="/college/templates?new=1" className={buttonClass('outline')}>
                <Plus className="size-[1.125em]" aria-hidden />
                {t('college.home.newTemplate')}
              </Link>
              {waiting > 0 && (
                <Link to={joining.length > 0 ? REQUESTS : `${REQUESTS}?list=training`} className={buttonClass()}>
                  {t('college.home.reviewAll')}
                </Link>
              )}
            </>
          }
        />
        <Figures
          board
          loading={loading}
          items={[
            { label: t('nav.students'), value: profile?.totalStudents ?? 0, to: '/college/students' },
            { label: t('nav.templates'), value: templates, to: '/college/templates' },
            { label: t('organisation.college.documents'), value: documents.length, to: '#documents' },
          ]}
        />
      </Sign>

      <div className="grid gap-6 lg:grid-cols-2">
        <Queue
          title={t('college.requests.join')}
          line="college"
          loading={loading}
          action={t('college.home.review')}
          to={REQUESTS}
          empty={t('college.home.joinEmpty')}
          items={joining.map((r) => ({
            key: r.publicId,
            title: r.studentName,
            sub: t(r.filePath ? 'college.home.proof' : 'college.home.noProof'),
            to: `${REQUESTS}?open=${r.publicId}`,
          }))}
        />
        <Queue
          title={t('college.requests.training')}
          line="college"
          loading={loading}
          action={t('college.home.review')}
          to={`${REQUESTS}?list=training`}
          empty={t('college.home.trainingEmpty')}
          items={training.map((r) => {
            const company = isolate(r.companyName) || t('student.requests.noCompany');
            const dates = formatDateRange(r.startDate, r.endDate);
            return {
              key: r.id,
              title: r.studentName,
              sub: dates ? t('college.home.trainingSub', { company, dates }) : company,
              to: `${REQUESTS}?list=training&open=${r.id}`,
            };
          })}
        />
      </div>

      <CollegeDocuments documents={documents} loading={loading} onChange={reload} />
    </div>
  );
};
