import React, { useEffect } from 'react';
import { Outlet } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Logo } from '../components/brand/Logo';
import { Preferences } from '../components/brand/Preferences';
import { RouteMap } from '../components/brand/RouteMap';

/** The page title sits on the student line, which runs on into the map beside it. */
export const AuthHeading: React.FC<{ title: string; lead: string }> = ({ title, lead }) => {
  const { t } = useTranslation();
  const app = t('common.appName');
  useEffect(() => {
    document.title = `${title} | ${app}`;
  }, [title, app]);

  return (
    <>
      <div className="auth-heading">
        <h1 className="font-display text-3xl font-semibold">{title}</h1>
        <span className="auth-heading__line" aria-hidden />
        <span className="auth-heading__marker" aria-hidden />
      </div>
      <p className="mt-9 max-w-md text-ink-soft">{lead}</p>
    </>
  );
};

export const AuthLayout: React.FC = () => {
  const { t } = useTranslation();
  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[minmax(27rem,2fr)_3fr]">
      <main className="relative px-(--auth-gutter) pb-16">
        <div className="-mx-(--auth-gutter) flex h-(--bar-height) items-center justify-between bg-header px-(--auth-gutter) lg:absolute lg:inset-x-0 lg:top-9 lg:mx-0 lg:h-auto lg:bg-transparent">
          <Logo onDark className="lg:hidden" />
          <Logo className="hidden lg:inline-flex" />
          <div className="-me-2.5 lg:hidden">
            <Preferences onDark />
          </div>
        </div>
        <Outlet />
      </main>

      <aside className="relative hidden overflow-hidden bg-header lg:block">
        <RouteMap className="absolute inset-0" />
        <div className="absolute end-6 top-6">
          <Preferences onDark />
        </div>
        <p className="absolute end-10 top-24 w-[min(23rem,46%)] font-display text-xl leading-snug font-medium text-header-ink">{t('map.caption')}</p>
      </aside>
    </div>
  );
};
