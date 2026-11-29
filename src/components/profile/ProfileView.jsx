'use client';

import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { useCity } from '@/context/CityContext';
import GuestAuthSection from '@/components/profile/GuestAuthSection';
import AuthenticatedProfile from '@/components/profile/AuthenticatedProfile';
import styles from './ProfileView.module.css';

const TOAST_TIMEOUT_MS = 3500;

export default function ProfileView({ initialUser = null, initialTab = 'login' }) {
  const searchParams = useSearchParams();
  const { user, isAuthLoading, setUser, logout } = useAuth();
  const { setActiveCity } = useCity();
  const [toastMessage, setToastMessage] = useState('');

  // Saat SSR selesai dan AuthContext masih memuat, gunakan initialUser agar tidak berkedip.
  const activeUser = isAuthLoading ? initialUser : user;
  const requestedTab = searchParams.get('tab') || initialTab;

  const showToast = useCallback((message) => {
    setToastMessage(message);
  }, []);

  useEffect(() => {
    if (!toastMessage) {
      return undefined;
    }

    const timer = window.setTimeout(() => setToastMessage(''), TOAST_TIMEOUT_MS);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  function handleAuthSuccess(authenticatedUser, mode) {
    setUser(authenticatedUser);

    if (authenticatedUser?.default_city_slug) {
      setActiveCity(authenticatedUser.default_city_slug);
    }

    showToast(
      mode === 'register'
        ? `Akun berhasil dibuat! Selamat datang, ${authenticatedUser.name}.`
        : `Selamat datang kembali, ${authenticatedUser.name}!`
    );
  }

  function handleUserUpdated(updatedUser) {
    setUser(updatedUser);
  }

  async function handleLogout() {
    await logout();
    showToast('Kamu berhasil keluar dari akun.');
  }

  return (
    <main className={`container ${styles.page}`}>
      {activeUser ? (
        <AuthenticatedProfile
          user={activeUser}
          onUserUpdated={handleUserUpdated}
          onLogout={handleLogout}
          onNotify={showToast}
        />
      ) : (
        <GuestAuthSection
          initialTab={requestedTab}
          onAuthSuccess={handleAuthSuccess}
        />
      )}

      {toastMessage && (
        <div className={styles.toast} role="status" aria-live="polite">
          {toastMessage}
        </div>
      )}
    </main>
  );
}
