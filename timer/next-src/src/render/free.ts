// Gives back the memory of a world that leaves the stage: shapes, materials,
// and every picture that a shader reads, also through pieces that were sewn in.
import { InstancedMesh, Mesh, Points, ShaderMaterial, Texture, type Material, type Scene } from 'three';
import { sewnInto } from './sew.ts';

function freeMaterial(material: Material): void {
  const uniforms = material instanceof ShaderMaterial ? material.uniforms : sewnInto(material);
  for (const { value } of Object.values(uniforms)) if (value instanceof Texture) value.dispose();
  material.dispose();
}
export function free(scene: Scene): void {
  scene.traverse(item => {
    if (!(item instanceof Mesh || item instanceof Points)) return;
    const mesh = item as Mesh;
    mesh.geometry.dispose();
    if (item instanceof InstancedMesh) item.dispose();       // the places of the copies are kept apart from the shape
    for (const material of [mesh.material, mesh.customDepthMaterial].flat() as (Material | undefined)[]) if (material) freeMaterial(material);
  });
}
