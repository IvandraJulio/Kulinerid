'use client';

import { useEffect } from 'react';
import { Trash2 } from 'lucide-react';
import styles from './DeletePlaceModal.module.css';

export default function DeletePlaceModal({
  place,
  isDeleting,
  onClose,
  onConfirm,
}) {
  useEffect(() => {
    if (!place) {
      return undefined;
    }

    function handleKeyDown(event) {
      if (event.key === 'Escape' && !isDeleting) {
        onClose();
      }
    }

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [place, isDeleting, onClose]);

  if (!place) {
    return null;
  }

  return (
    <div
      className={styles.overlay}
      onClick={() => !isDeleting && onClose()}
      role="dialog"
      aria-modal="true"
      aria-labelledby="delete-place-title"
    >
      <div className={styles.card} onClick={(event) => event.stopPropagation()}>
        <div className={styles.iconWrap} aria-hidden="true">
          <Trash2 size={22} strokeWidth={2.2} />
        </div>

        <h2 id="delete-place-title" className={styles.title}>
          Hapus Tempat Kuliner?
        </h2>
        <p className={styles.description}>
          <strong>{place.name}</strong> ({place.area}, {place.city_name}) akan dihapus
          permanen dari direktori KulinerID beserta data favorit terkait.
        </p>

        <div className={styles.actions}>
          <button
            type="button"
            className={styles.cancelButton}
            onClick={onClose}
            disabled={isDeleting}
          >
            Batal
          </button>
          <button
            type="button"
            className={styles.confirmButton}
            onClick={() => onConfirm(place)}
            disabled={isDeleting}
          >
            {isDeleting ? 'Menghapus...' : 'Ya, Hapus'}
          </button>
        </div>
      </div>
    </div>
  );
}
