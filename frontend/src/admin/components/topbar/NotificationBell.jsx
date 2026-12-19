import { useCallback, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useNotifications } from '../../NotificationsContext.jsx';
import { BellIcon } from './icons.jsx';
import { useDismiss } from './useDismiss.js';

function timeAgo(seconds) {
  if (seconds < 60) return 'Just now';
  const m = Math.floor(seconds / 60);
  if (m < 60) return `${m} min ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h} hr ago`;
  const d = Math.floor(h / 24);
  return d === 1 ? 'Yesterday' : `${d} days ago`;
}

export default function NotificationBell() {
  const navigate = useNavigate();
  const ref = useRef(null);
  const { enabled, count, items, sound, toggleSound, reload, markOne, markAll } = useNotifications();
  const [open, setOpen] = useState(false);

  const close = useCallback(() => setOpen(false), []);
  useDismiss(ref, open, close);

  if (!enabled) return null; // no permission to view enquiries

  function toggle() {
    setOpen((o) => !o);
    if (!open) reload();
  }

  function openItem(item) {
    setOpen(false);
    markOne(item.id);
    navigate(item.link);
  }

  return (
    <div className="tb-pos" ref={ref}>
      <button
        type="button"
        className={`tb-icon${open ? ' is-active' : ''}`}
        aria-label={count ? `Notifications, ${count} new enquiries` : 'Notifications'}
        aria-expanded={open}
        onClick={toggle}
      >
        <BellIcon />
        {count > 0 && (
          <span key={count} className="tb-badge" aria-hidden="true">
            {count > 99 ? '99+' : count}
          </span>
        )}
      </button>

      <div className={`tb-dd tb-dd--bell${open ? ' is-open' : ''}`} role="dialog" aria-label="New enquiries">
        <div className="tb-dd-head">
          <h2>New enquiries</h2>
          <div className="tb-dd-tools">
            {items.length > 0 && (
              <button type="button" className="tb-linkbtn" onClick={markAll}>
                Mark all as read
              </button>
            )}
            <label className="tb-sound">
              <span>Sound</span>
              <input type="checkbox" role="switch" checked={sound} onChange={toggleSound} />
              <i aria-hidden="true" />
            </label>
          </div>
        </div>

        <div className="tb-dd-list">
          {items.length === 0 ? (
            <div className="tb-empty">You're all caught up. No new enquiries.</div>
          ) : (
            items.map((item) => (
              <button type="button" key={item.id} className="tb-notif" onClick={() => openItem(item)}>
                <i className="tb-dot" aria-hidden="true" />
                <span className="tb-notif-body">
                  <strong>{item.name}</strong>
                  <span>{item.message}</span>
                </span>
                <time>{timeAgo(item.age_seconds)}</time>
              </button>
            ))
          )}
        </div>

        <div className="tb-dd-foot">
          <button
            type="button"
            className="tb-btn"
            onClick={() => {
              setOpen(false);
              navigate('/admin/enquiries');
            }}
          >
            View all enquiries
          </button>
        </div>
      </div>
    </div>
  );
}
