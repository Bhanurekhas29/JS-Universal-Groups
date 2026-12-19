import { useCallback, useEffect, useRef, useState } from 'react';
import { Plus, Search, Pencil, UserX, UserCheck } from 'lucide-react';
import { api } from '../../../services/api.js';
import { PageHeader, LoadState } from '../../components/ui/Field.jsx';
import ConfirmDialog from '../../components/ui/ConfirmDialog.jsx';
import { useToast } from '../../ToastContext.jsx';
import UserForm from './UserForm.jsx';
import Pagination, { usePageSize } from '../../components/ui/Pagination.jsx';

export default function Users() {
  const toast = useToast();
  const [q, setQ] = useState('');
  const [debouncedQ, setDebouncedQ] = useState('');
  const [status, setStatus] = useState('all');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = usePageSize();
  const [data, setData] = useState({ users: [], total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [form, setForm] = useState(null); // null | { id, isYou }
  const [confirm, setConfirm] = useState(null); // user to deactivate
  const [busy, setBusy] = useState(false);
  const seq = useRef(0);

  useEffect(() => {
    const t = setTimeout(() => { setDebouncedQ(q.trim()); setPage(1); }, 300);
    return () => clearTimeout(t);
  }, [q]);

  const load = useCallback(() => {
    const mine = ++seq.current;
    setLoading(true);
    setError('');
    api.users({ q: debouncedQ, status, page, per_page: pageSize })
      .then((d) => mine === seq.current && setData(d))
      .catch((e) => mine === seq.current && setError(e.message))
      .finally(() => mine === seq.current && setLoading(false));
  }, [debouncedQ, status, page, pageSize]);

  useEffect(() => { load(); }, [load]);

  async function toggle(user) {
    setBusy(true);
    try {
      const d = await api.toggleUser(user.id);
      toast.success(d.message);
      setConfirm(null);
      load();
    } catch (e) {
      toast.error(e.message);
      setConfirm(null);
    } finally {
      setBusy(false);
    }
  }

  const filtered = debouncedQ !== '' || status !== 'all';

  return (
    <section className="ac-page">
      <PageHeader
        title="Users"
        description="Add people who can log in to the admin panel and choose what each person can access."
        actions={<button type="button" className="tb-btn ac-btn-auto ac-add" onClick={() => setForm({ id: null })}><Plus size={18} /> Add user</button>}
      />

      <div className="ac-card">
        <div className="ac-toolbar">
          <div className="ac-searchbox">
            <Search size={18} aria-hidden="true" />
            <input type="search" className="ac-input" placeholder="Search name, username, email or mobile" aria-label="Search users" value={q} onChange={(e) => setQ(e.target.value)} />
          </div>
          <select className="ac-input ac-select-auto" aria-label="Filter by status" value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }}>
            <option value="all">All statuses</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </div>

        <LoadState loading={loading && data.users.length === 0} error={error} onRetry={load}>
          {data.users.length === 0 ? (
            <div className="ac-state">
              <p>{filtered ? 'No users match your search.' : 'No users yet.'}</p>
            </div>
          ) : (
            <div className={`ac-tablewrap${loading ? ' is-loading' : ''}`}>
              <table className="ac-table">
                <thead>
                  <tr><th>User</th><th>Email</th><th>Mobile</th><th>Access</th><th>Status</th><th className="ac-actions-h">Actions</th></tr>
                </thead>
                <tbody>
                  {data.users.map((u) => (
                    <tr key={u.id}>
                      <td data-label="User">
                        <strong>{u.full_name || u.username}</strong>
                        <span className="ac-sub">@{u.username}{u.is_you && ' · You'}</span>
                      </td>
                      <td data-label="Email" className="ac-break">{u.email}</td>
                      <td data-label="Mobile">{u.mobile || '–'}</td>
                      <td data-label="Access">
                        {u.role === 'Super Admin' ? 'Super Admin' : `Custom · ${u.page_count} ${u.page_count === 1 ? 'page' : 'pages'}`}
                      </td>
                      <td data-label="Status"><span className={`ac-pill ac-pill--${u.status}`}>{u.status === 'active' ? 'Active' : 'Inactive'}</span></td>
                      <td className="ac-actions">
                        <button type="button" className="ac-iconbtn" aria-label={`Edit ${u.username}`} title="Edit" onClick={() => setForm({ id: u.id, isYou: u.is_you })}><Pencil size={18} /></button>
                        {u.status === 'active' ? (
                          <button type="button" className="ac-iconbtn ac-iconbtn--danger" aria-label={`Deactivate ${u.username}`} title={u.is_you ? 'You cannot deactivate yourself' : 'Deactivate'} disabled={u.is_you} onClick={() => setConfirm(u)}><UserX size={18} /></button>
                        ) : (
                          <button type="button" className="ac-iconbtn ac-iconbtn--ok" aria-label={`Activate ${u.username}`} title="Activate" onClick={() => toggle(u)}><UserCheck size={18} /></button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </LoadState>

        <Pagination page={page} pageSize={pageSize} total={data.total} onPage={setPage} onPageSize={(n) => { setPageSize(n); setPage(1); }} />
      </div>

      {form && (
        <UserForm
          userId={form.id}
          isYou={!!form.isYou}
          onClose={() => setForm(null)}
          onSaved={() => { setForm(null); load(); }}
        />
      )}
      {confirm && (
        <ConfirmDialog
          title="Deactivate user?"
          message={`${confirm.full_name || confirm.username} will no longer be able to log in. You can activate them again at any time.`}
          confirmLabel="Deactivate"
          danger
          busy={busy}
          onConfirm={() => toggle(confirm)}
          onCancel={() => setConfirm(null)}
        />
      )}
    </section>
  );
}
