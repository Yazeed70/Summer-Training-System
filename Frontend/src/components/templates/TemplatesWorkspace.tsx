import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Eye, Pencil, Plus, SlidersHorizontal, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { reportsService } from '../../api/reportsService';
import { CollegeReportTemplateDto, SaveTemplateDto, TemplateDetailsDto } from '../../types/reports';
import { useLinkParam } from '../../hooks/useLinkParam';
import { useLoad } from '../../hooks/useLoad';
import { cn } from '../../lib/cn';
import { daysUntil, formatDate, isolate, matches } from '../../lib/format';
import {
  Button,
  Column,
  ConfirmModal,
  Dialog,
  FilterTabs,
  LoadFailed,
  NoMatches,
  Notice,
  PageHeader,
  RowActions,
  RowIcon,
  RowTitle,
  SearchField,
  Select,
  Sheet,
  StatusMark,
  Table,
} from '../ui';
import { DynamicReportFormRunner } from '../dynamic-form/DynamicReportFormRunner';
import { ReportTemplateBuilder } from '../dynamic-form/ReportTemplateBuilder';
import { Graders, GradersLabel, gradersOf } from './Graders';
import { TemplateAboutFields, TemplateOwner, TemplateRuleFields, useTemplateSettings } from './TemplateSettings';

type Template = CollegeReportTemplateDto;
type Filter = 'all' | 'open' | 'hidden';

const Due: React.FC<{ template: Template }> = ({ template }) => {
  const { t } = useTranslation();
  const days = daysUntil(template.dueDate);
  if (days === null) return <span className="text-ink-soft">{t('reports.due.none')}</span>;
  return (
    <div>
      <p className={cn(days < 0 ? 'text-ink-soft' : days <= 3 && 'font-medium')}>{days < 0 ? t('templates.duePassed') : t('reports.due.in', { count: days })}</p>
      <p className="text-ink-soft">{formatDate(template.dueDate)}</p>
    </div>
  );
};

/** Changes everything but the questions, without opening the whole builder. */
const SettingsForm: React.FC<{ owner: TemplateOwner; template: Template; onSave: (dto: SaveTemplateDto) => void }> = ({ owner, template, onSave }) => {
  const form = useTemplateSettings(owner, template);
  return (
    <form
      id="template-settings"
      ref={form.formRef}
      noValidate
      className="grid gap-7 pt-2"
      onSubmit={(e) => {
        e.preventDefault();
        if (form.check()) onSave({ templatePublicId: template.templatePublicId, ...form.toDto(), questions: [] });
      }}
    >
      <TemplateAboutFields form={form} />
      <TemplateRuleFields form={form} />
    </form>
  );
};

interface TemplatesWorkspaceProps {
  owner: TemplateOwner;
  load: () => Promise<Template[]>;
  /** Why new templates cannot be made right now. */
  blocked?: React.ReactNode;
  /** False while it is not known yet whether they can be made. */
  ready?: boolean;
}

