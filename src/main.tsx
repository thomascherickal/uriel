import React from 'react';
import ReactDOM from 'react-dom/client';
import { App } from './App';
import { AuthGate } from './components/auth/AuthGate';
import { AppErrorBoundary } from './components/common/AppErrorBoundary';
import '@fontsource-variable/inter';
import '@fontsource-variable/jetbrains-mono';
import '@fontsource-variable/space-grotesk';
import './styles.css';
import { installNativeDownloads, isNativeApp } from './lib/nativeVault';

const CLEAN_SLATE_KEY = 'uriel_clean_slate_v3';
try {
  if (!localStorage.getItem(CLEAN_SLATE_KEY)) {
    localStorage.clear();
    if (typeof indexedDB !== 'undefined') indexedDB.deleteDatabase('DigitalSupervisorVaultDB');
    localStorage.setItem(CLEAN_SLATE_KEY, '1');
  }
} catch { /* ignore restricted storage */ }

// The installed app already holds every file, so it needs no service worker.
if (isNativeApp()) {
  installNativeDownloads();
} else if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    if (import.meta.env.DEV) {
      navigator.serviceWorker.getRegistrations().then((regs) => regs.forEach((r) => void r.unregister())).catch(() => undefined);
    } else {
      navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`).catch(() => undefined);
    }
  });
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <AppErrorBoundary>
      <AuthGate>
        <App />
      </AuthGate>
    </AppErrorBoundary>
  </React.StrictMode>
);
