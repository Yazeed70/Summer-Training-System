import React, { useLayoutEffect, useRef, useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

export interface NavStop {
  to: string;
  label: string;
  end?: boolean;
}

export type NavLine = 'student' | 'college' | 'company' | 'admin' | 'unassigned';

/**
 * The main navigation, drawn like the strip map above a train door.
 * The marker shows where you are and travels along the line when you move.
 */
export const LineNav: React.FC<{ stops: NavStop[]; line: NavLine }> = ({ stops, line }) => {
  const { t, i18n } = useTranslation();
  const { pathname } = useLocation();
  const scrollRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const [marker, setMarker] = useState<{ at: number; visible: boolean }>({ at: 0, visible: false });
  const [railWidth, setRailWidth] = useState(0);

  useLayoutEffect(() => {
    const list = listRef.current;
    if (!list) return;

    const measure = () => {
      const isRtl = document.documentElement.dir === 'rtl';
      const box = list.getBoundingClientRect();
      const dots = [...list.querySelectorAll<HTMLElement>('.line-nav__dot')].map((dot) => dot.getBoundingClientRect());
      const last = dots[dots.length - 1];
      if (last) setRailWidth(isRtl ? box.right - last.left : last.right - box.left);

      const links = [...list.querySelectorAll('a')];
      const index = links.findIndex((link) => link.getAttribute('aria-current') === 'page');
      if (index < 0) {
        setMarker((m) => ({ ...m, visible: false }));
        return;
      }
      setMarker({ at: dots[index].left - box.left, visible: true });

      // Keep the current stop in view when the strip is wider than the screen.
      const scroller = scrollRef.current;
      if (scroller && scroller.scrollWidth > scroller.clientWidth) {
        const link = links[index].getBoundingClientRect();
        const view = scroller.getBoundingClientRect();
        const offset = link.left + link.width / 2 - (view.left + view.width / 2);
        scroller.scrollBy({ left: offset, behavior: 'auto' });
      }
    };

    measure();
    // Labels change width once the web font arrives.
    document.fonts?.ready.then(measure);
    const observer = new ResizeObserver(measure);
    observer.observe(list);
    return () => observer.disconnect();
  }, [pathname, i18n.language, stops.length]);

  return (
    <nav className="line-nav" data-line={line} aria-label={t('nav.main')}>
      <div ref={scrollRef} className="line-nav__scroll">
        <div className="relative w-max">
          <ul ref={listRef} className="line-nav__stops">
            {stops.map((stop) => (
              <li key={stop.to}>
                <NavLink to={stop.to} end={stop.end} className="line-nav__stop">
                  {stop.label}
                  <span className="line-nav__dot" aria-hidden />
                </NavLink>
              </li>
            ))}
          </ul>
          <span className="line-nav__rail" style={{ width: `calc(100vw + ${railWidth}px)` }} aria-hidden />
          <span
            className="line-nav__marker"
            style={{ '--at': `${marker.at}px`, opacity: marker.visible ? 1 : 0 } as React.CSSProperties}
            aria-hidden
          />
        </div>
      </div>
    </nav>
  );
};
