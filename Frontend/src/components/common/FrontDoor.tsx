import React from 'react';
import { useAuthStore } from '../../store/useAuthStore';
import { LandingPage } from '../../pages/landing/LandingPage';
import { RoleIndexRedirect } from './RoleIndexRedirect';

/** The address of the portal itself: visitors see the landing page, everyone else goes on to their overview. */
export const FrontDoor: React.FC = () => {
  const signedIn = useAuthStore((state) => state.isAuthenticated && Boolean(state.user));
  return signedIn ? <RoleIndexRedirect /> : <LandingPage />;
};
