'use client';

import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import {
  ADMIN_PLACE_CATEGORIES,
  DEFAULT_PLACE_IMAGE_URL,
  formatPriceLabel,
  normalizeTimeString,
} from '@/lib/admin-places';
import PlaceFormFields from '@/components/admin/PlaceFormFields';
import PlaceFormExtras from '@/components/admin/PlaceFormExtras';
import styles from './PlaceFormModal.module.css';

function buildInitialFormState(place, cities) {
  const defaultCitySlug = cities[0]?.slug || 'semarang';
  if (!place) {
    return {
      name: '',
      city_slug: defaultCitySlug,
      area: '',
      category: ADMIN_PLACE_CATEGORIES[0],
      description: '',
      price_min: '15000',
      price_max: '35000',
      price_label: '',
      open_time: '08:00',
      close_time: '22:00',
      is_24_hours: false,
      address: '',
      gmaps_url: '',
      image_url: DEFAULT_PLACE_IMAGE_URL,
      signature_menus: [{ name: '', price: '', tag: 'Wajib Coba' }],
      facilities: [],
      curated_tags: [],
      is_published: true,
    };
  }

  return {
    name: place.name || '',
    city_slug: place.city_slug || defaultCitySlug,
    area: place.area || '',
    category: place.category || ADMIN_PLACE_CATEGORIES[0],
    description: place.description || '',
    price_min: String(place.price_min ?? 0),
    price_max: String(place.price_max ?? 0),
    price_label: place.price_label || '',
    open_time: normalizeTimeString(place.open_time, '08:00'),
    close_time: normalizeTimeString(place.close_time, '22:00'),
    is_24_hours: Boolean(place.is_24_hours),
    address: place.address || '',
    gmaps_url: place.gmaps_url || '',
    image_url: place.image_url || DEFAULT_PLACE_IMAGE_URL,
    signature_menus:
      place.signature_menus?.length > 0
        ? place.signature_menus.map((item) => ({
            name: item.name || '',
            price: item.price || '',
            tag: item.tag || 'Favorit',
          }))
        : [{ name: '', price: '', tag: 'Wajib Coba' }],
    facilities: Array.isArray(place.facilities) ? place.facilities : [],
    curated_tags: Array.isArray(place.curated_tags) ? place.curated_tags : [],
    is_published: Boolean(place.is_published),
  };
}

export default function PlaceFormModal({
  isOpen,
  editingPlace,
  cities,
  onClose,
  onSaved,
}) {
  const [formState, setFormState] = useState(() =>
    buildInitialFormState(editingPlace, cities)
  );
  const [errorMessage, setErrorMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const isEditing = Boolean(editingPlace);

  useEffect(() => {
    if (!isOpen) {
      return undefined;
    }

    setFormState(buildInitialFormState(editingPlace, cities));
    setErrorMessage('');

    function handleKeyDown(event) {
      if (event.key === 'Escape' && !isSubmitting) {
        onClose();
      }
    }

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, editingPlace, cities, isSubmitting, onClose]);

  if (!isOpen) {
    return null;
  }

  function updateField(key, value) {
    setFormState((prev) => ({ ...prev, [key]: value }));
  }

  function toggleArrayValue(key, value) {
    setFormState((prev) => {
      const current = prev[key];
      const exists = current.includes(value);
      return {
        ...prev,
        [key]: exists
          ? current.filter((item) => item !== value)
          : [...current, value],
      };
    });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setErrorMessage('');
    setIsSubmitting(true);

    const priceMinNum = Math.max(0, parseInt(formState.price_min, 10) || 0);
    const priceMaxNum = Math.max(0, parseInt(formState.price_max, 10) || 0);
    const payload = {
      ...formState,
      price_min: priceMinNum,
      price_max: priceMaxNum,
      price_label:
        formState.price_label.trim() || formatPriceLabel(priceMinNum, priceMaxNum),
    };

    try {
      const endpoint = isEditing
        ? `/api/places/${encodeURIComponent(editingPlace.slug)}`
        : '/api/places';
      const response = await fetch(endpoint, {
        method: isEditing ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify(payload),
      });

      const result = await response.json();
      if (!response.ok || !result?.ok) {
        setErrorMessage(result?.error || 'Gagal menyimpan data tempat kuliner.');
        return;
      }

      onSaved(result.data, isEditing);
      onClose();
    } catch {
      setErrorMessage('Koneksi bermasalah. Gagal menyimpan data tempat kuliner.');
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div
      className={styles.overlay}
      onClick={() => !isSubmitting && onClose()}
      role="dialog"
      aria-modal="true"
      aria-labelledby="place-form-modal-title"
    >
      <div className={styles.modal} onClick={(event) => event.stopPropagation()}>
        <div className={styles.modalHeader}>
          <h2 id="place-form-modal-title" className={styles.title}>
            {isEditing ? 'Edit Tempat Kuliner' : 'Tambah Tempat Baru'}
          </h2>
          <button
            type="button"
            className={styles.closeButton}
            onClick={onClose}
            disabled={isSubmitting}
            aria-label="Tutup form"
          >
            <X size={18} />
          </button>
        </div>

        <form className={styles.form} onSubmit={handleSubmit}>
          <div className={styles.formBody}>
            {errorMessage && (
              <div className={styles.errorAlert} role="alert">
                {errorMessage}
              </div>
            )}

            <PlaceFormFields
              formState={formState}
              cities={cities}
              onFieldChange={updateField}
            />

            <PlaceFormExtras
              signatureMenus={formState.signature_menus}
              facilities={formState.facilities}
              curatedTags={formState.curated_tags}
              onMenusChange={(menus) => updateField('signature_menus', menus)}
              onToggleFacility={(value) => toggleArrayValue('facilities', value)}
              onToggleTag={(value) => toggleArrayValue('curated_tags', value)}
            />

            <label className={styles.checkboxRow}>
              <input
                type="checkbox"
                checked={formState.is_published}
                onChange={(event) =>
                  updateField('is_published', event.target.checked)
                }
              />
              <span>Publikasikan di direktori KulinerID</span>
            </label>
          </div>

          <div className={styles.modalFooter}>
            <button
              type="button"
              className={styles.cancelButton}
              onClick={onClose}
              disabled={isSubmitting}
            >
              Batal
            </button>
            <button
              type="submit"
              className={styles.saveButton}
              disabled={isSubmitting}
            >
              {isSubmitting
                ? 'Menyimpan...'
                : isEditing
                  ? 'Simpan Perubahan'
                  : 'Tambah Tempat'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
