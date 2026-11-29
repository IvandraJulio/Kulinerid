'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { DEFAULT_CATEGORIES, buildPlacesQueryString } from '@/lib/places';

const SEARCH_DEBOUNCE_MS = 300;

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
  const [places, setPlaces] = useState(initialPlaces);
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
  const hasFetchedPlacesRef = useRef(false);
  const hasFetchedBaseRef = useRef(false);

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

    const controller = new AbortController();
    fetch('/api/cities', { signal: controller.signal })
      .then((res) => res.json())
      .then((payload) => {
        if (payload?.ok && Array.isArray(payload.data)) {
          setCities(payload.data);
        }
      })
      .catch(() => {});

    return () => controller.abort();
  }, [initialCities.length]);

  useEffect(() => {
    if (!isCityHydrated) {
      return undefined;
    }

    if (
      !hasFetchedBaseRef.current &&
      activeCitySlug === initialCitySlug &&
      initialPlaces.length > 0
    ) {
      hasFetchedBaseRef.current = true;
      return undefined;
    }

    hasFetchedBaseRef.current = true;
    const controller = new AbortController();
    fetch(`/api/places?city=${encodeURIComponent(activeCitySlug)}`, {
      signal: controller.signal,
    })
      .then((res) => res.json())
      .then((payload) => {
        if (payload?.ok && Array.isArray(payload.data)) {
          setCityBasePlaces(payload.data);
        }
      })
      .catch(() => {});

    return () => controller.abort();
  }, [activeCitySlug, initialCitySlug, initialPlaces.length, isCityHydrated]);

  useEffect(() => {
    if (!isCityHydrated) {
      return undefined;
    }

    const hasNoExtraFilter =
      !selectedArea && !selectedCategory && !selectedMaxPrice && !debouncedQuery && !selectedTag;

    if (
      !hasFetchedPlacesRef.current &&
      hasNoExtraFilter &&
      activeCitySlug === initialCitySlug &&
      initialPlaces.length > 0 &&
      retryCounter === 0
    ) {
      hasFetchedPlacesRef.current = true;
      return undefined;
    }

    hasFetchedPlacesRef.current = true;
    const controller = new AbortController();
    const queryString = buildPlacesQueryString({
      city: activeCitySlug,
      area: selectedArea,
      category: selectedCategory,
      maxPrice: selectedMaxPrice,
      q: debouncedQuery,
      tag: selectedTag,
    });

    async function loadFilteredPlaces() {
      setIsLoading(true);
      setErrorMessage('');
      try {
        const response = await fetch(`/api/places?${queryString}`, {
          signal: controller.signal,
        });
        const payload = await response.json();
        if (!response.ok || !payload?.ok) {
          throw new Error(payload?.error || 'Terjadi kesalahan saat mengambil data.');
        }
        setPlaces(payload.data);
      } catch (error) {
        if (error.name !== 'AbortError') {
          setErrorMessage(error.message || 'Gagal memuat daftar tempat kuliner.');
        }
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    }

    loadFilteredPlaces();
    return () => controller.abort();
  }, [
    activeCitySlug,
    selectedArea,
    selectedCategory,
    selectedMaxPrice,
    debouncedQuery,
    selectedTag,
    isCityHydrated,
    initialCitySlug,
    initialPlaces.length,
    retryCounter,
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
