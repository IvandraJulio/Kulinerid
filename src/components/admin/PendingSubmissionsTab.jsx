'use client';

import { Check, ExternalLink, Inbox, X } from 'lucide-react';
import { formatRelativeTimeId } from '@/lib/admin-places';
import styles from './PendingSubmissionsTab.module.css';

export default function PendingSubmissionsTab({
  submissions,
  moderatingId,
  onModerate,
}) {
  if (submissions.length === 0) {
    return (
      <div className={styles.emptyState}>
        <div className={styles.emptyIcon} aria-hidden="true">
          <Inbox size={26} strokeWidth={2} />
        </div>
        <h2 className={styles.emptyTitle}>Tidak ada usulan pending</h2>
        <p className={styles.emptyText}>
          Semua usulan tempat kuliner dari pengguna sudah selesai ditinjau.
        </p>
      </div>
    );
  }

  return (
    <div className={styles.list}>
      {submissions.map((item) => {
        const isBusy = moderatingId === item.id;
        return (
          <article key={item.id} className={styles.card}>
            <div className={styles.cardHeader}>
              <div className={styles.titleBlock}>
                <h2 className={styles.placeName}>{item.place_name}</h2>
                <p className={styles.metaLine}>
                  {item.area}, {item.city_name} • {item.category}
                </p>
              </div>
              <span className={styles.priceBadge}>{item.price_range}</span>
            </div>

            <div className={styles.detailBox}>
              <div className={styles.detailRow}>
                <p className={styles.detailLabel}>MENU ANDALAN</p>
                <p className={styles.detailValue}>{item.signature_menu}</p>
              </div>

              {item.notes && (
                <div className={styles.detailRow}>
                  <p className={styles.detailLabel}>CATATAN</p>
                  <p className={styles.detailNotes}>{item.notes}</p>
                </div>
              )}

              <div className={styles.footerMeta}>
                <div>
                  <p className={styles.detailLabel}>DIUSULKAN OLEH</p>
                  <p className={styles.submitterText}>
                    {item.submitter_name} • {formatRelativeTimeId(item.created_at)}
                  </p>
                </div>

                {item.gmaps_url && (
                  <a
                    href={item.gmaps_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={styles.mapsLink}
                  >
                    <span>Google Maps</span>
                    <ExternalLink size={13} strokeWidth={2.2} aria-hidden="true" />
                  </a>
                )}
              </div>
            </div>

            <div className={styles.actions}>
              <button
                type="button"
                className={styles.approveButton}
                onClick={() => onModerate(item, 'approve')}
                disabled={isBusy}
              >
                <Check size={16} strokeWidth={2.5} aria-hidden="true" />
                <span>{isBusy ? 'Memproses...' : 'Setujui'}</span>
              </button>

              <button
                type="button"
                className={styles.rejectButton}
                onClick={() => onModerate(item, 'reject')}
                disabled={isBusy}
              >
                <X size={16} strokeWidth={2.5} aria-hidden="true" />
                <span>Tolak</span>
              </button>
            </div>
          </article>
        );
      })}
    </div>
  );
}
