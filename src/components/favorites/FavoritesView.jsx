'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import {
  CheckCircle2,
  Compass,
  Heart,
  LogIn,
  RefreshCw,
  WifiOff,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useCity } from '@/context/CityContext';
import { useFavorites } from '@/context/FavoritesContext';
import FavoriteItemCard from '@/components/favorites/FavoriteItemCard';
import styles from './FavoritesView.module.css';

const ALL_CITIES_KEY = 'all';
const NOTICE_TIMEOUT_MS = 3400;

export default function FavoritesView() {
  const { isAuthenticated, isAuthLoading, openGuestModal } = useAuth();
  const { cities } = useCity();
  const {
    favorites,
    isLoading,
    isOfflineMode,
    errorMessage,
    pendingIds,
    refreshFavorites,
    removeFavorite,
  } = useFavorites();

  const [selectedCitySlug, setSelectedCitySlug] = useState(ALL_CITIES_KEY);
  const [notice, setNotice] = useState('');
  const hasPromptedGuestRef = useRef(false);

  const canRenderOfflineCache = isOfflineMode && favorites.length > 0;
  const isGuestBlocked = !isAuthLoading && !isAuthenticated && !canRenderOfflineCache;

  useEffect(() => {
    if (isGuestBlocked && !hasPromptedGuestRef.current) {
      hasPromptedGuestRef.current = true;
      openGuestModal({ reason: 'favorites_tab' });
    }
  }, [isGuestBlocked, openGuestModal]);

  useEffect(() => {
    if (!notice) {
      return undefined;
    }

    const timer = window.setTimeout(() => setNotice(''), NOTICE_TIMEOUT_MS);
    return () => window.clearTimeout(timer);
  }, [notice]);

  const cityCounts = useMemo(() => {
    const counts = { [ALL_CITIES_KEY]: favorites.length };
    for (const city of cities) {
      counts[city.slug] = 0;
    }
    for (const item of favorites) {
      const slug = item.city_slug || '';
      if (slug) {
        counts[slug] = (counts[slug] || 0) + 1;
      }
    }
    return counts;
  }, [favorites, cities]);

  const filteredFavorites = useMemo(() => {
    if (selectedCitySlug === ALL_CITIES_KEY) {
      return favorites;
    }

    return favorites.filter((item) => item.city_slug === selectedCitySlug);
  }, [favorites, selectedCitySlug]);

  async function handleRemovePlace(place) {
    const result = await removeFavorite(place.id);
    if (!result?.ok) {
      setNotice(result?.error || 'Gagal menghapus tempat dari favorit.');
      return;
    }

    setNotice(`"${place.name}" dihapus dari daftar favorit.`);
  }

  const selectedCityName =
    cities.find((city) => city.slug === selectedCitySlug)?.name || '';

  return (
    <main className={`container ${styles.page}`}>
      <header className={styles.header}>
        <p className={styles.eyebrow}>KOLEKSI PERSONAL</p>
        <h1 className={styles.title}>
          <span className={styles.titleLight}>Tempat</span>{' '}
          <span className={styles.titleBold}>Favorit</span>
        </h1>
        <p className={styles.subtitle}>Simpan dulu, cicipi satu per satu nanti.</p>
      </header>

      {isAuthLoading && !canRenderOfflineCache && (
        <div className={styles.skeletonList} aria-busy="true" aria-label="Memuat daftar favorit">
          {[0, 1, 2].map((item) => (
            <div key={item} className={styles.skeletonCard}>
              <div className={styles.skeletonThumb} />
              <div className={styles.skeletonLines}>
                <div className={styles.skeletonShort} />
                <div className={styles.skeletonWide} />
                <div className={styles.skeletonMedium} />
              </div>
            </div>
          ))}
        </div>
      )}

      {isGuestBlocked && (
        <section className={styles.guestCard} aria-label="Akses favorit khusus pengguna">
          <div className={styles.guestIconBadge} aria-hidden="true">
            <Heart size={28} strokeWidth={2.2} fill="currentColor" />
          </div>
          <h2 className={styles.guestTitle}>Masuk untuk Membuka Favoritmu</h2>
          <p className={styles.guestDesc}>
            Simpan tempat kuliner incaranmu lintas perangkat dan akses kembali dengan mudah bahkan saat sedang offline.
          </p>
          <div className={styles.guestActions}>
            <button
              type="button"
              className={styles.primaryButton}
              onClick={() => openGuestModal({ reason: 'favorites_tab' })}
            >
              <LogIn size={17} aria-hidden="true" />
              <span>Masuk / Daftar Akun</span>
            </button>
            <Link href="/" className={styles.secondaryButton}>
              <Compass size={17} aria-hidden="true" />
              <span>Jelajahi Kuliner</span>
            </Link>
          </div>
        </section>
      )}

      {!isAuthLoading && !isGuestBlocked && (
        <>
          <div
            className={`${styles.statusBanner} ${
              isOfflineMode ? styles.statusBannerOffline : styles.statusBannerOnline
            }`}
            role="status"
          >
            {isOfflineMode ? (
              <>
                <WifiOff size={18} className={styles.statusBannerIcon} aria-hidden="true" />
                <span>Mode Offline • Menampilkan daftar favorit tersimpan di perangkat</span>
              </>
            ) : (
              <>
                <CheckCircle2 size={18} className={styles.statusBannerIcon} aria-hidden="true" />
                <span>Tersimpan di perangkat • Bisa dibuka offline</span>
              </>
            )}
          </div>

          <div
            className={`${styles.cityTabs} hideScrollbar`}
            role="tablist"
            aria-label="Filter favorit berdasarkan kota"
          >
            <button
              type="button"
              role="tab"
              aria-selected={selectedCitySlug === ALL_CITIES_KEY}
              className={`${styles.cityTab} ${
                selectedCitySlug === ALL_CITIES_KEY ? styles.cityTabActive : ''
              }`}
              onClick={() => setSelectedCitySlug(ALL_CITIES_KEY)}
            >
              <span>Semua</span>
              <span className={styles.tabCount}>{cityCounts[ALL_CITIES_KEY] || 0}</span>
            </button>

            {cities.map((city) => {
              const isActive = selectedCitySlug === city.slug;
              return (
                <button
                  key={city.slug}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  className={`${styles.cityTab} ${isActive ? styles.cityTabActive : ''}`}
                  onClick={() => setSelectedCitySlug(city.slug)}
                >
                  <span>{city.name}</span>
                  <span className={styles.tabCount}>{cityCounts[city.slug] || 0}</span>
                </button>
              );
            })}
          </div>

          {isLoading && favorites.length === 0 && (
            <div className={styles.skeletonList} aria-busy="true">
              {[0, 1, 2].map((item) => (
                <div key={item} className={styles.skeletonCard}>
                  <div className={styles.skeletonThumb} />
                  <div className={styles.skeletonLines}>
                    <div className={styles.skeletonShort} />
                    <div className={styles.skeletonWide} />
                    <div className={styles.skeletonMedium} />
                  </div>
                </div>
              ))}
            </div>
          )}

          {!isLoading && errorMessage && favorites.length === 0 && (
            <div className={styles.emptyCard} role="alert">
              <p className={styles.emptyTitle}>Gagal memuat favorit</p>
              <p className={styles.emptyDesc}>{errorMessage}</p>
              <button
                type="button"
                className={styles.primaryButton}
                onClick={refreshFavorites}
              >
                <RefreshCw size={16} aria-hidden="true" />
                <span>Coba Lagi</span>
              </button>
            </div>
          )}

          {!isLoading && !errorMessage && favorites.length === 0 && (
            <div className={styles.emptyCard}>
              <div className={styles.emptyIcon} aria-hidden="true">
                <Heart size={26} />
              </div>
              <h2 className={styles.emptyTitle}>Belum ada tempat favorit</h2>
              <p className={styles.emptyDesc}>
                Tekan ikon hati pada tempat kuliner yang menarik agar tersimpan di sini dan bisa diakses saat offline.
              </p>
              <Link href="/" className={styles.primaryButton}>
                <Compass size={17} aria-hidden="true" />
                <span>Mulai Jelajah Kuliner</span>
              </Link>
            </div>
          )}

          {!isLoading && favorites.length > 0 && filteredFavorites.length === 0 && (
            <div className={styles.emptyCard}>
              <h2 className={styles.emptyTitle}>
                Belum ada favorit di {selectedCityName}
              </h2>
              <p className={styles.emptyDesc}>
                Pilih tab kota lain atau tampilkan seluruh tempat kuliner yang sudah kamu simpan.
              </p>
              <button
                type="button"
                className={styles.secondaryButton}
                onClick={() => setSelectedCitySlug(ALL_CITIES_KEY)}
              >
                Tampilkan Semua ({favorites.length})
              </button>
            </div>
          )}

          {filteredFavorites.length > 0 && (
            <section className={styles.listGrid} aria-label="Daftar tempat kuliner favorit">
              {filteredFavorites.map((place) => (
                <FavoriteItemCard
                  key={place.id}
                  place={place}
                  isRemoving={pendingIds.has(place.id)}
                  isOffline={isOfflineMode}
                  onRemove={handleRemovePlace}
                />
              ))}
            </section>
          )}
        </>
      )}

      {notice && (
        <div className={styles.toast} role="status" aria-live="polite">
          {notice}
        </div>
      )}
    </main>
  );
}
