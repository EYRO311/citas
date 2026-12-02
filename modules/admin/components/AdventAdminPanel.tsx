'use client';

import { useRef, useState } from 'react';
import type { AdventDay, AdventImageUpload } from '@/types/advent';
import { useAdvent } from '@/modules/advent/hooks/useAdvent';
import { saveAdventDay, clearAdventDay } from '@/modules/advent/data/adventApiClient';
import { compressImage } from '@/modules/gallery/domain/compressImage';
import { isSafeUrl } from '@/modules/ideas/domain/links';
import { getSpotifyEmbed } from '@/modules/tranquila/domain/media';
import { Icon } from '@/shared/icons/Icon';

const DAYS = Array.from({ length: 24 }, (_, i) => i + 1);

function AdventDayEditor({
  day,
  data,
  onShowToast,
  refresh,
}: {
  day: number;
  data?: AdventDay;
  onShowToast: (msg: string) => void;
  refresh: () => void;
}) {
  const [message, setMessage] = useState(data?.message || '');
  const [imageUrl, setImageUrl] = useState(data?.image || '');
  const [imageUpload, setImageUpload] = useState<AdventImageUpload | undefined>(undefined);
  const [spotifyLink, setSpotifyLink] = useState(data?.spotifyLink || '');
  const [saving, setSaving] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const preview = imageUpload?.base64 || (isSafeUrl(imageUrl) ? imageUrl : '');
  const spotifyEmbed = getSpotifyEmbed(spotifyLink);
  const hasContent = Boolean(data?.message || data?.image || data?.spotifyLink);

  async function handleFile(file: File) {
    const result = await compressImage(file, 1280, 0.8);
    setImageUrl('');
    setImageUpload({ base64: result.dataUrl, mimeType: result.mimeType });
  }

  async function handleSave() {
    if (saving) return;
    setSaving(true);
    const saved = imageUpload
      ? await saveAdventDay(day, { message, imageUpload, spotifyLink })
      : await saveAdventDay(day, { message, image: imageUrl, spotifyLink });
    setSaving(false);
    if (saved) {
      onShowToast(`Día ${day} guardado 🎄`);
      setImageUpload(undefined);
      refresh();
    } else {
      onShowToast('No se pudo guardar, intenta de nuevo');
    }
  }

  async function handleClear() {
    if (!confirm(`¿Borrar el contenido del día ${day}?`)) return;
    await clearAdventDay(day);
    setMessage('');
    setImageUrl('');
    setImageUpload(undefined);
    setSpotifyLink('');
    onShowToast(`Día ${day} vaciado 🗑️`);
    refresh();
  }

  return (
    <div className="admin-event-card advent-admin-card">
      <h3 className="admin-card-title" style={{ marginBottom: 10 }}>
        Día {day} {hasContent && <Icon name="check" className="ui-icon-blue" />}
      </h3>

      <div className="form-group">
        <label className="form-label" htmlFor={`advent-${day}-message`}>
          Lo que sientes por Adi ese día
        </label>
        <textarea
          id={`advent-${day}-message`}
          className="form-textarea"
          placeholder="Ej: Hoy quiero que sepas que tu risa es mi lugar favorito del mundo."
          rows={3}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
        />
      </div>

      <div className="form-group">
        <label className="form-label">Imagen</label>
        {preview ? (
          <div className="idea-image-preview">
            <img src={preview} alt={`Imagen del día ${day}`} />
            <button
              type="button"
              className="cover-photo-remove"
              aria-label="Quitar imagen"
              onClick={() => {
                setImageUrl('');
                setImageUpload(undefined);
              }}
            >
              &times;
            </button>
          </div>
        ) : (
          <div className="idea-image-inputs">
            <button type="button" className="btn-ghost-sm" onClick={() => fileInputRef.current?.click()}>
              <Icon name="camera" className="ui-icon-blue" /> Subir imagen
            </button>
            <input
              type="url"
              className="form-input"
              placeholder="o pega el link de una imagen"
              value={imageUrl}
              onChange={(e) => {
                setImageUrl(e.target.value);
                setImageUpload(undefined);
              }}
            />
          </div>
        )}
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          style={{ display: 'none' }}
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) handleFile(file);
            e.target.value = '';
          }}
        />
      </div>

      <div className="form-group">
        <label className="form-label" htmlFor={`advent-${day}-spotify`}>
          Canción de Spotify (opcional)
        </label>
        <input
          id={`advent-${day}-spotify`}
          type="url"
          className="form-input"
          placeholder="https://open.spotify.com/track/..."
          value={spotifyLink}
          onChange={(e) => setSpotifyLink(e.target.value)}
        />
        {spotifyEmbed && (
          <iframe
            src={spotifyEmbed}
            title={`Canción del día ${day}`}
            allow="encrypted-media"
            loading="lazy"
            height={80}
            style={{ width: '100%', border: 0, borderRadius: 12, marginTop: 10 }}
          />
        )}
      </div>

      <div className="form-actions-group">
        <button type="button" className="btn-primary" disabled={saving} onClick={handleSave}>
          <span>
            <Icon name="save" className="ui-icon-white" /> {saving ? 'Guardando...' : 'Guardar'}
          </span>
        </button>
        {hasContent && (
          <button type="button" className="btn-ghost-sm" onClick={handleClear}>
            <span>
              <Icon name="trash" className="ui-icon-rose" /> Vaciar
            </span>
          </button>
        )}
      </div>
    </div>
  );
}

export default function AdventAdminPanel({ onShowToast }: { onShowToast: (msg: string) => void }) {
  const { days, connected, refresh } = useAdvent();
  const byDay = new Map(days.map((d) => [d.day, d]));
  const filledCount = days.filter((d) => d.message || d.image || d.spotifyLink).length;

  return (
    <section className="admin-form-section">
      <div className="glass-panel admin-form-card" style={{ marginBottom: 20 }}>
        <div className="admin-form-header">
          <div className="header-icon">
            <Icon name="calendar" className="ui-icon-lg ui-icon-gold" />
          </div>
          <div>
            <h2 className="admin-section-title">Calendario de Adviento</h2>
            <p className="admin-section-subtitle">
              {filledCount} de 24 días con contenido
              {' · '}
              {connected ? 'Sincronizado en la nube ☁️' : 'Supabase no configurado'}
            </p>
          </div>
        </div>
      </div>

      <div className="advent-admin-grid">
        {DAYS.map((day) => {
          const data = byDay.get(day);
          return (
            <AdventDayEditor
              key={`${day}-${data?.updatedAt || 'empty'}`}
              day={day}
              data={data}
              onShowToast={onShowToast}
              refresh={refresh}
            />
          );
        })}
      </div>
    </section>
  );
}
