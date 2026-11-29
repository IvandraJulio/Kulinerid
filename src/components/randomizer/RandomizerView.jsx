'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Dice4, RefreshCw, SearchX, Send } from 'lucide-react';
import { useCity } from '@/context/CityContext';
import { useFavorites } from '@/context/FavoritesContext';
import { DEFAULT_CITY_SLUG } from '@/lib/cities';
import {
  CITY_PLACES_TTL_MS,
  buildCityPlacesUrl,
  fetchJsonWithCache,
  filterPlacesLocally,
  getClientCache,
} from '@/lib/client-cache';
import { RANDOMIZER_BUDGET_OPTIONS } from '@/lib/submissions';
import RandomizerSpotlightCard from '@/components/randomizer/RandomizerSpotlightCard';
import styles from './RandomizerView.module.css';

const NOTICE_TIMEOUT_MS = 3200;

function pickRandomFromList(candidates, excludeId = '') {
  if (!Array.isArray(candidates) || candidates.length === 0) {
    return null;
  }

  const eligible =
    candidates.length > 1 && excludeId
      ? candidates.filter((item) => String(item.id) !== String(excludeId))
      : candidates;

  const pool = eligible.length > 0 ? eligible : candidates;
  return pool[Math.floor(Math.random() * pool.length)];
}

