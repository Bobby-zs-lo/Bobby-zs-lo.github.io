// Extends the materials of three.js with small pieces of shader code. Each
// piece goes right after the named part of three.js's own shader.
import type { Material } from 'three';

type Code = Readonly<Record<string, string | undefined>>;
type Uniforms = Readonly<Record<string, { value: unknown }>>;
export interface Pieces {
  readonly uniforms: Uniforms;
  readonly vertex: Code;
  readonly fragment: Code;
}

function extended(shader: string, pieces: Code): string {
  return Object.entries(pieces).reduce((code, [where, extra]) => {
    if (!extra) return code;
    const mark = `#include <${where}>`;
    if (!code.includes(mark)) throw new Error(`The shader has no part "${where}"`);
    return code.replace(mark, () => `${mark}\n${extra}`);
  }, shader);
}

const known = new WeakMap<Material, Uniforms>();
/** What was sewn into a material, so that its pictures can be given back. */
export const sewnInto = (material: Material): Uniforms => known.get(material) ?? {};

/** `name` tells the compiled programs apart: use one per combination of pieces. */
export function sewn<M extends Material>(material: M, name: string, { uniforms, vertex, fragment }: Pieces): M {
  material.onBeforeCompile = shader => {
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = extended(shader.vertexShader, vertex);
    shader.fragmentShader = extended(shader.fragmentShader, fragment);
  };
  material.customProgramCacheKey = () => name;
  known.set(material, uniforms);
  return material;
}
