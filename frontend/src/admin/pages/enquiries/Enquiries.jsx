import { useCallback, useEffect, useRef, useState } from 'react';
import { useMatch, useNavigate } from 'react-router-dom';
import { Download, Search, Inbox } from 'lucide-react';
import { api } from '../../../services/api.js';
import { PageHeader, LoadState } from '../../components/ui/Field.jsx';
import { useAuth } from '../../AuthContext.jsx';
import { canDo } from '../../permissions.js';
import { useToast } from '../../ToastContext.jsx';
import EnquiryDetail, { STATUS_LABEL } from './EnquiryDetail.jsx';
import Pagination, { usePageSize } from '../../components/ui/Pagination.jsx';

const EMPTY = { q: '', status: 'all', source: 'all', from: '', to: '' };
const SOURCE_LABEL = { contact: 'Contact page', real_estate: 'Real Estate page' };

export default function Enquiries() {
  const { admin } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const match = useMatch('/admin/enquiries/:id');
  const openId = match && /^\d+$/.test(match.params.id) ? Number(match.params.id) : null;

  const [filters, setFilters] = useState(EMPTY);
  const [debouncedQ, setDebouncedQ] = useState('');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = usePageSize();
  const [data, setData] = useState({ items: [], total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [exporting, setExporting] = useState(false);
  const seq = useRef(0);

  const canEdit = canDo(admin, 'enquiries', 'edit');
  const canDelete = canDo(admin, 'enquiries', 'delete');
  const filtered = filters.q !== '' || filters.status !== 'all' || filters.source !== 'all' || filters.from !== '' || filters.to !== '';

  useEffect(() => {
    const t = setTimeout(() => { setDebouncedQ(filters.q.trim()); setPage(1); }, 300);
    return () => clearTimeout(t);
  }, [filters.q]);

  const query = useCallback(
    () => ({ q: debouncedQ, status: filters.status, source: filters.source, from: filters.from, to: filters.to }),
    [debouncedQ, filters.status, filters.source, filters.from, filters.to],
  );

  const load = useCallback(() => {
    const mine = ++seq.current;
    setLoading(true);
    setError('');
    api.enquiries({ ...query(), page, per_page: pageSize })
      .then((d) => mine === seq.current && setData(d))
      .catch((e) => mine === seq.current && setError(e.message))
      .finally(() => mine === seq.current && setLoading(false));
  }, [query, page, pageSize]);
  useEffect(() => { load(); }, [load]);

  const setFilter = (k) => (e) => { setFilters((f) => ({ ...f, [k]: e.target.value })); setPage(1); };
  const clear = () => { setFilters(EMPTY); setDebouncedQ(''); setPage(1); };

  // Keep the list row in step with changes made in the detail view
  const onChanged = (enq) => setData((d) => ({ ...d, items: d.items.map((i) => (i.id === enq.id ? enq : i)) }));
  const closeDetail = () => { navigate('/admin/enquiries'); load(); };

  async function exportExcel() {
    setExporting(true);
    try {
      const { blob, filename } = await api.exportEnquiries(query());
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      toast.success('Excel file downloaded');
    } catch (e) {
      toast.error(e.message);
    } finally {
      setExporting(false);
    }
  }

  const openRow = (id) => navigate(`/admin/enquiries/${id}`);

  return (
    <section className="ac-page">
      <PageHeader
        title="Enquiries"
        description="Messages sent from the website contact form."
        actions={(
          <button type="button" className="tb-btn ac-btn-auto ac-add enq-export" onClick={exportExcel} disabled={exporting} aria-label="Export to Excel">
            <Download size={18} /> <span>{exporting ? 'Preparing…' : 'Export to Excel'}</span>
          </button>
        )}
      />

      <div className="ac-card enq-filters">
        <div className="enq-f enq-f--search">
          <label htmlFor="enq-q">Search</label>
          <div className="ac-searchbox">
            <Search size={18} aria-hidden="true" />
            <input id="enq-q" type="search" className="ac-input" placeholder="Name, email, phone or division" value={filters.q} onChange={(e) => setFilters((f) => ({ ...f, q: e.target.value }))} />
          </div>
        </div>
        <div className="enq-f">
          <label htmlFor="enq-status">Status</label>
          <select id="enq-status" className="ac-input" value={filters.status} onChange={setFilter('status')}>
            <option value="all">All</option>
            <option value="unread">Unread</option>
            <option value="read">Read</option>
            <option value="archived">Archived</option>
          </select>
        </div>
        <div className="enq-f">
          <label htmlFor="enq-source">Form</label>
          <select id="enq-source" className="ac-input" value={filters.source} onChange={setFilter('source')}>
            <option value="all">All forms</option>
            <option value="contact">Contact page</option>
            <option value="real_estate">Real Estate page</option>
          </select>
        </div>
        <div className="enq-f">
          <label htmlFor="enq-from">From date</label>
          <input id="enq-from" type="date" className="ac-input" max={filters.to || undefined} value={filters.from} onChange={setFilter('from')} />
        </div>
        <div className="enq-f">
          <label htmlFor="enq-to">To date</label>
          <input id="enq-to" type="date" className="ac-input" min={filters.from || undefined} value={filters.to} onChange={setFilter('to')} />
        </div>
        <button type="button" className="tb-btn tb-btn--ghost ac-btn-auto enq-clear" onClick={clear} disabled={!filtered}>Clear</button>
      </div>

      <div className="ac-card">
        <LoadState loading={loading && data.items.length === 0} error={error} onRetry={load}>
          {data.items.length === 0 ? (
            <div className="ac-state enq-empty">
              <Inbox size={44} aria-hidden="true" />
              {filtered ? (
                <>
                  <p>No enquiries match your filters.</p>
                  <button type="button" className="enq-link" onClick={clear}>Clear filters</button>
                </>
              ) : (
                <p>No enquiries yet.</p>
              )}
            </div>
          ) : (
            <div className={`ac-tablewrap${loading ? ' is-loading' : ''}`}>
              <table className="enq-table">
                <thead>
                  <tr><th>Name</th><th>Email</th><th>Phone</th><th>Form</th><th>Date</th><th>Status</th></tr>
                </thead>
                <tbody>
                  {data.items.map((e) => (
                    <tr key={e.id} className={e.status === 'unread' ? 'is-unread' : ''} onClick={() => openRow(e.id)}>
                      <td data-label="Name">
                        <button type="button" className="enq-open" onClick={(ev) => { ev.stopPropagation(); openRow(e.id); }}>
                          {e.status === 'unread' && <span className="enq-dot" aria-hidden="true" />}
                          {e.name}
                        </button>
                      </td>
                      <td data-label="Email" className="ac-break">{e.email}</td>
                      <td data-label="Phone">{e.phone}</td>
                      <td data-label="Form"><span className={`ac-pill enq-src enq-src--${e.source}`}>{SOURCE_LABEL[e.source] || SOURCE_LABEL.contact}</span></td>
                      <td data-label="Date">{e.created_at}</td>
                      <td data-label="Status"><span className={`ac-pill enq-pill enq-pill--${e.status}`}>{STATUS_LABEL[e.status]}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </LoadState>

        <Pagination page={page} pageSize={pageSize} total={data.total} onPage={setPage} onPageSize={(n) => { setPageSize(n); setPage(1); }} />
      </div>

      {openId && (
        <EnquiryDetail id={openId} canEdit={canEdit} canDelete={canDelete} onClose={closeDetail} onChanged={onChanged} />
      )}
    </section>
  );
}
