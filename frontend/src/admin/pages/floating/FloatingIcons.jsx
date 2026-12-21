import { useCallback, useEffect, useState } from 'react';
import { ArrowUp, ArrowDown, Trash2, Plus } from 'lucide-react';
import { api } from '../../../services/api.js';
import { PageHeader, LoadState, Field } from '../../components/ui/Field.jsx';
import { useAuth } from '../../AuthContext.jsx';
import { canDo } from '../../permissions.js';
import { useToast } from '../../ToastContext.jsx';

const DESKS = [['dubai', 'Dubai number'], ['india', 'India number']];

// Admin > Pages > Floating Icons: the round WhatsApp / Call / Email buttons shown on every website page.
export default function FloatingIcons() {
  const { admin } = useAuth();
  const toast = useToast();
  const canEdit = canDo(admin, 'floating_icons', 'edit');
  const canAdd = canDo(admin, 'floating_icons', 'add');
  const canDelete = canDo(admin, 'floating_icons', 'delete');
  const [items, setItems] = useState(null);
  const [types, setTypes] = useState({});
  const [limit, setLimit] = useState(6);
  const [contacts, setContacts] = useState({});
  const [snapshot, setSnapshot] = useState('');
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [saving, setSaving] = useState(false);
  const ro = !canEdit;

  const load = useCallback(() => {
    setLoading(true);
    setLoadError('');
    api.floatingIcons()
      .then((d) => { setItems(d.items); setSnapshot(JSON.stringify(d.items)); setTypes(d.types); setLimit(d.limit); setContacts(d.contacts); setErrors({}); })
      .catch((e) => setLoadError(e.message))
      .finally(() => setLoading(false));
  }, []);
  useEffect(load, [load]);

  const dirty = items && JSON.stringify(items) !== snapshot;
  const patch = (i, p) => { setItems((l) => l.map((x, n) => (n === i ? { ...x, ...p } : x))); setErrors({}); };
  const move = (i, d) => setItems((l) => { const j = i + d; if (j < 0 || j >= l.length) return l; const c = [...l]; [c[i], c[j]] = [c[j], c[i]]; return c; });
  const remove = (i) => { setItems((l) => l.filter((_, n) => n !== i)); setErrors({}); };
  const add = () => { setItems((l) => [...l, { type: 'whatsapp', label: '', desk: 'dubai', message: '', visible: true }]); setTimeout(() => document.getElementById(`fi-icon_${items.length}`)?.focus(), 0); };

  async function onSubmit(ev) {
    ev.preventDefault();
    if (!canEdit) return;
    const e = {};
    items.forEach((it, i) => {
      if (!it.label.trim()) e[`icon_${i}`] = 'Name is required.';
      else if (it.label.length > 40) e[`icon_${i}`] = 'Must be 40 characters or fewer.';
      if (it.message.length > 300) e[`icon_${i}_message`] = 'Must be 300 characters or fewer.';
    });
    setErrors(e);
    if (Object.keys(e).length) { document.getElementById(`fi-${Object.keys(e)[0]}`)?.focus(); toast.error('Please fix the highlighted fields.'); return; }
    setSaving(true);
    try {
      const d = await api.saveFloatingIcons({ items });
      setItems(d.items);
      setSnapshot(JSON.stringify(d.items));
      toast.success('Floating icons saved');
    } catch (err) {
      if (err.errors) setErrors(err.errors);
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="ac-page">
      <PageHeader title="Floating Icons" description="Round buttons that float at the bottom right of every website page. Phone numbers and the email come from the Header page. WhatsApp shows both numbers, and Email offers Gmail, Outlook and Copy. Untick Visible to hide an icon; tick it again to show it." />
      <LoadState loading={loading} error={loadError} onRetry={load}>
        {items && (
          <form onSubmit={onSubmit} noValidate>
            <div className="ac-card ac-stack">
              <h3 className="ac-card-title">Icons</h3>
              <p className="ac-hint">Dubai: {contacts.dubai || 'not set'} · India: {contacts.india || 'not set'} · Email: {contacts.email || 'not set'}. An icon whose number or email is empty is hidden on the website.</p>
              <ul className="hd-links">
                {items.map((it, i) => (
                  <li key={i} className={errors[`icon_${i}`] || errors[`icon_${i}_message`] ? 'has-error' : ''}>
                    <div className="hd-link-main ft-fields">
                      <div>
                        <select className="ac-input ac-select" aria-label="Icon type" disabled={ro} value={it.type} onChange={(e) => patch(i, { type: e.target.value })}>
                          {Object.entries(types).map(([k, n]) => <option key={k} value={k}>{n}</option>)}
                        </select>
                      </div>
                      <div>
                        <input id={`fi-icon_${i}`} className="ac-input" aria-label="Name shown on hover" placeholder="Name shown on hover" maxLength={40} disabled={ro} value={it.label} onChange={(e) => patch(i, { label: e.target.value })} />
                        {errors[`icon_${i}`] && <p className="ac-error" role="alert">{errors[`icon_${i}`]}</p>}
                      </div>
                      {it.type === 'call' && (
                        <div>
                          <select className="ac-input ac-select" aria-label="Which number" disabled={ro} value={it.desk} onChange={(e) => patch(i, { desk: e.target.value })}>
                            {DESKS.map(([k, n]) => <option key={k} value={k}>{n}</option>)}
                          </select>
                        </div>
                      )}
                      {it.type === 'whatsapp' && (
                        <div>
                          <input id={`fi-icon_${i}_message`} className="ac-input" aria-label="WhatsApp starting message" placeholder={`Starting message (empty uses: ${contacts.default_message || 'none'})`} maxLength={300} disabled={ro} value={it.message} onChange={(e) => patch(i, { message: e.target.value })} />
                          {errors[`icon_${i}_message`] && <p className="ac-error" role="alert">{errors[`icon_${i}_message`]}</p>}
                        </div>
                      )}
                    </div>
                    <label className="ac-switch hd-vis">
                      <input type="checkbox" checked={it.visible} disabled={ro} onChange={(e) => patch(i, { visible: e.target.checked })} />
                      <span>Visible</span>
                    </label>
                    <div className="hd-move">
                      <button type="button" className="ac-iconbtn" aria-label="Move up" disabled={ro || i === 0} onClick={() => move(i, -1)}><ArrowUp size={18} /></button>
                      <button type="button" className="ac-iconbtn" aria-label="Move down" disabled={ro || i === items.length - 1} onClick={() => move(i, 1)}><ArrowDown size={18} /></button>
                      <button type="button" className="ac-iconbtn ac-iconbtn--danger" aria-label="Remove" disabled={!canDelete} onClick={() => remove(i)}><Trash2 size={18} /></button>
                    </div>
                  </li>
                ))}
                {items.length === 0 && <li className="ac-hint">No icons yet.</li>}
              </ul>
              {items.length < limit
                ? <button type="button" className="ft-add" disabled={!canAdd} onClick={add}><Plus size={18} aria-hidden="true" />Add icon</button>
                : <p className="ac-hint">You can add up to {limit} icons.</p>}
            </div>
            {canEdit ? (
              <div className="ac-savebar">
                <button type="submit" className="tb-btn ac-btn-auto" disabled={saving || !dirty}>{saving ? 'Saving…' : 'Save changes'}</button>
              </div>
            ) : <p className="ac-hint">You have view-only access to this page.</p>}
          </form>
        )}
      </LoadState>
    </section>
  );
}
