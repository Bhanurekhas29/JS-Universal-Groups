import { useEffect, useState } from 'react';
import { Mail, Phone, Archive, ArchiveRestore, MailOpen, MailCheck, TriangleAlert } from 'lucide-react';
import { api } from '../../../services/api.js';
import Sheet from '../../components/ui/Sheet.jsx';
import ConfirmDialog from '../../components/ui/ConfirmDialog.jsx';
import { useToast } from '../../ToastContext.jsx';
import { useNotifications } from '../../NotificationsContext.jsx';

export const STATUS_LABEL = { unread: 'Unread', read: 'Read', archived: 'Archived' };

// Detail of one enquiry. Opening it marks it as read (when the user may Edit).
export default function EnquiryDetail({ id, canEdit, canDelete, onClose, onChanged }) {
  const toast = useToast();
  const { reload } = useNotifications();
  const [enq, setEnq] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [confirmArchive, setConfirmArchive] = useState(false);

  useEffect(() => {
    let active = true;
    setEnq(null);
    setError('');
    api.enquiry(id, true)
      .then((d) => {
        if (!active) return;
        setEnq(d.enquiry);
        onChanged(d.enquiry);
        reload(); // bell and sidebar badge
      })
      .catch((e) => active && setError(e.status === 404 ? 'This enquiry was not found.' : e.message));
    return () => { active = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  async function run(action) {
    setBusy(true);
    try {
      const d = await api.updateEnquiry(id, action);
      setEnq(d.enquiry);
      onChanged(d.enquiry);
      reload();
      toast.success(d.message);
      setConfirmArchive(false);
    } catch (e) {
      toast.error(e.message);
      setConfirmArchive(false);
    } finally {
      setBusy(false);
    }
  }

  const archived = enq?.status === 'archived';

  const footer = enq && (
    <>
      {canEdit && !archived && (enq.status === 'unread' ? (
        <button type="button" className="tb-btn tb-btn--ghost" disabled={busy} onClick={() => run('mark_read')}><MailOpen size={17} /> Mark as read</button>
      ) : (
        <button type="button" className="tb-btn tb-btn--ghost" disabled={busy} onClick={() => run('mark_unread')}><MailCheck size={17} /> Mark as unread</button>
      ))}
      {canDelete && (archived ? (
        <button type="button" className="tb-btn" disabled={busy} onClick={() => run('restore')}><ArchiveRestore size={17} /> Restore</button>
      ) : (
        <button type="button" className="tb-btn tb-btn--danger" disabled={busy} onClick={() => setConfirmArchive(true)}><Archive size={17} /> Archive</button>
      ))}
    </>
  );

  return (
    <>
      <Sheet title={enq ? enq.name : 'Enquiry'} titleId="enq-title" onClose={onClose} busy={busy} size="md" footer={footer || undefined}>
        {error ? (
          <div className="ac-state ac-state--error" role="alert"><p>{error}</p></div>
        ) : !enq ? (
          <div className="ac-state" role="status"><span className="ac-spin" aria-hidden="true" /> Loading…</div>
        ) : (
          <div className="enq-detail">
            <div className="enq-detail-top">
              <span className={`ac-pill enq-pill enq-pill--${enq.status}`}>{STATUS_LABEL[enq.status]}</span>
              <span className="enq-when">Received {enq.created_at}</span>
            </div>

            {enq.email_status === 'failed' && (
              <div className="enq-warn" role="note">
                <TriangleAlert size={18} aria-hidden="true" />
                <div>
                  <strong>The notification email was not delivered.</strong>
                  <span>{enq.email_error || 'Unknown error.'} Check Email Settings. This enquiry is saved here.</span>
                </div>
              </div>
            )}

            <dl className="enq-fields">
              <div><dt>Full name</dt><dd>{enq.name}</dd></div>
              <div><dt>Email address</dt><dd><a href={`mailto:${enq.email}`}><Mail size={16} aria-hidden="true" /> {enq.email}</a></dd></div>
              <div><dt>Phone / WhatsApp</dt><dd><a href={`tel:${enq.phone}`}><Phone size={16} aria-hidden="true" /> {enq.phone}</a></dd></div>
              <div><dt>Form</dt><dd>{enq.source === 'real_estate' ? 'Real Estate page' : 'Contact page'}</dd></div>
              <div><dt>Division</dt><dd>{enq.division || '–'}</dd></div>
            </dl>

            <h3 className="enq-msg-title">Message / Requirements</h3>
            <div className="enq-msg">{enq.message}</div>

            {enq.read_at && <p className="ac-hint">First read on {enq.read_at}.</p>}
            {archived && enq.archived_at && <p className="ac-hint">Archived on {enq.archived_at}.</p>}
          </div>
        )}
      </Sheet>

      {confirmArchive && (
        <ConfirmDialog
          title="Archive this enquiry?"
          message="It moves out of the main list and the notification bell. You can find it under Status: Archived and restore it at any time. Nothing is permanently deleted."
          confirmLabel="Archive"
          danger
          busy={busy}
          onConfirm={() => run('archive')}
          onCancel={() => setConfirmArchive(false)}
        />
      )}
    </>
  );
}
