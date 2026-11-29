'use client';

import { useEffect } from 'react';

const SERVICE_WORKER_PATH = '/sw.js';

export default function SwRegister() {
  useEffect(() => {
    if (typeof window === 'undefined' || !('serviceWorker' in navigator)) {
      return undefined;
    }

    let isMounted = true;

    async function registerServiceWorker() {
      try {
        const registration = await navigator.serviceWorker.register(SERVICE_WORKER_PATH, {
          scope: '/',
        });

        if (!isMounted) {
          return;
        }

        registration.addEventListener('updatefound', () => {
          const installingWorker = registration.installing;
          if (!installingWorker) {
            return;
          }

          installingWorker.addEventListener('statechange', () => {
            if (
              installingWorker.state === 'installed' &&
              navigator.serviceWorker.controller
            ) {
              installingWorker.postMessage({ type: 'SKIP_WAITING' });
            }
          });
        });
      } catch (error) {
        console.error('[PWA SwRegister]', error);
      }
    }

    if (document.readyState === 'complete') {
      registerServiceWorker();
      return () => {
        isMounted = false;
      };
    }

    window.addEventListener('load', registerServiceWorker, { once: true });
    return () => {
      isMounted = false;
      window.removeEventListener('load', registerServiceWorker);
    };
  }, []);

  return null;
}
