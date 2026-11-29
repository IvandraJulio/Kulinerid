'use client';

import Link from 'next/link';
import { CheckCircle2, Compass, PlusCircle } from 'lucide-react';
import styles from './SubmissionSuccessCard.module.css';

export default function SubmissionSuccessCard({ submission, onSubmitAnother }) {
  return (
    <section className={styles.card} aria-live="polite">
      <div className={styles.iconBadge} aria-hidden="true">
        <CheckCircle2 size={32} strokeWidth={2.2} />
      </div>

      <span className={styles.statusPill}>MENUNGGU TINJAUAN ADMIN</span>

      <h2 className={styles.title}>Rekomendasimu Berhasil Dikirim!</h2>

      <p className={styles.description}>
        Terima kasih sudah ikut memperkaya direktori KulinerID. Tim kami akan meninjau{' '}
        <strong className={styles.placeHighlight}>{submission.place_name}</strong>{' '}
        ({submission.area}, {submission.city_name}) sebelum ditampilkan ke publik.
      </p>

      <div className={styles.summaryBox}>
        <div className={styles.summaryRow}>
          <span className={styles.summaryLabel}>Kategori</span>
          <span className={styles.summaryValue}>{submission.category}</span>
        </div>
        <div className={styles.summaryRow}>
          <span className={styles.summaryLabel}>Kisaran Harga</span>
          <span className={styles.summaryValue}>{submission.price_range}</span>
        </div>
      </div>

      <div className={styles.actions}>
        <button
          type="button"
          className={styles.primaryButton}
          onClick={onSubmitAnother}
        >
          <PlusCircle size={18} aria-hidden="true" />
          <span>Usulkan Tempat Lain</span>
        </button>

        <Link href="/" className={styles.secondaryButton}>
          <Compass size={18} aria-hidden="true" />
          <span>Kembali ke Jelajah</span>
        </Link>
      </div>
    </section>
  );
}
