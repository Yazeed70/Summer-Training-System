import React from 'react';
import { useTranslation } from 'react-i18next';
import { partyOf, roleKey } from '../../lib/status';
import { Party } from '../ui';

/** The role of an account, marked with the line of the party it belongs to. */
export const Role: React.FC<{ role: unknown }> = ({ role }) => {
  const { t } = useTranslation();
  return <Party line={partyOf(role)}>{t(`roles.${roleKey(role)}`)}</Party>;
};
