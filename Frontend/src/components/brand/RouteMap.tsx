import React, { useLayoutEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { cn } from '../../lib/cn';

type Point = [x: number, y: number];

/** The student line comes out of the card here, level with its title. */
const ENTRY_Y = 118;
/** Distance between two lines that run side by side. */
const LANE = 8.5;
const DIAGONAL = LANE / 2 / Math.SQRT2;

// Below the point where the student line comes in
const LETTER: Point = [230, 60];
const APPROVAL: Point = [330, 160];
const FINAL: Point = [650, 480];
const WEEKS = 8;
/** The bar over the page. */
const HEADER = 64;

const bend = (points: Point[], radius: number) => {
  let d = `M${points[0]}`;
  for (let i = 1; i < points.length - 1; i++) {
    const [a, b, c] = [points[i - 1], points[i], points[i + 1]];
    const before = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const after = Math.hypot(c[0] - b[0], c[1] - b[1]);
    const cut = Math.min(radius, before / 2, after / 2);
    const from = [b[0] - ((b[0] - a[0]) / before) * cut, b[1] - ((b[1] - a[1]) / before) * cut];
    const to = [b[0] + ((c[0] - b[0]) / after) * cut, b[1] + ((c[1] - b[1]) / after) * cut];
    d += `L${from}Q${b} ${to}`;
  }
  return `${d}L${points[points.length - 1]}`;
};

const wait = (seconds: number, more?: React.CSSProperties) => ({ '--wait': `${seconds}s`, ...more }) as React.CSSProperties;

/**
 * How summer training works, drawn as the three routes it is made of: the student meets the
 * company at the acceptance letter, the college at the approval, and both at the evaluation.
 */
export const RouteMap: React.FC<{ className?: string }> = ({ className }) => {
  const { t, i18n } = useTranslation();
  const ref = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState<[number, number]>([0, 0]);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    // The space grows with a long form, but the route should fit on the first screen.
    const measure = () => setSize([el.clientWidth, Math.min(el.clientHeight, window.innerHeight - el.offsetTop - HEADER)]);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    window.addEventListener('resize', measure);
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, []);

  const [w, h] = size;
  const other = i18n.getFixedT(i18n.language === 'ar' ? 'en' : 'ar');
  const otherLang = i18n.language === 'ar' ? 'en' : 'ar';

  // Labels keep their size. On a narrow panel the last one moves under its station to leave the route more room.
  const narrow = w < 760;
  const scale = Math.max(
    0.5,
    Math.min(1.2, (w - (narrow ? 56 : 230)) / FINAL[0], (h - ENTRY_Y - (narrow ? 100 : 64)) / FINAL[1]),
  );
  const at = ([x, y]: Point): Point => [x * scale, ENTRY_Y + y * scale];

  const letter = at(LETTER);
  const approval = at(APPROVAL);
  const final = at(FINAL);
  const radius = 34 * scale;

  // Side by side on the diagonal, each line shifted half a lane from the centre.
  const studentTurn: Point = [letter[0] - (letter[1] - ENTRY_Y) - 2 * DIAGONAL, ENTRY_Y];
  const companyX = letter[0] - 30 * scale;
  const companyTurn: Point = [companyX, letter[1] - (letter[0] - companyX) - 2 * DIAGONAL];
  const loopX = 84 * scale;

  const student = bend([[-20, ENTRY_Y], studentTurn, [final[0] - DIAGONAL, final[1] + DIAGONAL]], radius);
  const company = bend([[companyX, -20], companyTurn, [final[0] + DIAGONAL, final[1] - DIAGONAL]], radius);
  const college = bend([[w + 20, approval[1]], [loopX, approval[1]], [loopX, final[1]], final], 74 * scale);

  const weeks = Array.from({ length: WEEKS }, (_, i) => {
    const f = (i + 1) / (WEEKS + 1);
    return [approval[0] + (final[0] - approval[0]) * f, approval[1] + (final[1] - approval[1]) * f] as Point;
  });

  const station = (point: Point, labelKey: string, delay: number, dx: number, dy: number, under = false) => (
    <p
      className={cn('route-map__fade absolute w-max -translate-y-1/2 leading-snug text-ink', under && 'text-end')}
      style={wait(delay, { [under ? 'insetInlineEnd' : 'insetInlineStart']: under ? w - point[0] + dx : point[0] + dx, top: point[1] + dy })}
    >
      <span className="block text-lg font-bold">{t(labelKey)}</span>
      {scale > 0.68 && (
        <bdi lang={otherLang} className="text-sm text-ink-soft">
          {other(labelKey)}
        </bdi>
      )}
    </p>
  );

  const lineName = (labelKey: string, color: string, point: Point, delay: number, centred = false) => (
    <span
      className={cn(
        'route-map__fade absolute -translate-y-1/2 rounded-full border-2 bg-canvas px-3 py-0.5 text-sm font-medium text-ink',
        centred && '-translate-x-1/2 rtl:translate-x-1/2',
      )}
      style={wait(delay, { borderColor: color, insetInlineStart: point[0], top: point[1] })}
    >
      {t(labelKey)}
    </span>
  );

  return (
    <div ref={ref} aria-hidden className={cn('pointer-events-none select-none', className)}>
      {w > 0 && (
        <>
          <svg width={w} height={h} className="absolute inset-0 rtl:-scale-x-100">
            <path className="route-map__line" d={college} pathLength={1} stroke="var(--college)" style={wait(0.1, { '--dur': '1.5s' } as React.CSSProperties)} />
            <path className="route-map__line" d={company} pathLength={1} stroke="var(--company)" style={wait(0, { '--dur': '1.4s' } as React.CSSProperties)} />
            <path className="route-map__line" d={student} pathLength={1} stroke="var(--student)" style={wait(0, { '--dur': '1.4s' } as React.CSSProperties)} />

            {weeks.map(([x, y], i) => (
              <path
                key={i}
                className="route-map__fade"
                d={`M${x - DIAGONAL} ${y + DIAGONAL}L${x + DIAGONAL} ${y - DIAGONAL}`}
                stroke="var(--page)"
                strokeWidth={4}
                strokeLinecap="round"
                style={wait(0.8 + i * 0.06)}
              />
            ))}

            {[letter, approval, final].map(([x, y], i) => (
              <circle
                key={i}
                cx={x}
                cy={y}
                r={12}
                fill="var(--canvas)"
                stroke="var(--action)"
                className="route-map__fade"
                strokeWidth={4.5}
                style={wait([0.4, 0.65, 1.35][i])}
              />
            ))}
          </svg>

          {weeks.map(([x, y], i) => (
            <span
              key={i}
              className="route-map__fade absolute -translate-y-1/2 text-sm font-medium text-ink-soft"
              style={wait(0.8 + i * 0.06, { insetInlineStart: x - 33, top: y + 17 })}
            >
              {i + 1}
            </span>
          ))}

          {station(letter, 'map.letter', 0.45, 30, -18)}
          {station(approval, 'map.approval', 0.7, 30, -38)}
          {station(weeks[3], 'map.weeks', 1, 44, -8)}
          {narrow ? station(final, 'map.final', 1.4, -16, 50, true) : station(final, 'map.final', 1.4, 32, 0)}

          {lineName('map.student', 'var(--student)', [40, ENTRY_Y], 0.2)}
          {lineName('map.company', 'var(--company)', [companyX, 48], 0.3, true)}
          {lineName('map.college', 'var(--college)', [w - 130, approval[1]], 0.3)}
        </>
      )}
    </div>
  );
};
