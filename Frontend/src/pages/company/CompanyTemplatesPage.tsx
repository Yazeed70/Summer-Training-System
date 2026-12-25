import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { companyService } from '../../api/companyService';
import { reportsService } from '../../api/reportsService';
import { Notice } from '../../components/ui';
import { TemplatesWorkspace } from '../../components/templates/TemplatesWorkspace';

export const CompanyTemplatesPage: React.FC = () => {
  const { t } = useTranslation();
  const [accredited, setAccredited] = useState<boolean | null>(null);

  // The API refuses templates from a company that is not accredited, so say it before they fill in the form.
  useEffect(() => {
    companyService
      .getCompanyProfile()
      .then((profile) => setAccredited(profile.isApproved))
      .catch((err) => {
        console.error('Failed to load company profile:', err);
        setAccredited(true);
      });
  }, []);

  return (
    <TemplatesWorkspace
      owner="company"
      load={reportsService.getCompanyTemplates}
      ready={accredited !== null}
      blocked={accredited === false && <Notice tone="company" title={t('organisation.company.pending')}>{t('organisation.company.pendingBody')}</Notice>}
    />
  );
};
