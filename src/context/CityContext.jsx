'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  ACTIVE_CITIES,
  ACTIVE_CITY_STORAGE_KEY,
  DEFAULT_CITY_SLUG,
  findCityBySlug,
  isValidCitySlug,
} from '@/lib/cities';

const CityContext = createContext(null);

function readStoredCitySlug() {
  try {
    const savedSlug = window.localStorage.getItem(ACTIVE_CITY_STORAGE_KEY);
    if (savedSlug && isValidCitySlug(savedSlug)) {
      return savedSlug;
    }
  } catch {
    // Abaikan jika localStorage diblokir oleh mode privat browser.
  }

  return DEFAULT_CITY_SLUG;
}

export function CityProvider({ children }) {
  const [activeCitySlug, setActiveCitySlug] = useState(DEFAULT_CITY_SLUG);
  const [isCityHydrated, setIsCityHydrated] = useState(false);

  // Sinkronkan kota dari localStorage setelah mount agar SSR dan client cocok.
  useEffect(() => {
    setActiveCitySlug(readStoredCitySlug());
    setIsCityHydrated(true);
  }, []);

  const setActiveCity = useCallback((nextSlug) => {
    const validSlug = isValidCitySlug(nextSlug) ? nextSlug : DEFAULT_CITY_SLUG;
    setActiveCitySlug(validSlug);

    try {
      window.localStorage.setItem(ACTIVE_CITY_STORAGE_KEY, validSlug);
    } catch {
      // Abaikan jika penyimpanan lokal tidak tersedia.
    }
  }, []);

  const contextValue = useMemo(() => {
    const activeCity = findCityBySlug(activeCitySlug);
    return {
      activeCitySlug,
      activeCity,
      cities: ACTIVE_CITIES,
      isCityHydrated,
      setActiveCity,
    };
  }, [activeCitySlug, isCityHydrated, setActiveCity]);

  return <CityContext.Provider value={contextValue}>{children}</CityContext.Provider>;
}

export function useCity() {
  const context = useContext(CityContext);
  if (!context) {
    throw new Error('useCity harus digunakan di dalam CityProvider.');
  }

  return context;
}
