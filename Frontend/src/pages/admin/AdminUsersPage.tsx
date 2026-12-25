import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { KeyRound, Power, UserPlus } from 'lucide-react';
import { toast } from 'sonner';
import { adminService } from '../../api/adminService';
import { AdminUserListItemDto } from '../../types/dashboard';
import { useAuthStore } from '../../store/useAuthStore';
import { useDetails } from '../../hooks/useDetails';
import { useLinkParam } from '../../hooks/useLinkParam';
import { useLoad } from '../../hooks/useLoad';
import { partyOf, roleKey, type RoleKey } from '../../lib/status';
import { formatDate, isolate, matches } from '../../lib/format';
import {
  Avatar,
  Button,
  Column,
  ConfirmModal,
  DetailList,
  FilterTabs,
  LoadFailed,
  NoMatches,
  PageHeader,
  RowActions,
  RowIcon,
  RowTitle,
  SearchField,
  Select,
  Sheet,
  SkeletonRows,
  StatusMark,
  Table,
} from '../../components/ui';
import { Role } from '../../components/people/Role';
import { AddRepresentativeForm } from './AddRepresentativeForm';
import { ResetPasswordDialog } from './ResetPasswordDialog';

type Account = AdminUserListItemDto;
type RoleFilter = RoleKey | 'all';
type StatusFilter = 'all' | 'active' | 'suspended';

const AccountStatus: React.FC<{ active: boolean }> = ({ active }) => {
  const { t } = useTranslation();
  return <StatusMark kind={active ? 'on' : 'stop'}>{t(active ? 'admin.users.active' : 'admin.users.suspended')}</StatusMark>;
};

