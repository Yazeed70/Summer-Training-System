import React from 'react';
import { useTranslation } from 'react-i18next';

/** The first thing Tab reaches: past the header, straight to #main. */
export const SkipLink: React.FC = () => {
  const { t } = useTranslation();
  return (
    <a
      href="#main"
      className="fixed start-4 top-3 z-50 -translate-y-24 rounded-xl bg-ink px-5 py-2.5 font-medium text-canvas focus:translate-y-0"
    >
      {t('nav.skip')}
    </a>
  );
};
