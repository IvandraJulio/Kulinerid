'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Building2,
  ChevronDown,
  ChevronRight,
  LogOut,
  Pencil,
  ShieldCheck,
} from 'lucide-react';
import { ACTIVE_CITIES, findCityBySlug } from '@/lib/cities';
import { useCity } from '@/context/CityContext';
import EditProfileModal from '@/components/profile/EditProfileModal';
import styles from './AuthenticatedProfile.module.css';

function getUserInitial(name) {
  if (!name || typeof name !== 'string') {
    return 'K';
  }

  const trimmed = name.trim();
  return trimmed.length > 0 ? trimmed[0].toUpperCase() : 'K';
}

export default function AuthenticatedProfile({
  user,
  onUserUpdated,
  onLogout,
  onNotify,
}) {
  const { setActiveCity } = useCity();
  const [isUpdatingCity, setIsUpdatingCity] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);

  const isAdmin = user.role === 'admin';
  const avatarInitial = getUserInitial(user.name);

  async function handleDefaultCityChange(event) {
    const nextCitySlug = event.target.value;
    if (nextCitySlug === user.default_city_slug) {
      return;
    }

    setIsUpdatingCity(true);

    try {
      const response = await fetch('/api/auth/me', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify({ default_city_slug: nextCitySlug }),
      });

      const payload = await response.json();
      if (!response.ok || !payload?.ok) {
        onNotify(payload?.error || 'Gagal memperbarui kota default.');
        return;
      }

      const updatedUser = payload.data?.user;
      if (updatedUser) {
        onUserUpdated(updatedUser);
      }

      setActiveCity(nextCitySlug);
      const cityInfo = findCityBySlug(nextCitySlug);
      onNotify(`Kota default diubah ke ${cityInfo.name}.`);
    } catch {
      onNotify('Koneksi bermasalah. Gagal memperbarui kota default.');
    } finally {
      setIsUpdatingCity(false);
    }
  }

  async function handleLogoutClick() {
    setIsLoggingOut(true);
    try {
      await onLogout();
    } finally {
      setIsLoggingOut(false);
    }
  }

  function handleProfileSaved(updatedUser) {
    onUserUpdated(updatedUser);
    onNotify('Profil berhasil diperbarui.');
  }

  return (
    <div className={styles.wrapper}>
      <section className={styles.identityHeader} aria-label="Informasi akun">
        <div className={styles.avatarCircle} aria-hidden="true">
          {avatarInitial}
        </div>

        <div className={styles.identityMeta}>
          <h1 className={styles.userName}>{user.name}</h1>

          {isAdmin && (
            <span className={styles.adminBadge}>
              <ShieldCheck size={14} strokeWidth={2.4} aria-hidden="true" />
              <span>ADMIN</span>
            </span>
          )}

          <p className={styles.userEmail}>{user.email}</p>
        </div>
      </section>

      {isAdmin && (
        <section className={styles.adminCard} aria-label="Pintasan Panel Admin">
          <span className={styles.adminWatermark} aria-hidden="true" />
          <p className={styles.adminEyebrow}>KHUSUS PENGELOLA</p>
          <h2 className={styles.adminTitle}>Panel Admin KulinerID</h2>
          <p className={styles.adminSubtitle}>
            Kelola daftar tempat, tinjau usulan, dan pantau kota aktif.
          </p>

          <Link href="/admin" className={styles.adminCtaButton}>
            <span>Buka Dashboard Admin</span>
            <ArrowRight size={16} strokeWidth={2.3} aria-hidden="true" />
          </Link>
        </section>
      )}

      <section className={styles.statsGrid} aria-label="Statistik aktivitas akun">
        <div className={styles.statCard}>
          <p className={styles.statNumber}>{user.favorites_count}</p>
          <p className={styles.statLabel}>Favorit Tersimpan</p>
        </div>

        <div className={styles.statCard}>
          <p className={styles.statNumber}>{user.submissions_count}</p>
          <p className={styles.statLabel}>Tempat Diusulkan</p>
        </div>
      </section>

      <section className={styles.settingsCard} aria-label="Pengaturan akun">
        <div className={styles.settingRow}>
          <div className={styles.settingLead}>
            <span className={styles.rowIconCircle} aria-hidden="true">
              <Building2 size={18} strokeWidth={2} />
            </span>
            <label htmlFor="default-city-select" className={styles.rowLabel}>
              Kota Default
            </label>
          </div>

          <div className={styles.selectWrapper}>
            <ChevronDown size={15} className={styles.selectChevron} aria-hidden="true" />
            <select
              id="default-city-select"
              value={user.default_city_slug}
              onChange={handleDefaultCityChange}
              disabled={isUpdatingCity}
              className={styles.citySelect}
              aria-label="Pilih kota default"
            >
              {ACTIVE_CITIES.map((city) => (
                <option key={city.slug} value={city.slug}>
                  {city.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <button
          type="button"
          className={`${styles.settingRow} ${styles.settingRowButton}`}
          onClick={() => setIsEditModalOpen(true)}
        >
          <span className={styles.settingLead}>
            <span className={styles.rowIconCircle} aria-hidden="true">
              <Pencil size={17} strokeWidth={2} />
            </span>
            <span className={styles.rowLabel}>Edit Profil</span>
          </span>

          <ChevronRight size={18} className={styles.rowChevron} aria-hidden="true" />
        </button>

        <button
          type="button"
          className={`${styles.settingRow} ${styles.settingRowButton}`}
          onClick={handleLogoutClick}
          disabled={isLoggingOut}
        >
          <span className={styles.settingLead}>
            <span className={`${styles.rowIconCircle} ${styles.logoutIconCircle}`} aria-hidden="true">
              <LogOut size={17} strokeWidth={2} />
            </span>
            <span className={styles.logoutLabel}>
              {isLoggingOut ? 'Keluar...' : 'Keluar'}
            </span>
          </span>
        </button>
      </section>

      <EditProfileModal
        isOpen={isEditModalOpen}
        user={user}
        onClose={() => setIsEditModalOpen(false)}
        onSaved={handleProfileSaved}
      />
    </div>
  );
}
