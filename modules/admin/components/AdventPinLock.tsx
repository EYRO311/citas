'use client';

import { useRef, useState } from 'react';
import { checkAdventPassword } from '../domain/adventAuth';
import { sounds } from '@/shared/sounds';
import { Icon } from '@/shared/icons/Icon';

export default function AdventPinLock({ onUnlock }: { onUnlock: () => void }) {
  const [pin, setPin] = useState('');
  const [error, setError] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (checkAdventPassword(pin.trim())) {
      sounds.playCelebration();
      setError(false);
      setPin('');
      onUnlock();
    } else {
      sounds.playPop();
      setError(true);
      setPin('');
      inputRef.current?.focus();
    }
  }

  return (
    <div id="advent-pin-lock" className="admin-lock-overlay">
      <div className="glass-panel admin-lock-card">
        <div className="lock-icon-badge">
          <Icon name="lock" className="ui-icon-xl ui-icon-amber" />
        </div>
        <h2 className="admin-lock-title">Calendario de Adviento</h2>
        <p className="admin-lock-desc">Este rincón es solo mío: acá preparo lo que le espera a Adi cada día.</p>

        <form onSubmit={handleSubmit} className="admin-pin-form">
          <div className="pin-input-group">
            <input
              ref={inputRef}
              type="password"
              className="form-input pin-field"
              maxLength={16}
              placeholder="••••••"
              autoComplete="current-password"
              autoFocus
              required
              value={pin}
              onChange={(e) => setPin(e.target.value)}
            />
          </div>
          {error && <div className="pin-error-msg">Contraseña incorrecta. Vuelve a intentarlo.</div>}
          <button type="submit" className="btn-primary" style={{ width: '100%' }}>
            <span>
              <Icon name="key" className="ui-icon-white" /> Desbloquear
            </span>
          </button>
        </form>

        <div className="admin-lock-footer">
          <a href="/" className="admin-lock-return-link">
            ← Regresar a la invitación
          </a>
        </div>
      </div>
    </div>
  );
}
