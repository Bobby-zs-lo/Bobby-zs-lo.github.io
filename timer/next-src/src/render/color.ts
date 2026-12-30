// Colours as linear light, so that shading is calculated correctly.
export type Rgb = readonly [number, number, number];

/** '#rrggbb' to linear light. */
export function hex(code: string): Rgb {
  const part = (i: number) => {
    const c = parseInt(code.slice(i, i + 2), 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  return [part(1), part(3), part(5)];
}

export function mix(a: Rgb, b: Rgb, t: number): Rgb {
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
}

/** The same colour, lighter or darker. */
export function shade(c: Rgb, k: number): Rgb {
  const f = (v: number) => Math.min(1, Math.max(0, v * k));
  return [f(c[0]), f(c[1]), f(c[2])];
}

export const WHITE: Rgb = [1, 1, 1];
