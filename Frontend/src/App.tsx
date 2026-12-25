import React from 'react';
import { RouterProvider } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'sonner';
import { router } from './router';
import './i18n';

import { GlobalErrorModal } from './components/ui/GlobalErrorModal';
import { Mark } from './components/ui/StatusMark';
import { useThemeStore } from './store/useThemeStore';
import { useLanguage } from './hooks/useLanguage';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
      staleTime: 1000 * 60 * 5, // 5 minutes
    },
  },
});

export const App: React.FC = () => {
  const theme = useThemeStore((state) => state.theme);
  const { isArabic } = useLanguage();

  return (
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
      <GlobalErrorModal />
      <Toaster
        theme={theme}
        dir={isArabic ? 'rtl' : 'ltr'}
        // Side panels open at the end of the page and keep their buttons at the bottom, so messages go to the other corner.
        position={isArabic ? 'bottom-right' : 'bottom-left'}
        closeButton
        style={
          {
            '--normal-bg': theme === 'dark' ? 'var(--haze-deep)' : 'var(--canvas)',
            '--normal-border': 'var(--rule)',
            '--normal-text': 'var(--ink)',
            '--border-radius': '14px',
            fontFamily: 'inherit',
          } as React.CSSProperties
        }
        toastOptions={{ className: 'text-sm!' }}
        icons={{ success: <Mark kind="done" className="size-5" />, error: <Mark kind="stop" className="size-5" /> }}
      />
    </QueryClientProvider>
  );
};

export default App;
