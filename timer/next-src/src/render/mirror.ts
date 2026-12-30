// The picture in ice, wet ground or a polished floor: the scene drawn once more as seen from
// below, at half the size. It is made just before the surface itself is drawn.
import { LinearFilter, LinearMipmapLinearFilter, Matrix4, PerspectiveCamera, SRGBColorSpace, Vector2, Vector3, WebGLRenderTarget, type Camera, type Object3D, type Scene, type WebGLRenderer } from 'three';

const SHARE = 0.5;
const side = new Vector3(), up = new Vector3(), back = new Vector3(), size = new Vector2();
function below(eye: PerspectiveCamera, camera: Camera, height: number): void {
  camera.matrixWorld.extractBasis(side, up, back);
  const { x, y, z } = new Vector3().setFromMatrixPosition(camera.matrixWorld);
  // mirrored directions; the one to the side is turned round once more, so that the camera stays a real one
  side.set(-side.x, side.y, -side.z); up.set(up.x, -up.y, up.z); back.set(back.x, -back.y, back.z);
  eye.matrixWorld.makeBasis(side, up, back).setPosition(x, 2 * height - y, z);
  eye.matrixWorldInverse.copy(eye.matrixWorld).invert();
  eye.projectionMatrix.copy(camera.projectionMatrix); eye.projectionMatrixInverse.copy(camera.projectionMatrixInverse);
}

/** `hidden`: what is not to be seen in it; `height`: where it lies; `soft`: the picture can also be read blurred. */
export function createMirror(hidden: () => readonly Object3D[], { height = () => 0, soft = false }: { readonly height?: () => number; readonly soft?: boolean } = {}) {
  const target = new WebGLRenderTarget(1, 1, { minFilter: soft ? LinearMipmapLinearFilter : LinearFilter, magFilter: LinearFilter, generateMipmaps: soft }), eye = new PerspectiveCamera(), uMirrored = { value: target.texture }, uSeen = { value: new Matrix4() };
  // Told that it is a screen, three.js paints the same colours into it as on the canvas, so no shader has to be made twice.
  Object.assign(target, { isXRRenderTarget: true }); target.texture.colorSpace = SRGBColorSpace; target.texture.internalFormat = 'RGBA8';
  eye.matrixAutoUpdate = eye.matrixWorldAutoUpdate = false;
  return {
    uniforms: { uMirrored, uSeen },
    draw(renderer: WebGLRenderer, scene: Scene, camera: Camera): void {
      if (camera === eye) return;
      renderer.getDrawingBufferSize(size).multiplyScalar(SHARE).round();
      if (target.width !== size.x || target.height !== size.y) target.setSize(size.x, size.y);
      below(eye, camera, height());
      uSeen.value.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1).multiply(eye.projectionMatrix).multiply(eye.matrixWorldInverse);
      const shown = hidden().filter(o => o.visible), was = renderer.getRenderTarget();
      for (const o of shown) o.visible = false;
      renderer.setRenderTarget(target); renderer.clear(); renderer.render(scene, eye); renderer.setRenderTarget(was);
      for (const o of shown) o.visible = true;
    },
    dispose: (): void => target.dispose(),
  };
}
