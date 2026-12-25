import React from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Briefcase, Building2, GraduationCap, Landmark, Plus } from 'lucide-react';
import { adminService } from '../../api/adminService';
import { AdminDashboardStatsDto, PendingCompanyRequestDto, UpgradeRequestsListDto } from '../../types/dashboard';
import { useLoad } from '../../hooks/useLoad';
import { requestState, roleKey } from '../../lib/status';
import { isolate } from '../../lib/format';
import { Board, buttonClass, LoadFailed, PageHeader, Queue } from '../../components/ui';
import { organisationOf } from '../../components/requests/RoleRequest';

const COMPANIES = '/admin/companies';
const REQUESTS = '/admin/upgrades';

interface AdminOverview {
  stats: AdminDashboardStatsDto | null;
  companies: PendingCompanyRequestDto[];
  requests: UpgradeRequestsListDto[];
}

export const AdminDashboardPage: React.FC = () => {
  const { t } = useTranslation();
  const { data, loading, failed, refreshing, reload } = useLoad<AdminOverview>(
    async () => {
      const [stats, companies, requests] = await Promise.all([
        adminService.getStats().catch(() => null),
        adminService.getPendingCompanyRequests().catch(() => null),
        adminService.getPendingUpgradeRequests().catch(() => null),
      ]);
      if (!stats && !companies && !requests) throw new Error('No admin data');
      return { stats, companies: companies ?? [], requests: (requests ?? []).filter((r) => requestState(r.status) === 'pending') };
    },
    { stats: null, companies: [], requests: [] },
  );
  const { stats, companies, requests } = data;
  const waiting = companies.length + requests.length;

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
      <PageHeader
        title={t('nav.overview')}
        lead={loading ? undefined : t('college.waiting', { count: waiting })}
        onRefresh={reload}
        actions={
          <>
            <Link to="/admin/colleges?new=1" className={buttonClass('outline')}>
              <Plus className="size-[1.125em]" aria-hidden />
              {t('admin.college.add')}
            </Link>
            <Link to={`${COMPANIES}?new=1`} className={buttonClass('outline')}>
              <Plus className="size-[1.125em]" aria-hidden />
              {t('admin.company.add')}
            </Link>
            <Link to="/admin/users" className={buttonClass()}>
              {t('admin.home.manageUsers')}
            </Link>
          </>
        }
      />
      <Board
        loading={loading}
        items={[
          { label: t('nav.students'), value: stats?.totalStudents ?? 0, to: '/admin/users?role=student', icon: <GraduationCap />, tone: 'student' },
          { label: t('nav.colleges'), value: stats?.totalColleges ?? 0, to: '/admin/colleges', icon: <Landmark />, tone: 'college' },
          { label: t('nav.companies'), value: stats?.totalCompanies ?? 0, to: COMPANIES, icon: <Building2 />, tone: 'company' },
          { label: t('admin.home.training'), value: stats?.activeTrainings ?? 0, to: '/admin/users?role=student', icon: <Briefcase /> },
        ]}
      />

      <div className="grid gap-6 lg:grid-cols-2">
        <Queue
          title={t('admin.home.companies')}
          loading={loading}
          action={t('college.home.review')}
          to={COMPANIES}
          empty={t('admin.home.companiesEmpty')}
          items={companies.map((c) => ({
            key: c.id,
            title: c.companyName,
            sub: <bdi>{c.contactEmail || c.companyAddress || t('common.notGiven')}</bdi>,
            to: `${COMPANIES}?open=${c.id}`,
          }))}
        />
        <Queue
          title={t('nav.roleRequests')}
          loading={loading}
          action={t('college.home.review')}
          to={REQUESTS}
          empty={t('admin.home.rolesEmpty')}
          items={requests.map((r) => {
            const role = t(`roles.${roleKey(r.requestedRole)}`);
            const organisation = isolate(organisationOf(r));
            return {
              key: r.id,
              title: r.userName,
              sub: organisation ? t('admin.home.roleSub', { role, organisation }) : role,
              to: `${REQUESTS}?open=${r.id}`,
            };
          })}
        />
      </div>
    </div>
  );
};
