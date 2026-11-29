'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Compass, Dice4, Heart, Plus, User } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { hasOfflineFavoritesCache } from '@/lib/favorites';
import { PRIMARY_NAV_ITEMS, isNavItemActive } from '@/lib/navigation';
import styles from './BottomNav.module.css';

const NAV_ICONS = {
  compass: Compass,
  dice: Dice4,
  heart: Heart,
  plus: Plus,
  user: User,
};

export default function BottomNav() {
  const pathname = usePathname();
  const { isAuthenticated, openGuestModal } = useAuth();

  // Sembunyikan bottom nav pada halaman detail agar tidak menumpuk di atas sticky CTA Google Maps.
  if (pathname?.startsWith('/tempat/')) {
    return null;
  }

  function handleNavClick(event, href) {
    const canViewOfflineCache =
      typeof navigator !== 'undefined' && !navigator.onLine && hasOfflineFavoritesCache();

    if (href === '/favorit' && !isAuthenticated && !canViewOfflineCache) {
      event.preventDefault();
      openGuestModal({ reason: 'favorites_tab' });
    }
  }

  return (
    <nav className={styles.wrapper} aria-label="Navigasi bawah mobile">
      <div className={styles.pillBar}>
        {PRIMARY_NAV_ITEMS.map((item) => {
          const IconComponent = NAV_ICONS[item.iconKey];
          const isActive = isNavItemActive(pathname, item.href);
          const shouldFillIcon = isActive && item.iconKey === 'heart';

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`${styles.tabItem} ${isActive ? styles.tabItemActive : ''}`}
              aria-current={isActive ? 'page' : undefined}
              onClick={(event) => handleNavClick(event, item.href)}
            >
              <span className={`${styles.iconPill} ${isActive ? styles.iconPillActive : ''}`}>
                <IconComponent
                  size={20}
                  strokeWidth={isActive ? 2.2 : 1.9}
                  fill={shouldFillIcon ? 'currentColor' : 'none'}
                  aria-hidden="true"
                />
              </span>
              <span className={styles.tabLabel}>{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
