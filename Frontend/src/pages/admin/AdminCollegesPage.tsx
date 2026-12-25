import React from 'react';
import { useTranslation } from 'react-i18next';
import { adminService } from '../../api/adminService';
import { OrganisationsAdmin } from '../../components/organisation/OrganisationsAdmin';

export const AdminCollegesPage: React.FC = () => {
  const { t } = useTranslation();
  return (
    <OrganisationsAdmin
      kind="college"
      title={t('nav.colleges')}
      load={adminService.getAllColleges}
      loadOne={adminService.getCollegeById}
      create={adminService.createCollege}
      update={adminService.updateCollege}
      toggle={adminService.toggleCollegeStatus}
      remove={adminService.deleteCollege}
    />
  );
};
