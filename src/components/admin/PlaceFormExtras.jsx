'use client';

import { Plus, Trash2 } from 'lucide-react';
import {
  CURATED_TAG_OPTIONS,
  FACILITY_OPTIONS,
} from '@/lib/admin-places';
import styles from './PlaceFormModal.module.css';

export default function PlaceFormExtras({
  signatureMenus,
  facilities,
  curatedTags,
  onMenusChange,
  onToggleFacility,
  onToggleTag,
}) {
  function handleMenuFieldChange(index, key, value) {
    const nextMenus = signatureMenus.map((item, idx) =>
      idx === index ? { ...item, [key]: value } : item
    );
    onMenusChange(nextMenus);
  }

  function handleAddMenuRow() {
    if (signatureMenus.length >= 5) {
      return;
    }

    onMenusChange([...signatureMenus, { name: '', price: '', tag: 'Favorit' }]);
  }

  function handleRemoveMenuRow(index) {
    onMenusChange(signatureMenus.filter((_, idx) => idx !== index));
  }

  return (
    <>
      <div className={styles.sectionBlock}>
        <div className={styles.sectionHeader}>
          <span className={styles.label}>Menu Andalan</span>
          {signatureMenus.length < 5 && (
            <button
              type="button"
              className={styles.addSmallButton}
              onClick={handleAddMenuRow}
            >
              <Plus size={14} strokeWidth={2.4} aria-hidden="true" />
              <span>Tambah Menu</span>
            </button>
          )}
        </div>

        <div className={styles.menuList}>
          {signatureMenus.map((menu, index) => (
            <div key={index} className={styles.menuRow}>
              <input
                type="text"
                value={menu.name}
                onChange={(event) =>
                  handleMenuFieldChange(index, 'name', event.target.value)
                }
                placeholder="Nama menu (cth: Es Kopi Awan)"
                className={styles.input}
                aria-label={`Nama menu ${index + 1}`}
              />
              <input
                type="text"
                value={menu.price}
                onChange={(event) =>
                  handleMenuFieldChange(index, 'price', event.target.value)
                }
                placeholder="Rp 25.000"
                className={styles.input}
                aria-label={`Harga menu ${index + 1}`}
              />
              <button
                type="button"
                className={styles.removeMenuButton}
                onClick={() => handleRemoveMenuRow(index)}
                aria-label={`Hapus menu ${index + 1}`}
              >
                <Trash2 size={15} />
              </button>
            </div>
          ))}
        </div>
      </div>

      <div className={styles.sectionBlock}>
        <span className={styles.label}>Fasilitas</span>
        <div className={styles.chipGroup}>
          {FACILITY_OPTIONS.map((facility) => {
            const isActive = facilities.includes(facility);
            return (
              <button
                key={facility}
                type="button"
                className={`${styles.toggleChip} ${isActive ? styles.toggleChipActive : ''}`}
                onClick={() => onToggleFacility(facility)}
              >
                {facility}
              </button>
            );
          })}
        </div>
      </div>

      <div className={styles.sectionBlock}>
        <span className={styles.label}>Tag Kurasi Pilihan</span>
        <div className={styles.chipGroup}>
          {CURATED_TAG_OPTIONS.map((tag) => {
            const isActive = curatedTags.includes(tag);
            return (
              <button
                key={tag}
                type="button"
                className={`${styles.toggleChip} ${isActive ? styles.toggleChipActive : ''}`}
                onClick={() => onToggleTag(tag)}
              >
                {tag}
              </button>
            );
          })}
        </div>
      </div>
    </>
  );
}
