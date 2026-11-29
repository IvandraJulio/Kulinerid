'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { X } from 'lucide-react';
import { useCity } from '@/context/CityContext';
import { useFavorites } from '@/context/FavoritesContext';
import { useExplorePlaces } from '@/hooks/useExplorePlaces';
import { PRICE_FILTER_OPTIONS } from '@/lib/places';
import ExploreHeader from '@/components/places/ExploreHeader';
import FilterChips from '@/components/places/FilterChips';
import CuratedSection from '@/components/places/CuratedSection';
import PlaceFeed from '@/components/places/PlaceFeed';
import FilterModal from '@/components/places/FilterModal';
import styles from './ExploreView.module.css';

const NOTICE_TIMEOUT_MS = 3800;

export default function ExploreView({
  initialCities = [],
  initialPlaces = [],
  initialCitySlug = 'semarang',
}) {
  const { activeCity, activeCitySlug, isCityHydrated } = useCity();
  const { favoriteIdSet, toggleFavorite } = useFavorites();
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [notice, setNotice] = useState(null);
  const feedSectionRef = useRef(null);

  const explore = useExplorePlaces({
    activeCity,
    activeCitySlug,
    isCityHydrated,
    initialCities,
    initialPlaces,
    initialCitySlug,
  });

  const showNotice = useCallback((message, showLoginAction = false) => {
    setNotice({ message, showLoginAction });
  }, []);

  useEffect(() => {
    if (!notice) {
      return undefined;
    }
    const timer = window.setTimeout(() => setNotice(null), NOTICE_TIMEOUT_MS);
    return () => window.clearTimeout(timer);
  }, [notice]);

  const activeModalFilterCount =
    (explore.selectedMaxPrice ? 1 : 0) +
    (explore.selectedCategory ? 1 : 0) +
    (explore.selectedArea ? 1 : 0);

  const hasActiveFilters = Boolean(
    explore.searchInput ||
      explore.selectedArea ||
      explore.selectedCategory ||
      explore.selectedMaxPrice ||
      explore.selectedTag
  );

  const selectedPriceLabel = useMemo(() => {
    return (
      PRICE_FILTER_OPTIONS.find((item) => item.value === explore.selectedMaxPrice)?.label || ''
    );
  }, [explore.selectedMaxPrice]);

  function handleSelectCuratedTag(nextTag) {
    explore.setSelectedTag(nextTag);
    if (nextTag && feedSectionRef.current) {
      feedSectionRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  return (
    <main className={`container ${styles.page}`}>
      <ExploreHeader
        cityName={explore.currentCityInfo.name}
        searchInput={explore.searchInput}
        activeFilterCount={activeModalFilterCount}
        onSearchChange={explore.setSearchInput}
        onOpenFilter={() => setIsFilterOpen(true)}
        onBellClick={() =>
          showNotice(`Daftar kuliner ${explore.currentCityInfo.name} sudah diperbarui.`, false)
        }
      />

      <FilterChips
        areas={explore.currentCityInfo.areas || []}
        categories={explore.availableCategories}
        selectedArea={explore.selectedArea}
        selectedCategory={explore.selectedCategory}
        onSelectArea={explore.setSelectedArea}
        onSelectCategory={explore.setSelectedCategory}
      />

      <CuratedSection
        cityName={explore.currentCityInfo.name}
        tagCounts={explore.tagCounts}
        selectedTag={explore.selectedTag}
        onSelectTag={handleSelectCuratedTag}
      />

      {(explore.selectedMaxPrice || explore.selectedTag) && (
        <div className={styles.activeSummary}>
          {explore.selectedTag && (
            <button
              type="button"
              className={styles.activeTagPill}
              onClick={() => explore.setSelectedTag('')}
            >
              <span>Koleksi: {explore.selectedTag}</span>
              <X size={13} aria-hidden="true" />
            </button>
          )}
          {explore.selectedMaxPrice && (
            <button
              type="button"
              className={styles.activeTagPill}
              onClick={() => explore.setSelectedMaxPrice('')}
            >
              <span>Budget: {selectedPriceLabel}</span>
              <X size={13} aria-hidden="true" />
            </button>
          )}
        </div>
      )}

      <div ref={feedSectionRef} className={styles.feedAnchor}>
        <PlaceFeed
          cityName={explore.currentCityInfo.name}
          places={explore.places}
          isLoading={explore.isLoading}
          errorMessage={explore.errorMessage}
          hasActiveFilters={hasActiveFilters}
          favoriteIdSet={favoriteIdSet}
          onResetFilters={explore.resetAllFilters}
          onRetry={explore.retryLoad}
          onBookmarkClick={async (place) => {
            const result = await toggleFavorite(place);
            if (result?.requiresAuth) {
              return;
            }
            if (!result?.ok) {
              showNotice(result?.error || 'Gagal memperbarui favorit.', false);
              return;
            }
            showNotice(
              result.saved
                ? `"${place.name}" disimpan ke Favorit.`
                : `"${place.name}" dihapus dari Favorit.`,
              false
            );
          }}
        />
      </div>

      <FilterModal
        isOpen={isFilterOpen}
        cityName={explore.currentCityInfo.name}
        areas={explore.currentCityInfo.areas || []}
        categories={explore.availableCategories}
        selectedArea={explore.selectedArea}
        selectedCategory={explore.selectedCategory}
        selectedMaxPrice={explore.selectedMaxPrice}
        onApply={({ area, category, maxPrice }) => {
          explore.setSelectedArea(area);
          explore.setSelectedCategory(category);
          explore.setSelectedMaxPrice(maxPrice);
        }}
        onReset={explore.resetAllFilters}
        onClose={() => setIsFilterOpen(false)}
      />

      {notice && (
        <div className={styles.toast} role="status" aria-live="polite">
          <span className={styles.toastMessage}>{notice.message}</span>
          {notice.showLoginAction && (
            <Link href="/profil" className={styles.toastAction}>
              Masuk
            </Link>
          )}
        </div>
      )}
    </main>
  );
}
