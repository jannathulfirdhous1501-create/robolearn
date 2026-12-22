import { useState } from 'react';
import type { ReferenceImage } from '../lib/types';
import { btn } from './ui';
 
/** Shows a PNG, JPG, SVG or PDF with zoom controls. Used by the admin portal and the student workspace. */
export default function ImagePreview({
  image,
  className = 'h-72',
}: {
  image: ReferenceImage;
  className?: string;
}) {
  const [zoom, setZoom] = useState(1);
  const isPdf = image.mimeType === 'application/pdf';
  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="mb-1 flex items-center gap-1 text-sm">
        <button
          type="button"
          className={btn}
          onClick={() => setZoom((z) => Math.max(0.25, +(z - 0.25).toFixed(2)))}
          aria-label="Zoom out"
        >
          −
        </button>
        <span className="w-12 text-center tabular-nums">{Math.round(zoom * 100)}%</span>
        <button
          type="button"
          className={btn}
          onClick={() => setZoom((z) => Math.min(4, +(z + 0.25).toFixed(2)))}
          aria-label="Zoom in"
        >
          +
        </button>
        <button type="button" className={btn} onClick={() => setZoom(1)}>
          Reset
        </button>
      </div>
      <div
        className={`min-h-0 flex-1 overflow-auto rounded border border-slate-200 bg-white ${className}`}
      >
        {isPdf ? (
          <object
            data={image.url}
            type="application/pdf"
            style={{ width: `${zoom * 100}%`, height: `${zoom * 100}%`, minHeight: 240 }}
          >
            <a
              href={image.url}
              target="_blank"
              rel="noreferrer"
              className="p-2 text-blue-600 underline"
            >
              Open the PDF
            </a>
          </object>
        ) : (
          <img
            src={image.url}
            alt="Reference circuit diagram"
            style={{ width: `${zoom * 100}%`, maxWidth: 'none' }}
          />
        )}
      </div>
    </div>
  );
}