export default function RandomizerView({ initialCities = [] }) {
  const { activeCitySlug, cities: fallbackCities, isCityHydrated } = useCity();
  const { isFavorite, toggleFavorite } = useFavorites();

  const cityList = initialCities.length > 0 ? initialCities : fallbackCities;

  const [selectedCitySlug, setSelectedCitySlug] = useState(DEFAULT_CITY_SLUG);
  const [selectedArea, setSelectedArea] = useState('');
  const [selectedBudgetId, setSelectedBudgetId] = useState('any');
  const [cityPlaces, setCityPlaces] = useState([]);
  const [currentPlace, setCurrentPlace] = useState(null);
  const [isLoadingCity, setIsLoadingCity] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');
  const [rollKey, setRollKey] = useState(0);
  const [retryCounter, setRetryCounter] = useState(0);
  const [notice, setNotice] = useState('');

  const hasSyncedCityRef = useRef(false);

  useEffect(() => {
    if (!isCityHydrated || hasSyncedCityRef.current) {
      return;
    }

    hasSyncedCityRef.current = true;
    setSelectedCitySlug(activeCitySlug || DEFAULT_CITY_SLUG);
  }, [activeCitySlug, isCityHydrated]);

  useEffect(() => {
    if (!notice) {
      return undefined;
    }

    const timer = window.setTimeout(() => setNotice(''), NOTICE_TIMEOUT_MS);
    return () => window.clearTimeout(timer);
  }, [notice]);

  const currentCity = useMemo(() => {
    return (
      cityList.find((city) => city.slug === selectedCitySlug) ||
      cityList[0] || { slug: DEFAULT_CITY_SLUG, name: 'Semarang', areas: [] }
    );
  }, [cityList, selectedCitySlug]);

  const selectedBudget = useMemo(() => {
    return (
      RANDOMIZER_BUDGET_OPTIONS.find((item) => item.id === selectedBudgetId) ||
      RANDOMIZER_BUDGET_OPTIONS[2]
    );
  }, [selectedBudgetId]);

  // Ambil daftar tempat kota dengan client SWR cache agar "Acak Lagi" & ganti filter instan (0ms).
  useEffect(() => {
    if (!isCityHydrated) {
      return undefined;
    }

    let isCancelled = false;
    const cityUrl = buildCityPlacesUrl(selectedCitySlug);
    const cached = retryCounter === 0 ? getClientCache(cityUrl) : null;

    if (cached && Array.isArray(cached.data)) {
      setCityPlaces(cached.data);
      setErrorMessage('');
      setIsLoadingCity(false);

      if (cached.isFresh) {
        return undefined;
      }
    } else {
      setIsLoadingCity(true);
      setErrorMessage('');
    }

    fetchJsonWithCache(cityUrl, {
      ttlMs: CITY_PLACES_TTL_MS,
      forceRefresh: retryCounter > 0 || Boolean(cached && !cached.isFresh),
    })
      .then((data) => {
        if (!isCancelled && Array.isArray(data)) {
          setCityPlaces(data);
          setErrorMessage('');
        }
      })
      .catch((error) => {
        if (!isCancelled && !cached) {
          setErrorMessage(error?.message || 'Terjadi kesalahan saat mengacak tempat.');
        }
      })
      .finally(() => {
        if (!isCancelled) {
          setIsLoadingCity(false);
        }
      });

    return () => {
      isCancelled = true;
    };
  }, [isCityHydrated, retryCounter, selectedCitySlug]);

  const matchingPlaces = useMemo(() => {
    return filterPlacesLocally(cityPlaces, {
      area: selectedArea,
      maxPrice: selectedBudget.maxPrice,
    });
  }, [cityPlaces, selectedArea, selectedBudget.maxPrice]);

  const rollFromMatches = useCallback(
    (excludeId = '') => {
      const picked = pickRandomFromList(matchingPlaces, excludeId);
      setCurrentPlace(picked);
      setRollKey((prev) => prev + 1);
    },
    [matchingPlaces]
  );

  useEffect(() => {
    if (isLoadingCity) {
      return;
    }
    rollFromMatches();
  }, [isLoadingCity, rollFromMatches]);

  function handleSelectCity(citySlug) {
    if (citySlug === selectedCitySlug) {
      return;
    }
    setSelectedCitySlug(citySlug);
    setSelectedArea('');
  }

  function handleRollAgain() {
    if (errorMessage) {
      setRetryCounter((prev) => prev + 1);
      return;
    }
    rollFromMatches(currentPlace?.id || '');
  }

  function handleResetFilters() {
    setSelectedArea('');
    setSelectedBudgetId('any');
  }

  async function handleBookmarkClick(place) {
    const result = await toggleFavorite(place);
    if (result?.requiresAuth) {
      return;
    }

    if (!result?.ok) {
      setNotice(result?.error || 'Gagal memperbarui favorit.');
      return;
    }

    setNotice(
      result.saved
        ? `"${place.name}" disimpan ke Favorit.`
        : `"${place.name}" dihapus dari Favorit.`
    );
  }

  return (
    <main className={`container ${styles.page}`}>
      <header className={styles.heroHeader}>
        <div className={styles.diceBadge} aria-hidden="true">
          <Dice4 size={26} strokeWidth={2.2} />
        </div>
        <p className={styles.eyebrow}>SERAHKAN PADA KEBERUNTUNGAN</p>
        <h1 className={styles.title}>
          <span className={styles.titleLight}>Bingung</span>{' '}
          <span className={styles.titleBold}>Makan Apa?</span>
        </h1>
        <p className={styles.subtitle}>
          Pilih kota, area, &amp; budget, biar kami yang pilihkan.
        </p>
      </header>

      <div className={styles.layoutGrid}>
        <section className={styles.filterCard} aria-label="Filter pengacak tempat makan">
          <div className={styles.filterGroup}>
            <span className={styles.filterLabel}>KOTA</span>
            <div className={styles.chipRow}>
              {cityList.map((city) => {
                const isActive = city.slug === selectedCitySlug;
                return (
                  <button
                    key={city.slug}
                    type="button"
                    className={`${styles.chip} ${isActive ? styles.chipActive : ''}`}
                    onClick={() => handleSelectCity(city.slug)}
                    aria-pressed={isActive}
                  >
                    {city.name}
                  </button>
                );
              })}
            </div>
          </div>

          <div className={styles.filterGroup}>
            <span className={styles.filterLabel}>AREA</span>
            <div className={`${styles.chipScrollRow} hideScrollbar`}>
              <button
                type="button"
                className={`${styles.chip} ${selectedArea === '' ? styles.chipActive : ''}`}
                onClick={() => setSelectedArea('')}
                aria-pressed={selectedArea === ''}
              >
                Semua Area
              </button>

              {(currentCity.areas || []).map((area) => {
                const isActive = selectedArea === area;
                return (
                  <button
                    key={area}
                    type="button"
                    className={`${styles.chip} ${isActive ? styles.chipActive : ''}`}
                    onClick={() => setSelectedArea(area)}
                    aria-pressed={isActive}
                  >
                    {area}
                  </button>
                );
              })}
            </div>
          </div>

          <div className={styles.filterGroup}>
            <span className={styles.filterLabel}>MAX BUDGET</span>
            <div className={styles.chipRow}>
              {RANDOMIZER_BUDGET_OPTIONS.map((option) => {
                const isActive = selectedBudgetId === option.id;
                return (
                  <button
                    key={option.id}
                    type="button"
                    className={`${styles.chip} ${isActive ? styles.chipActive : ''}`}
                    onClick={() => setSelectedBudgetId(option.id)}
                    aria-pressed={isActive}
                  >
                    {option.label}
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        <section className={styles.resultColumn} aria-live="polite">
          {isLoadingCity && !currentPlace && (
            <div className={styles.skeletonSpotlight} aria-busy="true">
              <div className={styles.skeletonImage} />
              <div className={styles.skeletonBody}>
                <div className={styles.skeletonSmall} />
                <div className={styles.skeletonTitle} />
                <div className={styles.skeletonMeta} />
                <div className={styles.skeletonBtn} />
              </div>
            </div>
          )}

          {!isLoadingCity && errorMessage && (
            <div className={styles.stateCard} role="alert">
              <p className={styles.stateTitle}>Gagal mengacak tempat</p>
              <p className={styles.stateDesc}>{errorMessage}</p>
              <button
                type="button"
                className={styles.rollButton}
                onClick={handleRollAgain}
              >
                <RefreshCw size={18} aria-hidden="true" />
                <span>Coba Lagi</span>
              </button>
            </div>
          )}

          {!isLoadingCity && !errorMessage && !currentPlace && (
            <div className={styles.stateCard}>
              <div className={styles.emptyIcon} aria-hidden="true">
                <SearchX size={28} />
              </div>
              <h2 className={styles.stateTitle}>Belum ada tempat yang cocok</h2>
              <p className={styles.stateDesc}>
                Coba ubah pilihan area atau naikkan batas budget maksimal untuk melihat rekomendasi di {currentCity.name}.
              </p>
              <button
                type="button"
                className={styles.rollButton}
                onClick={handleResetFilters}
              >
                <span>Reset Filter</span>
              </button>
            </div>
          )}

          {currentPlace && !errorMessage && (
            <>
              <div className={isLoadingCity ? styles.rollingDim : undefined}>
                <RandomizerSpotlightCard
                  place={currentPlace}
                  rollKey={rollKey}
                  isBookmarked={isFavorite(currentPlace.id)}
                  onBookmarkClick={handleBookmarkClick}
                />
              </div>

              <div className={styles.actionStack}>
                <button
                  type="button"
                  className={styles.rollButton}
                  onClick={handleRollAgain}
                  disabled={isLoadingCity}
                >
                  <Dice4
                    size={20}
                    strokeWidth={2.2}
                    className={isLoadingCity ? styles.spinIcon : undefined}
                    aria-hidden="true"
                  />
                  <span>{isLoadingCity ? 'Memuat...' : 'Acak Lagi'}</span>
                </button>

                <a
                  href={currentPlace.gmaps_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.mapsButton}
                >
                  <Send size={17} strokeWidth={2.2} aria-hidden="true" />
                  <span>Buka di Maps</span>
                </a>

                <p className={styles.matchCounter}>
                  {matchingPlaces.length} tempat cocok dengan pilihanmu
                </p>
              </div>
            </>
          )}
        </section>
      </div>

      {notice && (
        <div className={styles.toast} role="status" aria-live="polite">
          {notice}
        </div>
      )}
    </main>
  );
}
