'use client';

import Link from 'next/link';
import { Heart } from 'lucide-react';
import { getPlaceOpenStatus } from '@/lib/time';
import styles from './PlaceCard.module.css';

export default function PlaceCard({
  place,
  isBookmarked = false,
  onBookmarkClick,
}) {
  const openStatus = getPlaceOpenStatus(place);

  function handleBookmarkButtonClick(event) {
    event.preventDefault();
    event.stopPropagation();
    if (onBookmarkClick) {
      onBookmarkClick(place);
    }
  }

  return (
    <article className={styles.card}>
      <Link href={`/tempat/${place.slug}`} className={styles.cardLink}>
        <div className={styles.imageWrapper}>
          <img
            src={place.image_url}
            alt={place.name}
            className={styles.image}
            loading="lazy"
            decoding="async"
          />

          <span
            className={`${styles.statusBadge} ${
              openStatus.isOpen ? styles.statusBadgeOpen : styles.statusBadgeClosed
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
            onClick={handleBookmarkButtonClick}
            aria-label={
              isBookmarked
                ? `Hapus ${place.name} dari favorit`
                : `Simpan ${place.name} ke favorit`
            }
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
          <h3 className={styles.title}>{place.name}</h3>
          <p className={styles.meta}>
            <span>
              {place.area}
              {place.city_name ? `, ${place.city_name}` : ''}
            </span>
            <span className={styles.metaDot} aria-hidden="true">
              •
            </span>
            <span>{place.category}</span>
          </p>

          <div className={styles.footerRow}>
            <span className={styles.pricePill}>{place.price_label}</span>
            <span className={styles.hoursText}>{openStatus.hoursLabel}</span>
          </div>
        </div>
      </Link>
    </article>
  );
}
