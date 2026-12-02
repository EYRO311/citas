'use client';

import { useEffect, useState } from 'react';
import AdventPinLock from './AdventPinLock';
import AdventAdminPanel from './AdventAdminPanel';
import SnowfallCanvas from '@/modules/advent/components/SnowfallCanvas';
import { Icon } from '@/shared/icons/Icon';

const SESSION_KEY = 'advent_admin_authenticated';

export default function AdventAdminGate() {
  const [authenticated, setAuthenticated] = useState(false);
  const [checkedAuth, setCheckedAuth] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    setAuthenticated(sessionStorage.getItem(SESSION_KEY) === 'true');
    setCheckedAuth(true);
  }, []);

  function showToast(message: string) {
    setToast(message);
    setTimeout(() => setToast(null), 3200);
  }

  function handleUnlock() {
    sessionStorage.setItem(SESSION_KEY, 'true');
    setAuthenticated(true);
  }

  function handleLogout() {
    sessionStorage.removeItem(SESSION_KEY);
    setAuthenticated(false);
  }

  return (
    <div className="advent-theme">
      <div className="advent-background">
        <div className="advent-sky-glow"></div>
      </div>
      <SnowfallCanvas />

      {checkedAuth && !authenticated && <AdventPinLock onUnlock={handleUnlock} />}

      {checkedAuth && authenticated && (
        <main className="admin-container">
          <header className="admin-topbar glass-panel">
            <div className="topbar-left">
              <a href="/" className="btn-ghost-sm topbar-back-btn">
                <span>← Volver a la Invitación</span>
              </a>
            </div>
            <div className="topbar-center">
              <h1 className="admin-brand-title">Calendario de Adviento</h1>
              <p className="admin-brand-subtitle">Editor privado: fotos, mensajes y música para cada día</p>
            </div>
            <div className="topbar-right">
              <button type="button" className="btn-ghost-sm" title="Cerrar sesión" onClick={handleLogout}>
                <span>
                  <Icon name="lock" className="ui-icon-blue" /> Bloquear
                </span>
              </button>
            </div>
          </header>

          <AdventAdminPanel onShowToast={showToast} />
        </main>
      )}

      {toast && <div className="admin-toast-banner show">{toast}</div>}
    </div>
  );
}
