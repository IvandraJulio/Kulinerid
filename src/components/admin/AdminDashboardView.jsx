'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ChevronLeft, Plus } from 'lucide-react';
import AdminMetricsGrid from '@/components/admin/AdminMetricsGrid';
import PendingSubmissionsTab from '@/components/admin/PendingSubmissionsTab';
import ManagePlacesTab from '@/components/admin/ManagePlacesTab';
import PlaceFormModal from '@/components/admin/PlaceFormModal';
import DeletePlaceModal from '@/components/admin/DeletePlaceModal';
import { invalidateClientCatalogCache } from '@/lib/client-cache';
import styles from './AdminDashboardView.module.css';

const TABS = {
  SUBMISSIONS: 'submissions',
  PLACES: 'places',
};

export default function AdminDashboardView({
  initialPlaces,
  initialSubmissions,
  cities,
}) {
  const [places, setPlaces] = useState(initialPlaces);
  const [submissions, setSubmissions] = useState(initialSubmissions);
  const [activeTab, setActiveTab] = useState(TABS.SUBMISSIONS);
  const [notice, setNotice] = useState(null);
  const [moderatingId, setModeratingId] = useState(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingPlace, setEditingPlace] = useState(null);
  const [deletingPlace, setDeletingPlace] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    if (!notice) {
      return undefined;
    }

    const timer = setTimeout(() => setNotice(null), 4000);
    return () => clearTimeout(timer);
  }, [notice]);

  function showNotice(message, type = 'success') {
    setNotice({ message, type });
  }

  function handleOpenCreateModal() {
    setEditingPlace(null);
    setIsFormOpen(true);
  }

  function handleOpenEditModal(place) {
    setEditingPlace(place);
    setIsFormOpen(true);
  }

  function handlePlaceSaved(savedPlace, wasEditing) {
    invalidateClientCatalogCache();

    if (wasEditing) {
      setPlaces((prev) =>
        prev.map((item) => (item.id === savedPlace.id ? savedPlace : item))
      );
      showNotice(`"${savedPlace.name}" berhasil diperbarui.`);
      return;
    }

    setPlaces((prev) => [savedPlace, ...prev]);
    showNotice(`"${savedPlace.name}" berhasil ditambahkan ke direktori.`);
  }

  async function handleConfirmDelete(place) {
    setIsDeleting(true);
    try {
      const response = await fetch(
        `/api/places/${encodeURIComponent(place.slug)}`,
        { method: 'DELETE', credentials: 'same-origin' }
      );
      const payload = await response.json();

      if (!response.ok || !payload?.ok) {
        showNotice(payload?.error || 'Gagal menghapus tempat kuliner.', 'error');
        return;
      }

      invalidateClientCatalogCache();
      setPlaces((prev) => prev.filter((item) => item.id !== place.id));
      setDeletingPlace(null);
      showNotice(`"${place.name}" berhasil dihapus dari direktori.`);
    } catch {
      showNotice('Koneksi bermasalah. Gagal menghapus tempat kuliner.', 'error');
    } finally {
      setIsDeleting(false);
    }
  }

  async function handleModerateSubmission(submission, action) {
    setModeratingId(submission.id);
    try {
      const response = await fetch(
        `/api/submissions/${encodeURIComponent(submission.id)}`,
        {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'same-origin',
          body: JSON.stringify({ action }),
        }
      );
      const payload = await response.json();

      if (!response.ok || !payload?.ok) {
        showNotice(payload?.error || 'Gagal memproses usulan tempat.', 'error');
        return;
      }

      setSubmissions((prev) => prev.filter((item) => item.id !== submission.id));

      const createdPlace = payload.data?.createdPlace;
      if (action === 'approve' && createdPlace) {
        invalidateClientCatalogCache();
        setPlaces((prev) => [createdPlace, ...prev]);
        showNotice(
          `"${submission.place_name}" disetujui dan ditambahkan ke direktori.`
        );
      } else {
        showNotice(`Usulan "${submission.place_name}" telah ditolak.`);
      }
    } catch {
      showNotice('Koneksi bermasalah. Gagal memproses usulan.', 'error');
    } finally {
      setModeratingId(null);
    }
  }

  return (
    <main className={`container ${styles.page}`}>
      <header className={styles.header}>
        <Link href="/profil" className={styles.backLink}>
          <ChevronLeft size={16} strokeWidth={2.2} aria-hidden="true" />
          <span>Profil</span>
        </Link>

        <div className={styles.headerRow}>
          <div>
            <p className={styles.eyebrow}>DASHBOARD</p>
            <h1 className={styles.title}>
              <span className={styles.titleLight}>Panel</span>{' '}
              <span className={styles.titleBold}>Admin</span>
            </h1>
          </div>

          <button
            type="button"
            className={styles.addButton}
            onClick={handleOpenCreateModal}
          >
            <Plus size={18} strokeWidth={2.5} aria-hidden="true" />
            <span>Tambah Tempat Baru</span>
          </button>
        </div>
      </header>

      {notice && (
        <div
          className={`${styles.notice} ${
            notice.type === 'error' ? styles.noticeError : styles.noticeSuccess
          }`}
          role="status"
          aria-live="polite"
        >
          {notice.message}
        </div>
      )}

      <AdminMetricsGrid
        totalPlaces={places.length}
        pendingCount={submissions.length}
        activeCitiesCount={cities.length}
      />

      <div className={styles.tabBar} role="tablist" aria-label="Menu panel admin">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === TABS.SUBMISSIONS}
          className={`${styles.tabButton} ${
            activeTab === TABS.SUBMISSIONS ? styles.tabButtonActive : ''
          }`}
          onClick={() => setActiveTab(TABS.SUBMISSIONS)}
        >
          <span>Usulan Pending</span>
          {submissions.length > 0 && (
            <span className={styles.tabBadge}>{submissions.length}</span>
          )}
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === TABS.PLACES}
          className={`${styles.tabButton} ${
            activeTab === TABS.PLACES ? styles.tabButtonActive : ''
          }`}
          onClick={() => setActiveTab(TABS.PLACES)}
        >
          <span>Kelola Daftar Tempat</span>
        </button>
      </div>

      <section className={styles.tabPanel}>
        {activeTab === TABS.SUBMISSIONS ? (
          <PendingSubmissionsTab
            submissions={submissions}
            moderatingId={moderatingId}
            onModerate={handleModerateSubmission}
          />
        ) : (
          <ManagePlacesTab
            places={places}
            cities={cities}
            onEditPlace={handleOpenEditModal}
            onDeletePlace={(place) => setDeletingPlace(place)}
          />
        )}
      </section>

      <PlaceFormModal
        isOpen={isFormOpen}
        editingPlace={editingPlace}
        cities={cities}
        onClose={() => setIsFormOpen(false)}
        onSaved={handlePlaceSaved}
      />

      <DeletePlaceModal
        place={deletingPlace}
        isDeleting={isDeleting}
        onClose={() => setDeletingPlace(null)}
        onConfirm={handleConfirmDelete}
      />
    </main>
  );
}
