import { useRef, useState } from 'react';
import { CheckCircle2, Loader2, Upload } from 'lucide-react';
import { uploadMedia } from '../../lib/api';

export default function FileField({
  label,
  value,
  onChange,
  accept,
  placeholder,
  hint,
  error,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  accept: string;
  placeholder: string;
  hint?: string;
  error?: string;
}) {
  const ref = useRef<HTMLInputElement>(null);
  const [state, setState] = useState<'idle' | 'uploading' | 'done' | 'error'>('idle');
  const [msg, setMsg] = useState('');

  const pick = async (f: File | undefined) => {
    if (!f) return;
    if (f.size > 50 * 1024 * 1024) {
      setState('error');
      setMsg('File is larger than 50 MB. Upload to YouTube/Vimeo and paste the link instead.');
      return;
    }
    setState('uploading');
    setMsg(`Uploading ${f.name}…`);
    try {
      const url = await uploadMedia(f);
      onChange(url);
      setState('done');
      setMsg('Uploaded');
    } catch (e) {
      setState('error');
      setMsg(e instanceof Error ? e.message : 'Upload failed');
    } finally {
      if (ref.current) ref.current.value = '';
    }
  };

  return (
    <div>
      <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-mist">{label}</label>
      <div className="flex gap-2">
        <input className={`field ${error ? 'invalid' : ''}`} placeholder={placeholder} value={value} onChange={(e) => onChange(e.target.value)} />
        <button
          type="button"
          onClick={() => ref.current?.click()}
          disabled={state === 'uploading'}
          className="flex shrink-0 items-center gap-2 rounded-[14px] border border-bone/15 px-4 text-sm text-bone transition hover:border-tiger hover:text-tiger disabled:opacity-50"
        >
          {state === 'uploading' ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
          <span className="hidden sm:inline">Upload</span>
        </button>
        <input ref={ref} type="file" accept={accept} hidden onChange={(e) => pick(e.target.files?.[0])} />
      </div>
      {error && <p className="mt-1.5 text-xs text-red-400">{error}</p>}
      {msg && (
        <p className={`mt-1.5 flex items-center gap-1 text-xs ${state === 'error' ? 'text-red-400' : state === 'done' ? 'text-emerald-400' : 'text-mist'}`}>
          {state === 'done' && <CheckCircle2 className="h-3 w-3" />} {msg}
        </p>
      )}
      {hint && !msg && !error && <p className="mt-1.5 text-xs text-mist">{hint}</p>}
    </div>
  );
}
