import { useCallback, useEffect, useState } from 'react';
import { ArrowUp, ArrowDown, Trash2, Plus } from 'lucide-react';
import { api } from '../../../services/api.js';
import { LoadState, Field, PageHeader } from '../../components/ui/Field.jsx';
import { useAuth } from '../../AuthContext.jsx';
import { canDo } from '../../permissions.js';
import { useToast } from '../../ToastContext.jsx';
import ImagePicker from '../home/ImagePicker.jsx';

// Admin > Pages > Charitable Trust Popup. One tab per part of the popup; each tab saves its own part.
const TABS = [{ key: 'banner', label: 'Banner' }, { key: 'about', label: 'About Our Trust' }, { key: 'initiatives', label: 'Key Initiatives' }, { key: 'donation', label: 'Donation Details' }, { key: 'contact', label: 'Contact Information' }];
const IMG_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
const imageProblem = (f) => (!IMG_TYPES.includes(f.type) ? 'Image must be a JPG, PNG, WEBP or GIF.' : f.size > 2 * 1024 * 1024 ? 'Image must be 2 MB or smaller.' : '');

function useSection(sectionKey) {
  const { admin } = useAuth();
  const toast = useToast();
  const ro = !canDo(admin, 'charitable_popup', 'edit');
  const [data, setData] = useState(null);
  const [maxCards, setMaxCards] = useState(12);
  const [snapshot, setSnapshot] = useState('');
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [saving, setSaving] = useState(false);

  const apply = (s) => { setData(s); setSnapshot(JSON.stringify(s)); setErrors({}); };
  const load = useCallback(() => {
    setLoading(true); setLoadError('');
    api.charityPopup().then((d) => { apply(d.sections[sectionKey]); setMaxCards(d.max_cards); }).catch((e) => setLoadError(e.message)).finally(() => setLoading(false));
  }, [sectionKey]);
  useEffect(load, [load]);

  const set = (k, v) => { setData((d) => ({ ...d, [k]: v })); setErrors((e) => ({ ...e, [k]: undefined })); };
  // files: { formFieldName: File }. Returns true when saved.
  const save = async (payload, files = {}, problems = {}) => {
    if (ro) return false;
    const e = { ...problems };
    if (!payload.heading.trim()) e.heading = 'Heading is required.';
    if (Object.keys(e).length) {
      setErrors(e);
      setTimeout(() => document.getElementById(`cp-${sectionKey}-${Object.keys(e)[0]}`)?.focus(), 0);
      toast.error('Please fix the highlighted fields.');
      return false;
    }
    const fd = new FormData();
    fd.append('data', JSON.stringify({ key: sectionKey, ...payload }));
    Object.entries(files).forEach(([k, f]) => { if (f) fd.append(k, f); });
    setSaving(true);
    try {
      const d = await api.saveCharityPopup(fd);
      apply(d.section); toast.success('Saved');
      return true;
    } catch (err) {
      if (err.errors) setErrors(err.errors);
      toast.error(err.message);
      return false;
    } finally { setSaving(false); }
  };

  // Props for one text input, textarea included.
  const bind = (k, max) => ({ id: `cp-${sectionKey}-${k}`, maxLength: max, disabled: ro, value: data?.[k] ?? '', onChange: (e) => set(k, e.target.value), className: 'ac-input' });
  return { sectionKey, ro, data, setData, maxCards, errors, setErrors, loading, loadError, load, saving, set, save, bind, dirty: !!data && JSON.stringify(data) !== snapshot };
}

function Text({ s, name, label, max, area = 0, required, hint }) {
  const props = s.bind(name, max);
  return (
    <Field id={props.id} label={label} required={required} optional={!required} hint={hint} error={s.errors[name]}>
      {area ? <textarea {...props} className="ac-input ac-textarea" rows={area} /> : <input {...props} />}
    </Field>
  );
}

const SaveBar = ({ s, dirty }) => (s.ro
  ? <p className="ac-hint">You have view-only access to this page.</p>
  : <div className="ac-savebar"><button type="submit" className="tb-btn ac-btn-auto" disabled={s.saving || !dirty}>{s.saving ? 'Saving…' : 'Save changes'}</button></div>);

