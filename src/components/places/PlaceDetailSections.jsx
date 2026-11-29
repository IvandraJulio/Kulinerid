'use client';

import {
  Car,
  Check,
  CheckCircle2,
  Copy,
  MapPin,
  Plug,
  ShoppingBag,
  Sparkles,
  Utensils,
  Wifi,
  Wind,
} from 'lucide-react';
import { getFacilityIconKey } from '@/lib/places';
import styles from './PlaceDetailSections.module.css';

const FACILITY_ICONS = {
  wifi: Wifi,
  plug: Plug,
  wind: Wind,
  car: Car,
  bag: ShoppingBag,
  sparkles: Sparkles,
  check: CheckCircle2,
};

export default function PlaceDetailSections({
  signatureMenus = [],
  facilities = [],
  address,
  isAddressCopied = false,
  onCopyAddress,
}) {
  return (
    <div className={styles.sections}>
      {signatureMenus.length > 0 && (
        <section className={styles.section} aria-labelledby="menu-andalan-heading">
          <div className={styles.sectionHeader}>
            <p className={styles.eyebrow}>WAJIB DICOBA</p>
            <h2 id="menu-andalan-heading" className={styles.sectionTitle}>
              Menu Andalan
            </h2>
          </div>

          <div className={styles.menuList}>
            {signatureMenus.map((menu, index) => (
              <div key={`${menu.name}-${index}`} className={styles.menuCard}>
                <div className={styles.menuLeft}>
                  <span className={styles.menuIconBox} aria-hidden="true">
                    <Utensils size={16} />
                  </span>
                  <div className={styles.menuInfo}>
                    <p className={styles.menuName}>{menu.name}</p>
                    {menu.tag && <span className={styles.menuTag}>{menu.tag}</span>}
                  </div>
                </div>
                {menu.price && <span className={styles.menuPrice}>{menu.price}</span>}
              </div>
            ))}
          </div>
        </section>
      )}

      {facilities.length > 0 && (
        <section className={styles.section} aria-labelledby="fasilitas-heading">
          <div className={styles.sectionHeader}>
            <p className={styles.eyebrow}>KENYAMANAN</p>
            <h2 id="fasilitas-heading" className={styles.sectionTitle}>
              Fasilitas
            </h2>
          </div>

          <div className={styles.facilityGrid}>
            {facilities.map((facility) => {
              const iconKey = getFacilityIconKey(facility);
              const IconComponent = FACILITY_ICONS[iconKey] || CheckCircle2;

              return (
                <div key={facility} className={styles.facilityCard}>
                  <span className={styles.facilityIcon} aria-hidden="true">
                    <IconComponent size={18} />
                  </span>
                  <span className={styles.facilityLabel}>{facility}</span>
                </div>
              );
            })}
          </div>
        </section>
      )}

      <section className={styles.section} aria-labelledby="alamat-heading">
        <div className={styles.sectionHeader}>
          <p className={styles.eyebrow}>LOKASI</p>
          <h2 id="alamat-heading" className={styles.sectionTitle}>
            Alamat Lengkap
          </h2>
        </div>

        <div className={styles.addressCard}>
          <div className={styles.addressRow}>
            <span className={styles.addressIcon} aria-hidden="true">
              <MapPin size={18} />
            </span>
            <p className={styles.addressText}>{address}</p>
          </div>

          <button
            type="button"
            className={styles.copyButton}
            onClick={onCopyAddress}
          >
            {isAddressCopied ? (
              <>
                <Check size={14} aria-hidden="true" />
                <span>Alamat Disalin</span>
              </>
            ) : (
              <>
                <Copy size={14} aria-hidden="true" />
                <span>Salin Alamat</span>
              </>
            )}
          </button>
        </div>
      </section>
    </div>
  );
}
