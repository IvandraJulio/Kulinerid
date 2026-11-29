'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ShieldCheck, User } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { hasOfflineFavoritesCache } from '@/lib/favorites';
import { DESKTOP_CENTER_NAV_ITEMS, isNavItemActive } from '@/lib/navigation';
import CitySwitcher from '@/components/layout/CitySwitcher';
import InstallPrompt from '@/components/pwa/InstallPrompt';
import styles from './Navbar.module.css';

function getShortDisplayName(name) {
  if (!name || typeof name !== 'string') {
    return 'Profil';
  }

  const firstWord = name.trim().split(/\s+/)[0];
  return firstWord.length > 12 ? `${firstWord.slice(0, 12)}…` : firstWord;
}

export default function Navbar() {
  const pathname = usePathname();
  const { user, isAuthenticated, isAdmin, openGuestModal } = useAuth();
  const isProfileActive = isNavItemActive(pathname, '/profil');

  function handleNavClick(event, href) {
    const canViewOfflineCache =
      typeof navigator !== 'undefined' && !navigator.onLine && hasOfflineFavoritesCache();

    if (href === '/favorit' && !isAuthenticated && !canViewOfflineCache) {
      event.preventDefault();
      openGuestModal({ reason: 'favorites_tab' });
    }
  }

  return (
    <header className={styles.header}>
      <div className={styles.inner}>
        <div className={styles.brandGroup}>
          <Link href="/" className={styles.logo} aria-label="KulinerID Beranda">
            Kuliner<span className={styles.logoAccent}>ID</span>
          </Link>

          <div className={styles.desktopCitySwitcher}>
            <CitySwitcher />
          </div>
        </div>

        <nav className={styles.desktopNav} aria-label="Navigasi utama">
          {DESKTOP_CENTER_NAV_ITEMS.map((item) => {
            const isActive = isNavItemActive(pathname, item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`${styles.navLink} ${isActive ? styles.navLinkActive : ''}`}
                aria-current={isActive ? 'page' : undefined}
                onClick={(event) => handleNavClick(event, item.href)}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className={styles.actionsGroup}>
          <InstallPrompt />

          <div className={styles.mobileCitySwitcher}>
            <CitySwitcher />
          </div>

          <Link
            href="/profil"
            className={`${styles.profileButton} ${isProfileActive ? styles.profileButtonActive : ''}`}
            aria-current={isProfileActive ? 'page' : undefined}
          >
            {isAdmin ? (
              <ShieldCheck size={16} aria-hidden="true" />
            ) : (
              <User size={16} aria-hidden="true" />
            )}
            <span>{isAuthenticated ? getShortDisplayName(user?.name) : 'Masuk'}</span>
          </Link>
        </div>
      </div>
    </header>
  );
}
