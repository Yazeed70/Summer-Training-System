import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pencil, Plus, Power, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { CreateCollegeDto } from '../../types/dashboard';
import { useDetails } from '../../hooks/useDetails';
import { useLinkParam } from '../../hooks/useLinkParam';
import { useLoad } from '../../hooks/useLoad';
import { isolate, matches } from '../../lib/format';
import {
  Avatar,
  Button,
  Column,
  ConfirmModal,
  Dialog,
  FilterTabs,
  LoadFailed,
  NoMatches,
  PageHeader,
  RowActions,
  RowIcon,
  RowTitle,
  SearchField,
  Sheet,
  SkeletonRows,
  StatusMark,
  Table,
} from '../ui';
import { OrganisationFields, OrganisationKind, OrganisationSource, useOrganisationForm } from './OrganisationFields';

export interface Organisation {
  id: number;
  name: string;
  address?: string;
  isActive: boolean;
  /** Only companies are accredited. */
  isApproved?: boolean;
  /** Students of a college, or people training at a company. */
  totalStudents?: number;
}

type Filter = 'all' | 'active' | 'accredited' | 'waiting' | 'inactive';
type Step = 'accredit' | 'activate' | 'deactivate' | 'delete';

const FORM = 'organisation-form';

/** A deactivated company has to be activated before it can be accredited. */
const isWaiting = (o: Organisation) => !o.isApproved && o.isActive;

interface OrganisationsAdminProps {
  kind: OrganisationKind;
  title: string;
  load: () => Promise<Organisation[]>;
  /** The list leaves out the contact email, so editing starts from the full record. */
  loadOne: (id: number) => Promise<OrganisationSource>;
  create: (dto: CreateCollegeDto) => Promise<unknown>;
  update: (id: number, dto: CreateCollegeDto) => Promise<void>;
  toggle: (id: number) => Promise<void>;
  remove: (id: number) => Promise<void>;
  accredit?: (id: number) => Promise<void>;
}

const EditForm: React.FC<{ kind: OrganisationKind; source: OrganisationSource; onSave: (dto: CreateCollegeDto) => void }> = ({ kind, source, onSave }) => {
  const form = useOrganisationForm(kind, source);
  return (
    <form
      id={FORM}
      ref={form.formRef}
      noValidate
      className="pt-2"
      onSubmit={(e) => {
        e.preventDefault();
        const dto = form.collect();
        if (dto) onSave(dto);
      }}
    >
      <OrganisationFields kind={kind} form={form} />
    </form>
  );
};

