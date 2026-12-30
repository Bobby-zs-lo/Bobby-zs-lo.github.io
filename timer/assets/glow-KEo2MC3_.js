import{Ei as e,Hi as t,ai as n,bi as r,pi as i,xi as a}from"./index-CYHq_EMe.js";var o=`
float chance(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
`,s=`${o}
float soft(vec2 p) {
  vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(chance(i), chance(i + vec2(1, 0)), f.x), mix(chance(i + vec2(0, 1)), chance(i + vec2(1, 1)), f.x), f.y);
}
`,c=`
attribute vec4 aSpot;    // position, size
attribute vec4 aGlow;    // colour, strength
varying vec4 vGlow; varying vec2 vCorner; varying vec2 vSeed;
void main() {
  vGlow = aGlow; vCorner = position.xy; vSeed = fract(aSpot.yz * 0.13 + aSpot.xy * 0.07) * 9.0;
  vec4 at = viewMatrix * vec4(aSpot.xyz, 1.0);
  at.xy += position.xy * aSpot.w;
  gl_Position = projectionMatrix * at;
}
`,l={halo:`
varying vec4 vGlow; varying vec2 vCorner;
void main() {
  float r = length(vCorner);
  if (r > 1.0) discard;
  float fade = 1.0 - r;
  gl_FragColor = vec4(sRGBTransferOETF(vec4(vGlow.rgb, 1.0)).rgb * vGlow.a * fade * fade, 1.0);
}
`,spark:`
varying vec4 vGlow; varying vec2 vCorner;
void main() {
  float r = length(vCorner);
  if (r > 1.0) discard;
  float core = smoothstep(0.46, 0.34, r);
  float halo = (1.0 - r) * (1.0 - r) * 0.45;
  gl_FragColor = vec4(sRGBTransferOETF(vec4(mix(vGlow.rgb, vec3(1.0), core * 0.4), 1.0)).rgb, min(1.0, core + halo) * vGlow.a);
}
`,puff:`
varying vec4 vGlow; varying vec2 vCorner;
void main() {
  float r = length(vCorner);
  gl_FragColor = vec4(vGlow.rgb, vGlow.a * smoothstep(1.0, 0.55, r));
  #include <colorspace_fragment>
}
`,flame:`
varying vec4 vGlow; varying vec2 vCorner; varying vec2 vSeed;
${s}void main() {
  vec2 p = vCorner * 1.7 + vSeed;
  float torn = 0.62 * soft(p) + 0.38 * soft(p * 2.3 + 4.0), body = 1.0 - length(vCorner);
  float shown = smoothstep(0.0, 0.30, body + (torn - 0.62) * 0.95);
  gl_FragColor = vec4(vGlow.rgb * (0.75 + 0.75 * torn * body + 0.25), vGlow.a * shown);
  #include <colorspace_fragment>
}
`,bubble:`
varying vec4 vGlow; varying vec2 vCorner;
void main() {
  float r = length(vCorner);
  if (r > 1.0) discard;
  float edge = smoothstep(0.55, 0.92, r) * smoothstep(1.0, 0.94, r), shine = smoothstep(0.30, 0.12, length(vCorner - vec2(-0.36, 0.40)));
  gl_FragColor = vec4(mix(vGlow.rgb, vec3(1.0), shine), vGlow.a * min(1.0, 0.16 + 0.70 * edge + shine));
  #include <colorspace_fragment>
}
`},u=new Float32Array([-1,-1,0,1,-1,0,1,1,0,-1,1,0]),d=`
attribute vec4 aFrom, aTo;    // position, half width
attribute vec4 aGlow;         // colour, strength
varying vec4 vGlow; varying vec2 vCorner; varying vec2 vWide;     // place across times width, and width: so the sides stay straight
void main() {
  vGlow = aGlow; vCorner = position.xy;
  vec4 a = viewMatrix * vec4(aFrom.xyz, 1.0), b = viewMatrix * vec4(aTo.xyz, 1.0);
  vec2 along = b.xy - a.xy;
  along = length(along) > 0.0001 ? normalize(along) : vec2(0.0, 1.0);
  bool head = position.x > 0.0;
  vec4 at = head ? b : a;
  vWide = vec2(position.y, 1.0) * (head ? aTo.w : aFrom.w);
  at.xy += vec2(-along.y, along.x) * vWide.x;
  gl_Position = projectionMatrix * at;
}
`,f=`
varying vec4 vGlow; varying vec2 vCorner;
void main() {
  float across = 1.0 - smoothstep(0.35, 1.0, abs(vCorner.y));
  gl_FragColor = vec4(sRGBTransferOETF(vec4(vGlow.rgb, 1.0)).rgb, vGlow.a * across);
}
`,p=`
varying vec4 vGlow; varying vec2 vCorner; varying vec2 vWide;
void main() {
  float y = vWide.x / vWide.y, side = max(0.0, 1.0 - y * y), far = vCorner.x * 0.5 + 0.5;
  gl_FragColor = vec4(sRGBTransferOETF(vec4(vGlow.rgb, 1.0)).rgb * vGlow.a * side * side * pow(1.0 - far, 1.4) * smoothstep(0.0, 0.03, far), 1.0);
}
`;function m(o,s=`line`){let c=new a;c.setAttribute(`position`,new n(u,3)),c.setIndex([0,1,2,0,2,3]);let[l,m,g]=[`aFrom`,`aTo`,`aGlow`].map(e=>{let t=new r(new Float32Array(o*4),4).setUsage(i);return c.setAttribute(e,t),t}),_=new e(c,new t({vertexShader:d,fragmentShader:s===`shaft`?p:f,transparent:!0,depthWrite:!1,side:2,blending:s===`shaft`?2:1}));_.frustumCulled=!1,_.renderOrder=19;let v=0;return{mesh:_,begin(){v=0},add(e,t,n,r,i,a){v>=o||a<=.002||(l.setXYZW(v,e[0],e[1],e[2],t),m.setXYZW(v,n[0],n[1],n[2],r),g.setXYZW(v,i[0],i[1],i[2],a),v++)},end(){c.instanceCount=v,_.visible=v>0,v&&h([l,m,g],v)}}}function h(e,t){for(let n of e)n.clearUpdateRanges(),n.addUpdateRange(0,t*4),n.needsUpdate=!0}function g(o,s){let d=new a;d.setAttribute(`position`,new n(u,3)),d.setIndex([0,1,2,0,2,3]);let f=new r(new Float32Array(o*4),4).setUsage(i),p=new r(new Float32Array(o*4),4).setUsage(i);d.setAttribute(`aSpot`,f),d.setAttribute(`aGlow`,p);let m=new e(d,new t({vertexShader:c,fragmentShader:l[s],transparent:!0,depthWrite:!1,blending:s===`halo`?2:1}));m.frustumCulled=!1,m.renderOrder=20;let g=0;return{mesh:m,begin(){g=0},add(e,t,n,r,i,a){g>=o||a<=.002||(f.setXYZW(g,e,t,n,r),p.setXYZW(g,i[0],i[1],i[2],a),g++)},end(){d.instanceCount=g,m.visible=g>0,g&&h([f,p],g)}}}export{s as i,m as n,o as r,g as t};