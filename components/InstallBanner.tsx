'use client';
import { useEffect, useState } from 'react';
import { useLang } from './LangProvider';

interface InstallEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: string }>;
}

export default function InstallBanner() {
  const { t } = useLang();
  const [installEvent, setInstallEvent] = useState<InstallEvent | null>(null);
  const [ios, setIos] = useState(false);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if ('serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js').catch(() => {});

    const standalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      (navigator as Navigator & { standalone?: boolean }).standalone === true;
    let dismissed = false;
    try { dismissed = localStorage.getItem('install-dismissed') === '1'; } catch {}
    if (standalone || dismissed) return;

    if (/iphone|ipad|ipod/i.test(navigator.userAgent)) { setIos(true); setVisible(true); }

    const onPrompt = (e: Event) => {
      e.preventDefault();
      setInstallEvent(e as InstallEvent);
      setVisible(true);
    };
    window.addEventListener('beforeinstallprompt', onPrompt);
    return () => window.removeEventListener('beforeinstallprompt', onPrompt);
  }, []);

  const dismiss = () => {
    setVisible(false);
    try { localStorage.setItem('install-dismissed', '1'); } catch {}
  };

  const install = async () => {
    if (!installEvent) return;
    await installEvent.prompt();
    await installEvent.userChoice;
    setVisible(false);
  };

  if (!visible) return null;
  return (
    <aside className="install" aria-label={t('installTitle')}>
      <div>
        <strong>{t('installTitle')}</strong>
        <p>{ios && !installEvent ? t('installIos') : t('installText')}</p>
      </div>
      <div className="install-actions">
        {installEvent && <button type="button" className="btn" onClick={install}>{t('installBtn')}</button>}
        <button type="button" className="btn btn-ghost" onClick={dismiss}>{t('dismiss')}</button>
      </div>
    </aside>
  );
}
