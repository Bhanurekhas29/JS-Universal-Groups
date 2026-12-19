import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BellRing, CalendarDays, Building2, Mail, Inbox, House, Palette, ExternalLink, CheckCircle2, CircleAlert } from 'lucide-react';
import { api } from '../../services/api.js';
import { useAuth } from '../AuthContext.jsx';
import { canViewKey } from '../permissions.js';
import { brand } from '../../config/brand.js';
import './dashboard.css';

const BAR_COLORS = ['#378ADD', '#128C7E', '#C99A2E', '#7F77DD', '#D85A30', '#E24B4A', '#1A2B4C'];
const DIV_COLORS = ['#378ADD', '#128C7E', '#C99A2E', '#7F77DD', '#878787'];
const AV_COLORS = ['#378ADD', '#128C7E', '#7F77DD', '#D85A30', '#C99A2E'];

// Counts up to the value (instantly when the visitor prefers reduced motion)
function Num({ value }) {
  const [n, setN] = useState(0);
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !value) { setN(value); return undefined; }
    let raf; const t0 = performance.now();
    const tick = (t) => { const p = Math.min(1, (t - t0) / 800); setN(Math.round(value * (1 - (1 - p) ** 3))); if (p < 1) raf = requestAnimationFrame(tick); };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value]);
  return <>{n}</>;
}

