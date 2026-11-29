'use client';

import Link from 'next/link';
import { ArrowRight, Heart, MapPin, Sparkles } from 'lucide-react';
import { getPlaceOpenStatus } from '@/lib/time';
import styles from './RandomizerSpotlightCard.module.css';

export default function RandomizerSpotlightCard({
  place,
  rollKey,
  isBookmarked = false,
  onBookmarkClick,
}) {
  const openStatus = getPlaceOpenStatus(place);

  return (
    <article key={rollKey} className={styles.card}>
      <div className={styles.imageFrame}>
        <img
          src={place.image_url}
          alt={place.name}
          className={styles.image}
          loading="eager"
          decoding="async"
        />

        <span
          className={`${styles.statusBadge} ${
            openStatus.isOpen ? styles.statusOpen : styles.statusClosed
          }`}
        >
          <span className={styles.statusDot} aria-hidden="true" />
          <span>{openStatus.label}</span>
        </span>

        <button
          type="button"
          className={`${styles.bookmarkButton} ${
            isBookmarked ? styles.bookmarkButtonActive : ''
          }`}
          onClick={() => onBookmarkClick?.(place)}
          aria-label={
            isBookmarked
              ? `Hapus ${place.name} dari favorit`
              : `Simpan ${place.name} ke favorit`
          }
          aria-pressed={isBookmarked}
        >
          <Heart
            size={18}
            strokeWidth={2}
            fill={isBookmarked ? 'currentColor' : 'none'}
            aria-hidden="true"
          />
        </button>
      </div>

      <div className={styles.body}>
        <p className={styles.eyebrow}>
          <Sparkles size={14} aria-hidden="true" />
          <span>PILIHAN BUAT KAMU</span>
        </p>

        <h2 className={styles.placeName}>{place.name}</h2>

        <p className={styles.meta}>
          <MapPin size={14} className={styles.metaIcon} aria-hidden="true" />
          <span>
            {place.area}
            {place.city_name ? `, ${place.city_name}` : ''}
          </span>
          <span className={styles.metaDot} aria-hidden="true">
            •
          </span>
          <span>{place.category}</span>
        </p>

        <div className={styles.badgeRow}>
          <span className={styles.pricePill}>{place.price_label}</span>
          <span className={styles.hoursPill}>{openStatus.hoursLabel}</span>
        </div>

        <div className={styles.ctaRow}>
          <Link href={`/tempat/${place.slug}`} className={styles.detailButton}>
            <span>Lihat Detail</span>
            <ArrowRight size={16} strokeWidth={2.4} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </article>
  );
}
