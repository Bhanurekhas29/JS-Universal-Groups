import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../../../services/api.js';
import { SearchIcon, CloseIcon } from './icons.jsx';
import { useDismiss } from './useDismiss.js';

const PLACEHOLDER = 'Search...';
const MIN_CHARS = 2;
const DEBOUNCE_MS = 300;

// Global search across modules (the backend decides which modules are searched).
export default function GlobalSearch() {
  const navigate = useNavigate();
  const wrapRef = useRef(null);
  const inputRef = useRef(null);
  const [expanded, setExpanded] = useState(false); // mobile full-width mode
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [groups, setGroups] = useState([]);
  const [active, setActive] = useState(-1);

  const flat = useMemo(() => groups.flatMap((g) => g.items), [groups]);

  const close = useCallback(() => {
    setOpen(false);
    setExpanded(false);
  }, []);
  useDismiss(wrapRef, open || expanded, close);

  // Debounced search
  useEffect(() => {
    const q = query.trim();
    if (q.length < MIN_CHARS) {
      setGroups([]);
      setSearched(false);
      setLoading(false);
      return undefined;
    }
    setLoading(true);
    const ctrl = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const d = await api.search(q, ctrl.signal);
        setGroups(d.groups || []);
        setSearched(true);
        setActive(-1);
        setOpen(true);
      } catch (err) {
        if (err.name !== 'AbortError') {
          setGroups([]);
          setSearched(true);
        }
      } finally {
        if (!ctrl.signal.aborted) setLoading(false);
      }
    }, DEBOUNCE_MS);
    return () => {
      clearTimeout(timer);
      ctrl.abort();
    };
  }, [query]);

  useEffect(() => {
    if (expanded) inputRef.current?.focus();
  }, [expanded]);

  function go(item) {
    close();
    setQuery('');
    navigate(item.link);
  }

  function onKeyDown(e) {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setOpen(true);
      setActive((i) => (flat.length ? (i + 1) % flat.length : -1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActive((i) => (flat.length ? (i <= 0 ? flat.length - 1 : i - 1) : -1));
    } else if (e.key === 'Enter') {
      if (active >= 0 && flat[active]) {
        e.preventDefault();
        go(flat[active]);
      }
    } else if (e.key === 'Escape') {
      close();
      inputRef.current?.blur();
    }
  }

  const showPanel = open && query.trim().length >= MIN_CHARS;
  let index = -1;

  return (
    <>
      <button type="button" className="tb-icon tb-searchbtn" aria-label="Open search" onClick={() => setExpanded(true)}>
        <SearchIcon />
      </button>

      <div ref={wrapRef} className={`tb-search${expanded ? ' is-expanded' : ''}`} role="search">
        <div className="tb-search-box">
          <SearchIcon className="tb-search-ico" width={18} height={18} />
          <input
            ref={inputRef}
            type="search"
            value={query}
            placeholder={PLACEHOLDER}
            aria-label="Search"
            aria-expanded={showPanel}
            aria-controls="tb-search-results"
            autoComplete="off"
            onChange={(e) => {
              setQuery(e.target.value);
              setOpen(true);
            }}
            onFocus={() => setOpen(true)}
            onKeyDown={onKeyDown}
          />
          {loading && <span className="tb-spin" aria-label="Searching" />}
          <button type="button" className="tb-search-close" aria-label="Close search" onClick={close}>
            <CloseIcon width={18} height={18} />
          </button>
        </div>

        <div id="tb-search-results" className={`tb-dd tb-dd--search${showPanel ? ' is-open' : ''}`} role="listbox">
          {loading && !searched && <div className="tb-dd-note">Searching…</div>}
          {!loading && searched && groups.length === 0 && <div className="tb-dd-note">No results</div>}
          {groups.map((g) => (
            <div key={g.module} className="tb-group">
              <div className="tb-group-title">{g.module}</div>
              {g.items.map((item) => {
                index += 1;
                const i = index;
                return (
                  <button
                    type="button"
                    key={`${g.module}-${item.id}`}
                    role="option"
                    aria-selected={active === i}
                    className={`tb-result${active === i ? ' is-active' : ''}`}
                    onMouseEnter={() => setActive(i)}
                    onClick={() => go(item)}
                  >
                    <strong>{item.title}</strong>
                    <span>{item.subtitle}</span>
                  </button>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
