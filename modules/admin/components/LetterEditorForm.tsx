'use client';

import { useEffect, useState } from 'react';
import type { LetterContent, LetterHistoryItem, LetterMode } from '@/types/letter';
import { DEFAULT_LETTER, DEFAULT_MEDAL, DEFAULT_MESARIO, DEFAULT_POEM } from '@/modules/hero/data/letterRepository';
import { loadLetter, persistLetter, resetLetterEverywhere } from '@/modules/hero/data/letterService';
import { fetchLetterHistory } from '@/modules/hero/data/letterApiClient';
import { Icon } from '@/shared/icons/Icon';

const HISTORY_MODE_ICON: Record<NonNullable<LetterContent['mode']>, string> = {
  letter: '💌',
  poem: '📜',
  medal: '🏅',
  mesario: '🌸',
};

function formatHistoryDate(iso: string): string {
  try {
    return new Date(iso).toLocaleString('es-MX', { dateStyle: 'medium', timeStyle: 'short' });
  } catch {
    return iso;
  }
}

export default function LetterEditorForm({ onShowToast }: { onShowToast: (message: string) => void }) {
  const [form, setForm] = useState<LetterContent>(DEFAULT_LETTER);
  const [saving, setSaving] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [history, setHistory] = useState<LetterHistoryItem[] | null>(null);
  const [loadingHistory, setLoadingHistory] = useState(false);

  useEffect(() => {
    loadLetter().then((result) => setForm(result.letter));
  }, []);

  async function handleToggleHistory() {
    const next = !showHistory;
    setShowHistory(next);
    if (next) {
      setLoadingHistory(true);
      const items = await fetchLetterHistory();
      setHistory(items);
      setLoadingHistory(false);
    }
  }

  function handleRestoreHistoryItem(item: LetterHistoryItem) {
    setForm(item.letter);
    setShowHistory(false);
    onShowToast(`Versión del ${formatHistoryDate(item.createdAt)} cargada en el formulario. Revisa y guarda para aplicarla 📬`);
  }

  function set<K extends keyof LetterContent>(key: K, value: LetterContent[K]) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  function handleModeChange(mode: LetterMode) {
    set('mode', mode);
  }

  function handleLoadPoemPreset() {
    setForm(DEFAULT_POEM);
    onShowToast('Poema romántico para Adi cargado ✨');
  }

  function handleLoadLetterPreset() {
    setForm(DEFAULT_LETTER);
    onShowToast('Carta romántica tradicional cargada 💌');
  }

  function handleLoadMedalPreset() {
    setForm(DEFAULT_MEDAL);
    onShowToast('Mensaje de orgullo por AllStar Cup cargado 🏅');
  }

  function handleLoadMesarioPreset() {
    setForm(DEFAULT_MESARIO);
    onShowToast('Carta de mesversario para Adi cargada 🌸');
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (saving) return;
    setSaving(true);
    try {
      await persistLetter(form);
      onShowToast(
        form.mode === 'poem'
          ? '¡Poema guardado exitosamente en Supabase! 📜✨'
          : form.mode === 'medal'
          ? '¡Reconocimiento guardado exitosamente en Supabase! 🏅✨'
          : form.mode === 'mesario'
          ? '¡Carta de mesversario guardada exitosamente en Supabase! 🌸✨'
          : '¡Carta guardada exitosamente en Supabase! 💌✨'
      );
    } catch {
      onShowToast('Error al guardar en Supabase.');
    } finally {
      setSaving(false);
    }
  }

  async function handleReset() {
    const letter = await resetLetterEverywhere();
    setForm(letter);
    onShowToast('Texto restaurado al original 🌻');
  }

  const isPoem = form.mode === 'poem';
  const isMedal = form.mode === 'medal';
  const isMesario = form.mode === 'mesario';
  const headerIcon = isPoem ? 'sparkle' : isMedal ? 'medal' : isMesario ? 'flower' : 'envelope';
  const headerIconColor = isPoem ? 'ui-icon-amber' : isMedal ? 'ui-icon-gold' : isMesario ? 'ui-icon-rose' : 'ui-icon-blue';
  const previewStanzas = form.body.split(/\n\s*\n/).filter((p) => p.trim().length > 0);

  return (
    <section className="admin-form-section">
      <div className="glass-panel admin-form-card">
        <div className="admin-form-header">
          <div className="header-icon">
            <Icon name={headerIcon} className="ui-icon-lg ui-icon-gold" />
          </div>
          <div>
            <h2 className="admin-section-title">
              {isPoem
                ? 'Editar el Poema para Adi 📜'
                : isMedal
                ? 'Editar el Reconocimiento para Adi 🏅'
                : isMesario
                ? 'Editar la Carta de Mesversario para Adi 🌸'
                : 'Editar la Carta para Adi 💌'}
            </h2>
            <p className="admin-section-subtitle">
              {isPoem
                ? 'Ajusta los versos y estrofas líricas que Adi leerá al abrir el sobre'
                : isMedal
                ? 'Ajusta el mensaje de orgullo y la medalla animada que Adi verá al abrir el sobre'
                : isMesario
                ? 'Cambia el texto de la carta de 2 meses, con flores vibrantes y colores vivos (fucsia, coral, azul y oro)'
                : 'Cambia el texto epistolar que Adi leerá al abrir el sobre'}
            </p>
          </div>

          <button
            type="button"
            className={`letter-history-box ${showHistory ? 'is-open' : ''}`}
            onClick={handleToggleHistory}
            aria-expanded={showHistory}
            title="Ver cartas guardadas anteriormente"
          >
            <span className="box-body">
              <span className="box-lid" />
              <span className="box-face" />
              <span className="box-pop" aria-hidden="true">💌</span>
            </span>
            <span className="box-label">Cartas guardadas</span>
          </button>
        </div>

        {showHistory && (
          <div className="letter-history-panel">
            {loadingHistory ? (
              <p className="letter-history-empty">Abriendo la cajita...</p>
            ) : !history || history.length === 0 ? (
              <p className="letter-history-empty">Todavía no hay versiones guardadas. Cada vez que guardes se archiva una copia aquí.</p>
            ) : (
              <ul className="letter-history-list">
                {history.map((item) => (
                  <li key={item.name} className="letter-history-item">
                    <span className="letter-history-icon" aria-hidden="true">
                      {HISTORY_MODE_ICON[item.letter.mode || 'letter']}
                    </span>
                    <div className="letter-history-info">
                      <span className="letter-history-date">{formatHistoryDate(item.createdAt)}</span>
                      <span className="letter-history-title">{item.letter.greeting}</span>
                    </div>
                    <button type="button" className="btn-ghost-sm" onClick={() => handleRestoreHistoryItem(item)}>
                      Restaurar
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        <form onSubmit={handleSubmit} className="admin-event-form">
          {/* Selector de Modo: Carta vs Poema vs Reconocimiento */}
          <div className="letter-mode-card">
            <div className="mode-selector-header">
              <span className="mode-selector-title">
                <Icon name={headerIcon} className={headerIconColor} />
                Formato de Lectura del Sobre:
              </span>
              <div className="letter-mode-tabs" role="tablist" aria-label="Seleccionar formato de la carta">
                <button
                  type="button"
                  className={`letter-mode-tab ${!isPoem && !isMedal && !isMesario ? 'active' : ''}`}
                  onClick={() => handleModeChange('letter')}
                >
                  <Icon name="envelope" className="ui-icon-sm" />
                  Carta Romántica
                </button>
                <button
                  type="button"
                  className={`letter-mode-tab ${isPoem ? 'active-poem' : ''}`}
                  onClick={() => handleModeChange('poem')}
                >
                  <Icon name="sparkle" className="ui-icon-sm" />
                  Poema de Amor
                </button>
                <button
                  type="button"
                  className={`letter-mode-tab ${isMedal ? 'active-medal' : ''}`}
                  onClick={() => handleModeChange('medal')}
                >
                  <Icon name="medal" className="ui-icon-sm" />
                  Reconocimiento AllStar Cup
                </button>
                <button
                  type="button"
                  className={`letter-mode-tab ${isMesario ? 'active-mesario' : ''}`}
                  onClick={() => handleModeChange('mesario')}
                >
                  <Icon name="flower" className="ui-icon-sm" />
                  Carta de Mesversario
                </button>
              </div>
            </div>

            <div className="mode-desc-banner">
              <div>
                {isPoem ? (
                  <span>
                    📜 <strong>Modo Poema:</strong> Los versos se centran con métrica lírica en pantalla y las estrofas se separan con ornamentos dorados (❧).
                  </span>
                ) : isMedal ? (
                  <span>
                    🏅 <strong>Modo Reconocimiento:</strong> Aparece una medalla dorada animada (con el nombre del evento grabado) seguida de tu mensaje de orgullo.
                  </span>
                ) : isMesario ? (
                  <span>
                    🌸 <strong>Modo Mesversario (2 meses):</strong> Diseño con colores vivos (fucsia, coral, dorado y azul), marco de flores vibrantes y sello conmemorativo.
                  </span>
                ) : (
                  <span>
                    💌 <strong>Modo Carta:</strong> Estilo epistolar clásico con párrafos amplios y letra capitular artística.
                  </span>
                )}
              </div>
              <div className="mode-actions-row">
                {isPoem ? (
                  <button type="button" className="btn-mode-preset poem-preset" onClick={handleLoadPoemPreset}>
                    <span>✨ Cargar poema de ejemplo para Adi</span>
                  </button>
                ) : isMedal ? (
                  <button type="button" className="btn-mode-preset medal-preset" onClick={handleLoadMedalPreset}>
                    <span>🏅 Cargar mensaje de ejemplo para AllStar Cup</span>
                  </button>
                ) : isMesario ? (
                  <button type="button" className="btn-mode-preset mesario-preset" onClick={handleLoadMesarioPreset}>
                    <span>🌸 Cargar carta de mesversario de ejemplo</span>
                  </button>
                ) : (
                  <button type="button" className="btn-mode-preset" onClick={handleLoadLetterPreset}>
                    <span>💌 Cargar carta original</span>
                  </button>
                )}
                <button
                  type="button"
                  className="btn-mode-preset"
                  onClick={() => setShowPreview(!showPreview)}
                  title="Previsualizar cómo se verá dentro del sobre"
                >
                  <span>
                    <Icon name="eye" className="ui-icon-blue" />
                    {showPreview ? 'Ocultar vista previa' : 'Vista previa en vivo'}
                  </span>
                </button>
              </div>
            </div>
          </div>

          {/* Vista Previa Interactiva */}
          {showPreview && (
            <div className="letter-preview-box">
              <div style={{ textAlign: 'center', marginBottom: 14 }}>
                <span style={{ fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.12em', color: '#94a3b8', fontWeight: 700 }}>
                  — Vista Previa: {isPoem ? 'Poema de Amor' : isMedal ? 'Reconocimiento AllStar Cup' : isMesario ? 'Carta de Mesversario' : 'Carta Romántica'} —
                </span>
                <h3 style={{ fontFamily: 'var(--font-display)', color: '#1d4ed8', fontSize: '1.4rem', marginTop: 6, fontStyle: isPoem ? 'italic' : 'normal' }}>
                  {form.greeting || (isPoem ? 'Título del Poema' : isMedal ? '¡Felicidades, campeona!' : isMesario ? 'Dos meses siendo nosotros, Adi' : 'Para mi hermosa Adi,')}
                </h3>
              </div>

              {isMedal && (
                <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 16 }}>
                  <div
                    style={{
                      width: 72,
                      height: 72,
                      borderRadius: '50%',
                      display: 'grid',
                      placeItems: 'center',
                      background: 'radial-gradient(circle at 35% 30%, #fde68a 0%, #f59e0b 55%, #b45309 100%)',
                      boxShadow: '0 6px 16px rgba(180, 83, 9, 0.4), inset 0 2px 4px rgba(255,255,255,0.5)',
                      border: '2px solid rgba(254, 240, 138, 0.85)',
                      textAlign: 'center',
                    }}
                  >
                    <span style={{ fontSize: '0.6rem', fontWeight: 800, color: '#78350f', lineHeight: 1.1, padding: '0 6px' }}>
                      {form.medalCaption || 'AllStar Cup'}
                    </span>
                  </div>
                </div>
              )}

              {isPoem ? (
                <div className="letter-poem-body" style={{ margin: '0 auto', fontSize: '1.05rem', lineHeight: 1.8 }}>
                  {previewStanzas.map((stanza, sIdx) => {
                    const verses = stanza.split('\n').filter((v) => v.trim().length > 0);
                    return (
                      <div key={sIdx} className="letter-poem-stanza" style={{ marginBottom: '1.2em' }}>
                        {verses.map((verse, vIdx) => (
                          <p key={vIdx} className="letter-poem-verse">
                            {verse.trim()}
                          </p>
                        ))}
                        {sIdx < previewStanzas.length - 1 && (
                          <div className="poem-stanza-divider" aria-hidden="true" style={{ margin: '0.8em 0' }}>
                            <span>❧</span>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="letter-body" style={{ fontSize: '1rem', lineHeight: 1.65 }}>
                  {previewStanzas.map((paragraph, index) => (
                    <p key={index} className={index === 0 ? 'letter-lead' : undefined}>
                      {paragraph}
                    </p>
                  ))}
                </div>
              )}

              {form.question && (
                <p
                  className={`letter-question ${isPoem ? 'letter-poem-closing' : ''} ${isMedal ? 'letter-medal-closing' : ''}`}
                  style={{ margin: '18px auto', fontSize: '1.05rem' }}
                >
                  {form.question}
                </p>
              )}

              <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 20 }}>
                <div style={{ textAlign: 'right' }}>
                  <span style={{ fontStyle: 'italic', color: '#64748b', fontSize: '0.9rem', display: 'block' }}>
                    {form.signIntro}
                  </span>
                  <span style={{ fontFamily: 'var(--font-script)', fontSize: '2.4rem', color: '#1d4ed8', display: 'block', lineHeight: 1 }}>
                    {form.signName}
                  </span>
                </div>
              </div>
            </div>
          )}

          <div className="form-group">
            <label className="form-label" htmlFor="letter-peek">
              Saludo en el sobre cerrado
            </label>
            <input
              type="text"
              id="letter-peek"
              className="form-input"
              placeholder={
                isPoem
                  ? 'Ej: Un poema para mi niña hermosa, Adi'
                  : isMedal
                  ? 'Ej: Un reconocimiento de orgullo para mi campeona, Adi'
                  : isMesario
                  ? 'Ej: Para mi Adi · Felices 2 meses juntos'
                  : 'Ej: Para mi niña hermosa, Adi'
              }
              value={form.peekSalutation}
              onChange={(e) => set('peekSalutation', e.target.value)}
            />
            <p className="field-help-text">Es el texto pequeño que se asoma antes de abrir el sobre.</p>
          </div>

          {isMedal && (
            <div className="form-group">
              <label className="form-label" htmlFor="letter-medal-caption">
                Texto grabado en la medalla
              </label>
              <input
                type="text"
                id="letter-medal-caption"
                className="form-input"
                placeholder="Ej: AllStar Cup"
                value={form.medalCaption || ''}
                onChange={(e) => set('medalCaption', e.target.value)}
              />
              <p className="field-help-text">Aparece grabado dentro de la medalla animada.</p>
            </div>
          )}

          <div className="form-group">
            <label className="form-label" htmlFor="letter-greeting">
              {isPoem ? 'Título del poema o dedicatoria inicial *' : isMedal ? 'Título de felicitación *' : isMesario ? 'Saludo de mesversario *' : 'Saludo principal *'}
            </label>
            <input
              type="text"
              id="letter-greeting"
              className="form-input"
              placeholder={
                isPoem
                  ? 'Ej: Donde florece tu sonrisa'
                  : isMedal
                  ? 'Ej: ¡Felicidades, campeona! 🏅'
                  : isMesario
                  ? 'Ej: Dos meses siendo nosotros, Adi'
                  : 'Ej: Para mi hermosa Adi,'
              }
              required
              value={form.greeting}
              onChange={(e) => set('greeting', e.target.value)}
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="letter-body">
              {isPoem ? 'Versos y estrofas del poema *' : isMedal ? 'Mensaje de felicitación *' : isMesario ? 'Cuerpo de la carta de mesversario *' : 'Cuerpo de la carta *'}
            </label>
            <textarea
              id="letter-body"
              className="form-textarea"
              rows={isPoem ? 12 : 8}
              required
              placeholder={
                isPoem
                  ? 'Escribe cada verso en un renglón.\nDeja un renglón en blanco para separar cada estrofa.'
                  : isMedal
                  ? 'Escribe tu mensaje de orgullo en párrafos.'
                  : isMesario
                  ? 'Escribe tu mensaje de mesversario en párrafos.'
                  : 'Escribe tu mensaje en párrafos.'
              }
              value={form.body}
              onChange={(e) => set('body', e.target.value)}
            />
            <p className="field-help-text">
              {isPoem
                ? '💡 En modo Poema: cada línea será un verso centrado. Deja una línea vacía entre estrofas.'
                : 'Deja una línea en blanco entre párrafos para separarlos.'}
            </p>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="letter-question">
              {isPoem ? 'Verso de cierre, pensamiento final o pregunta *' : isMedal ? 'Frase final de orgullo *' : isMesario ? 'Frase final de mesversario *' : 'Pregunta final *'}
            </label>
            <input
              type="text"
              id="letter-question"
              className="form-input"
              required
              placeholder={
                isPoem
                  ? 'Ej: ¿Me regalas tu tiempo y tu risa para escribir juntos nuestras próximas historias?'
                  : isMedal
                  ? 'Ej: Realmente estoy orgulloso de ti, amor. Sigue así, hermosa.'
                  : isMesario
                  ? 'Ej: Feliz mesversario, Adi. Gracias por estos dos meses tan bonitos a tu lado.'
                  : 'Ej: ¿Me concederías el honor más bonito de acompañarme a estas dos aventuras?'
              }
              value={form.question}
              onChange={(e) => set('question', e.target.value)}
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label" htmlFor="letter-ps-label">
                Etiqueta de posdata
              </label>
              <input
                type="text"
                id="letter-ps-label"
                className="form-input"
                placeholder="Ej: P.D."
                value={form.psLabel}
                onChange={(e) => set('psLabel', e.target.value)}
              />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="letter-sign-name">
                Firma *
              </label>
              <input
                type="text"
                id="letter-sign-name"
                className="form-input"
                required
                value={form.signName}
                onChange={(e) => set('signName', e.target.value)}
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="letter-ps-text">
              {isPoem ? 'Pensamiento o posdata poética' : 'Texto de la posdata'}
            </label>
            <textarea
              id="letter-ps-text"
              className="form-textarea"
              rows={2}
              value={form.psText}
              onChange={(e) => set('psText', e.target.value)}
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="letter-sign-intro">
              Frase antes de la firma
            </label>
            <input
              type="text"
              id="letter-sign-intro"
              className="form-input"
              placeholder="Ej: Siempre tuyo, / Con todo mi amor,"
              value={form.signIntro}
              onChange={(e) => set('signIntro', e.target.value)}
            />
          </div>

          <div className="form-actions-group">
            <button type="submit" className="btn-primary" disabled={saving}>
              <span>
                <Icon name="save" className="ui-icon-white" />
                {saving
                  ? 'Guardando...'
                  : isPoem
                  ? 'Guardar Poema para Adi'
                  : isMedal
                  ? 'Guardar Reconocimiento para Adi'
                  : isMesario
                  ? 'Guardar Carta de Mesversario para Adi'
                  : 'Guardar Carta para Adi'}
              </span>
            </button>
            <button type="button" className="btn-ghost-sm" onClick={handleReset}>
              <span>
                <Icon name="undo" className="ui-icon-blue" /> Restaurar texto original
              </span>
            </button>
          </div>
        </form>
      </div>
    </section>
  );
}
