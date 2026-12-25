import React from 'react';
import { useTranslation } from 'react-i18next';
import { DeadEnd } from './DeadEnd';

export const NotFoundPage: React.FC = () => {
  const { t } = useTranslation();
  return <DeadEnd title={t('notFound.title')} body={t('notFound.body')} action={t('notFound.action')} />;
};
