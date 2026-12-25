import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { FileText } from 'lucide-react';
import { UpgradeRequestDetailsDto } from '../../types/dashboard';
import { partyOf, requestState, roleKey } from '../../lib/status';
import { formatDate } from '../../lib/format';
import { Avatar, Button, DetailList, FileViewerModal, MarkLine, Notice, RequestStatus, Sheet, Skeleton } from '../ui';
import { Role } from '../people/Role';

/** Students are checked by their college, representatives by an administrator. */
export const reviewerLine = (requestedRole?: string): MarkLine => (roleKey(requestedRole) === 'student' ? 'college' : 'ink');

export const organisationOf = (request: { collegeName?: string | null; companyName?: string | null }) =>
  request.collegeName || request.companyName || '';

interface RoleRequestSheetProps {
  isOpen: boolean;
  onClose: () => void;
  /** Null while it loads. */
  request: UpgradeRequestDetailsDto | null;
  fetchProof: (id: string) => Promise<Blob>;
  /** Buttons for whoever can answer or cancel the request. */
  actions?: React.ReactNode;
  /** The applicant's account, for whoever reviews the request. */
  accountId?: string;
  /** Whose colour a waiting request takes. Left out, it is the party that usually reviews this role. */
  by?: MarkLine;
}

/** Everything about one request for a role, with the document that backs it up. */
export const RoleRequestSheet: React.FC<RoleRequestSheetProps> = ({ isOpen, onClose, request, fetchProof, actions, accountId, by }) => {
  const { t } = useTranslation();
  const [proofOpen, setProofOpen] = useState(false);
  const state = requestState(request?.status);
  const notGiven = t('common.notGiven');

  return (
    <>
      <Sheet
        isOpen={isOpen}
        onClose={onClose}
        mark={request?.userName && <Avatar size="lg" name={request.userName} line={partyOf(request.requestedRole)} />}
        title={request ? <bdi>{request.userName || t('roleRequest.one')}</bdi> : t('roleRequest.one')}
        subtitle={request && <RequestStatus status={request.status} by={by ?? reviewerLine(request.requestedRole)} />}
        footer={
          request &&
          (actions || request.proofFilePath) && (
            <>
              {request.proofFilePath && (
                <Button variant="outline" icon={<FileText />} onClick={() => setProofOpen(true)} className="sm:me-auto">
                  {t('roleRequest.viewProof')}
                </Button>
              )}
              {actions}
            </>
          )
        }
      >
        {!request ? (
          <div className="space-y-4 pt-2" aria-busy="true">
            <Skeleton className="h-5 w-2/3" />
            <Skeleton className="h-5 w-1/2" />
            <Skeleton className="h-5 w-3/5" />
          </div>
        ) : (
          <div className="space-y-7 pt-2">
            {state === 'deleted' && <Notice>{t('roleRequest.cancelledNotice')}</Notice>}
            {request.comment && (
              <Notice tone={state === 'rejected' ? 'stop' : 'plain'} title={t(state === 'rejected' ? 'roleRequest.whyRejected' : 'roleRequest.note')}>
                <p dir="auto" className="whitespace-pre-line">
                  {request.comment}
                </p>
              </Notice>
            )}
            <DetailList
              items={[
                { label: t('roleRequest.role'), value: <Role role={request.requestedRole} /> },
                { label: t('roleRequest.sent'), value: formatDate(request.createdAt, notGiven) },
                {
                  label: t(request.companyName && !request.collegeName ? 'roleRequest.company' : 'roleRequest.college'),
                  value: <bdi>{organisationOf(request) || notGiven}</bdi>,
                  wide: true,
                },
                { label: t('roleRequest.officialEmail'), value: <bdi className="break-all">{request.officialEmail || notGiven}</bdi>, wide: true },
                Boolean(request.userEmail && request.userEmail !== request.officialEmail) && {
                  label: t('roleRequest.accountEmail'),
                  value: <bdi className="break-all">{request.userEmail}</bdi>,
                  wide: true,
                },
                Boolean(accountId) && {
                  label: t('account.id'),
                  value: (
                    <bdi className="break-all" dir="ltr">
                      {accountId}
                    </bdi>
                  ),
                  wide: true,
                },
                Boolean(request.reviewedByName) && { label: t('roleRequest.reviewedBy'), value: <bdi>{request.reviewedByName}</bdi> },
                Boolean(request.reviewedAt) && { label: t('roleRequest.reviewedOn'), value: formatDate(request.reviewedAt) },
              ]}
            />
          </div>
        )}
      </Sheet>
      <FileViewerModal
        isOpen={proofOpen && request !== null}
        onClose={() => setProofOpen(false)}
        title={t('roleRequest.proof')}
        fileName={`Proof_${request?.userName ?? ''}`}
        fetchBlob={() => fetchProof(request!.id)}
      />
    </>
  );
};
