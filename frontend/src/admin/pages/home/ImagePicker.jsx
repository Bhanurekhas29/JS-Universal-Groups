import { useEffect, useRef, useState } from 'react';
import { ImagePlus, Trash2 } from 'lucide-react';
import { mediaUrl } from '../../../config/brand.js';

// Image preview + choose/replace/remove buttons, shared by the Home page tabs.
// file = newly chosen File (not saved yet); savedPath = image already on the server; removed = saved image marked for removal.
export default function ImagePicker({ label, file, savedPath, removed, error, ro, onPick, onRemove, onUndoRemove, canRemove = false }) {
  const [preview, setPreview] = useState('');
  const input = useRef(null);
  useEffect(() => {
    if (!file) { setPreview(''); return undefined; }
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);
  const src = preview || (!removed && savedPath ? mediaUrl(savedPath) : '');
  return (
    <div className="hm-img">
      <div className="hm-img-prev">{src ? <img src={src} alt={`${label} preview`} /> : <span>No image</span>}</div>
      <input ref={input} type="file" className="ac-file" accept="image/jpeg,image/png,image/webp,image/gif" disabled={ro} aria-label={label}
        onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ''; if (f) onPick(f); }} />
      <div className="ac-logo-actions">
        <button type="button" className="tb-btn tb-btn--ghost ac-btn-auto hm-pick" disabled={ro} onClick={() => input.current?.click()}><ImagePlus size={18} aria-hidden="true" />{src ? 'Replace image' : 'Choose image'}</button>
        {canRemove && src && <button type="button" className="tb-btn tb-btn--ghost ac-btn-auto hm-pick ac-danger-text" disabled={ro} onClick={onRemove}><Trash2 size={18} aria-hidden="true" />Remove</button>}
        {canRemove && removed && !file && savedPath && <button type="button" className="tb-btn tb-btn--ghost ac-btn-auto hm-pick" disabled={ro} onClick={onUndoRemove}>Undo remove</button>}
      </div>
      {error && <p className="ac-error" role="alert">{error}</p>}
    </div>
  );
}
