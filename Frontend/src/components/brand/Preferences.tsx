import React from 'react';
import { Moon, Sun } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useThemeStore } from '../../store/useThemeStore';
import { useLanguage } from '../../hooks/useLanguage';
import { IconButton } from '../ui/Button';
import { cn } from '../../lib/cn';

/** Language and light or dark, shared by the sign-in pages and the app. */
export const Preferences: React.FC<{ onDark?: boolean }> = ({ onDark }) => {
  const { t } = useTranslation();
  const { theme, toggleTheme } = useThemeStore();
  const { otherLanguage, otherLang, toggleLanguage } = useLanguage();

  return (
    <div className="flex items-center gap-1">
      <button
        type="button"
        onClick={toggleLanguage}
        lang={otherLang}
        className={cn(
          'h-10 rounded-full px-3.5 text-sm font-medium transition-colors',
          onDark ? 'text-header-ink hover:bg-header-raise focus-visible:outline-[#ffbd43]' : 'text-ink hover:bg-haze-deep',
        )}
      >
        {otherLanguage}
      </button>
      <IconButton
        tone={onDark ? 'header' : 'ink'}
        label={theme === 'dark' ? t('common.useLight') : t('common.useDark')}
        onClick={toggleTheme}
        className={onDark ? undefined : 'text-ink'}
      >
        {theme === 'dark' ? <Sun /> : <Moon />}
      </IconButton>
    </div>
  );
};