/** The report templates of a college or a company: find, make, change, preview, hide and delete them. */
export const TemplatesWorkspace: React.FC<TemplatesWorkspaceProps> = ({ owner, load, blocked, ready = true }) => {
  const { t } = useTranslation();
  const { data: templates, loading, failed, refreshing, reload } = useLoad(async () => (await load()) ?? [], [] as Template[]);
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<Filter>('all');
  const [graders, setGraders] = useState<'any' | Graders>('any');

  const [creating, setCreating] = useState(false);
  const [editing, setEditing] = useState<TemplateDetailsDto | null>(null);
  const [previewing, setPreviewing] = useState<TemplateDetailsDto | null>(null);
  const [settings, setSettings] = useState<Template | null>(null);
  const [deleting, setDeleting] = useState<Template | null>(null);
  const [opening, setOpening] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  // The overview links here to start a new template straight away.
  useLinkParam('new', ready && !loading, () => {
    if (!blocked) setCreating(true);
  });

  const open = templates.filter((x) => x.isAvailable);
  const dueSoon = open.filter((x) => {
    const days = daysUntil(x.dueDate);
    return days !== null && days >= 0 && days <= 5;
  });
  const received = templates.reduce((sum, x) => sum + (x.submissionsCount || 0), 0);
  const shown = templates.filter(
    (x) =>
      (filter === 'all' || (filter === 'open') === x.isAvailable) &&
      (graders === 'any' || gradersOf(x) === graders) &&
      matches(query, x.title, x.description),
  );

  const withDetails = async (id: string, then: (details: TemplateDetailsDto) => void) => {
    try {
      setOpening(id);
      then(await reportsService.getTemplateDetails(id));
    } catch (err) {
      console.error('Failed to load template details:', err);
      toast.error(t('templates.openFailed'));
    } finally {
      setOpening(null);
    }
  };

  const run = async (action: () => Promise<unknown>, done: string, close: () => void) => {
    try {
      setSaving(true);
      await action();
      toast.success(done);
      close();
      reload();
    } catch (err) {
      console.error('Failed to save template:', err);
    } finally {
      setSaving(false);
    }
  };

  const create = (dto: SaveTemplateDto) =>
    run(() => reportsService.createReportTemplate(dto), t('templates.form.createdDone'), () => setCreating(false));

  const update = (id: string, dto: SaveTemplateDto, close: () => void, done = t('common.saved')) =>
    run(() => reportsService.updateTemplate(id, dto), done, close);

  const hide = (template: Template) =>
    update(
      template.templatePublicId,
      {
        templatePublicId: template.templatePublicId,
        templateTitle: template.title,
        title: template.title,
        description: template.description,
        dueDate: template.dueDate,
        isAvailable: false,
        requiresCollegeEvaluation: template.requiresCollegeEvaluation,
        requiresCompanyEvaluation: template.requiresCompanyEvaluation,
        questions: [],
      },
      () => setDeleting(null),
      t('templates.deleting.hideDone'),
    );

  const preview = (x: Template) => withDetails(x.templatePublicId, setPreviewing);

  const columns: Column<Template>[] = [
    {
      header: t('templates.one'),
      role: 'lead',
      className: 'md:w-[36%]',
      cell: (x) => (
        <RowTitle
          title={x.title}
          onOpen={() => preview(x)}
          sub={
            <>
              {x.description && (
                <span className="line-clamp-2">
                  <bdi>{x.description}</bdi>
                </span>
              )}
              <span className="block">
                {t('reports.questions', { count: x.questionsCount })}. {t('templates.created', { date: formatDate(x.createdAt) })}
              </span>
            </>
          }
        />
      ),
    },
    { header: t('templates.due'), cell: (x) => <Due template={x} /> },
    { header: t('templates.gradedBy'), cell: (x) => <GradersLabel graders={gradersOf(x)} /> },
    {
      header: t('common.status'),
      cell: (x) => <StatusMark kind={x.isAvailable ? 'on' : 'off'}>{t(x.isAvailable ? 'templates.open' : 'templates.hidden')}</StatusMark>,
    },
    {
      header: t('templates.received'),
      cell: (x) => <span className="relative top-px font-display text-base font-medium">{x.submissionsCount || 0}</span>,
    },
    {
      header: t('common.actions'),
      role: 'actions',
      cell: (x) => {
        const name = x.title;
        const busy = opening === x.templatePublicId;
        return (
          <RowActions>
            <RowIcon text={t('templates.previewShort')} label={t('templates.preview', { name })} disabled={busy} onClick={() => preview(x)}>
              <Eye />
            </RowIcon>
            <RowIcon text={t('common.edit')} label={t('templates.edit', { name })} disabled={busy} onClick={() => withDetails(x.templatePublicId, setEditing)}>
              <Pencil />
            </RowIcon>
            <RowIcon text={t('templates.settingsShort')} label={t('templates.settings', { name })} onClick={() => setSettings(x)}>
              <SlidersHorizontal />
            </RowIcon>
            <RowIcon tone="danger" text={t('common.delete')} label={t('templates.delete', { name })} onClick={() => setDeleting(x)}>
              <Trash2 />
            </RowIcon>
          </RowActions>
        );
      },
    },
  ];

  const newButton = (
    <Button icon={<Plus />} onClick={() => setCreating(true)} disabled={Boolean(blocked)}>
      {t('templates.new')}
    </Button>
  );
  const cannotDelete = deleting !== null && Boolean(deleting.submissionsCount);

  return (
    <div className="space-y-6">
      <PageHeader
        title={t('nav.templates')}
        lead={
          loading || failed || templates.length === 0
            ? undefined
            : [
                t('templates.leadOpen', { count: open.length }),
                dueSoon.length > 0 && t('templates.leadDue', { count: dueSoon.length }),
                t('templates.leadReports', { count: received }),
              ]
                .filter(Boolean)
                .join(' ')
        }
        onRefresh={reload}
        actions={newButton}
      />
      {blocked}

      {failed ? (
        <LoadFailed onRetry={reload} busy={refreshing} />
      ) : (
        <div className="panel">
          <div className="panel__bar">
            <FilterTabs
              label={t('templates.filter')}
              value={filter}
              onChange={setFilter}
              options={[
                { value: 'all', label: t('common.all'), count: templates.length },
                { value: 'open', label: t('templates.open'), count: open.length },
                { value: 'hidden', label: t('templates.hidden'), count: templates.length - open.length },
              ]}
            />
            <div className="flex w-full flex-wrap gap-3 sm:w-auto">
              <Select
                aria-label={t('templates.filterGraders')}
                wrapClassName="sm:w-52"
                className="bg-haze ring-transparent hover:ring-field"
                value={graders}
                onChange={(e) => setGraders(e.target.value as typeof graders)}
                options={[
                  { value: 'any', label: t('templates.anyGrader') },
                  ...(['college', 'company', 'both', 'none'] as Graders[]).map((value) => ({ value, label: t(`templates.graders.${value}`) })),
                ]}
              />
              <SearchField value={query} onChange={setQuery} placeholder={t('templates.search')} className="sm:w-72" />
            </div>
          </div>
          {!loading && templates.length > 0 && shown.length === 0 ? (
            <NoMatches
              onClear={() => {
                setQuery('');
                setFilter('all');
                setGraders('any');
              }}
            />
          ) : (
            <Table
              label={t('nav.templates')}
              columns={columns}
              data={shown}
              keyExtractor={(x) => x.templatePublicId}
              isLoading={loading}
              onRowClick={preview}
              empty={{ title: t('templates.empty'), body: t('templates.emptyBody'), action: blocked ? undefined : newButton }}
            />
          )}
        </div>
      )}

      <Sheet
        isOpen={creating}
        onClose={() => setCreating(false)}
        size="xl"
        title={t('templates.form.newTitle')}
        footer={
          <>
            <Button variant="quiet" onClick={() => setCreating(false)} disabled={saving}>
              {t('common.cancel')}
            </Button>
            <Button type="submit" form="new-template" isLoading={saving}>
              {t('templates.form.create')}
            </Button>
          </>
        }
      >
        <ReportTemplateBuilder id="new-template" owner={owner} onSave={create} />
      </Sheet>

      <Sheet
        isOpen={editing !== null}
        onClose={() => setEditing(null)}
        size="xl"
        title={t('templates.form.editTitle')}
        subtitle={<bdi>{editing?.title}</bdi>}
        footer={
          <>
            <Button variant="quiet" onClick={() => setEditing(null)} disabled={saving}>
              {t('common.cancel')}
            </Button>
            <Button type="submit" form="edit-template" isLoading={saving}>
              {t('common.save')}
            </Button>
          </>
        }
      >
        {editing && (
          <ReportTemplateBuilder
            key={editing.templatePublicId}
            id="edit-template"
            owner={owner}
            initialData={editing}
            onSave={(dto) => update(editing.templatePublicId, dto, () => setEditing(null))}
          />
        )}
      </Sheet>

      <Sheet
        isOpen={settings !== null}
        onClose={() => setSettings(null)}
        title={t('templates.form.settingsTitle')}
        subtitle={t('templates.form.settingsLead')}
        footer={
          <>
            <Button variant="quiet" onClick={() => setSettings(null)} disabled={saving}>
              {t('common.cancel')}
            </Button>
            <Button type="submit" form="template-settings" isLoading={saving}>
              {t('common.save')}
            </Button>
          </>
        }
      >
        {settings && (
          <SettingsForm
            key={settings.templatePublicId}
            owner={owner}
            template={settings}
            onSave={(dto) => update(settings.templatePublicId, dto, () => setSettings(null))}
          />
        )}
      </Sheet>

      <Sheet
        isOpen={previewing !== null}
        onClose={() => setPreviewing(null)}
        size="lg"
        title={<bdi>{previewing?.title}</bdi>}
        subtitle={previewing?.description && <span dir="auto">{previewing.description}</span>}
        footer={
          <Button
            variant="outline"
            icon={<Pencil />}
            onClick={() => {
              setEditing(previewing);
              setPreviewing(null);
            }}
          >
            {t('templates.previewing.editThis')}
          </Button>
        }
      >
        {previewing && (
          <div className="space-y-8 pt-1">
            <Notice>{t('templates.previewing.note')}</Notice>
            <dl className="flex flex-wrap gap-x-10 gap-y-4">
              <div>
                <dt className="text-sm text-ink-soft">{t('templates.due')}</dt>
                <dd className="font-medium">{formatDate(previewing.dueDate, t('reports.due.none'))}</dd>
              </div>
              <div>
                <dt className="text-sm text-ink-soft">{t('common.status')}</dt>
                <dd>
                  <StatusMark kind={previewing.isAvailable ? 'on' : 'off'}>{t(previewing.isAvailable ? 'templates.open' : 'templates.hidden')}</StatusMark>
                </dd>
              </div>
              <div>
                <dt className="text-sm text-ink-soft">{t('templates.gradedBy')}</dt>
                <dd className="font-medium">
                  <GradersLabel graders={gradersOf(previewing)} />
                </dd>
              </div>
            </dl>
            <DynamicReportFormRunner key={previewing.templatePublicId} questions={previewing.questions} preview />
          </div>
        )}
      </Sheet>

      <ConfirmModal
        isOpen={deleting !== null && !cannotDelete}
        onClose={() => setDeleting(null)}
        onConfirm={() => run(() => reportsService.deleteTemplate(deleting!.templatePublicId), t('templates.deleting.done'), () => setDeleting(null))}
        isLoading={saving}
        title={t('templates.deleting.title')}
        message={t('templates.deleting.body', { name: isolate(deleting?.title) })}
        confirmText={t('templates.deleting.confirm')}
      />
      <Dialog
        isOpen={cannotDelete}
        onClose={() => setDeleting(null)}
        size="sm"
        title={t('templates.deleting.blockedTitle')}
        subtitle={<bdi>{deleting?.title}</bdi>}
        footer={
          <>
            <Button variant="quiet" onClick={() => setDeleting(null)} disabled={saving} data-autofocus>
              {t('common.close')}
            </Button>
            {deleting?.isAvailable && (
              <Button onClick={() => hide(deleting)} isLoading={saving}>
                {t('templates.deleting.hide')}
              </Button>
            )}
          </>
        }
      >
        <p className="text-ink-soft">
          {t('templates.deleting.blocked', { count: deleting?.submissionsCount })}{' '}
          {t(deleting?.isAvailable ? 'templates.deleting.hideInstead' : 'templates.deleting.alreadyHidden')}
        </p>
      </Dialog>
    </div>
  );
};
