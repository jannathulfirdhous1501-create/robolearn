// ============================================================
// RoboLearn - Component geometry (rotation-aware pin positions)
// ============================================================

/**
 * Absolute canvas position of a pin, honouring component rotation.
 * Rotation is in degrees and is applied around the component centre.
 */
export function getPinPosition(component, def, pinId) {
  if (!component || !def) return null;
  const pin = (def.pins || []).find((p) => p.id === pinId);
  if (!pin) return null;

  const w = def.width || 100;
  const h = def.height || 80;
  const rot = (((component.rotation || 0) % 360) + 360) % 360;

  if (rot === 0) return { x: component.x + pin.x, y: component.y + pin.y };

  const rad = (rot * Math.PI) / 180;
  const cx = w / 2;
  const cy = h / 2;
  const dx = pin.x - cx;
  const dy = pin.y - cy;
  return {
    x: component.x + cx + dx * Math.cos(rad) - dy * Math.sin(rad),
    y: component.y + cy + dx * Math.sin(rad) + dy * Math.cos(rad),
  };
}
