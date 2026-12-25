import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { adminService } from '../../api/adminService';
import { UpgradeRequestsListDto } from '../../types/dashboard';
import { useDetails } from '../../hooks/useDetails';
import { useLinkParam } from '../../hooks/useLinkParam';
import { useLoad } from '../../hooks/useLoad';
import { partyOf, requestState, roleKey, type RequestState } from '../../lib/status';
import { formatDate, isolate, matches } from '../../lib/format';
import {
  Avatar,
  Button,
  Column,
  FileViewerModal,
  FilterTabs,
  LoadFailed,
  NoMatches,
  PageHeader,
  RequestStatus,
  RowActions,
  RowFile,
  RowTitle,
  SearchField,
  Table,
} from '../../components/ui';
import { Decision, DecisionButtons, DecisionDialog } from '../../components/requests/DecisionDialog';
import { organisationOf, RoleRequestSheet } from '../../components/requests/RoleRequest';
import { Role } from '../../components/people/Role';

type Request = UpgradeRequestsListDto;
type Filter = RequestState | 'all';

const FILTERS: Filter[] = ['pending', 'approved', 'rejected', 'deleted', 'all'];

export const AdminUpgradesPage: React.FC = () => {
  const { t } = useTranslation();
  const { data: requests, loading, failed, refreshing, reload } = useLoad(
    async () => (await adminService.getPendingUpgradeRequests()) ?? [],
    [] as Request[],
  );
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<Filter>('pending');
  const { row: opened, details, open, close } = useDetails((r: Request) => adminService.getUpgradeRequestById(r.id));
  const [proofOf, setProofOf] = useState<Request | null>(null);
  const [answering, setAnswering] = useState<{ decision: Decision; request: Request } | null>(null);

  const count = (value: Filter) => (value === 'all' ? requests.length : requests.filter((r) => requestState(r.status) === value).length);
  const shown = requests.filter(
    (r) =>
      (filter === 'all' || requestState(r.status) === filter) &&
      matches(query, r.userName, r.collegeName, r.companyName, r.requestedRole, t(`roles.${roleKey(r.requestedRole)}`)),
  );

  // Links from the overview name the request to open.
  useLinkParam('open', !loading, (id) => {
    const request = requests.find((r) => r.id === id);
    if (request) open(request);
  });

  const confirm = async (approve: boolean, reason?: string) => {
    if (!answering) return;
    const { id } = answering.request;
    if (approve) await adminService.approveUpgradeRequest(id);
    else await adminService.rejectUpgradeRequest(id, { isApproved: false, comment: reason });
    toast.success(t(approve ? 'decision.approved' : 'decision.rejected'));
    setAnswering(null);
    close();
    reload();
  };

  const decide = (request: Request) => (decision: Decision) => setAnswering({ decision, request });

  const columns: Column<Request>[] = [
    {
      header: t('admin.requests.applicant'),
      role: 'lead',
      cell: (r) => (
        <RowTitle
          mark={<Avatar name={r.userName} line={partyOf(r.requestedRole)} />}
          title={r.userName}
          sub={r.createdAt && t('roleRequest.sentOn', { date: formatDate(r.createdAt) })}
          onOpen={() => open(r)}
        />
      ),
    },
    { header: t('roleRequest.role'), cell: (r) => <Role role={r.requestedRole} /> },
    { header: t('admin.users.organisation'), cell: (r) => <bdi>{organisationOf(r) || t('common.notGiven')}</bdi> },
    {
      header: t('college.requests.proof'),
      cell: (r) =>
        r.filePath ? (
          <RowFile label={t('college.requests.viewProofOf', { name: r.userName })} onOpen={() => setProofOf(r)} />
        ) : (
          <span className="text-ink-soft">{t('roleRequest.noProof')}</span>
        ),
    },
    ...(filter === 'pending' ? [] : [{ header: t('common.status'), cell: (r: Request) => <RequestStatus status={r.status} by="ink" /> }]),
    {
      header: t('common.actions'),
      role: 'actions',
      cell: (r) => (
        <RowActions>
          {requestState(r.status) === 'pending' ? (
            <DecisionButtons inRow onDecide={decide(r)} />
          ) : (
            <Button size="sm" variant="quiet" onClick={() => open(r)}>
              {t('common.details')}
            </Button>
          )}
        </RowActions>
      ),
    },
  ];

  const target = answering?.request;

  return (
    <div className="space-y-6">
      <PageHeader title={t('nav.roleRequests')} lead={loading || failed ? undefined : t('college.waiting', { count: count('pending') })} onRefresh={reload} />

      {failed ? (
        <LoadFailed onRetry={reload} busy={refreshing} />
      ) : (
        <div className="panel">
          <div className="panel__bar">
            <FilterTabs
              label={t('college.requests.answerFilter')}
              value={filter}
              onChange={setFilter}
              options={FILTERS.map((value) => ({
                value,
                label: value === 'all' ? t('common.all') : value === 'pending' ? t('college.requests.waiting') : t(`status.request.${value}`),
                count: count(value),
              }))}
            />
            <SearchField value={query} onChange={setQuery} placeholder={t('admin.requests.search')} />
          </div>
          {!loading && count(filter) > 0 && shown.length === 0 ? (
            <NoMatches onClear={() => setQuery('')} />
          ) : (
            <Table
              label={t('nav.roleRequests')}
              columns={columns}
              data={shown}
              keyExtractor={(r) => r.id}
              isLoading={loading}
              onRowClick={open}
              empty={
                filter === 'pending'
                  ? { title: t('admin.requests.pendingEmpty'), body: t('admin.requests.pendingEmptyBody') }
                  : { title: t('admin.requests.listEmpty') }
              }
            />
          )}
        </div>
      )}

      <RoleRequestSheet
        isOpen={opened !== null}
        onClose={close}
        request={details}
        by="ink"
        fetchProof={adminService.getProofFileBlob}
        actions={opened && requestState(details?.status ?? opened.status) === 'pending' && <DecisionButtons onDecide={decide(opened)} />}
      />
      <DecisionDialog
        decision={answering?.decision ?? null}
        onClose={() => setAnswering(null)}
        name={target?.userName ?? ''}
        approveMessage={
          target &&
          t(`admin.requests.approve.${roleKey(target.requestedRole)}`, {
            name: isolate(target.userName),
            organisation: isolate(organisationOf(target)) || t('common.notGiven'),
          })
        }
        onConfirm={confirm}
      />
      <FileViewerModal
        isOpen={proofOf !== null}
        onClose={() => setProofOf(null)}
        title={t('roleRequest.proof')}
        fileName={`Proof_${proofOf?.userName ?? ''}`}
        fetchBlob={() => adminService.getProofFileBlob(proofOf!.id)}
      />
    </div>
  );
};
