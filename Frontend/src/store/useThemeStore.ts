import { create } from 'zustand';

type Theme = 'light' | 'dark';

interface ThemeState {
  theme: Theme;
  /** The new theme spreads over the page from this element. Without one it is just there. */
  toggleTheme: (from?: Element) => void;
  setTheme: (theme: Theme) => void;
}

const KEY = 'theme';
const system = window.matchMedia('(prefers-color-scheme: dark)');

const chosen = (): Theme | null => {
  const saved = localStorage.getItem(KEY);
  return saved === 'light' || saved === 'dark' ? saved : null;
};
const current = (): Theme => chosen() ?? (system.matches ? 'dark' : 'light');

const paint = (theme: Theme) => {
  const root = document.documentElement;
  root.classList.toggle('dark', theme === 'dark');
  // Scrollbars, dropdown lists and date pickers are drawn by the browser and follow this.
  root.style.colorScheme = theme;
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'dark' ? '#181e27' : '#ffffff');
};

let running: ViewTransition | undefined;

export const useThemeStore = create<ThemeState>((set, get) => {
  const show = (theme: Theme) => {
    paint(theme);
    set({ theme });
  };

  // Until someone picks a theme, follow the computer. A choice in one tab counts in the others.
  system.addEventListener('change', () => show(current()));
  window.addEventListener('storage', (e) => {
    if (e.key === KEY || e.key === null) show(current());
  });

  const initial = current();
  paint(initial);

  return {
    theme: initial,

    setTheme: (theme) => {
      localStorage.setItem(KEY, theme);
      show(theme);
    },

    toggleTheme: (from) => {
      const { theme, setTheme } = get();
      const next = theme === 'dark' ? 'light' : 'dark';
      const root = document.documentElement;
      if (!from || !document.startViewTransition || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        setTheme(next);
        return;
      }
      const { left, top, width, height } = from.getBoundingClientRect();
      root.style.setProperty('--switch-x', `${left + width / 2}px`);
      root.style.setProperty('--switch-y', `${top + height / 2}px`);
      root.dataset.switching = '';
      const transition = document.startViewTransition(() => setTheme(next));
      running = transition;
      // A second click skips the first one, which has changed the theme all the same.
      transition.ready.catch(() => {});
      transition.finished.finally(() => {
        if (running === transition) delete root.dataset.switching;
      });
    },
  };
});
