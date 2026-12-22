import { useRef, useState } from 'react';
import { errorText, uploadFile } from '../lib/api';
import type { ReferenceImage } from '../lib/types';
import ImagePreview from './ImagePreview';
import { btn, btnDanger, btnPrimary } from './ui';
 
interface Props {
  kind: 'reference-image' | 'component-image';
  accept: string;
  value: ReferenceImage | null;
  onChange: (v: ReferenceImage | null) => void;
}
 
export default function ImageUploader({ kind, accept, value, onChange }: Props) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
 
  async function pick(file: File | undefined) {
    if (!file) return;
    setBusy(true);
    setError('');
    try {
      const up = await uploadFile(kind, file);
      onChange({
        url: up.url,
        mimeType: up.mimeType as ReferenceImage['mimeType'],
        originalName: up.originalName,
      });
    } catch (e) {
      setError(errorText(e));
    } finally {
      setBusy(false);
      if (input.current) input.current.value = '';
    }
  }
 
  return (
    <div className="space-y-3">
      <input
        ref={input}
        type="file"
        accept={accept}
        className="hidden"
        onChange={(e) => pick(e.target.files?.[0])}
      />
      {!value ? (
        <button
          type="button"
          className={btnPrimary}
          disabled={busy}
          onClick={() => input.current?.click()}
        >
          {busy ? 'Uploading...' : 'Upload file'}
        </button>
      ) : (
        <>
          <ImagePreview image={value} />
          <div className="flex flex-wrap items-center gap-2 text-sm">
            <span className="text-slate-600">{value.originalName}</span>
            <button
              type="button"
              className={btn}
              disabled={busy}
              onClick={() => input.current?.click()}
            >
              {busy ? 'Uploading...' : 'Replace'}
            </button>
            <button type="button" className={btnDanger} onClick={() => onChange(null)}>
              Remove
            </button>
          </div>
        </>
      )}
      <p className="text-xs text-slate-500">
        Allowed: {accept.replaceAll('.', '').toUpperCase().replaceAll(',', ', ')}. Maximum 10 MB.
      </p>
      {error && (
        <p role="alert" className="text-sm text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}