const VisibleSwitch = ({ s }) => (
  <label className="ac-switch"><input type="checkbox" checked={s.data.visible} disabled={s.ro} onChange={(e) => s.set('visible', e.target.checked)} /><span>Show this part in the popup</span></label>
);

function Form({ s, onSubmit, children }) {
  return (
    <LoadState loading={s.loading} error={s.loadError} onRetry={s.load}>
      {s.data && <form onSubmit={(ev) => { ev.preventDefault(); onSubmit(); }} noValidate>{children()}</form>}
    </LoadState>
  );
}

// A single saved image with choose / replace / remove.
function useImage(s, errKey) {
  const [file, setFile] = useState(null);
  const [removed, setRemoved] = useState(false);
  const props = {
    file, removed, error: s.errors[errKey], ro: s.ro, canRemove: true,
    onPick: (f) => { const p = imageProblem(f); s.setErrors((e) => ({ ...e, [errKey]: p || undefined })); if (!p) { setFile(f); setRemoved(false); } },
    onRemove: () => { setFile(null); setRemoved(true); },
    onUndoRemove: () => setRemoved(false),
  };
  return { file, removed, dirty: !!file || removed, reset: () => { setFile(null); setRemoved(false); }, props };
}

function BannerTab() {
  const s = useSection('banner');
  const img = useImage(s, 'image');
  return (
    <Form s={s} onSubmit={async () => { if (await s.save({ ...s.data, remove_image: img.removed }, { image: img.file })) img.reset(); }}>
      {() => (
        <>
          <div className="ac-card ac-stack">
            <h3 className="ac-card-title">Banner</h3>
            <Text s={s} name="heading" label="Heading" max={150} required />
            <Text s={s} name="text" label="Text" max={400} area={4} />
            <Text s={s} name="button_label" label="Button text" max={40} hint="Scrolls down to Donation Details. Leave empty to hide the button." />
          </div>
          <div className="ac-card ac-stack">
            <h3 className="ac-card-title">Photo</h3>
            <p className="ac-hint">A wide photo, shown behind the heading. JPG, PNG, WEBP or GIF, up to 2 MB.</p>
            <ImagePicker label="Banner photo" savedPath={s.data.image || null} {...img.props} />
            <Text s={s} name="image_alt" label="Photo description (for screen readers)" max={150} />
          </div>
          <SaveBar s={s} dirty={s.dirty || img.dirty} />
        </>
      )}
    </Form>
  );
}

function AboutTab() {
  const s = useSection('about');
  return (
    <Form s={s} onSubmit={() => s.save(s.data)}>
      {() => (
        <>
          <div className="ac-card ac-stack">
            <h3 className="ac-card-title">About Our Trust</h3>
            <VisibleSwitch s={s} />
            <Text s={s} name="heading" label="Heading" max={150} required />
            <Text s={s} name="paragraph" label="Introduction" max={600} area={4} />
          </div>
          {[['vision', 'Vision'], ['mission', 'Mission']].map(([k, name]) => (
            <div className="ac-card ac-stack" key={k}>
              <h3 className="ac-card-title">{name}</h3>
              <p className="ac-hint">Leave both fields empty to hide this box.</p>
              <Text s={s} name={`${k}_title`} label="Title" max={60} />
              <Text s={s} name={`${k}_text`} label="Text" max={400} area={4} />
            </div>
          ))}
          <SaveBar s={s} dirty={s.dirty} />
        </>
      )}
    </Form>
  );
}

