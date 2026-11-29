'use client';

import { useEffect, useState } from 'react';
import styles from './EditProfileModal.module.css';

export default function EditProfileModal({ isOpen, user, onClose, onSaved }) {
  const [name, setName] = useState(user?.name || '');
  const [errorMessage, setErrorMessage] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (!isOpen) {
      return undefined;
    }

    setName(user?.name || '');
    setErrorMessage('');

    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        onClose();
      }
    }

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, user?.name, onClose]);

  if (!isOpen || !user) {
    return null;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setErrorMessage('');

    const trimmedName = name.trim();
    if (trimmedName.length < 2) {
      setErrorMessage('Nama lengkap minimal 2 karakter.');
      return;
    }

    setIsSaving(true);

    try {
      const response = await fetch('/api/auth/me', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify({ name: trimmedName }),
      });

      const payload = await response.json();
      if (!response.ok || !payload?.ok) {
        setErrorMessage(payload?.error || 'Gagal menyimpan perubahan profil.');
        return;
      }

      if (payload.data?.user && onSaved) {
        onSaved(payload.data.user);
      }
      onClose();
    } catch {
      setErrorMessage('Koneksi bermasalah. Gagal menyimpan profil.');
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <div
      className={styles.overlay}
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="edit-profile-modal-title"
    >
      <div className={styles.card} onClick={(event) => event.stopPropagation()}>
        <h2 id="edit-profile-modal-title" className={styles.title}>
          Edit Profil
        </h2>

        {errorMessage && (
          <div className={styles.errorAlert} role="alert">
            {errorMessage}
          </div>
        )}

        <form className={styles.form} onSubmit={handleSubmit}>
          <div className={styles.field}>
            <label htmlFor="edit-profile-name" className={styles.label}>
              Nama
            </label>
            <input
              id="edit-profile-name"
              type="text"
              value={name}
              onChange={(event) => setName(event.target.value)}
              className={styles.input}
              maxLength={100}
              required
            />
          </div>

          <div className={styles.field}>
            <label htmlFor="edit-profile-email" className={styles.label}>
              Email
            </label>
            <input
              id="edit-profile-email"
              type="email"
              value={user.email}
              className={`${styles.input} ${styles.inputDisabled}`}
              disabled
            />
          </div>

          <div className={styles.actions}>
            <button
              type="button"
              className={styles.cancelButton}
              onClick={onClose}
              disabled={isSaving}
            >
              Batal
            </button>
            <button type="submit" className={styles.saveButton} disabled={isSaving}>
              {isSaving ? 'Menyimpan...' : 'Simpan'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
