'use client';

import Link from 'next/link';
import { Send, Trash2 } from 'lucide-react';
import { getPlaceOpenStatus } from '@/lib/time';
import styles from './FavoriteItemCard.module.css';

export default function FavoriteItemCard({
  place,
  isRemoving = false,
  isOffline = false,
  onRemove,
}) {
  const openStatus = getPlaceOpenStatus(place);

  return (
    <article className={styles.card}>
      <Link href={`/tempat/${place.slug}`} className={styles.mainLink}>
        <div className={styles.thumbWrapper}>
          <img
            src={place.image_url}
            alt={place.name}
            className={styles.thumbImage}
            loading="lazy"
            decoding="async"
          />
        </div>

        <div className={styles.info}>
          <span
            className={`${styles.statusText} ${
              openStatus.isOpen ? styles.statusOpen : styles.statusClosed
            }`}
          >
            {openStatus.isOpen ? 'BUKA SEKARANG' : 'SEDANG TUTUP'}
          </span>

          <h2 className={styles.title}>{place.name}</h2>

          <p className={styles.location}>
            {place.area}
            {place.city_name ? `, ${place.city_name}` : ''}
          </p>
          <p className={styles.price}>{place.price_label}</p>
        </div>
      </Link>

      <div className={styles.actions}>
        <a
          href={place.gmaps_url}
          target="_blank"
          rel="noopener noreferrer"
          className={styles.mapsButton}
          aria-label={`Buka ${place.name} di Google Maps`}
          title="Buka di Google Maps"
        >
          <Send size={17} strokeWidth={2.2} aria-hidden="true" />
        </a>

        <button
          type="button"
          className={styles.removeButton}
          onClick={() => onRemove(place)}
          disabled={isRemoving || isOffline}
          aria-label={`Hapus ${place.name} dari favorit`}
          title={isOffline ? 'Hubungkan ke internet untuk menghapus' : 'Hapus dari favorit'}
        >
          <Trash2 size={16} strokeWidth={2} aria-hidden="true" />
        </button>
      </div>
    </article>
  );
}
