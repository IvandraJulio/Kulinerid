'use client';

import styles from './FilterChips.module.css';

export default function FilterChips({
  areas = [],
  categories = [],
  selectedArea,
  selectedCategory,
  onSelectArea,
  onSelectCategory,
}) {
  return (
    <div className={styles.container}>
      <div
        className={`${styles.chipRow} hideScrollbar`}
        role="group"
        aria-label="Filter berdasarkan area"
      >
        <button
          type="button"
          className={`${styles.areaChip} ${
            selectedArea === '' ? styles.areaChipActive : ''
          }`}
          onClick={() => onSelectArea('')}
          aria-pressed={selectedArea === ''}
        >
          Semua
        </button>

        {areas.map((areaName) => {
          const isActive = selectedArea === areaName;
          return (
            <button
              key={areaName}
              type="button"
              className={`${styles.areaChip} ${isActive ? styles.areaChipActive : ''}`}
              onClick={() => onSelectArea(isActive ? '' : areaName)}
              aria-pressed={isActive}
            >
              {areaName}
            </button>
          );
        })}
      </div>

      {categories.length > 0 && (
        <div
          className={`${styles.chipRow} hideScrollbar`}
          role="group"
          aria-label="Filter berdasarkan kategori"
        >
          <button
            type="button"
            className={`${styles.categoryChip} ${
              selectedCategory === '' ? styles.categoryChipActive : ''
            }`}
            onClick={() => onSelectCategory('')}
            aria-pressed={selectedCategory === ''}
          >
            Semua Kategori
          </button>

          {categories.map((categoryName) => {
            const isActive = selectedCategory === categoryName;
            return (
              <button
                key={categoryName}
                type="button"
                className={`${styles.categoryChip} ${
                  isActive ? styles.categoryChipActive : ''
                }`}
                onClick={() => onSelectCategory(isActive ? '' : categoryName)}
                aria-pressed={isActive}
              >
                {categoryName}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
