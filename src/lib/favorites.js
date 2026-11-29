export const OFFLINE_FAVORITES_STORAGE_KEY = 'kulinerid_offline_favorites';

export function readOfflineFavorites() {
  if (typeof window === 'undefined') {
    return [];
  }

  try {
    const raw = window.localStorage.getItem(OFFLINE_FAVORITES_STORAGE_KEY);
    if (!raw) {
      return [];
    }

    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function writeOfflineFavorites(favoritesList) {
  if (typeof window === 'undefined') {
    return;
  }

  try {
    const safeList = Array.isArray(favoritesList) ? favoritesList : [];
    window.localStorage.setItem(
      OFFLINE_FAVORITES_STORAGE_KEY,
      JSON.stringify(safeList)
    );
  } catch {
    // Abaikan jika penyimpanan lokal penuh atau diblokir browser.
  }
}

export function clearOfflineFavorites() {
  if (typeof window === 'undefined') {
    return;
  }

  try {
    window.localStorage.removeItem(OFFLINE_FAVORITES_STORAGE_KEY);
  } catch {
    // Abaikan jika penyimpanan lokal tidak dapat diakses.
  }
}

export function hasOfflineFavoritesCache() {
  return readOfflineFavorites().length > 0;
}
