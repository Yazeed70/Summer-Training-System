import React from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { companyService } from '../../api/companyService';
import { CompanyDetailsDto } from '../../types/dashboard';
import { useLoad } from '../../hooks/useLoad';
import { formatDate } from '../../lib/format';
import { Aside, buttonClass, DetailList, Figures, Notice, StatusMark } from '../../components/ui';
import { OrganisationProfile } from '../../components/organisation/OrganisationProfile';

export const CompanyProfilePage: React.FC = () => {
  const { t } = useTranslation();
  const { data: profile, loading, failed, refreshing, reload } = useLoad<CompanyDetailsDto | null>(companyService.getCompanyProfile, null);

  return (
    <OrganisationProfile
      kind="company"
      title={t('nav.companyProfile')}
      profile={profile}
      loading={loading}
      failed={failed}
      refreshing={refreshing}
      reload={reload}
      save={companyService.updateCompanyProfile}
      notice={profile && !profile.isApproved && <Notice title={t('organisation.company.pending')}>{t('organisation.company.pendingBody')}</Notice>}
    >
      <Aside>
        <Figures
          loading={loading}
          items={[{ label: t('organisation.company.trainees'), value: profile?.totalStudents ?? 0, to: '/company/trainees' }]}
        />
        <div className="mt-6 flex flex-wrap gap-2">
          <Link to="/company/templates" className={buttonClass('outline', 'sm', 'bg-canvas')}>
            {t('nav.templates')}
          </Link>
          <Link to="/company/evaluations" className={buttonClass('outline', 'sm', 'bg-canvas')}>
            {t('nav.reports')}
          </Link>
        </div>
        <DetailList
          className="mt-7 border-t border-rule pt-6"
          items={[
            Boolean(profile) && {
              label: t('organisation.company.status'),
              value: (
                <StatusMark kind={profile?.isApproved ? 'done' : 'wait'}>
                  {t(profile?.isApproved ? 'organisation.company.accredited' : 'organisation.company.pending')}
                </StatusMark>
              ),
              wide: true,
            },
            { label: t('organisation.company.id'), value: profile?.id ?? '' },
            Boolean(profile?.createdAt) && { label: t('organisation.company.since'), value: formatDate(profile?.createdAt) },
          ]}
        />
      </Aside>
    </OrganisationProfile>
  );
};
