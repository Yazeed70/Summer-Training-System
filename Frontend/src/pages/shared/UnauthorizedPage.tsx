import React from 'react';
import { useTranslation } from 'react-i18next';
import { DeadEnd } from './DeadEnd';

export const UnauthorizedPage: React.FC = () => {
  const { t } = useTranslation();
  return <DeadEnd title={t('unauthorized.title')} body={t('unauthorized.body')} action={t('unauthorized.action')} />;
};
