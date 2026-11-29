'use client';

import { useEffect, useState } from 'react';
import { Eye, EyeOff, Heart, MapPin, Sparkles, User } from 'lucide-react';
import { useCity } from '@/context/CityContext';
import styles from './GuestAuthSection.module.css';

const WELCOME_HIGHLIGHTS = [
  { icon: Heart, label: 'Favorit tersimpan aman di semua perangkat' },
  { icon: Sparkles, label: 'Pantau status rekomendasi tempat makanmu' },
  { icon: MapPin, label: 'Atur kota default sesuai tempat tinggalmu' },
];

export default function GuestAuthSection({ initialTab = 'login', onAuthSuccess }) {
  const { activeCitySlug } = useCity();
  const [activeTab, setActiveTab] = useState(initialTab === 'register' ? 'register' : 'login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    setActiveTab(initialTab === 'register' ? 'register' : 'login');
    setErrorMessage('');
  }, [initialTab]);

  function handleSwitchTab(nextTab) {
    setActiveTab(nextTab);
    setErrorMessage('');
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setErrorMessage('');

    const trimmedEmail = email.trim().toLowerCase();
    const trimmedName = name.trim();

    if (activeTab === 'register' && trimmedName.length < 2) {
      setErrorMessage('Nama lengkap minimal 2 karakter.');
      return;
    }

    if (!trimmedEmail) {
      setErrorMessage('Email wajib diisi.');
      return;
    }

    if (password.length < 6) {
      setErrorMessage('Kata sandi minimal 6 karakter.');
      return;
    }

    setIsSubmitting(true);

    try {
      const endpoint = activeTab === 'register' ? '/api/auth/register' : '/api/auth/login';
      const requestBody =
        activeTab === 'register'
          ? {
              name: trimmedName,
              email: trimmedEmail,
              password,
              default_city_slug: activeCitySlug,
            }
          : { email: trimmedEmail, password };

      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify(requestBody),
      });

      const payload = await response.json();
      if (!response.ok || !payload?.ok) {
        setErrorMessage(payload?.error || 'Gagal memproses autentikasi. Coba lagi.');
        return;
      }

      const authenticatedUser = payload.data?.user;
      if (authenticatedUser && onAuthSuccess) {
        onAuthSuccess(authenticatedUser, activeTab);
      }
    } catch {
      setErrorMessage('Koneksi bermasalah. Pastikan internetmu aktif lalu coba lagi.');
    } finally {
      setIsSubmitting(false);
    }
  }

  const isRegister = activeTab === 'register';

  return (
    <div className={styles.grid}>
      <section className={styles.welcomeCard} aria-label="Selamat datang di KulinerID">
        <div className={styles.avatarBadge} aria-hidden="true">
          <User size={28} strokeWidth={2.1} />
        </div>

        <h1 className={styles.welcomeTitle}>
          Halo, <span className={styles.welcomeTitleBold}>Pencinta Kuliner!</span>
        </h1>
        <p className={styles.welcomeSubtitle}>
          Simpan favorit lintas perangkat &amp; pantau usulan tempatmu.
        </p>

        <ul className={styles.highlightList}>
          {WELCOME_HIGHLIGHTS.map((item) => {
            const IconComponent = item.icon;
            return (
              <li key={item.label} className={styles.highlightPill}>
                <IconComponent size={18} strokeWidth={2} className={styles.highlightIcon} aria-hidden="true" />
                <span>{item.label}</span>
              </li>
            );
          })}
        </ul>
      </section>

      <section className={styles.authCard} aria-label="Formulir masuk dan daftar akun">
        <div className={styles.tabBar} role="tablist" aria-label="Pilih mode autentikasi">
          <button
            type="button"
            role="tab"
            aria-selected={!isRegister}
            className={`${styles.tabButton} ${!isRegister ? styles.tabButtonActive : ''}`}
            onClick={() => handleSwitchTab('login')}
          >
            Masuk
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={isRegister}
            className={`${styles.tabButton} ${isRegister ? styles.tabButtonActive : ''}`}
            onClick={() => handleSwitchTab('register')}
          >
            Daftar Akun Baru
          </button>
        </div>

        <div className={styles.formHeader}>
          <h2 className={styles.formTitle}>
            {isRegister ? 'Buat Akun KulinerID' : 'Masuk ke Akunmu'}
          </h2>
          <p className={styles.formSubtitle}>
            {isRegister
              ? 'Daftar gratis dalam hitungan detik untuk mulai menyimpan kuliner favorit.'
              : 'Lanjutkan petualangan kulinermu dan buka daftar favorit tersimpan.'}
          </p>
        </div>

        {errorMessage && (
          <div className={styles.errorAlert} role="alert">
            {errorMessage}
          </div>
        )}

        <form className={styles.form} onSubmit={handleSubmit} noValidate>
          {isRegister && (
            <div className={styles.field}>
              <label htmlFor="auth-name" className={styles.label}>
                Nama Lengkap
              </label>
              <input
                id="auth-name"
                name="name"
                type="text"
                autoComplete="name"
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="Contoh: Dinda Pratama"
                className={styles.input}
                required
              />
            </div>
          )}

          <div className={styles.field}>
            <label htmlFor="auth-email" className={styles.label}>
              Email
            </label>
            <input
              id="auth-email"
              name="email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="nama@email.com"
              className={styles.input}
              required
            />
          </div>

          <div className={styles.field}>
            <label htmlFor="auth-password" className={styles.label}>
              Kata Sandi
            </label>
            <div className={styles.passwordWrapper}>
              <input
                id="auth-password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                autoComplete={isRegister ? 'new-password' : 'current-password'}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder={isRegister ? 'Minimal 6 karakter' : 'Masukkan kata sandi'}
                className={`${styles.input} ${styles.passwordInput}`}
                required
              />
              <button
                type="button"
                className={styles.togglePasswordButton}
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Lihat kata sandi'}
              >
                {showPassword ? <EyeOff size={18} aria-hidden="true" /> : <Eye size={18} aria-hidden="true" />}
              </button>
            </div>
          </div>

          <button type="submit" className={styles.submitButton} disabled={isSubmitting}>
            {isSubmitting
              ? 'Memproses...'
              : isRegister
                ? 'Daftar Sekarang'
                : 'Masuk / Login'}
          </button>
        </form>
      </section>
    </div>
  );
}
