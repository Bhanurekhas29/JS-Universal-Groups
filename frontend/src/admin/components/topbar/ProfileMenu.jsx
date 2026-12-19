import { useCallback, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../AuthContext.jsx';
import { ChevronIcon, LockIcon, LogoutIcon } from './icons.jsx';
import { useDismiss } from './useDismiss.js';
import Modal from './Modal.jsx';
import ChangePasswordModal from './ChangePasswordModal.jsx';

const initialsOf = (name = '') => name.trim().slice(0, 2).toUpperCase() || 'AD';

export default function ProfileMenu() {
  const { admin, logout } = useAuth();
  const navigate = useNavigate();
  const ref = useRef(null);
  const [open, setOpen] = useState(false);
  const [dialog, setDialog] = useState(null); // 'password' | 'logout' | null
  const [loggingOut, setLoggingOut] = useState(false);

  const close = useCallback(() => setOpen(false), []);
  useDismiss(ref, open, close);

  async function confirmLogout() {
    setLoggingOut(true);
    await logout(); // ends the session on the server first
    navigate('/admin/login', { replace: true });
  }

  const initials = initialsOf(admin?.username);

  return (
    <div className="tb-pos" ref={ref}>
      <button type="button" className={`tb-chip${open ? ' is-open' : ''}`} aria-haspopup="menu" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
        <span className="tb-avatar">{initials}</span>
        <span className="tb-chip-name">
          <strong>{admin?.username}</strong>
          <small>{admin?.role}</small>
        </span>
        <ChevronIcon className="tb-chev" />
      </button>

      <div className={`tb-dd tb-dd--profile${open ? ' is-open' : ''}`} role="menu">
        <div className="tb-profile-top">
          <span className="tb-avatar tb-avatar--lg">{initials}</span>
          <strong>{admin?.username}</strong>
          <span className="tb-profile-mail">{admin?.email}</span>
          <span className="tb-role">{admin?.role}</span>
        </div>
        <button type="button" role="menuitem" className="tb-menuitem" onClick={() => { setOpen(false); setDialog('password'); }}>
          <LockIcon /> Change password
        </button>
        <button type="button" role="menuitem" className="tb-menuitem tb-menuitem--danger" onClick={() => { setOpen(false); setDialog('logout'); }}>
          <LogoutIcon /> Log out
        </button>
      </div>

      {dialog === 'password' && <ChangePasswordModal onClose={() => setDialog(null)} />}
      {dialog === 'logout' && (
        <Modal title="Are you sure you want to log out?" titleId="lo-title" onClose={() => setDialog(null)}>
          <div className="tb-modal-actions">
            <button type="button" className="tb-btn tb-btn--ghost" onClick={() => setDialog(null)}>Cancel</button>
            <button type="button" className="tb-btn tb-btn--danger" onClick={confirmLogout} disabled={loggingOut}>
              {loggingOut ? 'Logging out…' : 'Log out'}
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
}
