import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Building2, GraduationCap, Landmark } from 'lucide-react';
import { userService } from '../../api/userService';
import { lookupsService, LookupItem } from '../../api/lookupsService';
import { UpgradeRequestDetailsDto } from '../../types/dashboard';
import { enRoles } from '../../types/enums';
import { useAuthStore } from '../../store/useAuthStore';
import { useLoad } from '../../hooks/useLoad';
import { requestState, roleKey } from '../../lib/status';
import { formatDate } from '../../lib/format';
import { Avatar, Button, Column, PageHeader, RequestStatus, RowActions, RowTitle, Section, Skeleton, Table, Tile } from '../../components/ui';
import { Steps } from '../../components/brand/Steps';
import { organisationOf, reviewerLine, RoleRequestSheet } from '../../components/requests/RoleRequest';
import { RoleRequestForm, RoleRequestKind } from '../../components/requests/RoleRequestForm';
import { LatestRoleRequest } from '../../components/requests/LatestRoleRequest';
import { CancelRoleRequest } from '../../components/requests/CancelRoleRequest';

const KINDS: RoleRequestKind[] = ['student', 'representative'];

export const UserUpgradesPage: React.FC = () => {
  const { t } = useTranslation();
  const { user } = useAuthStore();
  const { data, loading, reload } = useLoad(
    async () => {
      const [latest, history] = await Promise.all([
        userService.getUpgradeStatus().catch(() => null),
        userService.getUpgradeHistory().catch(() => [] as UpgradeRequestDetailsDto[]),
      ]);
      return { latest: latest || null, history: history || [] };
    },
    { latest: null as UpgradeRequestDetailsDto | null, history: [] as UpgradeRequestDetailsDto[] },
  );
  const { latest, history } = data;
  const [colleges, setColleges] = useState<LookupItem[]>([]);
  const [companies, setCompanies] = useState<LookupItem[]>([]);
  const [form, setForm] = useState<RoleRequestKind | null>(null);
  const [details, setDetails] = useState<UpgradeRequestDetailsDto | null>(null);
  const [cancelling, setCancelling] = useState<string | null>(null);

  useEffect(() => {
    lookupsService.getColleges().then(setColleges).catch(console.error);
    lookupsService.getCompanies().then(setCompanies).catch(console.error);
  }, []);

  const basic = user?.role === enRoles.BasicUser;
  const state = latest ? requestState(latest.status) : null;
  const canAsk = basic && !loading && state !== 'pending' && state !== 'approved';

  const columns: Column<UpgradeRequestDetailsDto>[] = [
    {
      header: t('roleRequest.role'),
      role: 'lead',
      cell: (r) => (
        <RowTitle
          mark={<Avatar place name={organisationOf(r)} />}
          title={t(`roles.${roleKey(r.requestedRole)}`)}
          sub={<bdi>{organisationOf(r)}</bdi>}
          onOpen={() => setDetails(r)}
        />
      ),
    },
    { header: t('roleRequest.officialEmail'), cell: (r) => <bdi className="break-all">{r.officialEmail || t('common.notGiven')}</bdi> },
    { header: t('roleRequest.sent'), cell: (r) => formatDate(r.createdAt) },
    { header: t('common.status'), cell: (r) => <RequestStatus status={r.status} by={reviewerLine(r.requestedRole)} /> },
    {
      header: t('common.actions'),
      role: 'actions',
      cell: (r) => (
        <RowActions>
          <Button variant="quiet" size="sm" onClick={() => setDetails(r)}>
            {t('common.details')}
          </Button>
        </RowActions>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title={t('roleRequest.pageTitle')}
        tabTitle={t('nav.getRole')}
        lead={basic ? t('roleRequest.lead') : t('roleRequest.leadHasRole', { role: t(`roles.${roleKey(user?.role)}`) })}
        onRefresh={reload}
      />

      {loading ? (
        <Skeleton className="h-36 w-full rounded-2xl" />
      ) : (
        latest && (
          <LatestRoleRequest
            request={latest}
            onCancel={() => setCancelling(latest.id)}
            action={
              <Button variant="quiet" size="sm" onClick={() => setDetails(latest)}>
                {t('common.details')}
              </Button>
            }
          />
        )
      )}

      {basic && (
        <div className="grid gap-6 md:grid-cols-2 md:grid-rows-[repeat(5,auto)] md:gap-y-0">
          {KINDS.map((kind) => (
            <section key={kind} className="panel grid content-start justify-items-start p-(--pad) md:row-span-5 md:grid-rows-subgrid">
              <div className="mb-4 flex gap-2">
                {kind === 'student' ? (
                  <Tile tone="student">
                    <GraduationCap />
                  </Tile>
                ) : (
                  <>
                    <Tile tone="college">
                      <Landmark />
                    </Tile>
                    <Tile tone="company">
                      <Building2 />
                    </Tile>
                  </>
                )}
              </div>
              <h2 className="text-xl font-bold">{t(`roleRequest.${kind}.title`)}</h2>
              <p className="mt-1 mb-6 max-w-prose text-ink-soft">{t(`roleRequest.${kind}.body`)}</p>
              <Steps
                items={(['send', 'review', 'start'] as const).map((step) => ({
                  title: t(`roleRequest.${kind}.steps.${step}.title`),
                  body: t(`roleRequest.${kind}.steps.${step}.body`),
                }))}
              />
              <Button
                variant={canAsk ? 'primary' : 'outline'}
                className="mt-7"
                disabled={!canAsk}
                onClick={() => setForm(kind)}
                aria-describedby={canAsk || loading ? undefined : 'role-request-blocked'}
              >
                {t(`roleRequest.${kind}.ask`)}
              </Button>
            </section>
          ))}
          {!canAsk && !loading && (
            <p id="role-request-blocked" className="text-sm text-ink-soft md:col-span-2 md:mt-4">
              {t(state === 'approved' ? 'roleRequest.blockedApproved' : 'roleRequest.blockedPending')}
            </p>
          )}
        </div>
      )}

      <Section flush title={t('roleRequest.history')}>
        <Table
          label={t('roleRequest.history')}
          columns={columns}
          data={history}
          keyExtractor={(r) => r.id}
          isLoading={loading}
          onRowClick={setDetails}
          empty={{ title: t('roleRequest.empty'), body: t('roleRequest.emptyBody') }}
        />
      </Section>

      <RoleRequestForm
        kind={form}
        onClose={() => setForm(null)}
        onSent={() => {
          setForm(null);
          reload();
        }}
        colleges={colleges}
        companies={companies}
      />

      <RoleRequestSheet
        isOpen={details !== null}
        onClose={() => setDetails(null)}
        request={details}
        fetchProof={userService.getProofFileBlob}
        actions={
          requestState(details?.status) === 'pending' && (
            <Button variant="dangerQuiet" onClick={() => setCancelling(details!.id)}>
              {t('roleRequest.cancel')}
            </Button>
          )
        }
      />

      <CancelRoleRequest
        requestId={cancelling}
        onClose={() => setCancelling(null)}
        onCancelled={() => {
          setDetails(null);
          reload();
        }}
      />
    </div>
  );
};
