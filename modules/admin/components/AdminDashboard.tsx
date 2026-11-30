'use client';

import { useEffect, useRef, useState } from 'react';
import { useEvents } from '@/modules/events/hooks/useEvents';
import PetalsCanvas from '@/modules/petals/components/PetalsCanvas';
import Gallery from '@/modules/gallery/components/Gallery';
import { Icon } from '@/shared/icons/Icon';
import PinLock from './PinLock';
import EventEditorForm from './EventEditorForm';
import EventsAdminList from './EventsAdminList';
import DriveSettingsPanel from './DriveSettingsPanel';
import MemoriesOrderPanel from './MemoriesOrderPanel';
import LetterEditorForm from './LetterEditorForm';
import IdeasAdminPanel from './IdeasAdminPanel';
import TranquilaAdminPanel from './TranquilaAdminPanel';
import ChangePinModal, { ChangePinModalHandle } from './ChangePinModal';

type Tab = 'events' | 'letter' | 'gallery' | 'ideas' | 'tranquila' | 'drive';

export default function AdminDashboard() {
  const [authenticated, setAuthenticated] = useState(false);
  const [checkedAuth, setCheckedAuth] = useState(false);
  const [tab, setTab] = useState<Tab>('events');
  const [editingEventId, setEditingEventId] = useState<number | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const changePinRef = useRef<ChangePinModalHandle>(null);
  const { events, refresh } = useEvents();

  useEffect(() => {
    setAuthenticated(sessionStorage.getItem('admin_authenticated') === 'true');
    setCheckedAuth(true);
  }, []);

  function showToast(message: string) {
    setToast(message);
    setTimeout(() => setToast(null), 3200);
  }

  function handleLogout() {
    sessionStorage.removeItem('admin_authenticated');
    setAuthenticated(false);
  }

  function handleUnlock() {
    sessionStorage.setItem('admin_authenticated', 'true');
    setAuthenticated(true);
  }

  const editingEvent = editingEventId !== null ? events.find((e) => e.id === editingEventId) || null : null;

  return (
    <>
      <div className="background-wrapper" aria-hidden="true">
        <div className="bg-painting-layer"></div>
        <div className="bg-vignette-overlay"></div>
        <div className="bg-radial-glow"></div>
      </div>
      <PetalsCanvas />

      {checkedAuth && !authenticated && <PinLock onUnlock={handleUnlock} />}

      {checkedAuth && authenticated && (
        <main className="admin-container">
          <header className="admin-topbar glass-panel">
            <div className="topbar-left">
              <a href="/" className="btn-ghost-sm topbar-back-btn" title="Volver a la vista principal de la propuesta">
                <span>← Volver a la Invitación</span>
              </a>
            </div>
            <div className="topbar-center">
              <h1 className="admin-brand-title">Gestión de Citas & Sorpresas</h1>
              <p className="admin-brand-subtitle">Planifica momentos mágicos y citas secretas para Adi (A + E)</p>
            </div>
            <div className="topbar-right">
              <button type="button" className="btn-ghost-sm" title="Cambiar tu PIN de seguridad" onClick={() => changePinRef.current?.open()}>
                <span>
                  <Icon name="key" className="ui-icon-amber" /> Cambiar PIN
                </span>
              </button>
              <button type="button" className="btn-ghost-sm" title="Cerrar sesión de creador" onClick={handleLogout}>
                <span>
                  <Icon name="lock" className="ui-icon-blue" /> Bloquear
                </span>
              </button>
            </div>
          </header>

          <nav className="admin-nav-tabs glass-panel" aria-label="Secciones del panel de administración">
            <button type="button" className={`admin-nav-btn ${tab === 'events' ? 'active' : ''}`} onClick={() => setTab('events')}>
              <span>
                <Icon name="calendar" className="ui-icon-blue" /> Citas & Eventos Ocultos
              </span>
            </button>
            <button type="button" className={`admin-nav-btn ${tab === 'letter' ? 'active' : ''}`} onClick={() => setTab('letter')}>
              <span>
                <Icon name="envelope" className="ui-icon-blue" /> Carta / Poema para Adi
              </span>
            </button>
            <button type="button" className={`admin-nav-btn ${tab === 'gallery' ? 'active' : ''}`} onClick={() => setTab('gallery')}>
              <span>
                <Icon name="camera" className="ui-icon-blue" /> Álbum de Fotos
              </span>
            </button>
            <button type="button" className={`admin-nav-btn ${tab === 'ideas' ? 'active' : ''}`} onClick={() => setTab('ideas')}>
              <span>
                <Icon name="sparkle" className="ui-icon-blue" /> Lista de Planes
              </span>
            </button>
            <button type="button" className={`admin-nav-btn ${tab === 'tranquila' ? 'active' : ''}`} onClick={() => setTab('tranquila')}>
              <span>
                <Icon name="heart" className="ui-icon-blue" /> Tu Tranquila
              </span>
            </button>
            <button type="button" className={`admin-nav-btn ${tab === 'drive' ? 'active' : ''}`} onClick={() => setTab('drive')}>
              <span>
                <Icon name="cloud" className="ui-icon-blue" /> Conectar Google Drive
              </span>
            </button>
          </nav>

          {tab === 'events' && (
            <div className="admin-tab-section">
              <div className="admin-workspace-grid">
                <EventEditorForm
                  editingEvent={editingEvent}
                  onCancelEdit={() => setEditingEventId(null)}
                  onSaved={(msg) => {
                    showToast(msg);
                    refresh();
                  }}
                />
                <EventsAdminList
                  events={events}
                  onEdit={setEditingEventId}
                  refresh={refresh}
                  onShowToast={showToast}
                  driveLabel="Ver estado"
                  onDriveClick={() => setTab('drive')}
                />
              </div>
            </div>
          )}

          {tab === 'letter' && (
            <div className="admin-tab-section">
              <LetterEditorForm onShowToast={showToast} />
            </div>
          )}

          {tab === 'gallery' && (
            <div className="admin-tab-section">
              <MemoriesOrderPanel onShowToast={showToast} />
              <Gallery editable />
            </div>
          )}

          {tab === 'ideas' && (
            <div className="admin-tab-section">
              <IdeasAdminPanel onShowToast={showToast} />
            </div>
          )}

          {tab === 'tranquila' && (
            <div className="admin-tab-section">
              <TranquilaAdminPanel onShowToast={showToast} />
            </div>
          )}

          {tab === 'drive' && <DriveSettingsPanel onShowToast={showToast} />}

          <footer className="romantic-footer" style={{ marginTop: 40 }}>
            <p>
              Panel secreto de <strong>Eyro</strong> para <strong>Adi</strong> (A + E) 🌻✨
            </p>
            <div style={{ marginTop: 8 }}>
              <a href="/" className="btn-ghost-sm">
                Ver la invitación como la ve Adi 💌
              </a>
            </div>
          </footer>
        </main>
      )}

      <ChangePinModal ref={changePinRef} />

      {toast && <div className="admin-toast-banner show">{toast}</div>}
    </>
  );
}
