import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { Check, Copy } from 'lucide-react';
import { useAuthStore } from '../../store/useAuthStore';
import { userService } from '../../api/userService';
import { enRoles } from '../../types/enums';
import { UpgradeRequestDetailsDto, UserProfileResponseDto } from '../../types/dashboard';
import { useLoad } from '../../hooks/useLoad';
import { requestState } from '../../lib/status';
import { copyText } from '../../lib/clipboard';
import { formatDate } from '../../lib/format';
import { Aside, Avatar, Button, buttonClass, DetailList, IconButton, Input, LoadFailed, PageHeader, Section, Skeleton } from '../../components/ui';
import { Role } from '../../components/people/Role';
import { LatestRoleRequest } from '../../components/requests/LatestRoleRequest';
import { CancelRoleRequest } from '../../components/requests/CancelRoleRequest';

interface AccountData {
  profile: UserProfileResponseDto | null;
  request: UpgradeRequestDetailsDto | null;
}

const NameForm: React.FC<{ name: string; onSaved: () => void }> = ({ name: saved, onSaved }) => {
  const { t } = useTranslation();
  const [name, setName] = useState(saved);
  const [missing, setMissing] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => setName(saved), [saved]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setMissing(true);
      return;
    }
    try {
      setBusy(true);
      await userService.updateUserProfile({ name: name.trim() });
      toast.success(t('account.nameSaved'));
      onSaved();
    } catch (err) {
      console.error('Failed to update name:', err);
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} noValidate className="flex flex-wrap items-start gap-3">
      <Input
        label={t('account.fullName')}
        wrapClassName="min-w-0 flex-1 basis-64"
        dir="auto"
        autoComplete="name"
        value={name}
        onChange={(e) => {
          setName(e.target.value);
          setMissing(false);
        }}
        error={missing ? t('account.nameMissing') : undefined}
      />
      <Button type="submit" isLoading={busy} disabled={name.trim() === saved} className="sm:mt-7.5">
        {t('account.saveName')}
      </Button>
    </form>
  );
};

type PasswordField = 'current' | 'next' | 'confirm';

const PasswordForm: React.FC = () => {
  const { t } = useTranslation();
  const empty = { current: '', next: '', confirm: '' };
  const [values, setValues] = useState(empty);
  const [errors, setErrors] = useState<Partial<Record<PasswordField, string>>>({});
  const [busy, setBusy] = useState(false);

  const field = (name: PasswordField) => ({
    type: 'password',
    value: values[name],
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => {
      setValues((v) => ({ ...v, [name]: e.target.value }));
      setErrors((all) => ({ ...all, [name]: undefined }));
    },
    error: errors[name],
  });

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const next: typeof errors = {};
    if (!values.current) next.current = t('account.errCurrent');
    if (values.next.length < 6) next.next = t('account.errShort');
    if (values.confirm !== values.next) next.confirm = t('account.errMatch');
    setErrors(next);
    if (Object.keys(next).length > 0) {
      requestAnimationFrame(() => form.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus());
      return;
    }
    try {
      setBusy(true);
      // The API saves the name and the password together and refuses a change without a name, so send the saved one along
      const { name } = await userService.getUserProfile();
      await userService.updateUserProfile({ name, currentPassword: values.current, newPassword: values.next });
      toast.success(t('account.passwordSaved'));
      setValues(empty);
    } catch (err) {
      console.error('Failed to change password:', err);
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} noValidate className="grid gap-5">
      <Input label={t('account.currentPassword')} autoComplete="current-password" wrapClassName="sm:max-w-[calc(50%-0.625rem)]" {...field('current')} />
      <div className="grid gap-5 sm:grid-cols-2">
        <Input label={t('account.newPassword')} hint={t('account.passwordHint')} autoComplete="new-password" {...field('next')} />
        <Input label={t('account.confirmPassword')} autoComplete="new-password" {...field('confirm')} />
      </div>
      <div>
        <Button type="submit" isLoading={busy}>
          {t('account.changePassword')}
        </Button>
      </div>
    </form>
  );
};

