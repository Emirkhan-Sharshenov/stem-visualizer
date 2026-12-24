/* Pictures of lab objects rendered in Blender (scripts/blender/props.py). A scene asks for one by name and gives the
   rectangle it used to draw a flat shape in; until the picture has loaded the call answers false and the shape stays. */

const cache = new Map<string, HTMLImageElement>();
const waiting = new Set<() => void>();

/** calls back whenever another picture arrives, for canvases that draw only once */
export function onProps(fn: () => void) {
  waiting.add(fn);
  return () => {
    waiting.delete(fn);
  };
}

function load(id: string) {
  const img = new Image();
  img.decoding = 'async';
  img.onload = () => waiting.forEach((f) => f());
  img.src = `/props/${id}.webp`;
  cache.set(id, img);
  return img;
}

/** draws the object in the rectangle with its top left corner at x, y; false while the picture is not there */
export function prop(ctx: CanvasRenderingContext2D, id: string, x: number, y: number, w: number, h: number): boolean {
  const img = cache.get(id) ?? load(id);
  if (!img.complete || !img.naturalWidth || !(w > 0) || !(h > 0)) return false;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(img, x, y, w, h);
  return true;
}

/** the same, centred on x, y and optionally turned (radians) */
export function propAt(ctx: CanvasRenderingContext2D, id: string, x: number, y: number, w: number, h: number, angle = 0): boolean {
  if (!angle) return prop(ctx, id, x - w / 2, y - h / 2, w, h);
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  const ok = prop(ctx, id, -w / 2, -h / 2, w, h);
  ctx.restore();
  return ok;
}