export const AdminUsersPage: React.FC = () => {
  const { t } = useTranslation();
  const ownId = useAuthStore((state) => state.user?.publicId);
  const { data: accounts, setData, loading, failed, refreshing, reload } = useLoad(async () => (await adminService.getAllUsers()) ?? [], [] as Account[]);
  const [query, setQuery] = useState('');
  const [role, setRole] = useState<RoleFilter>('all');
  const [status, setStatus] = useState<StatusFilter>('all');
  const [adding, setAdding] = useState(false);
  const { row: opened, details, setRow, open, close } = useDetails((a: Account) => adminService.getUserDetails(a.id));
  const [resetting, setResetting] = useState<Account | null>(null);
  const [switching, setSwitching] = useState<Account | null>(null);
  const [busy, setBusy] = useState(false);

  const roles: Record<RoleFilter, string> = {
    all: t('common.all'),
    basicUser: t('roles.basicUser'),
    student: t('admin.users.students'),
    collegeRep: t('admin.users.collegeReps'),
    companyRep: t('admin.users.companyReps'),
    superAdmin: t('admin.users.admins'),
  };

  // The overview links to the students straight away.
  useLinkParam('role', !loading, (value) => {
    if (value in roles) setRole(value as RoleFilter);
  });

  const count = (value: RoleFilter) => (value === 'all' ? accounts.length : accounts.filter((a) => roleKey(a.role) === value).length);
  const shown = accounts.filter(
    (a) =>
      (role === 'all' || roleKey(a.role) === role) &&
      (status === 'all' || a.isActive === (status === 'active')) &&
      matches(query, a.name, a.username, a.collegeName, a.companyName),
  );

  const toggle = async () => {
    if (!switching) return;
    const { id, isActive } = switching;
    try {
      setBusy(true);
      await adminService.toggleUserStatus(id);
      toast.success(t(isActive ? 'admin.users.suspendDone' : 'admin.users.activateDone'));
      // The list the API sends leaves out suspended accounts, so change this one here to keep it within reach.
      const turned = (a: Account) => (a.id === id ? { ...a, isActive: !isActive } : a);
      setData((all) => all.map(turned));
      setRow((current) => current && turned(current));
      setSwitching(null);
    } catch (err) {
      console.error('Failed to change account status:', err);
    } finally {
      setBusy(false);
    }
  };

  const organisationOf = (a: { collegeName?: string; companyName?: string }) => a.collegeName || a.companyName;

  const columns: Column<Account>[] = [
    {
      header: t('admin.users.name'),
      role: 'lead',
      cell: (a) => (
        <RowTitle
          mark={<Avatar name={a.name} line={partyOf(a.role)} />}
          title={a.name}
          sub={<bdi>@{a.username}</bdi>}
          onOpen={() => open(a)}
        />
      ),
    },
    { header: t('account.role'), cell: (a) => <Role role={a.role} /> },
    {
      header: t('admin.users.organisation'),
      cell: (a) => (organisationOf(a) ? <bdi>{organisationOf(a)}</bdi> : <span className="text-ink-soft">{t('common.none')}</span>),
    },
    { header: t('common.status'), cell: (a) => <AccountStatus active={a.isActive} /> },
    {
      header: t('common.actions'),
      role: 'actions',
      cell: (a) => (
        <RowActions>
          <RowIcon text={t('admin.users.reset')} label={t('admin.users.resetNamed', { name: a.name })} onClick={() => setResetting(a)}>
            <KeyRound />
          </RowIcon>
          {a.id !== ownId && (
            <RowIcon
              tone={a.isActive ? 'danger' : 'ink'}
              text={t(a.isActive ? 'admin.users.suspend' : 'admin.users.activate')}
              label={t(a.isActive ? 'admin.users.suspendNamed' : 'admin.users.activateNamed', { name: a.name })}
              onClick={() => setSwitching(a)}
            >
              <Power />
            </RowIcon>
          )}
        </RowActions>
      ),
    },
  ];

  const notGiven = t('common.notGiven');
  const names = { name: isolate(switching?.name), username: isolate(switching?.username) };

  return (
    <div className="space-y-6">
      <PageHeader
        title={t('nav.users')}
        lead={loading || failed ? undefined : t('admin.users.lead', { count: accounts.length })}
        onRefresh={reload}
        actions={
          <Button icon={<UserPlus />} onClick={() => setAdding(true)}>
            {t('admin.addRep.action')}
          </Button>
        }
      />

      {failed ? (
        <LoadFailed onRetry={reload} busy={refreshing} />
      ) : (
        <div className="panel">
          <div className="panel__bar">
            <FilterTabs
              className="w-full"
              label={t('admin.users.filterRole')}
              value={role}
              onChange={setRole}
              options={(Object.keys(roles) as RoleFilter[]).map((value) => ({ value, label: roles[value], count: count(value) }))}
            />
            <div className="flex w-full flex-wrap items-center gap-3">
              <SearchField value={query} onChange={setQuery} placeholder={t('admin.users.search')} />
              <Select
                aria-label={t('admin.users.filterStatus')}
                value={status}
                onChange={(e) => setStatus(e.target.value as StatusFilter)}
                wrapClassName="sm:w-56"
                className="bg-haze ring-transparent hover:ring-field"
                options={[
                  { value: 'all', label: t('admin.users.anyStatus') },
                  { value: 'active', label: t('admin.users.active') },
                  { value: 'suspended', label: t('admin.users.suspended') },
                ]}
              />
            </div>
          </div>
          {!loading && accounts.length > 0 && shown.length === 0 ? (
            <NoMatches
              onClear={() => {
                setQuery('');
                setRole('all');
                setStatus('all');
              }}
            />
          ) : (
            <Table
              label={t('nav.users')}
              columns={columns}
              data={shown}
              keyExtractor={(a) => a.id}
              isLoading={loading}
              onRowClick={open}
              empty={{ title: t('admin.users.empty') }}
            />
          )}
        </div>
      )}

      <Sheet
        isOpen={opened !== null}
        onClose={close}
        mark={<Avatar size="lg" name={opened?.name} line={partyOf(opened?.role)} />}
        title={<bdi>{opened?.name}</bdi>}
        subtitle={opened && <AccountStatus active={opened.isActive} />}
        footer={
          opened && (
            <>
              {opened.id !== ownId && (
                <Button variant={opened.isActive ? 'dangerQuiet' : 'quiet'} onClick={() => setSwitching(opened)}>
                  {t(opened.isActive ? 'admin.users.suspend' : 'admin.users.activate')}
                </Button>
              )}
              <Button variant="outline" icon={<KeyRound />} onClick={() => setResetting(opened)}>
                {t('admin.users.reset')}
              </Button>
            </>
          )
        }
      >
        {!details ? (
          <SkeletonRows rows={3} className="pt-2" />
        ) : (
          <DetailList
            className="pt-2"
            items={[
              { label: t('account.role'), value: <Role role={details.role} /> },
              { label: t('account.username'), value: <bdi className="break-all">{details.username}</bdi> },
              Boolean(details.collegeName) && { label: t('roleRequest.college'), value: <bdi>{details.collegeName}</bdi>, wide: true },
              Boolean(details.companyName) && { label: t('roleRequest.company'), value: <bdi>{details.companyName}</bdi>, wide: true },
              !organisationOf(details) && { label: t('admin.users.organisation'), value: t('common.none'), wide: true },
              { label: t('account.email'), value: <bdi className="break-all">{details.email || notGiven}</bdi>, wide: true },
              { label: t('account.phone'), value: <bdi dir="ltr">{details.phoneNumber || notGiven}</bdi> },
              { label: t('account.created'), value: formatDate(details.createdAt, notGiven) },
              {
                label: t('account.id'),
                value: (
                  <bdi dir="ltr" className="break-all">
                    {details.id}
                  </bdi>
                ),
                wide: true,
              },
            ]}
          />
        )}
      </Sheet>

      <AddRepresentativeForm
        isOpen={adding}
        onClose={() => setAdding(false)}
        onAdded={() => {
          setAdding(false);
          reload();
        }}
      />
      <ResetPasswordDialog account={resetting} onClose={() => setResetting(null)} />
      <ConfirmModal
        isOpen={switching !== null}
        onClose={() => setSwitching(null)}
        onConfirm={toggle}
        isLoading={busy}
        variant={switching?.isActive ? 'danger' : 'primary'}
        title={t(switching?.isActive ? 'admin.users.suspendTitle' : 'admin.users.activateTitle')}
        message={t(switching?.isActive ? 'admin.users.suspendBody' : 'admin.users.activateBody', names)}
        confirmText={t(switching?.isActive ? 'admin.users.suspend' : 'admin.users.activate')}
      />
    </div>
  );
};
