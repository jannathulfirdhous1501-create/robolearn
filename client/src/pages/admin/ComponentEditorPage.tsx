import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { PIN_TYPES, type PinDef } from '@robolearn/circuit-core';
import { api, errorText, post, put, uploadFile } from '../../lib/api';
import type { ComponentRecord } from '../../lib/types';
import PinPlacer from '../../components/PinPlacer';
import Field from '../../components/Field';
import { btn, btnDanger, btnPrimary, input } from '../../components/ui';
 
const CATEGORIES = ['Board', 'Output', 'Input', 'Passive', 'Sensor', 'Prototyping', 'Power'];
 
export default function ComponentEditorPage() {
  const { id } = useParams();
  const [params] = useSearchParams();
  const nav = useNavigate();
  const back = params.get('returnTo') ?? '/admin/components';
  const [form, setForm] = useState({
    name: '',
    category: 'Output',
    image: '',
    imageWidth: 200,
    imageHeight: 150,
    internalNets: '',
  });
  const [pins, setPins] = useState<PinDef[]>([]);
  const [selected, setSelected] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
 
  useEffect(() => {
    if (!id) return;
    api<{ component: ComponentRecord }>(`/components/${id}`)
      .then(({ component: c }) => {
        setForm({
          name: c.name,
          category: c.category,
          image: c.image,
          imageWidth: c.imageWidth,
          imageHeight: c.imageHeight,
          internalNets: (c.electrical?.internalNets ?? []).map((g) => g.join(', ')).join('\n'),
        });
        setPins(c.pins);
      })
      .catch((e) => setError(errorText(e)));
  }, [id]);
 
  async function onImage(file: File | undefined) {
    if (!file) return;
    setError('');
    try {
      const up = await uploadFile('component-image', file);
      const img = new Image();
      img.onload = () =>
        setForm((f) => ({
          ...f,
          image: up.url,
          imageWidth: img.naturalWidth || f.imageWidth,
          imageHeight: img.naturalHeight || f.imageHeight,
        }));
      img.onerror = () => setForm((f) => ({ ...f, image: up.url }));
      img.src = up.url;
    } catch (e) {
      setError(errorText(e));
    }
  }
 
  const updatePin = (pid: string, patch: Partial<PinDef>) => {
    setPins((ps) => ps.map((p) => (p.id === pid ? { ...p, ...patch } : p)));
    if (patch.id) setSelected(patch.id);
  };
 
  async function save() {
    setError('');
    const ids = pins.map((p) => p.id);
    if (new Set(ids).size !== ids.length) return setError('Two pins have the same ID.');
    const internalNets = form.internalNets
      .split('\n')
      .map((l) => l.split(/[,\s]+/).filter(Boolean))
      .filter((g) => g.length >= 2);
    const body = {
      name: form.name,
      category: form.category,
      image: form.image,
      imageWidth: form.imageWidth,
      imageHeight: form.imageHeight,
      pins: pins.map((p) => ({ ...p, side: p.side || undefined })),
      electrical: { internalNets },
    };
    setBusy(true);
    try {
      if (id) await put(`/components/${id}`, body);
      else await post('/components', body);
      nav(back);
    } catch (e) {
      setError(errorText(e));
    } finally {
      setBusy(false);
    }
  }
 
  const sel = pins.find((p) => p.id === selected);
  return (
    <div className="mx-auto max-w-6xl space-y-4 p-6">
      <div className="flex items-center gap-3">
        <Link to={back} className="text-sm text-blue-700 hover:underline">
          Back
        </Link>
        <h1 className="text-2xl font-bold">{id ? 'Edit component' : 'New component'}</h1>
        <span className="flex-1" />
        <button
          className={btnPrimary}
          disabled={busy || !form.name || pins.length === 0}
          onClick={save}
        >
          {busy ? 'Saving...' : 'Save component'}
        </button>
      </div>
      {error && (
        <p role="alert" className="rounded bg-red-50 px-3 py-2 text-sm text-red-800">
          {error}
        </p>
      )}
      <div className="grid gap-6 lg:grid-cols-[22rem_1fr]">
        <div className="space-y-3">
          <Field label="Name">
            <input
              className={input}
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
          </Field>
          <Field label="Category" hint="Use Board for Arduino, ESP32 and similar boards.">
            <input
              className={input}
              list="cats"
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
            />
            <datalist id="cats">
              {CATEGORIES.map((c) => (
                <option key={c} value={c} />
              ))}
            </datalist>
          </Field>
          <Field label="Image (PNG, JPG or SVG)">
            <input
              type="file"
              accept=".png,.jpg,.jpeg,.svg"
              onChange={(e) => onImage(e.target.files?.[0])}
            />
          </Field>
          <div className="grid grid-cols-2 gap-2">
            <Field label="Image width (px)">
              <input
                type="number"
                min={1}
                className={input}
                value={form.imageWidth}
                onChange={(e) => setForm({ ...form, imageWidth: Number(e.target.value) })}
              />
            </Field>
            <Field label="Image height (px)">
              <input
                type="number"
                min={1}
                className={input}
                value={form.imageHeight}
                onChange={(e) => setForm({ ...form, imageHeight: Number(e.target.value) })}
              />
            </Field>
          </div>
          <Field
            label="Pins joined inside the part"
            hint="One group per line, pin IDs separated by commas. For a breadboard strip: c1a, c1b, c1c, c1d, c1e"
          >
            <textarea
              className={`${input} font-mono`}
              rows={3}
              value={form.internalNets}
              onChange={(e) => setForm({ ...form, internalNets: e.target.value })}
            />
          </Field>
        </div>
        <div className="space-y-3">
          <p className="text-sm text-slate-600">
            Click on the image to add a pin. Drag a pin to move it. Select a pin to edit it below.
          </p>
          <PinPlacer
            image={form.image}
            width={form.imageWidth}
            height={form.imageHeight}
            pins={pins}
            selectedId={selected}
            onSelect={setSelected}
            onChange={setPins}
          />
          {sel && (
            <div className="grid grid-cols-2 gap-2 rounded border bg-white p-3 sm:grid-cols-4">
              <Field label="Pin ID">
                <input
                  className={input}
                  value={sel.id}
                  onChange={(e) => updatePin(sel.id, { id: e.target.value })}
                />
              </Field>
              <Field label="Name">
                <input
                  className={input}
                  value={sel.name}
                  onChange={(e) => updatePin(sel.id, { name: e.target.value })}
                />
              </Field>
              <Field label="Type">
                <select
                  className={input}
                  value={sel.type}
                  onChange={(e) => updatePin(sel.id, { type: e.target.value as PinDef['type'] })}
                >
                  {PIN_TYPES.map((t) => (
                    <option key={t}>{t}</option>
                  ))}
                </select>
              </Field>
              <Field label="Side">
                <select
                  className={input}
                  value={sel.side ?? ''}
                  onChange={(e) =>
                    updatePin(sel.id, { side: (e.target.value || undefined) as PinDef['side'] })
                  }
                >
                  <option value="">-</option>
                  <option>top</option>
                  <option>right</option>
                  <option>bottom</option>
                  <option>left</option>
                </select>
              </Field>
              <Field label="X">
                <input
                  type="number"
                  className={input}
                  value={sel.x}
                  onChange={(e) => updatePin(sel.id, { x: Number(e.target.value) })}
                />
              </Field>
              <Field label="Y">
                <input
                  type="number"
                  className={input}
                  value={sel.y}
                  onChange={(e) => updatePin(sel.id, { y: Number(e.target.value) })}
                />
              </Field>
              <Field label="Voltage (V)">
                <input
                  type="number"
                  className={input}
                  value={sel.electrical?.voltage ?? ''}
                  onChange={(e) =>
                    updatePin(sel.id, {
                      electrical: {
                        ...sel.electrical,
                        voltage: e.target.value === '' ? undefined : Number(e.target.value),
                      },
                    })
                  }
                />
              </Field>
              <div className="flex items-end">
                <button
                  className={btnDanger}
                  onClick={() => {
                    setPins(pins.filter((p) => p.id !== sel.id));
                    setSelected(null);
                  }}
                >
                  Delete pin
                </button>
              </div>
            </div>
          )}
          <p className="text-sm text-slate-500">{pins.length} pin(s)</p>
          <button className={btn} onClick={() => setPins([])} disabled={!pins.length}>
            Remove all pins
          </button>
        </div>
      </div>
    </div>
  );
}
