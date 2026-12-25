import React, { useEffect } from 'react';
import { Outlet } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { PublicHeader } from '../components/brand/PublicHeader';
import { RouteMap } from '../components/brand/RouteMap';

export const AuthHeading: React.FC<{ title: string; lead: string }> = ({ title, lead }) => {
  const { t } = useTranslation();
  const app = t('common.appName');
  useEffect(() => {
    document.title = `${title} | ${app}`;
  }, [title, app]);

  return (
    <>
      <h1 className="text-3xl font-bold">{title}</h1>
      <p className="mt-2 text-ink-soft">{lead}</p>
    </>
  );
};

/** The form on a card. With room beside it, the student line leaves the card and runs through the training. */
export const AuthLayout: React.FC = () => (
  <div className="flex min-h-dvh flex-col">
    <PublicHeader />
    <div className="relative flex-1 px-(--gutter) pt-8 pb-16 sm:pt-14">
      <main className="auth-card">
        <Outlet />
      </main>
      <RouteMap className="absolute inset-y-0 end-0 start-[calc(var(--gutter)+var(--auth-card))] hidden overflow-hidden lg:block" />
    </div>
  </div>
);
