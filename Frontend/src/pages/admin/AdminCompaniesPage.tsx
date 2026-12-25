import React from 'react';
import { useTranslation } from 'react-i18next';
import { adminService } from '../../api/adminService';
import { CreateCollegeDto, CreateCompanyDto } from '../../types/dashboard';
import { OrganisationsAdmin } from '../../components/organisation/OrganisationsAdmin';

// The form does not let a company through without an address.
const toCompany = (dto: CreateCollegeDto): CreateCompanyDto => ({ ...dto, address: dto.address ?? '' });

export const AdminCompaniesPage: React.FC = () => {
  const { t } = useTranslation();
  return (
    <OrganisationsAdmin
      kind="company"
      title={t('nav.companies')}
      load={adminService.getAllCompanies}
      loadOne={adminService.getCompanyById}
      create={(dto) => adminService.createCompany(toCompany(dto))}
      update={(id, dto) => adminService.updateCompany(id, toCompany(dto))}
      toggle={adminService.toggleCompanyStatus}
      remove={adminService.deleteCompany}
      accredit={adminService.approveCompany}
    />
  );
};