/** Where an administrator adds, changes, accredits, deactivates and deletes colleges or companies. */
export const OrganisationsAdmin: React.FC<OrganisationsAdminProps> = ({ kind, title, load, loadOne, create, update, toggle, remove, accredit }) => {
  const { t } = useTranslation();
  const { data: list, loading, failed, refreshing, reload } = useLoad(async () => (await load()) ?? [], [] as Organisation[]);
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<Filter>('all');
  const [adding, setAdding] = useState(false);
  // The form waits for the full record, because saving without it would clear the contact email.
  const editing = useDetails((o: Organisation) => loadOne(o.id));
  const [step, setStep] = useState<{ kind: Step; target: Organisation } | null>(null);
  const [inUse, setInUse] = useState<Organisation | null>(null);
  const [busy, setBusy] = useState(false);
  const isCompany = kind === 'company';

  const groups: Record<Filter, Organisation[]> = {
    all: list,
    active: list.filter((o) => o.isActive),
    accredited: list.filter((o) => o.isApproved),
    waiting: list.filter(isWaiting),
    inactive: list.filter((o) => !o.isActive),
  };
  const filters: [Filter, string][] = isCompany
    ? [
        ['all', t('common.all')],
        ['accredited', t('organisation.company.accredited')],
        ['waiting', t('admin.company.waiting')],
        ['inactive', t('admin.organisations.inactive')],
      ]
    : [
        ['all', t('common.all')],
        ['active', t('admin.organisations.active')],
        ['inactive', t('admin.organisations.inactive')],
      ];
  const shown = groups[filter].filter((o) => matches(query, o.name, o.address));

  const closeForm = () => {
    setAdding(false);
    editing.close();
  };

  // The overview links here to add one, or to accredit the company it names.
  useLinkParam('new', !loading, () => setAdding(true));
  useLinkParam('open', !loading, (id) => {
    const target = list.find((o) => String(o.id) === id);
    if (target && accredit && isWaiting(target)) setStep({ kind: 'accredit', target });
  });

  const save = async (dto: CreateCollegeDto) => {
    try {
      setBusy(true);
      if (editing.row) await update(editing.row.id, dto);
      else await create(dto);
      toast.success(t(editing.row ? 'common.saved' : `admin.${kind}.added`));
      closeForm();
      reload();
    } catch (err) {
      console.error(`Failed to save ${kind}:`, err);
    } finally {
      setBusy(false);
    }
  };

  /** The API refuses these while people still depend on the record, so say it before they try. */
  const ask = (next: Step, target: Organisation) => {
    const people = target.totalStudents ?? 0;
    const refused = people > 0 && (next === 'deactivate' || (next === 'delete' && !isCompany));
    if (refused) setInUse(target);
    else setStep({ kind: next, target });
  };

  const confirm = async () => {
    if (!step) return;
    const { id } = step.target;
    try {
      setBusy(true);
      if (step.kind === 'accredit') await accredit?.(id);
      else if (step.kind === 'delete') await remove(id);
      else await toggle(id);
      const done = { accredit: 'accreditDone', activate: 'activated', deactivate: 'deactivated', delete: 'deleted' }[step.kind];
      toast.success(t(`admin.${kind}.${done}`));
      setStep(null);
      reload();
    } catch (err) {
      console.error(`Failed to ${step.kind} ${kind}:`, err);
    } finally {
      setBusy(false);
    }
  };

  const columns: Column<Organisation>[] = [
    {
      header: t(`organisation.${kind}.name`),
      role: 'lead',
      cell: (o) => (
        <RowTitle
          mark={<Avatar place name={o.name} line={kind} />}
          title={o.name}
          sub={<bdi>{o.address || t('admin.organisations.noAddress')}</bdi>}
        />
      ),
    },
    {
      header: t(`directory.${isCompany ? 'companies' : 'colleges'}.people`),
      cell: (o) => <span className="relative top-px font-display text-base font-medium">{o.totalStudents ?? 0}</span>,
    },
    ...(isCompany
      ? [
          {
            header: t('organisation.company.status'),
            cell: (o: Organisation) =>
              o.isApproved ? (
                <StatusMark kind="done">{t('organisation.company.accredited')}</StatusMark>
              ) : (
                <StatusMark kind={o.isActive ? 'wait' : 'off'}>{t(o.isActive ? 'admin.company.waiting' : 'admin.company.notAccredited')}</StatusMark>
              ),
          },
        ]
      : []),
    {
      header: t('common.status'),
      cell: (o) => (
        <StatusMark kind={o.isActive ? 'on' : 'off'}>{t(o.isActive ? 'admin.organisations.active' : 'admin.organisations.inactive')}</StatusMark>
      ),
    },
    {
      header: t('common.actions'),
      role: 'actions',
      cell: (o) => (
        <RowActions>
          {accredit && isWaiting(o) && (
            <Button size="sm" className="max-md:ms-3.5 md:me-1" aria-label={t('admin.company.accreditNamed', { name: o.name })} onClick={() => ask('accredit', o)}>
              {t('admin.company.accredit')}
            </Button>
          )}
          <RowIcon text={t('common.edit')} label={t('admin.organisations.edit', { name: o.name })} onClick={() => editing.open(o)}>
            <Pencil />
          </RowIcon>
          <RowIcon
            text={t(o.isActive ? 'admin.organisations.deactivateAction' : 'admin.organisations.activateAction')}
            label={t(o.isActive ? 'admin.organisations.deactivate' : 'admin.organisations.activate', { name: o.name })}
            onClick={() => ask(o.isActive ? 'deactivate' : 'activate', o)}
          >
            <Power />
          </RowIcon>
          {o.isActive && (
            <RowIcon tone="danger" text={t('common.delete')} label={t('admin.organisations.delete', { name: o.name })} onClick={() => ask('delete', o)}>
              <Trash2 />
            </RowIcon>
          )}
        </RowActions>
      ),
    },
  ];

  const lead = isCompany
    ? [
        t('directory.companies.lead', { count: list.filter((o) => o.isActive && o.isApproved).length }),
        t('admin.company.toReview', { count: groups.waiting.length }),
      ]
    : [
        t('directory.colleges.lead', { count: groups.active.length }),
        t('admin.college.students', { count: list.reduce((sum, o) => sum + (o.totalStudents ?? 0), 0) }),
      ];

  const emptyTitle: Record<Filter, string> = {
    all: t(`directory.${isCompany ? 'companies' : 'colleges'}.empty`),
    active: t('directory.colleges.empty'),
    accredited: t('admin.company.noneAccredited'),
    waiting: t('admin.company.noneWaiting'),
    inactive: t(`admin.${kind}.noneInactive`),
  };

  const texts = step && {
    accredit: { title: t('admin.company.accreditTitle'), body: 'admin.company.accreditBody', action: t('admin.company.accredit') },
    activate: { title: t(`admin.${kind}.activateTitle`), body: 'admin.organisations.activateBody', action: t('admin.organisations.activateAction') },
    deactivate: { title: t(`admin.${kind}.deactivateTitle`), body: `admin.${kind}.deactivateBody`, action: t('admin.organisations.deactivateAction') },
    delete: { title: t(`admin.${kind}.deleteTitle`), body: `admin.${kind}.deleteBody`, action: t('common.delete') },
  }[step.kind];

  return (
    <div className="space-y-6">
      <PageHeader
        title={title}
        lead={loading || failed || list.length === 0 ? undefined : lead.join(' ')}
        onRefresh={reload}
        actions={
          <Button icon={<Plus />} onClick={() => setAdding(true)}>
            {t(`admin.${kind}.add`)}
          </Button>
        }
      />

      {failed ? (
        <LoadFailed onRetry={reload} busy={refreshing} />
      ) : (
        <div className="panel">
          <div className="panel__bar">
            <FilterTabs
              label={t('admin.organisations.filter')}
              value={filter}
              onChange={setFilter}
              options={filters.map(([value, label]) => ({ value, label, count: groups[value].length }))}
            />
            <SearchField value={query} onChange={setQuery} placeholder={t(`directory.${isCompany ? 'companies' : 'colleges'}.search`)} />
          </div>
          {!loading && groups[filter].length > 0 && shown.length === 0 ? (
            <NoMatches onClear={() => setQuery('')} />
          ) : (
            <Table
              label={title}
              columns={columns}
              data={shown}
              keyExtractor={(o) => o.id}
              isLoading={loading}
              empty={{ title: emptyTitle[filter], body: filter === 'all' ? t(`admin.${kind}.emptyBody`) : undefined }}
            />
          )}
        </div>
      )}

      <Sheet
        isOpen={adding || editing.row !== null}
        onClose={closeForm}
        title={t(`admin.${kind}.${adding ? 'add' : 'editTitle'}`)}
        subtitle={adding ? t(`admin.${kind}.addLead`) : <bdi>{editing.row?.name}</bdi>}
        footer={
          <>
            <Button variant="quiet" onClick={closeForm} disabled={busy}>
              {t('common.cancel')}
            </Button>
            <Button type="submit" form={FORM} isLoading={busy} disabled={!adding && !editing.details}>
              {t(adding ? `admin.${kind}.addSubmit` : 'common.save')}
            </Button>
          </>
        }
      >
        {adding || editing.details ? (
          <EditForm kind={kind} source={adding ? null : editing.details} onSave={save} />
        ) : (
          <SkeletonRows rows={3} className="pt-2" />
        )}
      </Sheet>

      <ConfirmModal
        isOpen={step !== null}
        onClose={() => setStep(null)}
        onConfirm={confirm}
        isLoading={busy}
        variant={step?.kind === 'delete' || step?.kind === 'deactivate' ? 'danger' : 'primary'}
        title={texts?.title ?? ''}
        message={texts ? t(texts.body, { name: isolate(step?.target.name) }) : ''}
        confirmText={texts?.action ?? ''}
      />

      <Dialog
        isOpen={inUse !== null}
        onClose={() => setInUse(null)}
        size="sm"
        title={t(`admin.${kind}.inUseTitle`)}
        footer={<Button onClick={() => setInUse(null)}>{t('common.close')}</Button>}
      >
        <p className="text-ink-soft">{t(`admin.${kind}.inUse`, { count: inUse?.totalStudents ?? 0, name: isolate(inUse?.name) })}</p>
      </Dialog>
    </div>
  );
};
