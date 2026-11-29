'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { clearOfflineFavorites } from '@/lib/favorites';
import GuestAuthModal from '@/components/modals/GuestAuthModal';

const AuthContext = createContext(null);

const INITIAL_MODAL_CONTEXT = {
  placeName: '',
  reason: 'bookmark',
};

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isAuthLoading, setIsAuthLoading] = useState(true);
  const [isGuestModalOpen, setIsGuestModalOpen] = useState(false);
  const [guestModalContext, setGuestModalContext] = useState(INITIAL_MODAL_CONTEXT);

  const refreshUser = useCallback(async () => {
    try {
      const response = await fetch('/api/auth/me', {
        method: 'GET',
        credentials: 'same-origin',
        cache: 'no-store',
      });

      if (!response.ok) {
        setUser(null);
        return null;
      }

      const payload = await response.json();
      const nextUser = payload?.ok ? payload.data?.user || null : null;
      setUser(nextUser);
      return nextUser;
    } catch {
      setUser(null);
      return null;
    } finally {
      setIsAuthLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  const logout = useCallback(async () => {
    try {
      await fetch('/api/auth/logout', {
        method: 'POST',
        credentials: 'same-origin',
      });
    } catch {
      // Tetap kosongkan state user lokal agar pengguna dapat keluar dengan lancar.
    } finally {
      clearOfflineFavorites();
      if (typeof navigator !== 'undefined' && navigator.serviceWorker?.controller) {
        navigator.serviceWorker.controller.postMessage({ type: 'CLEAR_USER_CACHE' });
      }
      setUser(null);
    }
  }, []);

  const openGuestModal = useCallback((context = {}) => {
    setGuestModalContext({
      placeName: context.placeName || '',
      reason: context.reason || 'bookmark',
    });
    setIsGuestModalOpen(true);
  }, []);

  const closeGuestModal = useCallback(() => {
    setIsGuestModalOpen(false);
  }, []);

  const contextValue = useMemo(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      isAdmin: user?.role === 'admin',
      isAuthLoading,
      setUser,
      refreshUser,
      logout,
      isGuestModalOpen,
      guestModalContext,
      openGuestModal,
      closeGuestModal,
    }),
    [
      user,
      isAuthLoading,
      refreshUser,
      logout,
      isGuestModalOpen,
      guestModalContext,
      openGuestModal,
      closeGuestModal,
    ]
  );

  return (
    <AuthContext.Provider value={contextValue}>
      {children}
      <GuestAuthModal
        isOpen={isGuestModalOpen}
        onClose={closeGuestModal}
        placeName={guestModalContext.placeName}
        reason={guestModalContext.reason}
      />
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth harus digunakan di dalam AuthProvider.');
  }

  return context;
}
