'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  Clock,
  ExternalLink,
  Heart,
  MapPin,
  Navigation,
  Share2,
} from 'lucide-react';
import { useFavorites } from '@/context/FavoritesContext';
import { getPlaceOpenStatus } from '@/lib/time';
import PlaceDetailSections from '@/components/places/PlaceDetailSections';
import styles from './PlaceDetailView.module.css';

const TOAST_TIMEOUT_MS = 3500;

export default function PlaceDetailView({ place }) {
  const router = useRouter();
  const { isFavorite, toggleFavorite } = useFavorites();
  const [toast, setToast] = useState(null);
  const [isAddressCopied, setIsAddressCopied] = useState(false);

  const openStatus = getPlaceOpenStatus(place);
  const isBookmarked = isFavorite(place.id);

  const showToast = useCallback((message, showLoginAction = false) => {
    setToast({ message, showLoginAction });
  }, []);

  useEffect(() => {
    if (!toast) {
      return undefined;
    }
    const timer = window.setTimeout(() => setToast(null), TOAST_TIMEOUT_MS);
    return () => window.clearTimeout(timer);
  }, [toast]);

  function handleBackClick() {
    if (window.history.length > 1) {
      router.back();
      return;
    }
    router.push('/');
  }

  async function handleShareClick() {
    const shareUrl = window.location.href;
    const shareData = {
      title: `${place.name} — KulinerID`,
      text: `Cek ${place.name} (${place.area}, ${place.city_name}) di KulinerID!`,
      url: shareUrl,
    };

    try {
      if (navigator.share) {
        await navigator.share(shareData);
        return;
      }

      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(shareUrl);
        showToast('Tautan tempat berhasil disalin!');
        return;
      }

      showToast('Salin tautan dari bilah alamat browsermu.');
    } catch (error) {
      if (error?.name !== 'AbortError') {
        showToast('Gagal membagikan tautan.');
      }
    }
  }

  async function handleCopyAddress() {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(place.address);
        setIsAddressCopied(true);
        showToast('Alamat lengkap berhasil disalin.');
        window.setTimeout(() => setIsAddressCopied(false), 2400);
      }
    } catch {
      showToast('Gagal menyalin alamat.');
    }
  }

  async function handleBookmarkClick() {
    const result = await toggleFavorite(place);
    if (result?.requiresAuth) {
      return;
    }

    if (!result?.ok) {
      showToast(result?.error || 'Gagal memperbarui favorit.', false);
      return;
    }

    showToast(
      result.saved
        ? `"${place.name}" disimpan ke Favorit.`
        : `"${place.name}" dihapus dari Favorit.`,
      false
    );
  }

  return (
    <div className={styles.pageWrapper}>
      <div className={styles.heroOuter}>
        <div className={styles.heroFrame}>
          <img
            src={place.image_url}
            alt={place.name}
            className={styles.heroImage}
          />
          <div className={styles.heroScrim} aria-hidden="true" />

          <div className={styles.floatingBar}>
            <button
              type="button"
              className={styles.floatingBtn}
              onClick={handleBackClick}
              aria-label="Kembali ke halaman sebelumnya"
            >
              <ArrowLeft size={20} aria-hidden="true" />
            </button>

            <div className={styles.floatingRight}>
              <button
                type="button"
                className={styles.floatingBtn}
                onClick={handleShareClick}
                aria-label={`Bagikan ${place.name}`}
              >
                <Share2 size={18} aria-hidden="true" />
              </button>

              <button
                type="button"
                className={`${styles.floatingBtn} ${styles.floatingBookmarkBtn} ${
                  isBookmarked ? styles.floatingBookmarkBtnActive : ''
                }`}
                onClick={handleBookmarkClick}
                aria-label={
                  isBookmarked
                    ? `Hapus ${place.name} dari favorit`
                    : `Simpan ${place.name} ke favorit`
                }
                aria-pressed={isBookmarked}
              >
                <Heart
                  size={18}
                  fill={isBookmarked ? 'currentColor' : 'none'}
                  aria-hidden="true"
                />
              </button>
            </div>
          </div>

          <div className={styles.heroStatusRow}>
            <span
              className={`${styles.statusBadge} ${
                openStatus.isOpen ? styles.statusOpen : styles.statusClosed
              }`}
            >
              <span className={styles.statusDot} aria-hidden="true" />
              <span>{openStatus.isOpen ? 'Buka Sekarang' : 'Sedang Tutup'}</span>
            </span>

            <span className={styles.categoryBadge}>{place.category}</span>
          </div>
        </div>
      </div>

      <main className={styles.contentContainer}>
        <section className={styles.summaryCard}>
          <h1 className={styles.placeName}>{place.name}</h1>

          <div className={styles.metaList}>
            <span className={styles.metaItem}>
              <MapPin size={15} className={styles.metaIcon} aria-hidden="true" />
              <span>
                {place.area}
                {place.city_name ? `, ${place.city_name}` : ''}
              </span>
            </span>

            <span className={styles.metaItem}>
              <Clock size={15} className={styles.metaIcon} aria-hidden="true" />
              <span>{openStatus.hoursLabel}</span>
            </span>
          </div>

          <div className={styles.priceAndTags}>
            <span className={styles.pricePill}>{place.price_label}</span>
            {(place.curated_tags || []).map((tag) => (
              <span key={tag} className={styles.curatedTagPill}>
                {tag}
              </span>
            ))}
          </div>

          <p className={styles.description}>{place.description}</p>
        </section>

        <PlaceDetailSections
          signatureMenus={place.signature_menus}
          facilities={place.facilities}
          address={place.address}
          isAddressCopied={isAddressCopied}
          onCopyAddress={handleCopyAddress}
        />
      </main>

      <div className={styles.stickyCtaBar}>
        <div className={styles.stickyCtaInner}>
          <div className={styles.stickyMetaDesktop}>
            <p className={styles.stickyTitle}>{place.name}</p>
            <p className={styles.stickySub}>
              {openStatus.label} • {openStatus.hoursLabel}
            </p>
          </div>

          <a
            href={place.gmaps_url}
            target="_blank"
            rel="noopener noreferrer"
            className={styles.mapsCtaButton}
          >
            <Navigation size={18} strokeWidth={2.2} aria-hidden="true" />
            <span>Buka di Google Maps</span>
            <ExternalLink size={15} aria-hidden="true" />
          </a>
        </div>
      </div>

      {toast && (
        <div className={styles.toast} role="status" aria-live="polite">
          <span className={styles.toastMessage}>{toast.message}</span>
          {toast.showLoginAction && (
            <Link href="/profil" className={styles.toastAction}>
              Masuk
            </Link>
          )}
        </div>
      )}
    </div>
  );
}
