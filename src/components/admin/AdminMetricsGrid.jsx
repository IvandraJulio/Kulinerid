import { Building2, Clock, Store } from 'lucide-react';
import styles from './AdminMetricsGrid.module.css';

export default function AdminMetricsGrid({
  totalPlaces,
  pendingCount,
  activeCitiesCount,
}) {
  return (
    <section className={styles.grid} aria-label="Ringkasan metrik direktori">
      <article className={`${styles.card} ${styles.totalCard}`}>
        <div className={styles.totalIconBadge} aria-hidden="true">
          <Store size={19} strokeWidth={2.2} />
        </div>
        <p className={styles.totalValue}>{totalPlaces}</p>
        <p className={styles.totalLabel}>Total Tempat</p>
      </article>

      <article className={styles.card}>
        <div className={styles.cardTopRow}>
          <div className={styles.pendingIconBadge} aria-hidden="true">
            <Clock size={18} strokeWidth={2.2} />
          </div>
          <span className={styles.pendingPill}>{pendingCount} pending</span>
        </div>
        <p className={styles.metricValue}>{pendingCount}</p>
        <p className={styles.metricLabel}>Usulan Pending</p>
      </article>

      <article className={styles.card}>
        <div className={styles.cardTopRow}>
          <div className={styles.cityIconBadge} aria-hidden="true">
            <Building2 size={18} strokeWidth={2.2} />
          </div>
        </div>
        <p className={styles.metricValue}>{activeCitiesCount}</p>
        <p className={styles.metricLabel}>Kota Aktif</p>
      </article>
    </section>
  );
}
