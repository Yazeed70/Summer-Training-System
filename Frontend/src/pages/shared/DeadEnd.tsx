import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Logo } from '../../components/brand/Logo';
import { Preferences } from '../../components/brand/Preferences';
import { buttonClass } from '../../components/ui';

/** A line that stops short, for addresses that lead nowhere or to someone else's page. */
export const DeadEnd: React.FC<{ title: string; body: string; action: string }> = ({ title, body, action }) => {
  const { t } = useTranslation();
  const app = t('common.appName');
  useEffect(() => {
    document.title = `${title} | ${app}`;
  }, [title, app]);

  return (
    <div className="flex min-h-dvh flex-col">
      <header className="flex h-(--bar-height) items-center justify-between border-b border-rule bg-canvas px-(--gutter)">
        <Logo />
        <div className="-me-2.5">
          <Preferences />
        </div>
      </header>
      <main className="flex flex-1 flex-col justify-center pb-24">
        <div className="relative h-8" aria-hidden>
          <span className="absolute inset-s-0 top-1/2 h-[11px] w-[calc(var(--gutter)+6rem)] -translate-y-1/2 bg-stop" />
          <span className="absolute inset-s-[calc(var(--gutter)+6rem)] top-1/2 h-8 w-[11px] -translate-y-1/2 rounded-full bg-stop" />
        </div>
        <div className="px-(--gutter)">
          <h1 className="mt-7 font-display text-2xl font-semibold sm:text-3xl">{title}</h1>
          <p className="mt-3 max-w-[52ch] text-ink-soft">{body}</p>
          <Link to="/" className={buttonClass('primary', 'lg', 'mt-7')}>
            {action}
          </Link>
        </div>
      </main>
    </div>
  );
};
