import Link from 'next/link';
import { ArrowLeft, LogIn, ShieldAlert } from 'lucide-react';
import styles from './AdminAccessDenied.module.css';

export default function AdminAccessDenied({ isAuthenticated }) {
  return (
    <main className={`container ${styles.page}`}>
      <section className={styles.card} aria-labelledby="admin-denied-title">
        <div className={styles.iconWrap} aria-hidden="true">
          <ShieldAlert size={28} strokeWidth={2.2} />
        </div>

        <p className={styles.eyebrow}>AKSES TERBATAS</p>
        <h1 id="admin-denied-title" className={styles.title}>
          Akses Ditolak
        </h1>
        <p className={styles.description}>
          {isAuthenticated
            ? 'Halaman Panel Admin hanya dapat diakses oleh akun dengan hak akses Administrator.'
            : 'Silakan masuk menggunakan akun Administrator KulinerID untuk membuka Panel Admin.'}
        </p>

        <div className={styles.actions}>
          <Link href="/profil" className={styles.primaryButton}>
            <LogIn size={16} strokeWidth={2.3} aria-hidden="true" />
            <span>{isAuthenticated ? 'Kembali ke Profil' : 'Masuk sebagai Admin'}</span>
          </Link>

          <Link href="/" className={styles.secondaryButton}>
            <ArrowLeft size={16} strokeWidth={2.2} aria-hidden="true" />
            <span>Kembali ke Jelajah</span>
          </Link>
        </div>
      </section>
    </main>
  );
}
