import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Mail, Phone } from 'lucide-react';
import { studentService } from '../../api/studentService';
import { CollegeAdvisorDto, CollegeDocumentDto, StudentProfileResponseDto } from '../../types/dashboard';
import { useLoad } from '../../hooks/useLoad';
import { formatDate, matches } from '../../lib/format';
import {
  Aside,
  Avatar,
  Button,
  buttonClass,
  DocumentRow,
  EmptyState,
  FileViewerModal,
  LoadFailed,
  NoMatches,
  PageHeader,
  SearchField,
  Section,
  SkeletonRows,
} from '../../components/ui';
import { Steps } from '../../components/brand/Steps';

interface CollegeData {
  profile: StudentProfileResponseDto | null;
  advisors: CollegeAdvisorDto[];
  documents: CollegeDocumentDto[];
}

export const StudentCollegePage: React.FC = () => {
  const { t } = useTranslation();
  const { data, loading, failed, refreshing, reload } = useLoad<CollegeData>(
    async () => {
      const [profile, advisors, documents] = await Promise.all([
        studentService.getMyProfile().catch(() => null),
        studentService.getCollegeAdvisor().catch(() => null),
        studentService.getCollegeDocuments().catch(() => null),
      ]);
      if (!profile && !advisors && !documents) throw new Error('No college data');
      return { profile, advisors: advisors ?? [], documents: documents ?? [] };
    },
    { profile: null, advisors: [], documents: [] },
  );
  const [query, setQuery] = useState('');
  const [viewing, setViewing] = useState<CollegeDocumentDto | null>(null);
  const { profile, advisors, documents } = data;
  const shown = documents.filter((doc) => matches(query, doc.title));

  if (failed) {
    return (
      <div className="space-y-6">
        <PageHeader title={t('nav.myCollege')} />
        <LoadFailed onRetry={reload} busy={refreshing} />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader title={profile?.collegeName || t('nav.myCollege')} tabTitle={t('nav.myCollege')} lead={t('student.college.lead')} />

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="space-y-6">
          <Section
            flush
            title={t('student.college.documents')}
            actions={documents.length > 3 && <SearchField value={query} onChange={setQuery} placeholder={t('student.college.search')} />}
          >
            {loading ? (
              <SkeletonRows className="px-(--pad)" />
            ) : documents.length === 0 ? (
              <EmptyState className="pt-4" title={t('student.college.noDocuments')} body={t('student.college.noDocumentsBody')} />
            ) : shown.length === 0 ? (
              <NoMatches className="pt-4" onClear={() => setQuery('')} />
            ) : (
              <ul className="divide-y divide-rule border-t border-rule">
                {shown.map((doc) => (
                  <DocumentRow
                    key={doc.id}
                    title={doc.title}
                    meta={doc.uploadedAt && t('student.college.added', { date: formatDate(doc.uploadedAt) })}
                    actions={
                      <Button variant="outline" size="sm" onClick={() => setViewing(doc)}>
                        {t('student.college.view')}
                      </Button>
                    }
                  />
                ))}
              </ul>
            )}
          </Section>

          <Section title={t('student.college.howTitle')}>
            <Steps
              line="student"
              items={(['letter', 'approval', 'reports', 'help'] as const).map((step) => ({
                title: t(`student.college.how.${step}.title`),
                body: t(`student.college.how.${step}.body`),
              }))}
            />
          </Section>
        </div>

        <Aside title={t('student.college.contacts')}>
          {loading ? (
            <SkeletonRows rows={2} />
          ) : advisors.length === 0 ? (
            <p className="text-ink-soft">{t('student.college.noContacts')}</p>
          ) : (
            <ul className="space-y-5">
              {advisors.map((advisor, index) => (
                <li key={advisor.email || index}>
                  <div className="flex items-center gap-3">
                    <Avatar name={advisor.name} line="college" />
                    <div className="min-w-0">
                      <p className="font-medium">
                        <bdi>{advisor.name}</bdi>
                      </p>
                      <p className="text-sm text-ink-soft">
                        <bdi>{advisor.jobTitle || t('student.college.coordinator')}</bdi>
                      </p>
                    </div>
                  </div>
                  {(advisor.email || advisor.phoneNumber) && (
                    <div className="mt-3 flex flex-wrap gap-2">
                      {advisor.email && (
                        <a href={`mailto:${advisor.email}`} className={buttonClass('outline', 'sm')} title={advisor.email}>
                          <Mail className="size-4" aria-hidden />
                          {t('student.college.email')}
                        </a>
                      )}
                      {advisor.phoneNumber && (
                        <a href={`tel:${advisor.phoneNumber}`} className={buttonClass('outline', 'sm')} title={advisor.phoneNumber}>
                          <Phone className="size-4" aria-hidden />
                          {t('student.college.call')}
                        </a>
                      )}
                    </div>
                  )}
                </li>
              ))}
            </ul>
          )}
        </Aside>
      </div>

      <FileViewerModal
        isOpen={viewing !== null}
        onClose={() => setViewing(null)}
        title={t('student.college.document')}
        fileName={viewing?.title || t('student.college.document')}
        fetchBlob={() => studentService.downloadCollegeDocumentBlob(viewing!.id)}
      />
    </div>
  );
};
