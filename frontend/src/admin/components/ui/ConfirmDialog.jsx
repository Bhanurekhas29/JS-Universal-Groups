import Modal from '../topbar/Modal.jsx';

// Small yes / no confirmation (same look as the logout confirmation)
export default function ConfirmDialog({ title, message, confirmLabel, danger, busy, onConfirm, onCancel }) {
  return (
    <Modal title={title} titleId="ac-confirm-title" onClose={busy ? () => {} : onCancel}>
      <p className="ac-confirm-text">{message}</p>
      <div className="tb-modal-actions">
        <button type="button" className="tb-btn tb-btn--ghost" onClick={onCancel} disabled={busy}>Cancel</button>
        <button type="button" className={`tb-btn${danger ? ' tb-btn--danger' : ''}`} onClick={onConfirm} disabled={busy}>
          {busy ? 'Please wait…' : confirmLabel}
        </button>
      </div>
    </Modal>
  );
}
