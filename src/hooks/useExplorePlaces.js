'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { DEFAULT_CATEGORIES } from '@/lib/places';
import {
  CITIES_TTL_MS,
  CITY_PLACES_TTL_MS,
  buildCityPlacesUrl,
  fetchJsonWithCache,
  filterPlacesLocally,
  getClientCache,
  setClientCache,
} from '@/lib/client-cache';

const SEARCH_DEBOUNCE_MS = 180;

function countCuratedTags(places) {
  const counts = {};
  for (const place of places) {
    for (const tag of place.curated_tags || []) {
      counts[tag] = (counts[tag] || 0) + 1;
    }
  }
  return counts;
}

export function useExplorePlaces({
  activeCity,
  activeCitySlug,
  isCityHydrated,
  initialCities,
  initialPlaces,
  initialCitySlug,
}) {
  const [cities, setCities] = useState(initialCities);
  const [cityBasePlaces, setCityBasePlaces] = useState(initialPlaces);
  const [searchInput, setSearchInput] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [selectedArea, setSelectedArea] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedMaxPrice, setSelectedMaxPrice] = useState('');
  const [selectedTag, setSelectedTag] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [retryCounter, setRetryCounter] = useState(0);

  const prevCityRef = useRef(activeCitySlug);

  // Seed cache klien dari data SSR agar perpindahan kembali ke kota awal instan (0ms).
  useEffect(() => {
    if (initialCities.length > 0 && !getClientCache('/api/cities')) {
      setClientCache('/api/cities', initialCities, CITIES_TTL_MS);
    }

    if (initialCitySlug && initialPlaces.length > 0) {
      const initialUrl = buildCityPlacesUrl(initialCitySlug);
      if (!getClientCache(initialUrl)) {
        setClientCache(initialUrl, initialPlaces, CITY_PLACES_TTL_MS);
      }
    }
  }, [initialCities, initialCitySlug, initialPlaces]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedQuery(searchInput.trim());
    }, SEARCH_DEBOUNCE_MS);
    return () => window.clearTimeout(timer);
  }, [searchInput]);

  useEffect(() => {
    if (prevCityRef.current !== activeCitySlug) {
      prevCityRef.current = activeCitySlug;
      setSelectedArea('');
      setSelectedTag('');
    }
  }, [activeCitySlug]);

  useEffect(() => {
    if (initialCities.length > 0) {
      return undefined;
    }

    let isCancelled = false;
    fetchJsonWithCache('/api/cities', { ttlMs: CITIES_TTL_MS })
      .then((data) => {
        if (!isCancelled && Array.isArray(data)) {
          setCities(data);
        }
      })
      .catch(() => {});

    return () => {
      isCancelled = true;
    };
  }, [initialCities.length]);

  // Ambil daftar tempat per kota dengan strategi SWR (cache dulu, revalidate di latar belakang).
  useEffect(() => {
    if (!isCityHydrated) {
      return undefined;
    }

    let isCancelled = false;
    const cityUrl = buildCityPlacesUrl(activeCitySlug);
    const cached = retryCounter === 0 ? getClientCache(cityUrl) : null;

    if (cached && Array.isArray(cached.data)) {
      setCityBasePlaces(cached.data);
      setErrorMessage('');
      setIsLoading(false);

      if (cached.isFresh) {
        return undefined;
      }
    } else if (
      retryCounter === 0 &&
      activeCitySlug === initialCitySlug &&
      initialPlaces.length > 0
    ) {
      setCityBasePlaces(initialPlaces);
      setErrorMessage('');
      setIsLoading(false);
      return undefined;
    } else {
      setIsLoading(true);
      setErrorMessage('');
    }

    fetchJsonWithCache(cityUrl, {
      ttlMs: CITY_PLACES_TTL_MS,
      forceRefresh: retryCounter > 0 || Boolean(cached && !cached.isFresh),
    })
      .then((data) => {
        if (!isCancelled && Array.isArray(data)) {
          setCityBasePlaces(data);
          setErrorMessage('');
        }
      })
      .catch((error) => {
        if (!isCancelled && !cached) {
          setErrorMessage(error?.message || 'Gagal memuat daftar tempat kuliner.');
        }
      })
      .finally(() => {
        if (!isCancelled) {
          setIsLoading(false);
        }
      });

    return () => {
      isCancelled = true;
    };
  }, [activeCitySlug, initialCitySlug, initialPlaces, isCityHydrated, retryCounter]);

  // Prefetch kota aktif lain saat browser idle agar perpindahan kota terasa instan.
  useEffect(() => {
    if (!isCityHydrated || cities.length <= 1) {
      return undefined;
    }

    const otherCitySlugs = cities
      .map((city) => city.slug)
      .filter((slug) => slug && slug !== activeCitySlug);

    const timer = window.setTimeout(() => {
      for (const slug of otherCitySlugs) {
        const url = buildCityPlacesUrl(slug);
        const cached = getClientCache(url);
        if (!cached || !cached.isFresh) {
          fetchJsonWithCache(url, { ttlMs: CITY_PLACES_TTL_MS }).catch(() => {});
        }
      }
    }, 600);

    return () => window.clearTimeout(timer);
  }, [activeCitySlug, cities, isCityHydrated]);

  const places = useMemo(() => {
    return filterPlacesLocally(cityBasePlaces, {
      area: selectedArea,
      category: selectedCategory,
      maxPrice: selectedMaxPrice,
      q: debouncedQuery,
      tag: selectedTag,
    });
  }, [
    cityBasePlaces,
    selectedArea,
    selectedCategory,
    selectedMaxPrice,
    debouncedQuery,
    selectedTag,
  ]);

  const currentCityInfo = useMemo(() => {
    return cities.find((city) => city.slug === activeCitySlug) || activeCity;
  }, [cities, activeCitySlug, activeCity]);

  const availableCategories = useMemo(() => {
    const merged = new Set(DEFAULT_CATEGORIES);
    for (const place of cityBasePlaces) {
      if (place.category) {
        merged.add(place.category);
      }
    }
    return Array.from(merged);
  }, [cityBasePlaces]);

  const tagCounts = useMemo(() => countCuratedTags(cityBasePlaces), [cityBasePlaces]);

  function resetAllFilters() {
    setSearchInput('');
    setDebouncedQuery('');
    setSelectedArea('');
    setSelectedCategory('');
    setSelectedMaxPrice('');
    setSelectedTag('');
  }

  return {
    currentCityInfo,
    availableCategories,
    tagCounts,
    places,
    isLoading,
    errorMessage,
    searchInput,
    selectedArea,
    selectedCategory,
    selectedMaxPrice,
    selectedTag,
    setSearchInput,
    setSelectedArea,
    setSelectedCategory,
    setSelectedMaxPrice,
    setSelectedTag,
    resetAllFilters,
    retryLoad: () => setRetryCounter((count) => count + 1),
  };
}
