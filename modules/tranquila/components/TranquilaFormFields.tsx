'use client';

import type { TranquilaItem, TranquilaItemType, TranquilaPayload } from '@/types/tranquila';

export interface TranquilaFormValue {
  type: TranquilaItemType;
  text: string;
  link: string;
}

export const emptyTranquilaForm: TranquilaFormValue = { type: 'phrase', text: '', link: '' };

export function tranquilaToForm(item: TranquilaItem): TranquilaFormValue {
  return { type: item.type, text: item.text, link: item.link || '' };
}

export function formToTranquilaPayload(form: TranquilaFormValue): TranquilaPayload {
  return { type: form.type, text: form.text, link: form.link };
}

const TYPE_LABELS: Record<TranquilaItemType, string> = {
  phrase: 'Frase calmante',
  audio: 'Música / audio',
  photo: 'Foto o video',
};

// Campos compartidos por el panel de admin: tipo de contenido + texto + link opcional.
export default function TranquilaFormFields({
  value,
  onChange,
  idPrefix,
}: {
  value: TranquilaFormValue;
  onChange: (next: TranquilaFormValue) => void;
  idPrefix: string;
}) {
  return (
    <>
      <div className="form-group">
        <label className="form-label" htmlFor={`${idPrefix}-type`}>
          Tipo de contenido *
        </label>
        <select
          id={`${idPrefix}-type`}
          className="form-input"
          value={value.type}
          onChange={(e) => onChange({ ...value, type: e.target.value as TranquilaItemType })}
        >
          {(Object.keys(TYPE_LABELS) as TranquilaItemType[]).map((type) => (
            <option key={type} value={type}>
              {TYPE_LABELS[type]}
            </option>
          ))}
        </select>
      </div>

      <div className="form-group">
        <label className="form-label" htmlFor={`${idPrefix}-text`}>
          {value.type === 'phrase' ? 'Frase *' : 'Título / descripción'}
        </label>
        {value.type === 'phrase' ? (
          <textarea
            id={`${idPrefix}-text`}
            className="form-textarea"
            placeholder="Ej: Respira. Todo va a estar bien, y yo estoy aquí contigo."
            required
            rows={3}
            value={value.text}
            onChange={(e) => onChange({ ...value, text: e.target.value })}
          />
        ) : (
          <input
            id={`${idPrefix}-text`}
            className="form-input"
            placeholder={value.type === 'audio' ? 'Ej: Nuestra canción' : 'Ej: El atardecer de la playa'}
            value={value.text}
            onChange={(e) => onChange({ ...value, text: e.target.value })}
          />
        )}
      </div>

      {value.type !== 'phrase' && (
        <div className="form-group">
          <label className="form-label" htmlFor={`${idPrefix}-link`}>
            {value.type === 'audio' ? 'Link de la canción (Spotify, YouTube o mp3) *' : 'Link de la foto o video *'}
          </label>
          <input
            id={`${idPrefix}-link`}
            type="url"
            className="form-input"
            placeholder="https://..."
            required
            value={value.link}
            onChange={(e) => onChange({ ...value, link: e.target.value })}
          />
        </div>
      )}
    </>
  );
}
