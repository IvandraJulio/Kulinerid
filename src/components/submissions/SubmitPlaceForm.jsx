'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { AlertCircle, ArrowRight, ChevronDown } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useCity } from '@/context/CityContext';
import { DEFAULT_CITY_SLUG } from '@/lib/cities';
import {
  SUBMISSION_CATEGORIES,
  SUBMISSION_PRICE_RANGES,
  validateSubmissionInput,
} from '@/lib/submissions';
import SubmissionSuccessCard from '@/components/submissions/SubmissionSuccessCard';
import styles from './SubmitPlaceForm.module.css';

function createInitialFormState(defaultCitySlug) {
  return {
    placeName: '',
    citySlug: defaultCitySlug || DEFAULT_CITY_SLUG,
    area: '',
    category: '',
    priceRange: '',
    gmapsUrl: '',
    signatureMenu: '',
    notes: '',
  };
}

export default function SubmitPlaceForm({ initialCities = [] }) {
  const { activeCitySlug, cities: fallbackCities, isCityHydrated } = useCity();
  const { isAuthenticated, refreshUser } = useAuth();

  const cityList = initialCities.length > 0 ? initialCities : fallbackCities;

  const [formState, setFormState] = useState(() =>
    createInitialFormState(DEFAULT_CITY_SLUG)
  );
  const [fieldErrors, setFieldErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedRecord, setSubmittedRecord] = useState(null);

  const hasSyncedCityRef = useRef(false);

  useEffect(() => {
    if (!isCityHydrated || hasSyncedCityRef.current) {
      return;
    }

    hasSyncedCityRef.current = true;
    setFormState((prev) => ({
      ...prev,
      citySlug: activeCitySlug || DEFAULT_CITY_SLUG,
    }));
  }, [activeCitySlug, isCityHydrated]);

  const selectedCity = useMemo(() => {
    return (
      cityList.find((city) => city.slug === formState.citySlug) ||
      cityList[0] || { slug: DEFAULT_CITY_SLUG, name: 'Semarang', areas: [] }
    );
  }, [cityList, formState.citySlug]);

  function updateField(fieldName, value) {
    setFormState((prev) => ({ ...prev, [fieldName]: value }));
    setFieldErrors((prev) => {
      if (!prev[fieldName]) {
        return prev;
      }
      const next = { ...prev };
      delete next[fieldName];
      return next;
    });
    if (serverError) {
      setServerError('');
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setServerError('');

    const validation = validateSubmissionInput(formState);
    if (!validation.isValid) {
      setFieldErrors(validation.errors);
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await fetch('/api/submissions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify(validation.sanitized),
      });

      const payload = await response.json();
      if (!response.ok || !payload?.ok) {
        if (payload?.fieldErrors) {
          setFieldErrors(payload.fieldErrors);
        }
        setServerError(payload?.error || 'Gagal mengirim usulan tempat kuliner.');
        return;
      }

      setSubmittedRecord(payload.data);
      setFieldErrors({});
      if (isAuthenticated) {
        refreshUser();
      }
    } catch {
      setServerError(
        'Koneksi terganggu. Pastikan internet aktif lalu kirim ulang usulanmu.'
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  function handleResetForm() {
    setSubmittedRecord(null);
    setFieldErrors({});
    setServerError('');
    setFormState(createInitialFormState(activeCitySlug || DEFAULT_CITY_SLUG));
  }

  return (
    <main className={`container ${styles.page}`}>
      <div className={styles.innerColumn}>
        <header className={styles.header}>
          <p className={styles.eyebrow}>DARI WARGA, UNTUK WARGA</p>
          <h1 className={styles.title}>
            <span className={styles.titleLight}>Punya</span>{' '}
            <span className={styles.titleBold}>Rekomendasi?</span>
          </h1>
          <p className={styles.subtitle}>
            Bantu kami menemukan hidden gem kuliner berikutnya di kotamu.
          </p>
        </header>

        {submittedRecord ? (
          <SubmissionSuccessCard
            submission={submittedRecord}
            onSubmitAnother={handleResetForm}
          />
        ) : (
          <form className={styles.formCard} onSubmit={handleSubmit} noValidate>
            {serverError && (
              <div className={styles.errorBanner} role="alert">
                <AlertCircle size={18} className={styles.errorBannerIcon} aria-hidden="true" />
                <span>{serverError}</span>
              </div>
            )}

            <div className={styles.fieldGroup}>
              <label htmlFor="submission-place-name" className={styles.label}>
                Nama Tempat
              </label>
              <input
                id="submission-place-name"
                type="text"
                className={`${styles.input} ${
                  fieldErrors.placeName ? styles.inputInvalid : ''
                }`}
                placeholder="Contoh: Warung Makan Bu Sari"
                value={formState.placeName}
                onChange={(event) => updateField('placeName', event.target.value)}
                maxLength={150}
                required
              />
              {fieldErrors.placeName && (
                <p className={styles.fieldError}>{fieldErrors.placeName}</p>
              )}
            </div>

            <div className={styles.twoColRow}>
              <div className={styles.fieldGroup}>
                <label htmlFor="submission-city" className={styles.label}>
                  Kota
                </label>
                <div className={styles.selectWrapper}>
                  <select
                    id="submission-city"
                    className={`${styles.select} ${
                      fieldErrors.citySlug ? styles.inputInvalid : ''
                    }`}
                    value={formState.citySlug}
                    onChange={(event) => updateField('citySlug', event.target.value)}
                    required
                  >
                    {cityList.map((city) => (
                      <option key={city.slug} value={city.slug}>
                        {city.name}
                      </option>
                    ))}
                  </select>
                  <ChevronDown size={16} className={styles.selectChevron} aria-hidden="true" />
                </div>
                {fieldErrors.citySlug && (
                  <p className={styles.fieldError}>{fieldErrors.citySlug}</p>
                )}
              </div>

              <div className={styles.fieldGroup}>
                <label htmlFor="submission-area" className={styles.label}>
                  Area / Kecamatan
                </label>
                <input
                  id="submission-area"
                  type="text"
                  list="submission-area-suggestions"
                  className={`${styles.input} ${
                    fieldErrors.area ? styles.inputInvalid : ''
                  }`}
                  placeholder={`Contoh: ${selectedCity.areas?.[0] || 'Tembalang'}`}
                  value={formState.area}
                  onChange={(event) => updateField('area', event.target.value)}
                  maxLength={80}
                  required
                />
                <datalist id="submission-area-suggestions">
                  {(selectedCity.areas || []).map((area) => (
                    <option key={area} value={area} />
                  ))}
                </datalist>
                {fieldErrors.area && (
                  <p className={styles.fieldError}>{fieldErrors.area}</p>
                )}
              </div>
            </div>

            <div className={styles.fieldGroup}>
              <label htmlFor="submission-category" className={styles.label}>
                Kategori
              </label>
              <div className={styles.selectWrapper}>
                <select
                  id="submission-category"
                  className={`${styles.select} ${
                    !formState.category ? styles.selectPlaceholder : ''
                  } ${fieldErrors.category ? styles.inputInvalid : ''}`}
                  value={formState.category}
                  onChange={(event) => updateField('category', event.target.value)}
                  required
                >
                  <option value="">Pilih kategori</option>
                  {SUBMISSION_CATEGORIES.map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
                <ChevronDown size={16} className={styles.selectChevron} aria-hidden="true" />
              </div>
              {fieldErrors.category && (
                <p className={styles.fieldError}>{fieldErrors.category}</p>
              )}
            </div>

            <div className={styles.fieldGroup}>
              <span className={styles.label}>Kisaran Harga</span>
              <div
                className={styles.pricePillGrid}
                role="radiogroup"
                aria-label="Pilih kisaran harga"
              >
                {SUBMISSION_PRICE_RANGES.map((option) => {
                  const isActive = formState.priceRange === option.value;
                  return (
                    <button
                      key={option.value}
                      type="button"
                      role="radio"
                      aria-checked={isActive}
                      className={`${styles.pricePill} ${
                        isActive ? styles.pricePillActive : ''
                      }`}
                      onClick={() => updateField('priceRange', option.value)}
                    >
                      {option.label}
                    </button>
                  );
                })}
              </div>
              {fieldErrors.priceRange && (
                <p className={styles.fieldError}>{fieldErrors.priceRange}</p>
              )}
            </div>

            <div className={styles.fieldGroup}>
              <label htmlFor="submission-gmaps" className={styles.label}>
                Link Google Maps
              </label>
              <input
                id="submission-gmaps"
                type="url"
                className={`${styles.input} ${
                  fieldErrors.gmapsUrl ? styles.inputInvalid : ''
                }`}
                placeholder="https://maps.google.com/..."
                value={formState.gmapsUrl}
                onChange={(event) => updateField('gmapsUrl', event.target.value)}
                required
              />
              {fieldErrors.gmapsUrl && (
                <p className={styles.fieldError}>{fieldErrors.gmapsUrl}</p>
              )}
            </div>

            <div className={styles.fieldGroup}>
              <label htmlFor="submission-menu" className={styles.label}>
                Menu Andalan
              </label>
              <textarea
                id="submission-menu"
                rows={3}
                className={`${styles.textarea} ${
                  fieldErrors.signatureMenu ? styles.inputInvalid : ''
                }`}
                placeholder="Pisahkan dengan koma, contoh: Nasi goreng babat, es jeruk"
                value={formState.signatureMenu}
                onChange={(event) => updateField('signatureMenu', event.target.value)}
                maxLength={150}
                required
              />
              {fieldErrors.signatureMenu && (
                <p className={styles.fieldError}>{fieldErrors.signatureMenu}</p>
              )}
            </div>

            <div className={styles.fieldGroup}>
              <label htmlFor="submission-notes" className={styles.label}>
                Catatan Tambahan <span className={styles.optionalTag}>(Opsional)</span>
              </label>
              <textarea
                id="submission-notes"
                rows={2}
                className={`${styles.textarea} ${
                  fieldErrors.notes ? styles.inputInvalid : ''
                }`}
                placeholder="Contoh: Ramai saat jam makan siang, tersedia Wi-Fi dan parkir motor luas."
                value={formState.notes}
                onChange={(event) => updateField('notes', event.target.value)}
                maxLength={500}
              />
              {fieldErrors.notes && (
                <p className={styles.fieldError}>{fieldErrors.notes}</p>
              )}
            </div>

            <button
              type="submit"
              className={styles.submitButton}
              disabled={isSubmitting}
            >
              <span>{isSubmitting ? 'Mengirim Rekomendasi...' : 'Kirim Rekomendasi'}</span>
              {!isSubmitting && <ArrowRight size={18} strokeWidth={2.4} aria-hidden="true" />}
            </button>

            <p className={styles.footerNote}>
              Rekomendasimu membantu komunitas kuliner lokal tumbuh.
            </p>
          </form>
        )}
      </div>
    </main>
  );
}
