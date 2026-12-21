import { useCallback, useEffect, useState } from 'react';
import { ArrowUp, ArrowDown, Trash2, Plus } from 'lucide-react';
import { api } from '../../../services/api.js';
import { PageHeader, LoadState, Field } from '../../components/ui/Field.jsx';
import { useAuth } from '../../AuthContext.jsx';
import { canDo } from '../../permissions.js';
import { useToast } from '../../ToastContext.jsx';
import { usePaging } from '../../components/ui/Pagination.jsx';

// Admin > Pages > FAQs: the question and answer section of each website page.
export default function Faqs() {
  const { admin } = useAuth();
  const toast = useToast();
  const canEdit = canDo(admin, 'faqs', 'edit');
  const canAdd = canDo(admin, 'faqs', 'add');
  const canDelete = canDo(admin, 'faqs', 'delete');
  const ro = !canEdit;
  const [pages, setPages] = useState([]);
  const [settings, setSettings] = useState(null);
  const [items, setItems] = useState(null);
  const [limit, setLimit] = useState(30);
  const [answerMax, setAnswerMax] = useState(2000);
  const [snapshot, setSnapshot] = useState('');
  const [tab, setTab] = useState('home');
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [saving, setSaving] = useState(false);
  const paging = usePaging();

  const apply = (d) => { setSettings(d.settings); setItems(d.items); setSnapshot(JSON.stringify([d.settings, d.items])); setErrors({}); };
  const load = useCallback(() => {
    setLoading(true);
    setLoadError('');
    api.faqs()
      .then((d) => { apply(d); setPages(d.pages); setLimit(d.limit); setAnswerMax(d.answer_max); })
      .catch((e) => setLoadError(e.message))
      .finally(() => setLoading(false));
  }, []);
  useEffect(load, [load]);

  const dirty = items && JSON.stringify([settings, items]) !== snapshot;
  const list = items ? items[tab] : [];
  const cfg = settings ? settings[tab] : {};
  const clearErr = () => setErrors({}); // errors are keyed by position, so any change clears them
  const setCfg = (k, v) => { setSettings((s) => ({ ...s, [tab]: { ...s[tab], [k]: v } })); setErrors((e) => ({ ...e, [`${tab}_${k}`]: undefined })); };
  const patch = (i, p) => { setItems((it) => ({ ...it, [tab]: it[tab].map((x, n) => (n === i ? { ...x, ...p } : x)) })); setErrors((e) => ({ ...e, [`${tab}_q${i}`]: undefined, [`${tab}_a${i}`]: undefined })); };
  const move = (i, d) => { setItems((it) => { const l = [...it[tab]]; const j = i + d; if (j < 0 || j >= l.length) return it; [l[i], l[j]] = [l[j], l[i]]; return { ...it, [tab]: l }; }); clearErr(); };
  const remove = (i) => { setItems((it) => ({ ...it, [tab]: it[tab].filter((_, n) => n !== i) })); clearErr(); };
  const add = () => {
    paging.gotoLast(tab, list.length + 1);
    setItems((it) => ({ ...it, [tab]: [...it[tab], { question: '', answer: '', visible: true }] }));
    clearErr();
    setTimeout(() => document.getElementById(`fq-${tab}_q${list.length}`)?.focus(), 0);
  };

  const tabOfKey = (k) => pages.find((p) => k.startsWith(`${p.key}_`))?.key;
  const tabHasError = (key) => Object.keys(errors).some((k) => errors[k] && k.startsWith(`${key}_`));
  const countOf = (key) => items[key].length;

  async function onSubmit(ev) {
    ev.preventDefault();
    if (!canEdit) return;
    const e = {};
    pages.forEach(({ key }) => {
      if (!settings[key].heading.trim()) e[`${key}_heading`] = 'Heading is required.';
      items[key].forEach((it, i) => {
        if (!it.question.trim()) e[`${key}_q${i}`] = 'Question is required.';
        if (!it.answer.trim()) e[`${key}_a${i}`] = 'Answer is required.';
        else if (it.answer.length > answerMax) e[`${key}_a${i}`] = `Must be ${answerMax} characters or fewer.`;
      });
    });
    setErrors(e);
    const first = Object.keys(e)[0];
    if (first) {
      const t = tabOfKey(first);
      setTab(t);
      const m = first.match(/_[qa](\d+)$/);
      if (m) paging.gotoIndex(t, Number(m[1]));
      setTimeout(() => document.getElementById(`fq-${first}`)?.focus(), 0);
      toast.error('Please fix the highlighted fields.');
      return;
    }
    setSaving(true);
    try {
      const d = await api.saveFaqs({ settings, items });
      apply(d);
      toast.success('FAQs saved');
    } catch (err) {
      if (err.errors) setErrors(err.errors);
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  }

  const [from, to] = items ? paging.slice(tab, list.length) : [0, 0];
  return (
    <section className="ac-page">
      <PageHeader title="FAQs" description="The frequently asked questions shown near the bottom of each website page. Search engines can read them too." />
      <LoadState loading={loading} error={loadError} onRetry={load}>
        {settings && items && (
          <div className="ac-seo">
            <div className="ac-tabs" role="tablist" aria-orientation="vertical" aria-label="FAQ pages">
              {pages.map((p) => (
                <button key={p.key} type="button" role="tab" aria-selected={tab === p.key} className={`ac-tab${tab === p.key ? ' is-active' : ''}`} onClick={() => setTab(p.key)}>
                  {p.label}
                  <span className="ac-hint"> ({countOf(p.key)})</span>
                  {tabHasError(p.key) && <span className="ac-dot ac-dot--error" aria-label="Has errors" />}
                </button>
              ))}
            </div>
            <form onSubmit={onSubmit} noValidate>
              <div className="ac-card ac-stack" role="tabpanel">
                <h3 className="ac-card-title">{pages.find((p) => p.key === tab)?.label} FAQs</h3>
                <label className="ac-switch">
                  <input type="checkbox" checked={cfg.visible} disabled={ro} onChange={(e) => setCfg('visible', e.target.checked)} />
                  <span>Show this section on the website</span>
                </label>
                <Field id={`fq-${tab}_heading`} label="Section heading" error={errors[`${tab}_heading`]}>
                  <input id={`fq-${tab}_heading`} className="ac-input" maxLength={150} disabled={ro} value={cfg.heading} onChange={(e) => setCfg('heading', e.target.value)} />
                </Field>
                <div className="ft-fields">
                  <Field id={`fq-${tab}_more`} label="Show more button">
                    <input id={`fq-${tab}_more`} className="ac-input" maxLength={40} disabled={ro} value={cfg.more_label} onChange={(e) => setCfg('more_label', e.target.value)} />
                  </Field>
                  <Field id={`fq-${tab}_less`} label="Show less button">
                    <input id={`fq-${tab}_less`} className="ac-input" maxLength={40} disabled={ro} value={cfg.less_label} onChange={(e) => setCfg('less_label', e.target.value)} />
                  </Field>
                </div>
                <p className="ac-hint">The first {cfg.initial_count} questions show at once; the rest open with the Show more button. Hidden questions are not shown.</p>

                <h4 className="ft-sub">Questions</h4>
                <ul className="hd-links fq-list">
                  {list.slice(from, to).map((it, k) => { const i = from + k; return (
                    <li key={i} className={errors[`${tab}_q${i}`] || errors[`${tab}_a${i}`] ? 'has-error' : ''}>
                      <div className="hd-link-main fq-fields">
                        <Field id={`fq-${tab}_q${i}`} label={`Question ${i + 1}`} error={errors[`${tab}_q${i}`]}>
                          <input id={`fq-${tab}_q${i}`} className="ac-input" maxLength={300} disabled={ro} value={it.question} onChange={(e) => patch(i, { question: e.target.value })} />
                        </Field>
                        <Field id={`fq-${tab}_a${i}`} label="Answer" error={errors[`${tab}_a${i}`]}>
                          <textarea id={`fq-${tab}_a${i}`} className="ac-input ac-textarea" rows={4} disabled={ro} value={it.answer} onChange={(e) => patch(i, { answer: e.target.value })} />
                        </Field>
                      </div>
                      <label className="ac-switch hd-vis">
                        <input type="checkbox" checked={it.visible} disabled={ro} onChange={(e) => patch(i, { visible: e.target.checked })} />
                        <span>Visible</span>
                      </label>
                      <div className="hd-move">
                        <button type="button" className="ac-iconbtn" aria-label="Move up" disabled={ro || i === 0} onClick={() => move(i, -1)}><ArrowUp size={18} /></button>
                        <button type="button" className="ac-iconbtn" aria-label="Move down" disabled={ro || i === list.length - 1} onClick={() => move(i, 1)}><ArrowDown size={18} /></button>
                        <button type="button" className="ac-iconbtn ac-iconbtn--danger" aria-label="Remove" disabled={!canDelete} onClick={() => remove(i)}><Trash2 size={18} /></button>
                      </div>
                    </li>
                  ); })}
                  {list.length === 0 && <li className="ac-hint">No questions yet. This section stays hidden on the website until you add some.</li>}
                </ul>
                {paging.bar(tab, list.length)}
                {list.length < limit
                  ? <button type="button" className="ft-add" disabled={!canAdd} onClick={add}><Plus size={18} aria-hidden="true" />Add question</button>
                  : <p className="ac-hint">You can add up to {limit} questions per page.</p>}
                <div className="lgl-help" role="note"><p className="lgl-help-title">Tip</p><p style={{ margin: 0 }}>Leave a blank line inside an answer to start a new paragraph.</p></div>
              </div>
              {canEdit ? (
                <div className="ac-savebar">
                  <button type="submit" className="tb-btn ac-btn-auto" disabled={saving || !dirty}>{saving ? 'Saving…' : 'Save changes'}</button>
                </div>
              ) : <p className="ac-hint">You have view-only access to this page.</p>}
            </form>
          </div>
        )}
      </LoadState>
    </section>
  );
}
