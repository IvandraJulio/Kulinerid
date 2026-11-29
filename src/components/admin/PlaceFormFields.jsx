'use client';

import { ADMIN_PLACE_CATEGORIES } from '@/lib/admin-places';
import styles from './PlaceFormModal.module.css';

export default function PlaceFormFields({
  formState,
  cities,
  onFieldChange,
}) {
  const selectedCity = cities.find((city) => city.slug === formState.city_slug);
  const areaSuggestions = selectedCity?.areas || [];

  return (
    <>
      <div className={styles.field}>
        <label htmlFor="place-name" className={styles.label}>
          Nama Tempat *
        </label>
        <input
          id="place-name"
          type="text"
          value={formState.name}
          onChange={(event) => onFieldChange('name', event.target.value)}
          placeholder="Contoh: Kopi Toko Djawa Braga"
          className={styles.input}
          required
        />
      </div>

      <div className={styles.rowTwo}>
        <div className={styles.field}>
          <label htmlFor="place-city" className={styles.label}>
            Kota *
          </label>
          <select
            id="place-city"
            value={formState.city_slug}
            onChange={(event) => onFieldChange('city_slug', event.target.value)}
            className={styles.input}
            required
          >
            {cities.map((city) => (
              <option key={city.slug} value={city.slug}>
                {city.name}
              </option>
            ))}
          </select>
        </div>

        <div className={styles.field}>
          <label htmlFor="place-area" className={styles.label}>
            Area / Kecamatan *
          </label>
          <input
            id="place-area"
            list="admin-city-areas"
            type="text"
            value={formState.area}
            onChange={(event) => onFieldChange('area', event.target.value)}
            placeholder="Contoh: Kota Lama"
            className={styles.input}
            required
          />
          <datalist id="admin-city-areas">
            {areaSuggestions.map((area) => (
              <option key={area} value={area} />
            ))}
          </datalist>
        </div>
      </div>

      <div className={styles.rowTwo}>
        <div className={styles.field}>
          <label htmlFor="place-category" className={styles.label}>
            Kategori *
          </label>
          <select
            id="place-category"
            value={formState.category}
            onChange={(event) => onFieldChange('category', event.target.value)}
            className={styles.input}
            required
          >
            {ADMIN_PLACE_CATEGORIES.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </div>

        <div className={styles.field}>
          <label htmlFor="place-price-label" className={styles.label}>
            Label Harga (Opsional)
          </label>
          <input
            id="place-price-label"
            type="text"
            value={formState.price_label}
            onChange={(event) => onFieldChange('price_label', event.target.value)}
            placeholder="Kosongkan agar otomatis"
            className={styles.input}
          />
        </div>
      </div>

      <div className={styles.rowTwo}>
        <div className={styles.field}>
          <label htmlFor="place-price-min" className={styles.label}>
            Harga Min (Rp) *
          </label>
          <input
            id="place-price-min"
            type="number"
            min="0"
            step="1000"
            value={formState.price_min}
            onChange={(event) => onFieldChange('price_min', event.target.value)}
            className={styles.input}
            required
          />
        </div>

        <div className={styles.field}>
          <label htmlFor="place-price-max" className={styles.label}>
            Harga Max (Rp) *
          </label>
          <input
            id="place-price-max"
            type="number"
            min="0"
            step="1000"
            value={formState.price_max}
            onChange={(event) => onFieldChange('price_max', event.target.value)}
            className={styles.input}
            required
          />
        </div>
      </div>

      <label className={styles.checkboxRow}>
        <input
          type="checkbox"
          checked={formState.is_24_hours}
          onChange={(event) => onFieldChange('is_24_hours', event.target.checked)}
        />
        <span>Buka 24 Jam</span>
      </label>

      {!formState.is_24_hours && (
        <div className={styles.rowTwo}>
          <div className={styles.field}>
            <label htmlFor="place-open-time" className={styles.label}>
              Jam Buka (WIB) *
            </label>
            <input
              id="place-open-time"
              type="time"
              value={formState.open_time}
              onChange={(event) => onFieldChange('open_time', event.target.value)}
              className={styles.input}
              required
            />
          </div>

          <div className={styles.field}>
            <label htmlFor="place-close-time" className={styles.label}>
              Jam Tutup (WIB) *
            </label>
            <input
              id="place-close-time"
              type="time"
              value={formState.close_time}
              onChange={(event) => onFieldChange('close_time', event.target.value)}
              className={styles.input}
              required
            />
          </div>
        </div>
      )}

      <div className={styles.field}>
        <label htmlFor="place-description" className={styles.label}>
          Deskripsi Singkat *
        </label>
        <textarea
          id="place-description"
          rows={3}
          value={formState.description}
          onChange={(event) => onFieldChange('description', event.target.value)}
          placeholder="Ceritakan suasana, keunikan rasa, atau cocok untuk apa..."
          className={styles.textarea}
          required
        />
      </div>

      <div className={styles.field}>
        <label htmlFor="place-address" className={styles.label}>
          Alamat Lengkap *
        </label>
        <input
          id="place-address"
          type="text"
          value={formState.address}
          onChange={(event) => onFieldChange('address', event.target.value)}
          placeholder="Jl. Pemuda No. 2, Semarang"
          className={styles.input}
          required
        />
      </div>

      <div className={styles.rowTwo}>
        <div className={styles.field}>
          <label htmlFor="place-gmaps" className={styles.label}>
            Link Google Maps *
          </label>
          <input
            id="place-gmaps"
            type="url"
            value={formState.gmaps_url}
            onChange={(event) => onFieldChange('gmaps_url', event.target.value)}
            placeholder="https://maps.google.com/..."
            className={styles.input}
            required
          />
        </div>

        <div className={styles.field}>
          <label htmlFor="place-image" className={styles.label}>
            URL Foto Tempat *
          </label>
          <input
            id="place-image"
            type="url"
            value={formState.image_url}
            onChange={(event) => onFieldChange('image_url', event.target.value)}
            placeholder="https://images.unsplash.com/..."
            className={styles.input}
            required
          />
        </div>
      </div>
    </>
  );
}
