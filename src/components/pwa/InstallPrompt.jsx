'use client';

import { useEffect, useState } from 'react';
import { Download } from 'lucide-react';
import styles from './InstallPrompt.module.css';

function isRunningStandalone() {
  if (typeof window === 'undefined') {
    return false;
  }

  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    window.navigator.standalone === true
  );
}

export default function InstallPrompt() {
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const [isPrompting, setIsPrompting] = useState(false);

  useEffect(() => {
    if (isRunningStandalone()) {
      setIsInstalled(true);
      return undefined;
    }

    function handleBeforeInstallPrompt(event) {
      event.preventDefault();
      setDeferredPrompt(event);
    }

    function handleAppInstalled() {
      setDeferredPrompt(null);
      setIsInstalled(true);
    }

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, []);

  if (isInstalled || !deferredPrompt) {
    return null;
  }

  async function handleInstallClick() {
    if (!deferredPrompt || isPrompting) {
      return;
    }

    setIsPrompting(true);
    try {
      await deferredPrompt.prompt();
      const choiceResult = await deferredPrompt.userChoice;
      if (choiceResult?.outcome === 'accepted') {
        setIsInstalled(true);
      }
    } catch (error) {
      console.error('[PWA InstallPrompt]', error);
    } finally {
      // Event beforeinstallprompt hanya dapat dipanggil sekali.
      setDeferredPrompt(null);
      setIsPrompting(false);
    }
  }

  return (
    <button
      type="button"
      className={styles.installButton}
      onClick={handleInstallClick}
      disabled={isPrompting}
      aria-label="Install aplikasi KulinerID ke layar utama"
      title="Install KulinerID"
    >
      <Download size={15} strokeWidth={2.3} className={styles.icon} aria-hidden="true" />
      <span className={styles.labelShort}>Install</span>
      <span className={styles.labelFull}>Install App</span>
    </button>
  );
}
