import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link, Outlet, ScrollRestoration, useLocation, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ChevronDown, LogOut, UserRound } from 'lucide-react';
import { useAuthStore } from '../store/useAuthStore';
import { enRoles } from '../types/enums';
import { partyOf, roleKey } from '../lib/status';
import { cn } from '../lib/cn';
import { Logo } from '../components/brand/Logo';
import { LineNav, type NavLine, type NavStop } from '../components/brand/LineNav';
import { Preferences } from '../components/brand/Preferences';
import { Avatar } from '../components/ui';

const lines: Record<enRoles, NavLine> = {
  [enRoles.SuperAdmin]: 'admin',
  [enRoles.CollegeRep]: 'college',
  [enRoles.CompanyRep]: 'company',
  [enRoles.Student]: 'student',
  [enRoles.BasicUser]: 'unassigned',
};

const useStops = (role?: enRoles): NavStop[] => {
  const { t } = useTranslation();
  switch (role) {
    case undefined:
      return [];
    case enRoles.SuperAdmin:
      return [
        { to: '/admin', label: t('nav.overview'), end: true },
        { to: '/admin/users', label: t('nav.users') },
        { to: '/admin/colleges', label: t('nav.colleges') },
        { to: '/admin/companies', label: t('nav.companies') },
        { to: '/admin/upgrades', label: t('nav.roleRequests') },
      ];
    case enRoles.CollegeRep:
      return [
        { to: '/college', label: t('nav.overview'), end: true },
        { to: '/college/pending-requests', label: t('nav.requests') },
        { to: '/college/students', label: t('nav.students') },
        { to: '/college/templates', label: t('nav.templates') },
        { to: '/college/evaluations', label: t('nav.reports') },
        { to: '/college/profile', label: t('nav.collegeProfile') },
      ];
    case enRoles.CompanyRep:
      return [
        { to: '/company', label: t('nav.overview'), end: true },
        { to: '/company/trainees', label: t('nav.trainees') },
        { to: '/company/templates', label: t('nav.templates') },
        { to: '/company/evaluations', label: t('nav.reports') },
        { to: '/company/profile', label: t('nav.companyProfile') },
      ];
    case enRoles.Student:
      return [
        { to: '/student', label: t('nav.myTraining'), end: true },
        { to: '/student/reports', label: t('nav.reports') },
        { to: '/student/college', label: t('nav.myCollege') },
      ];
    default:
      return [
        { to: '/profile', label: t('nav.account'), end: true },
        { to: '/user/upgrades', label: t('nav.getRole') },
        { to: '/user/colleges', label: t('nav.colleges') },
        { to: '/user/companies', label: t('nav.companies') },
      ];
  }
};

const AccountMenu: React.FC = () => {
  const { t } = useTranslation();
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  const name = user?.fullName || user?.username || user?.email || '';
  const role = t(`roles.${roleKey(user?.role)}`);
  const item = 'flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-start text-sm font-medium hover:bg-haze-deep [&_svg]:size-4.5 [&_svg]:text-ink-soft';

  return (
    <div ref={rootRef} className="relative">
      <button
        ref={triggerRef}
        type="button"
        aria-expanded={open}
        aria-controls="account-menu"
        aria-label={t('nav.accountMenu', { name })}
        onClick={() => setOpen((v) => !v)}
        className="flex h-12 items-center gap-2.5 rounded-full ps-1.5 pe-2.5 transition-colors hover:bg-haze-deep aria-expanded:bg-haze-deep"
      >
        <Avatar name={name} line={partyOf(user?.role)} className="size-9" />
        <span className="hidden max-w-44 text-start leading-tight sm:block">
          <span className="block truncate text-sm font-medium">{name}</span>
          <span className="block truncate text-xs text-ink-soft">{role}</span>
        </span>
        <ChevronDown className={cn('size-4 transition-transform', open && 'rotate-180')} aria-hidden />
      </button>

      {open && (
        <div
          id="account-menu"
          className="absolute end-0 z-40 mt-2 w-64 rounded-2xl bg-canvas p-2 text-ink shadow-[0_12px_40px_rgb(13_20_31/0.24)] ring-1 ring-rule"
        >
          <div className="px-3 pt-2 pb-3">
            <p className="truncate font-medium">{name}</p>
            <p className="truncate text-sm text-ink-soft">{user?.email || (user?.username ? `@${user.username}` : '')}</p>
            <p className="mt-1 text-sm text-ink-soft sm:hidden">{role}</p>
          </div>
          <Link to="/profile" className={item} onClick={() => setOpen(false)}>
            <UserRound aria-hidden />
            {t('nav.account')}
          </Link>
          <button
            type="button"
            className={item}
            onClick={() => {
              logout();
              navigate('/login');
            }}
          >
            <LogOut className="rtl:-scale-x-100" aria-hidden />
            {t('common.logout')}
          </button>
        </div>
      )}
    </div>
  );
};

export const DashboardLayout: React.FC = () => {
  const { t } = useTranslation();
  const { user } = useAuthStore();
  const stops = useStops(user?.role);
  const line = user?.role ? lines[user.role] : 'unassigned';

  // On the root, so that dialogs and side panels wear the colours of the role too.
  useLayoutEffect(() => {
    const root = document.documentElement;
    root.dataset.role = line;
    return () => {
      delete root.dataset.role;
    };
  }, [line]);

  return (
    <div className="flex min-h-dvh flex-col">
      <a
        href="#main"
        className="fixed start-4 top-3 z-50 -translate-y-24 rounded-full bg-ink px-5 py-2.5 font-medium text-canvas focus:translate-y-0"
      >
        {t('nav.skip')}
      </a>

      {/* The top row scrolls away and the line stays. */}
      <header className="sticky top-[calc(var(--bar-height)*-1)] z-30">
        <div className="relative z-10 flex h-(--bar-height) items-center justify-between gap-4 bg-canvas px-(--gutter) pt-1">
          <Link to="/" className="rounded-xl" aria-label={t('nav.home')}>
            <Logo className="max-[26rem]:[&>span:last-child]:sr-only" />
          </Link>
          <div className="-me-2.5 flex items-center gap-1">
            <Preferences />
            <AccountMenu />
          </div>
        </div>
        <LineNav stops={stops} line={line} />
      </header>

      <main id="main" tabIndex={-1} className="w-full flex-1 px-(--gutter) pt-8 pb-20 outline-none sm:pt-10">
        <Outlet />
      </main>
      <ScrollRestoration />
    </div>
  );
};
