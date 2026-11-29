'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { useAuth } from '@/context/AuthContext';
import {
  clearOfflineFavorites,
  readOfflineFavorites,
  writeOfflineFavorites,
} from '@/lib/favorites';

const FavoritesContext = createContext(null);

export function FavoritesProvider({ children }) {
  const { user, isAuthenticated, isAuthLoading, openGuestModal, refreshUser } = useAuth();
  const [favorites, setFavorites] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isOfflineMode, setIsOfflineMode] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [pendingIds, setPendingIds] = useState(() => new Set());

  const loadFromOfflineCache = useCallback(() => {
    const cached = readOfflineFavorites();
    setFavorites(cached);
    setIsOfflineMode(true);
    setErrorMessage('');
    return cached;
  }, []);

  const refreshFavorites = useCallback(async () => {
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      return loadFromOfflineCache();
    }

    if (!isAuthenticated) {
      setFavorites([]);
      setIsOfflineMode(false);
      setErrorMessage('');
      return [];
    }

    setIsLoading(true);
    setErrorMessage('');

    try {
      const response = await fetch('/api/favorites', {
        method: 'GET',
        credentials: 'same-origin',
        cache: 'no-store',
      });

      if (response.status === 401) {
        setFavorites([]);
        setIsOfflineMode(false);
        return [];
      }

      const payload = await response.json();
      if (!response.ok || !payload?.ok) {
        throw new Error(payload?.error || 'Gagal memuat daftar tempat favorit.');
      }

      const nextList = Array.isArray(payload.data) ? payload.data : [];
      setFavorites(nextList);
      setIsOfflineMode(false);
      writeOfflineFavorites(nextList);
      return nextList;
    } catch (error) {
      const cached = readOfflineFavorites();
      if (cached.length > 0 || (typeof navigator !== 'undefined' && !navigator.onLine)) {
        setFavorites(cached);
        setIsOfflineMode(true);
        setErrorMessage('');
        return cached;
      }

      setErrorMessage(error?.message || 'Gagal memuat daftar tempat favorit.');
      return [];
    } finally {
      setIsLoading(false);
    }
  }, [isAuthenticated, loadFromOfflineCache]);

  useEffect(() => {
    if (isAuthLoading) {
      return;
    }

    if (isAuthenticated) {
      refreshFavorites();
      return;
    }

    // Saat offline, /api/auth/me gagal sehingga user null; tetap izinkan baca cache perangkat.
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      loadFromOfflineCache();
      return;
    }

    setFavorites([]);
    setIsOfflineMode(false);
    setErrorMessage('');
  }, [isAuthenticated, isAuthLoading, user?.id, refreshFavorites, loadFromOfflineCache]);

  useEffect(() => {
    function handleOffline() {
      const cached = readOfflineFavorites();
      setIsOfflineMode(true);
      if (cached.length > 0) {
        setFavorites(cached);
      }
    }

    function handleOnline() {
      setIsOfflineMode(false);
      refreshUser().then((nextUser) => {
        if (nextUser) {
          refreshFavorites();
        }
      });
    }

    window.addEventListener('offline', handleOffline);
    window.addEventListener('online', handleOnline);
    return () => {
      window.removeEventListener('offline', handleOffline);
      window.removeEventListener('online', handleOnline);
    };
  }, [refreshFavorites, refreshUser]);

  const favoriteIdSet = useMemo(() => {
    return new Set(favorites.map((item) => item.id));
  }, [favorites]);

  const isFavorite = useCallback(
    (placeId) => favoriteIdSet.has(placeId),
    [favoriteIdSet]
  );

  const setPendingState = useCallback((placeId, isPending) => {
    setPendingIds((prev) => {
      const next = new Set(prev);
      if (isPending) {
        next.add(placeId);
      } else {
        next.delete(placeId);
      }
      return next;
    });
  }, []);

  const removeFavorite = useCallback(
    async (placeId) => {
      if (!isAuthenticated) {
        openGuestModal({ reason: 'bookmark' });
        return { ok: false, error: 'Silakan masuk terlebih dahulu.' };
      }

      if (typeof navigator !== 'undefined' && !navigator.onLine) {
        return {
          ok: false,
          error: 'Kamu sedang offline. Hubungkan ke internet untuk menghapus favorit.',
        };
      }

      const previousList = favorites;
      const nextList = previousList.filter((item) => item.id !== placeId);
      setFavorites(nextList);
      writeOfflineFavorites(nextList);
      setPendingState(placeId, true);

      try {
        const response = await fetch(
          `/api/favorites?placeId=${encodeURIComponent(placeId)}`,
          {
            method: 'DELETE',
            credentials: 'same-origin',
          }
        );

        const payload = await response.json();
        if (!response.ok || !payload?.ok) {
          throw new Error(payload?.error || 'Gagal menghapus tempat dari favorit.');
        }

        return { ok: true, saved: false };
      } catch (error) {
        setFavorites(previousList);
        writeOfflineFavorites(previousList);
        return {
          ok: false,
          error: error?.message || 'Gagal menghapus tempat dari favorit.',
        };
      } finally {
        setPendingState(placeId, false);
      }
    },
    [favorites, isAuthenticated, openGuestModal, setPendingState]
  );

  const toggleFavorite = useCallback(
    async (place) => {
      if (!place?.id) {
        return { ok: false, error: 'Data tempat tidak valid.' };
      }

      if (!isAuthenticated) {
        openGuestModal({ reason: 'bookmark', placeName: place.name });
        return { ok: false, requiresAuth: true };
      }

      if (typeof navigator !== 'undefined' && !navigator.onLine) {
        return {
          ok: false,
          error: 'Kamu sedang offline. Hubungkan ke internet untuk mengubah favorit.',
        };
      }

      if (favoriteIdSet.has(place.id)) {
        return removeFavorite(place.id);
      }

      const previousList = favorites;
      const optimisticEntry = {
        ...place,
        favorited_at: new Date().toISOString(),
      };
      const nextList = [optimisticEntry, ...previousList];
      setFavorites(nextList);
      writeOfflineFavorites(nextList);
      setPendingState(place.id, true);

      try {
        const response = await fetch('/api/favorites', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'same-origin',
          body: JSON.stringify({ placeId: place.id }),
        });

        const payload = await response.json();
        if (!response.ok || !payload?.ok) {
          throw new Error(payload?.error || 'Gagal menyimpan tempat ke favorit.');
        }

        return { ok: true, saved: true };
      } catch (error) {
        setFavorites(previousList);
        writeOfflineFavorites(previousList);
        return {
          ok: false,
          error: error?.message || 'Gagal menyimpan tempat ke favorit.',
        };
      } finally {
        setPendingState(place.id, false);
      }
    },
    [favorites, favoriteIdSet, isAuthenticated, openGuestModal, removeFavorite, setPendingState]
  );

  const clearLocalCache = useCallback(() => {
    setFavorites([]);
    clearOfflineFavorites();
  }, []);

  const contextValue = useMemo(
    () => ({
      favorites,
      favoriteIdSet,
      isFavorite,
      isLoading,
      isOfflineMode,
      errorMessage,
      pendingIds,
      refreshFavorites,
      toggleFavorite,
      removeFavorite,
      clearLocalCache,
    }),
    [
      favorites,
      favoriteIdSet,
      isFavorite,
      isLoading,
      isOfflineMode,
      errorMessage,
      pendingIds,
      refreshFavorites,
      toggleFavorite,
      removeFavorite,
      clearLocalCache,
    ]
  );

  return (
    <FavoritesContext.Provider value={contextValue}>
      {children}
    </FavoritesContext.Provider>
  );
}

export function useFavorites() {
  const context = useContext(FavoritesContext);
  if (!context) {
    throw new Error('useFavorites harus digunakan di dalam FavoritesProvider.');
  }

  return context;
}