function InitiativesTab() {
  const s = useSection('initiatives');
  const [files, setFiles] = useState([]); // chosen photo per card, same order as the cards
  const cards = s.data?.cards || [];
  const change = (fnCards, fnFiles = (f) => f) => {
    s.setData((d) => ({ ...d, cards: fnCards(d.cards) }));
    setFiles((f) => fnFiles(Array.from({ length: cards.length }, (_, i) => f[i] || null)));
    s.setErrors({});
  };
  const patch = (i, p) => change((l) => l.map((c, n) => (n === i ? { ...c, ...p } : c)));
  const swap = (l, i, d) => { const n = [...l]; [n[i], n[i + d]] = [n[i + d], n[i]]; return n; };
  const submit = async () => {
    const problems = {};
    cards.forEach((c, i) => { if (!c.title.trim()) problems[`card_${i}_title`] = 'Title is required.'; });
    const upload = Object.fromEntries(files.map((f, i) => [`card_${i}`, f]));
    if (await s.save({ ...s.data, initial_count: Number(s.data.initial_count) }, upload, problems)) setFiles([]);
  };
  return (
    <Form s={s} onSubmit={submit}>
      {() => (
        <>
          <div className="ac-card ac-stack">
            <h3 className="ac-card-title">Key Initiatives</h3>
            <VisibleSwitch s={s} />
            <Text s={s} name="heading" label="Heading" max={150} required />
            <Text s={s} name="subheading" label="Line under the heading" max={200} />
          </div>
          <div className="ac-card ac-stack">
            <h3 className="ac-card-title">Cards</h3>
            <ul className="hd-links">
              {cards.map((c, i) => (
                <li key={i} className={`jo-card${s.errors[`card_${i}_title`] || s.errors[`card_${i}_image`] ? ' has-error' : ''}`}>
                  <ImagePicker label={`Photo for card ${i + 1}`} file={files[i] || null} savedPath={c.image || null} removed={false} error={s.errors[`card_${i}_image`]} ro={s.ro} canRemove
                    onPick={(f) => { const p = imageProblem(f); if (p) { s.setErrors((e) => ({ ...e, [`card_${i}_image`]: p })); return; } change((l) => [...l], (l) => l.map((x, n) => (n === i ? f : x))); }}
                    onRemove={() => change((l) => l.map((x, n) => (n === i ? { ...x, image: '' } : x)), (l) => l.map((x, n) => (n === i ? null : x)))}
                    onUndoRemove={() => {}} />
                  <div className="hd-link-main fq-fields">
                    <input id={`cp-initiatives-card_${i}_title`} className="ac-input" aria-label="Title" placeholder="Title, e.g. Education Support" maxLength={80} disabled={s.ro} value={c.title} onChange={(e) => patch(i, { title: e.target.value })} />
                    {s.errors[`card_${i}_title`] && <p className="ac-error" role="alert">{s.errors[`card_${i}_title`]}</p>}
                    <textarea className="ac-input ac-textarea" rows={3} aria-label="Description" placeholder="Short description" maxLength={250} disabled={s.ro} value={c.description} onChange={(e) => patch(i, { description: e.target.value })} />
                    <input className="ac-input" aria-label="Photo description" placeholder="Photo description (for screen readers)" maxLength={150} disabled={s.ro} value={c.image_alt} onChange={(e) => patch(i, { image_alt: e.target.value })} />
                  </div>
                  <label className="ac-switch hd-vis"><input type="checkbox" checked={c.visible} disabled={s.ro} onChange={(e) => patch(i, { visible: e.target.checked })} /><span>Visible</span></label>
                  <div className="hd-move">
                    <button type="button" className="ac-iconbtn" aria-label="Move up" disabled={s.ro || i === 0} onClick={() => change((l) => swap(l, i, -1), (l) => swap(l, i, -1))}><ArrowUp size={18} /></button>
                    <button type="button" className="ac-iconbtn" aria-label="Move down" disabled={s.ro || i === cards.length - 1} onClick={() => change((l) => swap(l, i, 1), (l) => swap(l, i, 1))}><ArrowDown size={18} /></button>
                    <button type="button" className="ac-iconbtn ac-iconbtn--danger" aria-label="Remove" disabled={s.ro} onClick={() => change((l) => l.filter((_, n) => n !== i), (l) => l.filter((_, n) => n !== i))}><Trash2 size={18} /></button>
                  </div>
                </li>
              ))}
              {cards.length === 0 && <li className="ac-hint">No cards. This part is hidden in the popup.</li>}
            </ul>
            {cards.length < s.maxCards
              ? <button type="button" className="ft-add" disabled={s.ro} onClick={() => change((l) => [...l, { title: '', description: '', image: '', image_alt: '', visible: true }], (l) => [...l, null])}><Plus size={18} aria-hidden="true" />Add card</button>
              : <p className="ac-hint">You can add up to {s.maxCards} cards.</p>}
          </div>
          <div className="ac-card ac-stack">
            <h3 className="ac-card-title">Show more / Show less</h3>
            <div className="ac-grid">
              <Text s={s} name="initial_count" label="Cards shown first" max={2} required />
              <Text s={s} name="more_label" label="Button text: show more" max={40} required />
              <Text s={s} name="less_label" label="Button text: show less" max={40} required />
            </div>
          </div>
          <SaveBar s={s} dirty={s.dirty || files.some(Boolean)} />
        </>
      )}
    </Form>
  );
}

