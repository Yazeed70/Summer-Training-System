import React, { useEffect, useRef, useState } from 'react';
import { Download } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Dialog } from './Overlay';
import { Button } from './Button';

export interface FileViewerModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  fetchBlob?: () => Promise<Blob>;
  blobUrl?: string | null;
  fileName?: string;
}

const extensionFor = (mime: string) =>
  mime.includes('png') ? '.png' : mime.includes('jpeg') || mime.includes('jpg') ? '.jpg' : mime.includes('pdf') ? '.pdf' : '';

export const FileViewerModal: React.FC<FileViewerModalProps> = ({
  isOpen,
  onClose,
  title,
  fetchBlob,
  blobUrl: externalUrl,
  fileName = 'document',
}) => {
  const { t } = useTranslation();
  const [url, setUrl] = useState<string | null>(null);
  const [mime, setMime] = useState('');
  const [state, setState] = useState<'loading' | 'ready' | 'failed'>('loading');

  // Callers pass an inline function, so read it through a ref: the file is fetched once per opening.
  const fetchRef = useRef(fetchBlob);
  fetchRef.current = fetchBlob;

  useEffect(() => {
    if (!isOpen) return;
    let created: string | null = null;
    let cancelled = false;

    if (externalUrl) {
      setUrl(externalUrl);
      setState('ready');
    } else if (fetchRef.current) {
      setState('loading');
      fetchRef
        .current()
        .then((blob) => {
          if (cancelled) return;
          created = URL.createObjectURL(blob);
          setMime(blob.type);
          setUrl(created);
          setState('ready');
        })
        .catch((err) => {
          if (cancelled) return;
          console.error('Failed to load file:', err);
          setState('failed');
        });
    }

    return () => {
      cancelled = true;
      if (created) URL.revokeObjectURL(created);
      setUrl(null);
      setMime('');
    };
  }, [isOpen, externalUrl]);

  const download = () => {
    if (!url) return;
    const ext = extensionFor(mime);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', fileName.toLowerCase().endsWith(ext) ? fileName : `${fileName}${ext}`);
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  const isImage = mime.startsWith('image/') || /\.(jpe?g|png|webp|gif)/i.test(externalUrl ?? '');

  return (
    <Dialog
      isOpen={isOpen}
      onClose={onClose}
      size="xl"
      title={title ?? t('viewer.title')}
      subtitle={<bdi className="break-all">{fileName}</bdi>}
      footer={
        <>
          <Button variant="quiet" onClick={onClose}>
            {t('common.close')}
          </Button>
          <Button onClick={download} disabled={state !== 'ready'} icon={<Download />}>
            {t('viewer.download')}
          </Button>
        </>
      }
    >
      <div className="grid h-[min(58dvh,88dvh-12.5rem)] min-h-48 grid-cols-[minmax(0,1fr)] grid-rows-[minmax(0,1fr)] place-items-center overflow-hidden rounded-xl bg-haze">
        {state === 'loading' && <p className="text-sm text-ink-soft">{t('viewer.loading')}</p>}
        {state === 'failed' && (
          <p role="alert" className="max-w-sm px-6 text-center text-sm">
            {t('viewer.failed')}
          </p>
        )}
        {state === 'ready' &&
          url &&
          (isImage ? (
            <img src={url} alt={fileName} className="max-h-full max-w-full object-contain p-3" />
          ) : (
            <iframe src={url} title={fileName} className="size-full border-0 bg-white" />
          ))}
      </div>
    </Dialog>
  );
};
