'use client';

import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { PRICE_FILTER_OPTIONS } from '@/lib/places';
import styles from './FilterModal.module.css';

export default function FilterModal({
  isOpen,
  cityName,
  areas = [],
  categories = [],
  selectedArea,
  selectedCategory,
  selectedMaxPrice,
  onApply,
  onReset,
  onClose,
}) {
  const [draftArea, setDraftArea] = useState(selectedArea);
  const [draftCategory, setDraftCategory] = useState(selectedCategory);
  const [draftMaxPrice, setDraftMaxPrice] = useState(selectedMaxPrice);

  useEffect(() => {
    if (!isOpen) {
      return undefined;
    }

    setDraftArea(selectedArea);
    setDraftCategory(selectedCategory);
    setDraftMaxPrice(selectedMaxPrice);

    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        onClose();
      }
    }

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, selectedArea, selectedCategory, selectedMaxPrice, onClose]);

  if (!isOpen) {
    return null;
  }

  function handleApplyClick() {
    onApply({
      area: draftArea,
      category: draftCategory,
      maxPrice: draftMaxPrice,
    });
    onClose();
  }

  function handleResetClick() {
    setDraftArea('');
    setDraftCategory('');
    setDraftMaxPrice('');
    onReset();
    onClose();
  }

  return (
    <div
      className={styles.overlay}
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="filter-modal-title"
    >
      <div className={styles.sheet} onClick={(event) => event.stopPropagation()}>
        <div className={styles.header}>
          <h2 id="filter-modal-title" className={styles.title}>
            Filter Kuliner
          </h2>
          <button
            type="button"
            className={styles.closeButton}
            onClick={onClose}
            aria-label="Tutup filter"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        <div className={styles.body}>
          <div className={styles.group}>
            <p className={styles.groupLabel}>Budget Maksimal</p>
            <div className={styles.pillGrid}>
              {PRICE_FILTER_OPTIONS.map((option) => {
                const isSelected = draftMaxPrice === option.value;
                return (
                  <button
                    key={option.label}
                    type="button"
                    className={`${styles.pill} ${isSelected ? styles.pillActive : ''}`}
                    onClick={() => setDraftMaxPrice(option.value)}
                  >
                    {option.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className={styles.group}>
            <p className={styles.groupLabel}>Kategori</p>
            <div className={styles.pillGrid}>
              <button
                type="button"
                className={`${styles.pill} ${draftCategory === '' ? styles.pillActive : ''}`}
                onClick={() => setDraftCategory('')}
              >
                Semua
              </button>
              {categories.map((categoryName) => {
                const isSelected = draftCategory === categoryName;
                return (
                  <button
                    key={categoryName}
                    type="button"
                    className={`${styles.pill} ${isSelected ? styles.pillActive : ''}`}
                    onClick={() => setDraftCategory(isSelected ? '' : categoryName)}
                  >
                    {categoryName}
                  </button>
                );
              })}
            </div>
          </div>

          <div className={styles.group}>
            <p className={styles.groupLabel}>Area di {cityName}</p>
            <div className={styles.pillGrid}>
              <button
                type="button"
                className={`${styles.pill} ${draftArea === '' ? styles.pillActive : ''}`}
                onClick={() => setDraftArea('')}
              >
                Semua Area
              </button>
              {areas.map((areaName) => {
                const isSelected = draftArea === areaName;
                return (
                  <button
                    key={areaName}
                    type="button"
                    className={`${styles.pill} ${isSelected ? styles.pillActive : ''}`}
                    onClick={() => setDraftArea(isSelected ? '' : areaName)}
                  >
                    {areaName}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className={styles.footer}>
          <button type="button" className={styles.resetButton} onClick={handleResetClick}>
            Reset
          </button>
          <button type="button" className={styles.applyButton} onClick={handleApplyClick}>
            Terapkan Filter
          </button>
        </div>
      </div>
    </div>
  );
}
