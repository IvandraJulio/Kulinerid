'use client';

import { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown, MapPin, Sparkles } from 'lucide-react';
import { useCity } from '@/context/CityContext';
import styles from './CitySwitcher.module.css';

export default function CitySwitcher() {
  const { activeCity, activeCitySlug, cities, setActiveCity } = useCity();
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef(null);

  useEffect(() => {
    if (!isOpen) {
      return undefined;
    }

    function handleClickOutside(event) {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    }

    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        setIsOpen(false);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  function handleToggleDropdown() {
    setIsOpen((prevOpen) => !prevOpen);
  }

  function handleSelectCity(citySlug) {
    setActiveCity(citySlug);
    setIsOpen(false);
  }

  return (
    <div className={styles.wrapper} ref={containerRef}>
      <button
        type="button"
        className={styles.triggerButton}
        onClick={handleToggleDropdown}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-label={`Pilih kota aktif, saat ini ${activeCity.name}`}
      >
        <MapPin size={15} className={styles.pinIcon} aria-hidden="true" />
        <span className={styles.cityName}>{activeCity.name}</span>
        <ChevronDown
          size={15}
          className={`${styles.chevronIcon} ${isOpen ? styles.chevronOpen : ''}`}
          aria-hidden="true"
        />
      </button>

      {isOpen && (
        <div className={styles.dropdown} role="listbox" aria-label="Daftar kota aktif">
          <p className={styles.dropdownHeader}>Pilih Kota</p>

          <div className={styles.optionList}>
            {cities.map((city) => {
              const isSelected = city.slug === activeCitySlug;
              return (
                <button
                  key={city.slug}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  className={`${styles.optionItem} ${isSelected ? styles.optionItemActive : ''}`}
                  onClick={() => handleSelectCity(city.slug)}
                >
                  <span className={styles.optionLabel}>{city.name}</span>
                  {isSelected && <Check size={16} className={styles.checkIcon} aria-hidden="true" />}
                </button>
              );
            })}
          </div>

          <div className={styles.comingSoonDivider} role="presentation" />

          <div className={styles.comingSoonNotice} aria-disabled="true">
            <Sparkles size={14} className={styles.comingSoonIcon} aria-hidden="true" />
            <span>Kota lainnya segera hadir di seluruh Indonesia</span>
          </div>
        </div>
      )}
    </div>
  );
}