export const ProfilePage: React.FC = () => {
  const { t } = useTranslation();
  const { user } = useAuthStore();
  const { data, loading, failed, refreshing, reload } = useLoad<AccountData>(
    async () => {
      const [profile, request] = await Promise.all([userService.getUserProfile(), userService.getUpgradeStatus().catch(() => null)]);
      return { profile, request: request || null };
    },
    { profile: null, request: null },
  );
  const { profile, request } = data;
  const [copied, setCopied] = useState(false);
  const [cancelling, setCancelling] = useState<string | null>(null);
  const role = profile?.roleName ?? user?.role;
  const notGiven = t('common.notGiven');
  const basic = user?.role === enRoles.BasicUser;
  const waiting = request ? ['pending', 'approved'].includes(requestState(request.status)) : false;

  const copyId = async () => {
    if (!profile || !(await copyText(profile.publicId))) return;
    setCopied(true);
    toast.success(t('account.idCopied'));
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title={t('account.title')}
        lead={t(!basic ? 'account.lead' : waiting ? 'account.leadWaiting' : 'account.leadBasic')}
        onRefresh={reload}
        actions={
          basic &&
          !waiting && (
            <Link to="/user/upgrades" className={buttonClass()}>
              {t('account.askRole')}
            </Link>
          )
        }
      />

      {request && requestState(request.status) !== 'deleted' && (
        <LatestRoleRequest
          request={request}
          onCancel={() => setCancelling(request.id)}
          action={
            <Link to="/user/upgrades" className={buttonClass('quiet', 'sm')}>
              {t('account.seeRequests')}
            </Link>
          }
        />
      )}

      {failed ? (
        <LoadFailed onRetry={reload} busy={refreshing} />
      ) : (
        <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_22rem]">
          <div className="space-y-6">
            <Section title={t('account.nameTitle')}>
              {loading ? <Skeleton className="h-18 w-full" /> : <NameForm name={profile?.name ?? ''} onSaved={reload} />}
            </Section>
            <Section title={t('account.passwordTitle')}>
              <PasswordForm />
            </Section>
          </div>

          <Aside title={t('account.detailsTitle')} className="max-lg:order-first">
            {loading ? (
              <div className="space-y-4">
                {[0, 1, 2, 3].map((i) => (
                  <Skeleton key={i} className="h-5 w-4/5" />
                ))}
              </div>
            ) : (
              <>
                <div className="mt-4 mb-5 flex items-center gap-4 border-b border-rule pb-5">
                  <Avatar size="lg" name={profile?.name} />
                  <div className="min-w-0">
                    <p className="font-medium break-words">
                      <bdi>{profile?.name}</bdi>
                    </p>
                    <p className="text-sm text-ink-soft">
                      <Role role={role} />
                    </p>
                  </div>
                </div>
                <DetailList
                  stacked
                  items={[
                    { label: t('account.username'), value: <bdi>{profile?.username}</bdi> },
                    { label: t('account.email'), value: <bdi className="break-all">{profile?.email || notGiven}</bdi> },
                    { label: t('account.phone'), value: <bdi dir="ltr">{profile?.phoneNumber || notGiven}</bdi> },
                    { label: t('account.created'), value: formatDate(profile?.createdAt, notGiven) },
                    {
                      label: t('account.id'),
                      wide: true,
                      value: (
                        <>
                          <span className="flex items-center gap-1">
                            <bdi dir="ltr" className="min-w-0 text-sm break-all">
                              {profile?.publicId || notGiven}
                            </bdi>
                            <IconButton label={t('account.copyId')} onClick={copyId} className="-my-2">
                              {copied ? <Check /> : <Copy />}
                            </IconButton>
                          </span>
                          <span className="mt-1 block text-sm font-normal text-ink-soft">{t('account.idHint')}</span>
                        </>
                      ),
                    },
                  ]}
                />
              </>
            )}
          </Aside>
        </div>
      )}

      <CancelRoleRequest requestId={cancelling} onClose={() => setCancelling(null)} onCancelled={reload} />
    </div>
  );
};
