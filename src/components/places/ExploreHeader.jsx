'use client';

import { Bell, ListFilter, Search, User, X } from 'lucide-react';
import styles from './ExploreHeader.module.css';

export default function ExploreHeader({
  cityName,
  searchInput,
  activeFilterCount = 0,
  onSearchChange,
  onOpenFilter,
  onBellClick,
}) {
  return (
    <header className={styles.wrapper}>
      <div className={styles.greetingRow}>
        <div className={styles.userGreeting}>
          <span className={styles.avatarCircle} aria-hidden="true">
            <User size={18} strokeWidth={2.2} />
          </span>
          <div>
            <p className={styles.greetingName}>Hai, Pencinta Kuliner</p>
            <p className={styles.greetingSub}>Selamat datang kembali</p>
          </div>
        </div>

        <button
          type="button"
          className={styles.bellButton}
          onClick={onBellClick}
          aria-label="Info kuliner terbaru"
        >
          <Bell size={18} strokeWidth={2} aria-hidden="true" />
        </button>
      </div>

      <h1 className={styles.heroTitle}>
        <span className={styles.heroRegular}>Mau makan apa hari ini di</span>{' '}
        <span className={styles.heroCity}>{cityName}?</span>
      </h1>

      <div className={styles.searchRow}>
        <div className={styles.searchField}>
          <Search size={18} className={styles.searchIcon} aria-hidden="true" />
          <input
            type="search"
            value={searchInput}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="Cari kuliner, kopi, atau area..."
            className={styles.searchInput}
            aria-label="Cari kuliner, kopi, atau area"
          />
          {searchInput && (
            <button
              type="button"
              className={styles.clearButton}
              onClick={() => onSearchChange('')}
              aria-label="Hapus pencarian"
            >
              <X size={15} aria-hidden="true" />
            </button>
          )}
        </div>

        <button
          type="button"
          className={styles.filterButton}
          onClick={onOpenFilter}
          aria-label="Buka filter harga dan kategori"
        >
          <ListFilter size={20} strokeWidth={2.2} aria-hidden="true" />
          {activeFilterCount > 0 && (
            <span className={styles.filterBadge} aria-label={`${activeFilterCount} filter aktif`}>
              {activeFilterCount}
            </span>
          )}
        </button>
      </div>
    </header>
  );
}
