import { useTranslation } from 'react-i18next';

export const useLanguage = () => {
  const { i18n } = useTranslation();
  const isArabic = i18n.language === 'ar';
  return {
    isArabic,
    /** The language you would switch to, written in its own script. */
    otherLanguage: isArabic ? 'English' : 'العربية',
    otherLang: isArabic ? 'en' : 'ar',
    toggleLanguage: () => i18n.changeLanguage(isArabic ? 'en' : 'ar'),
  };
};
