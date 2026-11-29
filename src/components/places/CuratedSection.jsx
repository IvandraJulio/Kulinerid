'use client';

import { Award, Check, Moon, Wifi } from 'lucide-react';
import { CURATED_COLLECTIONS } from '@/lib/places';
import styles from './CuratedSection.module.css';

const CURATED_ICONS = {
  wifi: Wifi,
  moon: Moon,
  award: Award,
};

export default function CuratedSection({
  cityName,
  tagCounts = {},
  selectedTag,
  onSelectTag,
}) {
  return (
    <section className={styles.section} aria-labelledby="curated-heading">
      <div className={styles.header}>
        <p className={styles.eyebrow}>PILIHAN EDITOR</p>
        <h2 id="curated-heading" className={styles.heading}>
          Kurasi Pilihan
        </h2>
      </div>

      <div className={`${styles.track} hideScrollbar`}>
        {CURATED_COLLECTIONS.map((item) => {
          const IconComponent = CURATED_ICONS[item.iconKey] || Award;
          const isSelected = selectedTag === item.tag;
          const count = tagCounts[item.tag] ?? 0;
          const variantClass =
            item.variant === 'cream' ? styles.cardCream : styles.cardMint;

          return (
            <div
              key={item.tag}
              className={`${styles.card} ${variantClass} ${
                isSelected ? styles.cardSelected : ''
              }`}
            >
              <IconComponent
                size={96}
                strokeWidth={1.6}
                className={styles.watermarkIcon}
                aria-hidden="true"
              />

              <div className={styles.cardContent}>
                <p className={styles.countText}>
                  {count} tempat di {cityName}
                </p>

                <h3 className={styles.cardTitle}>
                  <span className={styles.titleRegular}>{item.titleLine1}</span>
                  <span className={styles.titleBold}>{item.titleLine2}</span>
                </h3>

                <button
                  type="button"
                  className={`${styles.ctaButton} ${
                    isSelected ? styles.ctaButtonSelected : ''
                  }`}
                  onClick={() => onSelectTag(isSelected ? '' : item.tag)}
                  aria-pressed={isSelected}
                >
                  {isSelected && <Check size={14} strokeWidth={2.5} aria-hidden="true" />}
                  <span>{isSelected ? 'Koleksi Aktif' : 'Lihat Koleksi'}</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