function ago(iso) {
  const m = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 60000));
  if (m < 1) return 'Just now';
  if (m < 60) return `${m} min ago`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h} h ago`;
  const d = Math.round(h / 24);
  return d === 1 ? 'Yesterday' : `${d} days ago`;
}
const initials = (name) => name.trim().split(/\s+/).slice(0, 2).map((w) => w[0]?.toUpperCase() || '').join('');

export default function Dashboard() {
  const { admin } = useAuth();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let live = true;
    api.dashboard().then((d) => live && setData(d)).catch((e) => live && setError(e.message));
    return () => { live = false; };
  }, []);

  const first = (admin?.full_name || data?.name || 'Administrator');
  const e = data?.enquiries;
  const s = data?.setup;
  const delta = e ? e.week - e.last_week : 0;
  const maxDay = e ? Math.max(1, ...e.days.map((d) => d.count)) : 1;
  const maxDiv = e ? Math.max(1, ...e.divisions.map((d) => d.count)) : 1;
  const actions = [
    { key: 'enquiries', label: 'Enquiries', icon: Inbox, to: '/admin/enquiries', color: '#E24B4A' },
    { key: 'home', label: 'Edit Home', icon: House, to: '/admin/pages/home', color: '#378ADD' },
    { key: 'brand', label: 'Brand', icon: Palette, to: '/admin/access-control/brand', color: '#7F77DD' },
  ].filter((a) => canViewKey(admin, a.key));

  return (
    <section className="dash-body dsh">
      <div className="dsh-banner">
        <div>
          <h2>Welcome back, {first}</h2>
          <p>Here is what is happening on your website today</p>
        </div>
        <a className="dsh-live" href={brand.websiteUrl} target="_blank" rel="noopener noreferrer"><span aria-hidden="true" /> Website live</a>
      </div>

      {error && <p className="dsh-error" role="alert">{error}</p>}
      {!data && !error && <div className="ac-state" role="status"><span className="ac-spin" aria-hidden="true" /> Loading…</div>}

      {e && (
        <>
          <div className="dsh-cards">
            <Link to="/admin/enquiries" className="dsh-card" style={{ '--c': '#E24B4A', '--i': 0 }}>
              <BellRing aria-hidden="true" /><small>New enquiries</small><b><Num value={e.unread} /></b><i>unread</i>
            </Link>
            <div className="dsh-card" style={{ '--c': '#1A2B4C', '--i': 1 }}>
              <CalendarDays aria-hidden="true" /><small>Last 7 days</small><b><Num value={e.week} /></b>
              <i>{delta === 0 ? 'Same as the week before' : `${delta > 0 ? '+' : ''}${delta} from the week before`}</i>
            </div>
            <div className="dsh-card" style={{ '--c': '#128C7E', '--i': 2 }}>
              <Building2 aria-hidden="true" /><small>Real Estate</small><b><Num value={e.real_estate} /></b><i>of {e.total} total</i>
            </div>
            <div className="dsh-card" style={{ '--c': '#C99A2E', '--i': 3 }}>
              <Mail aria-hidden="true" /><small>Contact page</small><b><Num value={e.contact} /></b><i>of {e.total} total</i>
            </div>
          </div>

          <div className="dsh-row">
            <div className="dsh-box">
              <h3>Enquiries, last 7 days</h3>
              <div className="dsh-bars" role="img" aria-label={`Enquiries per day: ${e.days.map((d) => `${d.label} ${d.count}`).join(', ')}`}>
                {e.days.map((d, i) => (
                  <div key={i}>
                    <em>{d.count}</em>
                    <span style={{ height: `${Math.max(d.count ? 8 : 3, (d.count / maxDay) * 100)}%`, background: BAR_COLORS[i % BAR_COLORS.length], '--i': i }} />
                    <small>{d.label}</small>
                  </div>
                ))}
              </div>
            </div>
            <div className="dsh-box">
              <h3>By division</h3>
              {e.divisions.length === 0 && <p className="dsh-empty">No enquiries yet.</p>}
              {e.divisions.map((d, i) => (
                <div className="dsh-div" key={d.label}>
                  <p><span>{d.label}</span><b>{d.count}</b></p>
                  <u><s style={{ width: `${(d.count / maxDiv) * 100}%`, background: DIV_COLORS[i % DIV_COLORS.length], '--i': i }} /></u>
                </div>
              ))}
            </div>
          </div>
        </>
      )}

      <div className="dsh-row">
        {e && (
          <div className="dsh-box">
            <h3>Recent enquiries <Link to="/admin/enquiries">View all</Link></h3>
            {e.recent.length === 0 && <p className="dsh-empty">New enquiries will show here.</p>}
            {e.recent.map((r, i) => (
              <Link to="/admin/enquiries" className="dsh-rec" key={r.id} style={{ '--i': i }}>
                <span className="dsh-av" style={{ background: AV_COLORS[i % AV_COLORS.length] }}>{initials(r.name)}</span>
                <div><p>{r.name}</p><small>{r.source === 'real_estate' ? 'Real Estate' : 'Contact page'}{r.division ? ` · ${r.division}` : ''} · {ago(r.created_at)}</small></div>
                <span className={`dsh-tag ${r.status === 'unread' ? 'is-new' : ''}`}>{r.status === 'unread' ? 'New' : 'Read'}</span>
              </Link>
            ))}
          </div>
        )}
        <div className="dsh-side">
          <div className="dsh-box">
            <h3>Quick actions</h3>
            <div className="dsh-quick">
              {actions.map((a) => <Link key={a.key} to={a.to} style={{ background: a.color }}><a.icon size={18} aria-hidden="true" />{a.label}</Link>)}
              <a href={brand.websiteUrl} target="_blank" rel="noopener noreferrer" style={{ background: '#128C7E' }}><ExternalLink size={18} aria-hidden="true" />View site</a>
            </div>
          </div>
          {s && (
            <div className="dsh-box">
              <h3>Setup checklist</h3>
              <ul className="dsh-check">
                <li><span>Team email</span>{s.email_on ? <b className="ok"><CheckCircle2 size={14} /> On</b> : <Link className="todo" to="/admin/access-control/email"><CircleAlert size={14} /> Not set</Link>}</li>
                <li><span>Social links</span>{s.social > 0 ? <b className="ok"><CheckCircle2 size={14} /> {s.social} of {s.social_max}</b> : <Link className="todo" to="/admin/pages/footer"><CircleAlert size={14} /> 0 of {s.social_max}</Link>}</li>
                <li><span>Admin email</span>{s.admin_email_placeholder ? <Link className="todo" to="/admin/access-control/users"><CircleAlert size={14} /> Placeholder</Link> : <b className="ok"><CheckCircle2 size={14} /> Set</b>}</li>
                <li><span>Users</span><b className="ok"><CheckCircle2 size={14} /> {s.users} active</b></li>
              </ul>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
