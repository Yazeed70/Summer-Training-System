import React from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { UpgradeRequestDetailsDto } from '../../types/dashboard';
import { enRoles } from '../../types/enums';
import { useAuthStore } from '../../store/useAuthStore';
import { partyOf, requestState, roleKey } from '../../lib/status';
import { formatDate } from '../../lib/format';
import { Avatar, Button, RequestStatus } from '../ui';
import { organisationOf, reviewerLine } from './RoleRequest';

interface LatestRoleRequestProps {
  request: UpgradeRequestDetailsDto;
  onCancel: () => void;
  /** The link to the full request. */
  action?: React.ReactNode;
}

/** Where someone's latest request for a role stands, and what they can do about it. */
export const LatestRoleRequest: React.FC<LatestRoleRequestProps> = ({ request, onCancel, action }) => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { user, logout } = useAuthStore();
  const state = requestState(request.status);
  // The role is stored in the sign-in token, so a new one starts with the next sign-in.
  const mustSignIn = state === 'approved' && user?.role === enRoles.BasicUser;

  return (
    <section className="panel flex flex-col gap-x-10 gap-y-5 p-(--pad) md:flex-row md:items-start md:justify-between">
      <div className="flex min-w-0 gap-4">
        <Avatar place size="lg" name={organisationOf(request)} line={partyOf(request.requestedRole)} className="max-sm:hidden" />
        <div className="min-w-0">
          <h2 className="font-display text-lg font-semibold">{t('roleRequest.latest', { role: t(`roles.${roleKey(request.requestedRole)}`) })}</h2>
          <p className="mt-0.5">
            <bdi>{organisationOf(request)}</bdi>
          </p>
          <p className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1 text-sm text-ink-soft">
            <RequestStatus status={request.status} by={reviewerLine(request.requestedRole)} />
            {request.createdAt && <span>{t('roleRequest.sentOn', { date: formatDate(request.createdAt) })}</span>}
            {request.officialEmail && <bdi className="break-all">{request.officialEmail}</bdi>}
          </p>
          {request.comment && (
            <p className="mt-3 max-w-prose">
              <span className="text-ink-soft">{t(state === 'rejected' ? 'roleRequest.whyRejected' : 'roleRequest.note')}</span>{' '}
              <bdi className="whitespace-pre-line">{request.comment}</bdi>
            </p>
          )}
          {mustSignIn && <p className="mt-3 font-medium">{t('roleRequest.signInAgain')}</p>}
        </div>
      </div>
      <div className="flex shrink-0 flex-wrap gap-2 max-md:-ms-3.5">
        {action}
        {state === 'pending' && (
          <Button variant="dangerQuiet" size="sm" onClick={onCancel}>
            {t('roleRequest.cancel')}
          </Button>
        )}
        {mustSignIn && (
          <Button
            size="sm"
            className="max-md:ms-3.5"
            onClick={() => {
              logout();
              navigate('/login');
            }}
          >
            {t('roleRequest.signIn')}
          </Button>
        )}
      </div>
    </section>
  );
};
