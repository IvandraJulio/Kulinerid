'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Heart, Sparkles, WifiOff, X } from 'lucide-react';
import styles from './GuestAuthModal.module.css';

const BENEFIT_ITEMS = [
  {
    icon: Heart,
    text: 'Simpan & sinkronkan tempat favorit lintas perangkat',
  },
  {
    icon: WifiOff,
    text: 'Tetap bisa membuka daftar favorit saat koneksi offline',
  },
  {
    icon: Sparkles,
    text: 'Atur kota default & pantau status usulan tempatmu',
  },
];

function buildModalDescription(placeName, reason) {
  if (placeName) {
    return `Masuk atau daftar akun gratis untuk menyimpan "${placeName}" ke koleksi favoritmu.`;
  }

  if (reason === 'favorites_tab') {
    return 'Masuk atau daftar akun gratis untuk membuka koleksi tempat kuliner favoritmu kapan saja.';
  }

  return 'Masuk atau daftar akun gratis untuk menyimpan tempat kuliner favoritmu di semua perangkat.';
}

export default function GuestAuthModal({
  isOpen,
  onClose,
  placeName = '',
  reason = 'bookmark',
}) {
  const router = useRouter();

  useEffect(() => {
    if (!isOpen) {
      return undefined;
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        onClose();
      }
    }

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) {
    return null;
  }

  function handleNavigateToAuth(tab) {
    onClose();
    router.push(`/profil?tab=${tab}`);
  }

  const description = buildModalDescription(placeName, reason);

  return (
    <div
      className={styles.overlay}
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="guest-auth-modal-title"
    >
      <div className={styles.modalCard} onClick={(event) => event.stopPropagation()}>
        <button
          type="button"
          className={styles.closeButton}
          onClick={onClose}
          aria-label="Tutup pop-up masuk"
        >
          <X size={18} aria-hidden="true" />
        </button>

        <div className={styles.iconWrapper} aria-hidden="true">
          <div className={styles.iconBadge}>
            <Heart size={26} strokeWidth={2.2} fill="currentColor" />
          </div>
        </div>

        <div className={styles.headerText}>
          <span className={styles.eyebrow}>FITUR PENGGUNA TERDAFTAR</span>
          <h2 id="guest-auth-modal-title" className={styles.title}>
            Simpan Kuliner Favoritmu
          </h2>
          <p className={styles.description}>{description}</p>
        </div>

        <ul className={styles.benefitList}>
          {BENEFIT_ITEMS.map((item) => {
            const IconComponent = item.icon;
            return (
              <li key={item.text} className={styles.benefitItem}>
                <span className={styles.benefitIcon} aria-hidden="true">
                  <IconComponent size={15} strokeWidth={2.2} />
                </span>
                <span>{item.text}</span>
              </li>
            );
          })}
        </ul>

        <div className={styles.actions}>
          <button
            type="button"
            className={styles.primaryButton}
            onClick={() => handleNavigateToAuth('login')}
          >
            Masuk / Login
          </button>

          <button
            type="button"
            className={styles.secondaryButton}
            onClick={() => handleNavigateToAuth('register')}
          >
            Daftar Akun Baru
          </button>

          <button type="button" className={styles.dismissButton} onClick={onClose}>
            Nanti Saja
          </button>
        </div>
      </div>
    </div>
  );
}
