import Link from 'next/link';
import { ArrowLeft, SearchX } from 'lucide-react';
import styles from './not-found.module.css';

export default function PlaceNotFound() {
  return (
    <main className={`container ${styles.wrapper}`}>
      <div className={styles.card}>
        <span className={styles.iconBox} aria-hidden="true">
          <SearchX size={30} />
        </span>
        <h1 className={styles.title}>Tempat kuliner tidak ditemukan</h1>
        <p className={styles.description}>
          Tautan yang kamu buka mungkin sudah berubah atau tempat tersebut belum tersedia di KulinerID.
        </p>
        <Link href="/" className={styles.backButton}>
          <ArrowLeft size={16} aria-hidden="true" />
          <span>Kembali ke Jelajah</span>
        </Link>
      </div>
    </main>
  );
}
