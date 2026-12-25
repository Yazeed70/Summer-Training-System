import React from 'react';
import { useTranslation } from 'react-i18next';
import { Dialog } from '../ui';

export interface CompanyInfo {
  name: string;
  /** This college's students there. */
  students: { key: string; name: string; status: React.ReactNode }[];
}

/** A training company and which of the college's students are there. */
export const CompanyDialog: React.FC<{ company: CompanyInfo | null; onClose: () => void }> = ({ company, onClose }) => {
  const { t } = useTranslation();
  return (
    <Dialog
      isOpen={company !== null}
      onClose={onClose}
      title={<bdi>{company?.name}</bdi>}
      subtitle={t('people.companyStudents', { count: company?.students.length ?? 0 })}
    >
      <ul className="divide-y divide-rule">
        {company?.students.map(({ key, name, status }) => (
          <li key={key} className="flex flex-wrap items-center justify-between gap-x-6 gap-y-1 py-3">
            <bdi className="font-medium">{name}</bdi>
            {status}
          </li>
        ))}
      </ul>
    </Dialog>
  );
};
