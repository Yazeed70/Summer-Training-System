import React from 'react';
import { Outlet, ScrollRestoration } from 'react-router-dom';

/** Around every page. A new page starts at the top, and going back returns to where you were. */
export const RootLayout: React.FC = () => (
  <>
    <Outlet />
    <ScrollRestoration />
  </>
);
