import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Plus, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { collegeService } from '../../api/collegeService';
import { CollegeDocumentDto } from '../../types/dashboard';
import { formatDate, isolate, matches } from '../../lib/format';
import {
  Button,
  ConfirmModal,
  Dialog,
  DocumentRow,
  EmptyState,
  FileInput,
  FileViewerModal,
  IconButton,
  Input,
  NoMatches,
  SearchField,
  Section,
  SkeletonRows,
} from '../ui';

const formatOf = (path?: string) => path?.split('.').pop()?.toUpperCase() || 'PDF';

const UploadDialog: React.FC<{ isOpen: boolean; onClose: () => void; onUploaded: () => void }> = ({ isOpen, onClose, onUploaded }) => {
  const { t } = useTranslation();
  const [title, setTitle] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [checked, setChecked] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setTitle('');
    setFile(null);
    setChecked(false);
  }, [isOpen]);

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!title.trim() || !file) {
      setChecked(true);
      const form = e.currentTarget;
      requestAnimationFrame(() => form.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus());
      return;
    }
    try {
      setBusy(true);
      await collegeService.uploadCollegeDocument({ title: title.trim(), file });
      toast.success(t('college.documents.uploaded'));
      onUploaded();
    } catch (err) {
      console.error('Failed to upload document:', err);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Dialog
      isOpen={isOpen}
      onClose={onClose}
      title={t('college.documents.add')}
      subtitle={t('college.documents.hint')}
      footer={
        <>
          <Button variant="quiet" onClick={onClose} disabled={busy}>
            {t('common.cancel')}
          </Button>
          <Button type="submit" form="document-form" isLoading={busy}>
            {t('college.documents.upload')}
          </Button>
        </>
      }
    >
      <form id="document-form" onSubmit={submit} noValidate className="space-y-5">
        <Input
          data-autofocus
          label={t('college.documents.name')}
          hint={t('college.documents.nameHint')}
          error={checked && !title.trim() ? t('college.documents.errName') : undefined}
          dir="auto"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
        <FileInput
          label={t('college.documents.file')}
          hint={t('college.documents.fileHint')}
          error={checked && !file ? t('college.documents.errFile') : undefined}
          accept=".pdf,.docx,.doc,.png,.jpg,.jpeg"
          file={file}
          onChange={setFile}
        />
      </form>
    </Dialog>
  );
};

interface CollegeDocumentsProps {
  documents: CollegeDocumentDto[];
  loading: boolean;
  onChange: () => void;
}

/** The files a college shares with all its students: add, find, open and delete them. */
export const CollegeDocuments: React.FC<CollegeDocumentsProps> = ({ documents, loading, onChange }) => {
  const { t } = useTranslation();
  const [query, setQuery] = useState('');
  const [adding, setAdding] = useState(false);
  const [viewing, setViewing] = useState<CollegeDocumentDto | null>(null);
  const [deleting, setDeleting] = useState<CollegeDocumentDto | null>(null);
  const [busy, setBusy] = useState(false);
  const shown = documents.filter((doc) => matches(query, doc.title));

  const remove = async () => {
    if (!deleting) return;
    try {
      setBusy(true);
      await collegeService.deleteCollegeDocument(deleting.id);
      toast.success(t('college.documents.deleted'));
      setDeleting(null);
      onChange();
    } catch (err) {
      console.error('Failed to delete document:', err);
    } finally {
      setBusy(false);
    }
  };

  const addButton = (
    <Button variant="outline" icon={<Plus />} onClick={() => setAdding(true)}>
      {t('college.documents.add')}
    </Button>
  );

  return (
    <Section
      flush
      id="documents"
      title={t('college.documents.title')}
      hint={t('college.documents.hint')}
      className="scroll-mt-28"
      actions={
        !loading &&
        documents.length > 0 && (
          <>
            {documents.length > 3 && <SearchField value={query} onChange={setQuery} placeholder={t('college.documents.search')} className="sm:w-64" />}
            {addButton}
          </>
        )
      }
    >
      {loading ? (
        <SkeletonRows className="px-(--pad)" />
      ) : documents.length === 0 ? (
        <EmptyState className="pt-4" title={t('college.documents.empty')} body={t('college.documents.emptyBody')} action={addButton} />
      ) : shown.length === 0 ? (
        <NoMatches className="pt-4" onClear={() => setQuery('')} />
      ) : (
        <ul className="divide-y divide-rule border-t border-rule">
          {shown.map((doc) => (
            <DocumentRow
              key={doc.id}
              title={doc.title}
              meta={
                doc.uploadedAt
                  ? t('college.documents.meta', { format: formatOf(doc.filePath), date: formatDate(doc.uploadedAt) })
                  : formatOf(doc.filePath)
              }
              actions={
                <>
                  <Button variant="outline" size="sm" onClick={() => setViewing(doc)}>
                    {t('college.documents.view')}
                  </Button>
                  <IconButton tone="danger" label={t('college.documents.deleteNamed', { name: doc.title })} onClick={() => setDeleting(doc)}>
                    <Trash2 />
                  </IconButton>
                </>
              }
            />
          ))}
        </ul>
      )}

      <UploadDialog
        isOpen={adding}
        onClose={() => setAdding(false)}
        onUploaded={() => {
          setAdding(false);
          onChange();
        }}
      />
      <FileViewerModal
        isOpen={viewing !== null}
        onClose={() => setViewing(null)}
        title={t('college.documents.one')}
        fileName={viewing?.title || 'College_Document'}
        fetchBlob={() => collegeService.downloadCollegeDocumentBlob(viewing!.id)}
      />
      <ConfirmModal
        isOpen={deleting !== null}
        onClose={() => setDeleting(null)}
        onConfirm={remove}
        isLoading={busy}
        title={t('college.documents.deleteTitle')}
        message={t('college.documents.deleteBody', { name: isolate(deleting?.title) })}
        confirmText={t('college.documents.delete')}
      />
    </Section>
  );
};
