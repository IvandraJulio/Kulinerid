const WIB_TIMEZONE = 'Asia/Jakarta';
const MINUTES_PER_HOUR = 60;
const HOURS_PER_DAY = 24;

/**
 * Mengubah string waktu ("08:00" atau "08:00:00") menjadi total menit sejak 00:00.
 */
export function parseTimeToMinutes(timeString) {
  if (typeof timeString !== 'string') {
    return null;
  }

  const trimmed = timeString.trim();
  const match = /^(\d{1,2}):(\d{2})(?::\d{2})?$/.exec(trimmed);
  if (!match) {
    return null;
  }

  const hours = Number(match[1]);
  const minutes = Number(match[2]);

  if (hours < 0 || hours >= HOURS_PER_DAY || minutes < 0 || minutes >= MINUTES_PER_HOUR) {
    return null;
  }

  return hours * MINUTES_PER_HOUR + minutes;
}

/**
 * Mengambil waktu saat ini dalam total menit sejak 00:00 pada zona Asia/Jakarta (WIB).
 */
export function getCurrentWibMinutes(referenceDate = new Date()) {
  const formatter = new Intl.DateTimeFormat('en-GB', {
    timeZone: WIB_TIMEZONE,
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });

  const parts = formatter.formatToParts(referenceDate);
  const rawHour = Number(parts.find((part) => part.type === 'hour')?.value ?? 0);
  const minute = Number(parts.find((part) => part.type === 'minute')?.value ?? 0);

  // Beberapa runtime mengembalikan "24" untuk tepat tengah malam; normalkan ke 0.
  const hour = rawHour % HOURS_PER_DAY;
  return hour * MINUTES_PER_HOUR + minute;
}

/**
 * Memformat "08:00:00" atau "8:00" menjadi "08:00".
 */
export function formatTimeShort(timeString) {
  const totalMinutes = parseTimeToMinutes(timeString);
  if (totalMinutes === null) {
    return '--:--';
  }

  const hours = String(Math.floor(totalMinutes / MINUTES_PER_HOUR)).padStart(2, '0');
  const minutes = String(totalMinutes % MINUTES_PER_HOUR).padStart(2, '0');
  return `${hours}:${minutes}`;
}

/**
 * Menentukan apakah tempat kuliner sedang buka berdasarkan waktu WIB saat ini.
 * Mendukung jadwal melewati tengah malam (contoh: buka 18:00, tutup 02:00).
 */
export function isPlaceOpenNow(schedule, referenceDate = new Date()) {
  if (!schedule) {
    return false;
  }

  const is24Hours = Boolean(schedule.is24Hours ?? schedule.is_24_hours);
  if (is24Hours) {
    return true;
  }

  const openMinutes = parseTimeToMinutes(schedule.openTime ?? schedule.open_time);
  const closeMinutes = parseTimeToMinutes(schedule.closeTime ?? schedule.close_time);

  if (openMinutes === null || closeMinutes === null) {
    return false;
  }

  if (openMinutes === closeMinutes) {
    return true;
  }

  const currentMinutes = getCurrentWibMinutes(referenceDate);

  // Jadwal melewati tengah malam (contoh: 17:00 - 03:00)
  if (openMinutes > closeMinutes) {
    return currentMinutes >= openMinutes || currentMinutes < closeMinutes;
  }

  return currentMinutes >= openMinutes && currentMinutes < closeMinutes;
}

/**
 * Mengembalikan label jam operasional yang rapi dalam format WIB.
 */
export function formatOperatingHours(schedule) {
  if (!schedule) {
    return 'Jam belum tersedia';
  }

  const is24Hours = Boolean(schedule.is24Hours ?? schedule.is_24_hours);
  if (is24Hours) {
    return 'Buka 24 Jam';
  }

  const openFormatted = formatTimeShort(schedule.openTime ?? schedule.open_time);
  const closeFormatted = formatTimeShort(schedule.closeTime ?? schedule.close_time);
  return `${openFormatted} - ${closeFormatted} WIB`;
}

/**
 * Mengembalikan ringkasan status buka/tutup lengkap untuk badge dan kartu tempat.
 */
export function getPlaceOpenStatus(schedule, referenceDate = new Date()) {
  const isOpen = isPlaceOpenNow(schedule, referenceDate);
  return {
    isOpen,
    label: isOpen ? 'Buka' : 'Tutup',
    hoursLabel: formatOperatingHours(schedule),
  };
}
