import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { CreateCompanyDto } from '../../types/dashboard';
import { Button, LoadFailed, PageHeader, Skeleton } from '../ui';
import { OrganisationFields, OrganisationKind, OrganisationSource, useOrganisationForm } from './OrganisationFields';

interface OrganisationProfileProps {
  kind: OrganisationKind;
  title: string;
  profile: OrganisationSource;
  loading: boolean;
  failed: boolean;
  refreshing: boolean;
  reload: () => Promise<boolean>;
  save: (dto: CreateCompanyDto) => Promise<void>;
  /** Shown between the heading and the form. */
  notice?: React.ReactNode;
  /** Facts and links next to the form. */
  children: React.ReactNode;
}

/** The page where a representative edits their own college or company. */
export const OrganisationProfile: React.FC<OrganisationProfileProps> = ({
  kind,
  title,
  profile,
  loading,
  failed,
  refreshing,
  reload,
  save,
  notice,
  children,
}) => {
  const { t } = useTranslation();
  const form = useOrganisationForm(kind, profile);
  const [saving, setSaving] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const dto = form.collect();
    if (!dto) return;
    try {
      setSaving(true);
      await save(dto);
      toast.success(t('common.saved'));
      await reload();
    } catch (err) {
      console.error(`Failed to update ${kind} profile:`, err);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader title={title} lead={t(`organisation.${kind}.lead`)} onRefresh={reload} />
      {notice}
      {failed ? (
        <LoadFailed onRetry={reload} busy={refreshing} />
      ) : (
        <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_22rem]">
          {loading ? (
            <div className="panel space-y-8 p-(--pad)" aria-busy="true">
              {[0, 1, 2].map((i) => (
                <div key={i}>
                  <Skeleton className="h-4 w-32" />
                  <Skeleton className="mt-2.5 h-11 w-full" />
                </div>
              ))}
            </div>
          ) : (
            <form ref={form.formRef} onSubmit={submit} noValidate className="panel p-(--pad)">
              <OrganisationFields kind={kind} form={form} />
              <div className="mt-8 flex flex-wrap items-center gap-x-2 gap-y-3">
                <Button type="submit" isLoading={saving} disabled={!form.dirty}>
                  {t('common.save')}
                </Button>
                {form.dirty && (
                  <>
                    <Button variant="quiet" onClick={form.reset} disabled={saving}>
                      {t('common.discard')}
                    </Button>
                    <p role="status" className="ms-2 text-sm text-ink-soft">
                      {t('common.unsaved')}
                    </p>
                  </>
                )}
              </div>
            </form>
          )}
          {children}
        </div>
      )}
    </div>
  );
};
