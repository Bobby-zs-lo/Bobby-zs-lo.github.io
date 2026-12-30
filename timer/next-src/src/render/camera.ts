// Where the camera stands for every screen shape. The four formats of the
// approved drawing are fixed points; everything between them is blended.
export interface View {
  readonly target: readonly [number, number, number];
  /** Degrees. */
  readonly azimuth: number;
  readonly elevation: number;
  /** Vertical view angle in degrees. */
  readonly fov: number;
  readonly distance: number;
  /** Degrees; above 0 the picture leans to the right. */
  readonly roll?: number;
}

/** From narrow to wide: how the picture looks at each shape (width divided by height). */
export type Views = readonly (readonly [shape: number, view: View])[];

function blend(a: View, b: View, t: number): View {
  const f = (p: number, q: number) => t === 0 ? p : t === 1 ? q : p + (q - p) * t;
  return {
    target: [f(a.target[0], b.target[0]), f(a.target[1], b.target[1]), f(a.target[2], b.target[2])],
    azimuth: f(a.azimuth, b.azimuth), elevation: f(a.elevation, b.elevation), fov: f(a.fov, b.fov), distance: f(a.distance, b.distance),
    ...(a.roll || b.roll ? { roll: f(a.roll ?? 0, b.roll ?? 0) } : {}),
  };
}

/** Keeps the width of the picture when the screen is narrower than any phone we drew. */
function widened(view: View, shape: number, drawn: number): View {
  const half = Math.tan(view.fov * Math.PI / 360) * drawn / shape;
  return { ...view, fov: Math.atan(half) * 360 / Math.PI };
}

export function viewFor(views: Views, width: number, height: number): View {
  const shape = Math.max(1, width) / Math.max(1, height);
  const [firstShape, first] = views[0]!;
  const [lastShape, last] = views[views.length - 1]!;
  if (shape < firstShape) return widened(first, shape, firstShape);
  if (shape >= lastShape) return last;
  const k = views.findLastIndex(([s]) => s <= shape);
  const [s0, v0] = views[k]!, [s1, v1] = views[k + 1]!;
  return blend(v0, v1, Math.log(shape / s0) / Math.log(s1 / s0));
}

/** Numbers that depend on the shape of the screen, blended the same way. */
export function valuesFor(table: readonly (readonly [shape: number, values: readonly number[]])[], shape: number): readonly number[] {
  const k = table.findLastIndex(([s]) => s <= shape), a = table[Math.max(0, k)]!, b = table[k + 1];
  if (k < 0 || !b) return a[1];
  const t = Math.log(shape / a[0]) / Math.log(b[0] / a[0]);
  return a[1].map((v, i) => v + (b[1][i]! - v) * t);
}
/** World position for a place in the picture (x and y from -1 to 1), `depth` behind the middle of the scene, and how much bigger things must be there to look the same. */
export function onScreen({ target, azimuth, elevation, fov, distance }: View, shape: number, x: number, y: number, depth: number): { readonly at: readonly [number, number, number]; readonly scale: number } {
  const a = azimuth * Math.PI / 180, e = elevation * Math.PI / 180, half = Math.tan(fov * Math.PI / 360) * (distance + depth);
  const back = [Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e)] as const, right = [Math.cos(a), 0, -Math.sin(a)] as const;
  const up = [back[1] * right[2] - back[2] * right[1], back[2] * right[0] - back[0] * right[2], back[0] * right[1] - back[1] * right[0]] as const;
  const on = (i: 0 | 1 | 2) => target[i] - back[i] * depth + right[i] * x * half * shape + up[i] * y * half;
  return { at: [on(0), on(1), on(2)], scale: (distance + depth) / distance };
}
