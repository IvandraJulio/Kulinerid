'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ExternalLink,
  Pencil,
  Search,
  Store,
  Trash2,
  X,
} from 'lucide-react';
import styles from './ManagePlacesTab.module.css';

export default function ManagePlacesTab({
  places,
  cities,
  onEditPlace,
  onDeletePlace,
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCity, setSelectedCity] = useState('');

  const filteredPlaces = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLowerCase();

    return places.filter((place) => {
      if (selectedCity && place.city_slug !== selectedCity) {
        return false;
      }

      if (!normalizedQuery) {
        return true;
      }

      const haystack = [
        place.name,
        place.area,
        place.category,
        place.city_name,
      ]
        .join(' ')
        .toLowerCase();

      return haystack.includes(normalizedQuery);
    });
  }, [places, searchQuery, selectedCity]);

  return (
    <div className={styles.wrapper}>
      <div className={styles.controls}>
        <div className={styles.searchWrap}>
          <Search size={17} className={styles.searchIcon} aria-hidden="true" />
          <input
            type="text"
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            placeholder="Cari nama tempat, area, atau kategori..."
            className={styles.searchInput}
            aria-label="Cari tempat kuliner"
          />
          {searchQuery && (
            <button
              type="button"
              className={styles.clearButton}
              onClick={() => setSearchQuery('')}
              aria-label="Bersihkan pencarian"
            >
              <X size={15} />
            </button>
          )}
        </div>

        <select
          value={selectedCity}
          onChange={(event) => setSelectedCity(event.target.value)}
          className={styles.citySelect}
          aria-label="Filter kota"
        >
          <option value="">Semua Kota</option>
          {cities.map((city) => (
            <option key={city.slug} value={city.slug}>
              {city.name}
            </option>
          ))}
        </select>
      </div>

      <p className={styles.resultCount}>
        Menampilkan <strong>{filteredPlaces.length}</strong> dari {places.length} tempat
      </p>

      {filteredPlaces.length === 0 ? (
        <div className={styles.emptyState}>
          <div className={styles.emptyIcon} aria-hidden="true">
            <Store size={24} strokeWidth={2} />
          </div>
          <h2 className={styles.emptyTitle}>Tempat tidak ditemukan</h2>
          <p className={styles.emptyText}>
            Coba kata kunci lain atau ubah filter kota untuk melihat daftar tempat.
          </p>
        </div>
      ) : (
        <div className={styles.list}>
          {filteredPlaces.map((place) => (
            <article key={place.id} className={styles.card}>
              <div className={styles.cardMain}>
                <img
                  src={place.image_url}
                  alt={place.name}
                  className={styles.thumb}
                  loading="lazy"
                />

                <div className={styles.info}>
                  <div className={styles.badgesRow}>
                    <span
                      className={
                        place.is_published ? styles.badgePublished : styles.badgeDraft
                      }
                    >
                      {place.is_published ? 'Publik' : 'Draft'}
                    </span>
                    <span className={styles.badgeCategory}>{place.category}</span>
                  </div>

                  <h3 className={styles.placeName}>{place.name}</h3>
                  <p className={styles.metaText}>
                    {place.area}, {place.city_name} • {place.price_label}
                  </p>
                </div>
              </div>

              <div className={styles.cardActions}>
                <Link
                  href={`/tempat/${place.slug}`}
                  className={styles.iconAction}
                  title="Lihat halaman publik"
                  aria-label={`Lihat ${place.name}`}
                >
                  <ExternalLink size={16} strokeWidth={2.2} />
                </Link>

                <button
                  type="button"
                  className={styles.editButton}
                  onClick={() => onEditPlace(place)}
                >
                  <Pencil size={14} strokeWidth={2.2} aria-hidden="true" />
                  <span>Edit</span>
                </button>

                <button
                  type="button"
                  className={styles.deleteButton}
                  onClick={() => onDeletePlace(place)}
                  aria-label={`Hapus ${place.name}`}
                >
                  <Trash2 size={15} strokeWidth={2.2} aria-hidden="true" />
                  <span>Hapus</span>
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
