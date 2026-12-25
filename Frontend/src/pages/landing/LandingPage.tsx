import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Building2, Check, GraduationCap, Landmark } from 'lucide-react';
import { PublicHeader } from '../../components/brand/PublicHeader';
import { SkipLink } from '../../components/brand/SkipLink';
import { buttonClass, Tile, type TileTone } from '../../components/ui';
import { HeroScene } from './HeroScene';
import { STEPS } from './sample';
import { StepPicture } from './StepPicture';

const PARTIES: { key: 'student' | 'college' | 'company'; tone: TileTone; icon: React.ReactNode }[] = [
  { key: 'student', tone: 'student', icon: <GraduationCap /> },
  { key: 'college', tone: 'college', icon: <Landmark /> },
  { key: 'company', tone: 'company', icon: <Building2 /> },
];
const TASKS = ['one', 'two', 'three'] as const;
const FACTS = ['letter', 'unlisted', 'rejected', 'representative'] as const;

/** What the portal is and how a training runs through it, for visitors who are not signed in. */
export const LandingPage: React.FC = () => {
  const { t } = useTranslation();
  const app = t('common.appName');
  useEffect(() => {
    document.title = app;
  }, [app]);

  return (
    <div className="flex min-h-dvh flex-col">
      <SkipLink />

      <PublicHeader>
        <Link to="/login" className={buttonClass('quiet', 'sm', 'h-10')}>
          {t('common.login')}
        </Link>
        <Link to="/register" className={buttonClass('primary', 'sm', 'h-10 max-sm:hidden')}>
          {t('auth.createAccount')}
        </Link>
      </PublicHeader>

      <main id="main" tabIndex={-1} className="flex-1 overflow-x-clip outline-none">
        <section className="grid items-center gap-x-16 gap-y-12 px-(--gutter) pt-12 pb-20 sm:pt-16 lg:grid-cols-[minmax(0,1.08fr)_minmax(0,1fr)] lg:pt-20 lg:pb-28">
          <div>
            <h1 className="landing-title max-w-[17ch]">{t('landing.title')}</h1>
            <p className="mt-5 max-w-[46ch] text-lg text-ink-soft">{t('landing.lead')}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/register" className={buttonClass('primary', 'lg', 'shadow-raised')}>
                {t('auth.createAccount')}
              </Link>
              <Link to="/login" className={buttonClass('outline', 'lg')}>
                {t('common.login')}
              </Link>
            </div>
          </div>
          <HeroScene />
        </section>

        <section aria-labelledby="steps-title" className="px-(--gutter) pb-24 lg:pb-32">
          <h2 id="steps-title" className="landing-heading">
            {t('landing.steps.title')}
          </h2>
          <p className="mt-2.5 max-w-[56ch] text-ink-soft sm:text-lg">{t('landing.steps.lead')}</p>
          <ol className="journey">
            {STEPS.map((step, i) => (
              <li key={step} className="journey__stop">
                <StepPicture step={step} />
                <span className="journey__number" aria-hidden>
                  {i + 1}
                </span>
                <div className="journey__text">
                  <h3 className="text-lg font-bold">{t(`landing.steps.${step}.title`)}</h3>
                  <p className="mt-1 text-ink-soft">{t(`landing.steps.${step}.body`)}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section aria-labelledby="parties-title" className="px-(--gutter) pb-24 lg:pb-32">
          <h2 id="parties-title" className="landing-heading">
            {t('landing.parties.title')}
          </h2>
          <p className="mt-2.5 max-w-[56ch] text-ink-soft sm:text-lg">{t('landing.parties.lead')}</p>
          <div className="panel mt-10 grid divide-y divide-rule md:grid-cols-3 md:divide-x md:divide-y-0">
            {PARTIES.map(({ key, tone, icon }) => (
              <article key={key} className="p-6 lg:p-8">
                <Tile tone={tone}>{icon}</Tile>
                <h3 className="mt-5 text-lg font-bold">{t(`landing.parties.${key}.title`)}</h3>
                <ul className="mt-3 space-y-2.5">
                  {TASKS.map((task) => (
                    <li key={task} className="flex gap-2.5 text-ink-soft">
                      <Check className="mt-1 size-4 shrink-0 text-route" strokeWidth={2.75} aria-hidden />
                      {t(`landing.parties.${key}.${task}`)}
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </section>

        <section aria-labelledby="facts-title" className="grid gap-x-16 gap-y-8 px-(--gutter) pb-24 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.7fr)] lg:pb-32">
          <h2 id="facts-title" className="landing-heading">
            {t('landing.facts.title')}
          </h2>
          <dl className="border-t border-rule">
            {FACTS.map((fact) => (
              <div key={fact} className="grid gap-x-8 gap-y-1 border-b border-rule py-5 sm:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
                <dt className="font-bold">{t(`landing.facts.${fact}.title`)}</dt>
                <dd className="text-ink-soft">{t(`landing.facts.${fact}.body`)}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section aria-labelledby="last-title" className="px-(--gutter) pb-20 lg:pb-28">
          <div className="last-stop">
            <div>
              <h2 id="last-title" className="landing-heading">
                {t('landing.last.title')}
              </h2>
              <p className="mt-2.5 max-w-[44ch] text-ink-soft sm:text-lg">{t('landing.last.body')}</p>
              <Link to="/register" className={buttonClass('primary', 'lg', 'mt-7')}>
                {t('auth.createAccount')}
              </Link>
            </div>
            {/* The letter of the first picture, still waiting for its stamp */}
            <div className="last-stop__letter" aria-hidden>
              <p className="font-bold">{t('student.requests.letter')}</p>
              <i />
              <i />
              <i />
              <span className="last-stop__place">
                <span className="last-stop__stamp">
                  <Check strokeWidth={3} />
                  {t('status.request.approved')}
                </span>
              </span>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-rule bg-haze-deep/50">
        <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-3 px-(--gutter) py-6 text-sm text-ink-soft">
          <p>{app}</p>
          <p className="flex flex-wrap gap-x-6 gap-y-2">
            <Link to="/login" className="hover:text-ink hover:underline hover:underline-offset-4">
              {t('common.login')}
            </Link>
            <Link to="/register" className="hover:text-ink hover:underline hover:underline-offset-4">
              {t('auth.createAccount')}
            </Link>
          </p>
        </div>
      </footer>
    </div>
  );
};
