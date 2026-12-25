import React from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { collegeService } from '../../api/collegeService';
import { CollegeDetailsDto, CollegeDocumentDto } from '../../types/dashboard';
import { useLoad } from '../../hooks/useLoad';
import { formatDate } from '../../lib/format';
import { Aside, buttonClass, DetailList, Figures } from '../../components/ui';
import { OrganisationProfile } from '../../components/organisation/OrganisationProfile';

export const CollegeProfilePage: React.FC = () => {
  const { t } = useTranslation();
  const { data, loading, failed, refreshing, reload } = useLoad(
    async () => {
      const [profile, documents] = await Promise.all([
        collegeService.getCollegeProfile(),
        collegeService.getDocuments().catch(() => [] as CollegeDocumentDto[]),
      ]);
      return { profile: profile as CollegeDetailsDto | null, documents: documents ?? [] };
    },
    { profile: null as CollegeDetailsDto | null, documents: [] as CollegeDocumentDto[] },
  );
  const { profile, documents } = data;

  return (
    <OrganisationProfile
      kind="college"
      title={t('nav.collegeProfile')}
      profile={profile}
      loading={loading}
      failed={failed}
      refreshing={refreshing}
      reload={reload}
      save={collegeService.updateCollegeProfile}
    >
      <Aside>
        <Figures
          loading={loading}
          items={[
            { label: t('organisation.college.students'), value: profile?.totalStudents ?? 0, to: '/college/students' },
            { label: t('organisation.college.documents'), value: documents.length, to: '/college#documents' },
          ]}
        />
        <div className="mt-7 border-t border-rule pt-6">
          <h2 className="font-display text-lg font-semibold">{t('organisation.college.latestDocuments')}</h2>
          {documents.length === 0 ? (
            <p className="mt-2 text-sm text-ink-soft">{t('organisation.college.noDocuments')}</p>
          ) : (
            <ul className="mt-3 space-y-3">
              {documents.slice(0, 3).map((doc) => (
                <li key={doc.id}>
                  <p className="font-medium">
                    <bdi>{doc.title}</bdi>
                  </p>
                  <p className="text-sm text-ink-soft">{formatDate(doc.uploadedAt)}</p>
                </li>
              ))}
            </ul>
          )}
          <Link to="/college#documents" className={buttonClass('outline', 'sm', 'mt-4 bg-canvas')}>
            {t('organisation.college.manageDocuments')}
          </Link>
        </div>
        <DetailList
          className="mt-7 border-t border-rule pt-6"
          items={[
            { label: t('organisation.college.id'), value: profile?.id ?? '' },
            Boolean(profile?.createdAt) && { label: t('organisation.company.since'), value: formatDate(profile?.createdAt) },
          ]}
        />
      </Aside>
    </OrganisationProfile>
  );
};
