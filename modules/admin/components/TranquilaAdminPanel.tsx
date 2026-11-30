'use client';

import { useState } from 'react';
import type { TranquilaItem } from '@/types/tranquila';
import { createTranquilaItem, editTranquilaItem, removeTranquilaItem } from '@/modules/tranquila/data/tranquilaService';
import { useTranquila } from '@/modules/tranquila/hooks/useTranquila';
import { Icon } from '@/shared/icons/Icon';
import TranquilaFormFields, {
  emptyTranquilaForm,
  formToTranquilaPayload,
  tranquilaToForm,
  TranquilaFormValue,
} from '@/modules/tranquila/components/TranquilaFormFields';
import { isSafeUrl } from '@/modules/ideas/domain/links';

const TYPE_LABELS: Record<TranquilaItem['type'], string> = {
  phrase: 'Frase',
  audio: 'Audio',
  photo: 'Foto/Video',
};

export default function TranquilaAdminPanel({ onShowToast }: { onShowToast: (msg: string) => void }) {
  const { items, connected, refresh } = useTranquila();
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<TranquilaFormValue>(emptyTranquilaForm);
  const [submitting, setSubmitting] = useState(false);

  function startEdit(item: TranquilaItem) {
    setEditingId(item.id);
    setForm(tranquilaToForm(item));
  }

  function cancelEdit() {
    setEditingId(null);
    setForm(emptyTranquilaForm);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (submitting) return;
    if (form.type === 'phrase' && !form.text.trim()) return;
    if (form.type !== 'phrase' && !form.link.trim()) return;

    setSubmitting(true);
    if (editingId !== null) {
      await editTranquilaItem(editingId, formToTranquilaPayload(form));
      onShowToast('¡Actualizado! ✨');
    } else {
      await createTranquilaItem(formToTranquilaPayload(form));
      onShowToast('¡Agregado a Tu Tranquila! 🌿');
    }
    setSubmitting(false);
    cancelEdit();
    refresh();
  }

  async function handleDelete(item: TranquilaItem) {
    if (!confirm('¿Eliminar este elemento de Tu Tranquila?')) return;
    await removeTranquilaItem(item.id);
    onShowToast('Elemento eliminado 🗑️');
    refresh();
  }

  return (
    <div className="admin-workspace-grid">
      <section className="admin-form-section">
        <div className="glass-panel admin-form-card">
          <div className="admin-form-header">
            <div className="header-icon">
              <Icon name={editingId !== null ? 'edit' : 'heart'} className="ui-icon-lg ui-icon-gold" />
            </div>
            <div>
              <h2 className="admin-section-title">{editingId !== null ? 'Editar Elemento' : 'Agregar a Tu Tranquila'}</h2>
              <p className="admin-section-subtitle">Frases, música y fotos o videos para sus momentos de calma</p>
            </div>
          </div>

          <form onSubmit={handleSubmit}>
            <TranquilaFormFields value={form} onChange={setForm} idPrefix="tranquila-admin" />

            <div className="form-actions-group">
              <button type="submit" className="btn-primary" disabled={submitting}>
                <span>
                  <Icon name="save" className="ui-icon-white" /> {submitting ? 'Guardando...' : editingId !== null ? 'Actualizar' : 'Agregar'}
                </span>
              </button>
              {editingId !== null && (
                <button type="button" className="btn-ghost-sm" onClick={cancelEdit}>
                  <span>Cancelar edición</span>
                </button>
              )}
            </div>
          </form>
        </div>
      </section>

      <section className="admin-list-section">
        <div className="glass-panel admin-list-card">
          <div className="list-header-bar">
            <div>
              <h2 className="admin-section-title">Tu Tranquila</h2>
              <p className="admin-section-subtitle">
                {items.length} {items.length === 1 ? 'elemento guardado' : 'elementos guardados'}
                {' · '}
                {connected ? 'Sincronizado en la nube ☁️' : 'Guardado solo en este navegador'}
              </p>
            </div>
          </div>

          <div className="admin-cards-grid">
            {items.length === 0 ? (
              <div className="empty-state-box">
                <div className="empty-icon">
                  <Icon name="heart" className="ui-icon-rose ui-icon-xl" />
                </div>
                <h3>Aún no hay nada</h3>
                <p>Usa el formulario para agregar frases, música o fotos calmantes.</p>
              </div>
            ) : (
              items.map((item) => (
                <div key={item.id} className="admin-event-card">
                  <span className="form-label" style={{ marginBottom: 4, display: 'block' }}>
                    {TYPE_LABELS[item.type]}
                  </span>
                  <h3 className="admin-card-title">{item.text || '(sin título)'}</h3>
                  {isSafeUrl(item.link) && (
                    <a
                      href={item.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="admin-card-desc"
                      style={{ display: 'inline-block', wordBreak: 'break-all' }}
                    >
                      {item.link}
                    </a>
                  )}
                  <div className="admin-card-actions">
                    <button type="button" className="btn-action-icon btn-edit-event" onClick={() => startEdit(item)}>
                      <span>
                        <Icon name="edit" className="ui-icon-blue" /> Editar
                      </span>
                    </button>
                    <button
                      type="button"
                      className="btn-action-icon btn-action-delete btn-delete-event"
                      onClick={() => handleDelete(item)}
                    >
                      <span>
                        <Icon name="trash" className="ui-icon-rose" /> Eliminar
                      </span>
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
