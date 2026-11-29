'use client';

import { RefreshCw, SearchX } from 'lucide-react';
import PlaceCard from '@/components/places/PlaceCard';
import styles from './PlaceFeed.module.css';

const SKELETON_COUNT = 3;

export default function PlaceFeed({
  cityName,
  places,
  isLoading,
  errorMessage,
  hasActiveFilters,
  favoriteIdSet,
  onResetFilters,
  onRetry,
  onBookmarkClick,
}) {
  return (
    <section className={styles.section} aria-labelledby="feed-heading">
      <div className={styles.headerRow}>
        <div>
          <p className={styles.eyebrow}>SEMUA TEMPAT DI {cityName.toUpperCase()}</p>
          <h2 id="feed-heading" className={styles.heading}>
            Rekomendasi Kuliner
          </h2>
        </div>

        {!isLoading && !errorMessage && (
          <span className={styles.resultCount}>{places.length} tempat</span>
        )}
      </div>

      {isLoading && (
        <div className={styles.grid} aria-busy="true" aria-label="Memuat daftar tempat kuliner">
          {Array.from({ length: SKELETON_COUNT }).map((_, index) => (
            <div key={index} className={styles.skeletonCard}>
              <div className={styles.skeletonImage} />
              <div className={styles.skeletonLineWide} />
              <div className={styles.skeletonLineMedium} />
              <div className={styles.skeletonPill} />
            </div>
          ))}
        </div>
      )}

      {!isLoading && errorMessage && (
        <div className={styles.stateBox} role="alert">
          <p className={styles.stateTitle}>Gagal memuat data kuliner</p>
          <p className={styles.stateDesc}>{errorMessage}</p>
          <button type="button" className={styles.primaryButton} onClick={onRetry}>
            <RefreshCw size={16} aria-hidden="true" />
            <span>Coba Lagi</span>
          </button>
        </div>
      )}

      {!isLoading && !errorMessage && places.length === 0 && (
        <div className={styles.stateBox}>
          <span className={styles.emptyIcon} aria-hidden="true">
            <SearchX size={28} />
          </span>
          <p className={styles.stateTitle}>Belum ada tempat yang cocok</p>
          <p className={styles.stateDesc}>
            Coba ubah kata kunci pencarian atau reset filter untuk melihat semua tempat di {cityName}.
          </p>
          {hasActiveFilters && (
            <button type="button" className={styles.primaryButton} onClick={onResetFilters}>
              Reset Semua Filter
            </button>
          )}
        </div>
      )}

      {!isLoading && !errorMessage && places.length > 0 && (
        <div className={styles.grid}>
          {places.map((place) => (
            <PlaceCard
              key={place.id}
              place={place}
              isBookmarked={Boolean(favoriteIdSet?.has(place.id))}
              onBookmarkClick={onBookmarkClick}
            />
          ))}
        </div>
      )}
    </section>
  );
}