function DonationTab() {
  const s = useSection('donation');
  const qr = useImage(s, 'qr_image');
  return (
    <Form s={s} onSubmit={async () => { if (await s.save({ ...s.data, remove_qr: qr.removed }, { qr_image: qr.file })) qr.reset(); }}>
      {() => (
        <>
          <div className="ac-card ac-stack">
            <h3 className="ac-card-title">Donation Details</h3>
            <p className="ac-hint">Check every digit: visitors send money using these details. This part stays hidden until an account number, UPI ID or QR code is added.</p>
            <VisibleSwitch s={s} />
            <Text s={s} name="heading" label="Heading" max={150} required />
            <Text s={s} name="paragraph" label="Text" max={400} area={3} />
          </div>
          <div className="ac-card ac-stack">
            <h3 className="ac-card-title">Bank account</h3>
            <div className="ac-grid">
              <Text s={s} name="account_holder" label="Account holder name" max={100} />
              <Text s={s} name="bank_name" label="Bank name" max={100} />
              <Text s={s} name="account_number" label="Account number" max={40} />
              <Text s={s} name="ifsc" label="IFSC code" max={11} />
              <Text s={s} name="upi_id" label="UPI ID" max={100} />
            </div>
          </div>
          <div className="ac-card ac-stack">
            <h3 className="ac-card-title">QR code</h3>
            <p className="ac-hint">Upload the QR code from the trust&apos;s bank or UPI app. Scan it once after saving to confirm it pays the right account.</p>
            <ImagePicker label="QR code image" savedPath={s.data.qr_image || null} {...qr.props} />
            <Text s={s} name="qr_title" label="Title under the code" max={80} />
            <Text s={s} name="qr_text" label="Line under the title" max={150} />
          </div>
          <SaveBar s={s} dirty={s.dirty || qr.dirty} />
        </>
      )}
    </Form>
  );
}

function ContactTab() {
  const s = useSection('contact');
  return (
    <Form s={s} onSubmit={() => s.save(s.data)}>
      {() => (
        <>
          <div className="ac-card ac-stack">
            <h3 className="ac-card-title">Contact Information</h3>
            <p className="ac-hint">Empty fields are not shown.</p>
            <VisibleSwitch s={s} />
            <Text s={s} name="heading" label="Heading" max={150} required />
            <Text s={s} name="phone" label="Phone number" max={30} />
            <Text s={s} name="email" label="Email address" max={150} />
            <Text s={s} name="address" label="Address" max={300} area={3} />
          </div>
          <SaveBar s={s} dirty={s.dirty} />
        </>
      )}
    </Form>
  );
}

const PANELS = { banner: BannerTab, about: AboutTab, initiatives: InitiativesTab, donation: DonationTab, contact: ContactTab };

export default function CharityPopupSettings() {
  const [tab, setTab] = useState('banner');
  const [seen, setSeen] = useState(['banner']); // keep visited tabs mounted so unsaved typing is not lost
  const open = (k) => { setTab(k); setSeen((l) => (l.includes(k) ? l : [...l, k])); };
  return (
    <section className="ac-page">
      <PageHeader title="Charitable Trust Popup" description="The popup opened by the Charitable Trust buttons on the website." />
      <div className="ac-seo">
        <div className="ac-tabs" role="tablist" aria-orientation="vertical" aria-label="Popup parts">
          {TABS.map((t) => (
            <button key={t.key} type="button" role="tab" id={`cp-tab-${t.key}`} aria-selected={tab === t.key} aria-controls={`cp-panel-${t.key}`} className={`ac-tab${tab === t.key ? ' is-active' : ''}`} onClick={() => open(t.key)}>{t.label}</button>
          ))}
        </div>
        {TABS.map((t) => {
          const Panel = PANELS[t.key];
          return (
            <div key={t.key} id={`cp-panel-${t.key}`} role="tabpanel" aria-labelledby={`cp-tab-${t.key}`} hidden={tab !== t.key} className="hm-panel">
              {seen.includes(t.key) && <Panel />}
            </div>
          );
        })}
      </div>
    </section>
  );
}
