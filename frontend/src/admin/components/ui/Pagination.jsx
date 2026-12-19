import { useState } from 'react';

// Rows per page: 10 to 15 (choice is remembered on this device)
export const PAGE_SIZES = [10, 15];
const KEY = 'jsg_rows_per_page';

export function usePageSize() {
  const [size, setSize] = useState(() => {
    const saved = Number(localStorage.getItem(KEY));
    return PAGE_SIZES.includes(saved) ? saved : PAGE_SIZES[0];
  });
  const change = (n) => {
    setSize(n);
    localStorage.setItem(KEY, String(n));
  };
  return [size, change];
}

// For editable lists kept in one array: which slice to show, and the bar to move between pages.
// Only appears once a list is longer than the smallest page size, so short lists look unchanged.
export function usePaging() {
  const [size, setSize] = usePageSize();
  const [pageOf, setPageOf] = useState({});
  const pageFor = (key, total) => Math.min(pageOf[key] || 1, Math.max(1, Math.ceil(total / size)));
  return {
    slice: (key, total) => { const p = pageFor(key, total); return [(p - 1) * size, p * size]; },
    goto: (key, page) => setPageOf((o) => ({ ...o, [key]: page })),
    gotoIndex: (key, i) => setPageOf((o) => ({ ...o, [key]: Math.floor(i / size) + 1 })),
    gotoLast: (key, newTotal) => setPageOf((o) => ({ ...o, [key]: Math.max(1, Math.ceil(newTotal / size)) })),
    bar: (key, total) => (total > PAGE_SIZES[0] ? (
      <Pagination page={pageFor(key, total)} pageSize={size} total={total}
        onPage={(n) => setPageOf((o) => ({ ...o, [key]: n }))}
        onPageSize={(n) => { setSize(n); setPageOf({}); }} />
    ) : null),
  };
}

// "Showing 1 to 10 of 24", rows-per-page choice and Previous / Next. Shared by every list.
export default function Pagination({ page, pageSize, total, onPage, onPageSize }) {
  if (total === 0) return null;
  const pages = Math.max(1, Math.ceil(total / pageSize));
  const from = (page - 1) * pageSize + 1;
  const to = Math.min(page * pageSize, total);

  return (
    <div className="pg-bar">
      <span className="pg-info">Showing {from} to {to} of {total}</span>
      <div className="pg-controls">
        {total > PAGE_SIZES[0] && (
          <label className="pg-size">
            Rows
            <select className="ac-input" value={pageSize} onChange={(e) => onPageSize(Number(e.target.value))} aria-label="Rows per page">
              {PAGE_SIZES.map((n) => <option key={n} value={n}>{n}</option>)}
            </select>
          </label>
        )}
        {total > pageSize && (
          <nav className="pg-nav" aria-label="Pagination">
            <button type="button" className="tb-btn tb-btn--ghost ac-btn-auto" disabled={page <= 1} onClick={() => onPage(page - 1)}>Previous</button>
            <span>Page {page} of {pages}</span>
            <button type="button" className="tb-btn tb-btn--ghost ac-btn-auto" disabled={page >= pages} onClick={() => onPage(page + 1)}>Next</button>
          </nav>
        )}
      </div>
    </div>
  );
}
