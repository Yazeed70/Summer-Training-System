import React from 'react';
import { useTranslation } from 'react-i18next';
import { roleKey, type RoleKey } from '../../lib/status';
import { Party } from '../ui';

const lines: Record<RoleKey, React.ComponentProps<typeof Party>['line']> = {
  student: 'student',
  collegeRep: 'college',
  companyRep: 'company',
  superAdmin: 'ink',
  basicUser: 'none',
};

/** The role of an account, marked with the line of the party it belongs to. */
export const Role: React.FC<{ role: unknown }> = ({ role }) => {
  const { t } = useTranslation();
  const key = roleKey(role);
  return <Party line={lines[key]}>{t(`roles.${key}`)}</Party>;
};
