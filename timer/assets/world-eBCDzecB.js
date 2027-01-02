import{Aa as O,Ai as te,Ca as re,Da as e,Di as i,Ea as a,Ei as o,Fa as s,Hi as c,Ia as l,Ja as u,Ki as d,La as f,Li as p,Ma as ee,Na as m,Ni as h,Oa as t,Pa as g,Pi as _,Ri as v,Sa as ne,Ta as n,Vi as y,Ya as b,Za as x,_a as ie,ba as ae,ca,ea,fa as ce,ga as le,ja as S,ka as ue,la as C,ma as de,pa as w,qa as T,qi as E,ua,va as tt,wa as nt,wi as D,xa as rt,ya as it}from"./index-CkoTjgdp.js";import{a as at,i as ot}from"./models-BDBGG02s.js";import{t as st}from"./mirror-Q_Km-TWa.js";import{n as ct,t as r}from"./tiles-ZutIqIee.js";var k=(e,t,n,r)=>({ms:e,eye:t,to:n,fov:r}),A={upright:{eye:[0,2.7,3.4],to:[0,4.3,-17],fov:58},sideways:{eye:[0,2.7,3.4],to:[0,4.9,-17],fov:45}},lt=[k(0,[-1.5,.2,38.5],[0,7.6,17],62),k(1700,[-1.5,1.2,26],[0,3.8,17],56),k(3300,[-.7,1.7,23.6],[0,4,14],58),k(4900,[0,2.6,18.6],[0,9.6,0],65),k(6500,[0,3.9,13.2],[0,17,-4.5],72),k(9100,[0,8.4,12.4],[0,9.2,-14],69),k(11100,[0,7.4,9.4],[0,5.6,-16],63),k(ie,A.upright.eye,A.upright.to,A.upright.fov)],j=[k(0,[-3.4,.2,36.5],[0,6,17],46),k(1700,[-2.1,1.2,25.4],[0,2.9,17],44),k(3300,[-.8,1.6,23.2],[0,3,14],48),k(4900,[0,2.4,18.6],[0,8.4,0],55),k(6500,[0,3.7,13.2],[0,16.4,-4],60),k(9100,[0,8.2,12.4],[0,8.2,-14],55),k(11100,[0,7,9.4],[0,5.6,-16],50),k(ie,A.sideways.eye,A.sideways.to,A.sideways.fov)],M=.46,N=2.16,P=({eye:e,to:t,fov:n})=>[...e,...t,n],ut=e=>({eye:[e[0],e[1],e[2]],to:[e[3],e[4],e[5]],fov:e[6]}),F=(e,t,n)=>{let r=P(e),i=P(t);return ut(r.map((e,t)=>T(e,i[t],n)))},dt=e=>Math.min(1,Math.max(0,Math.log(e/M)/Math.log(N/M)));function I(e,t){let n=Math.min(e.length-2,Math.max(0,e.findLastIndex(e=>e.ms<=t))),r=e[n],i=e[n+1],a=i.ms-r.ms,o=Math.min(1,Math.max(0,(t-r.ms)/a)),s=t=>{let n=e[t-1],r=e[t+1];if(!n||!r)return null;let i=P(n),a=P(r);return i.map((e,t)=>(a[t]-e)/(r.ms-n.ms))},c=s(n),l=s(n+1),u=P(r),d=P(i),f=o*o,p=f*o;return ut(u.map((e,t)=>(2*p-3*f+1)*e+(p-2*f+o)*a*(c?.[t]??0)+(3*f-2*p)*d[t]+(p-f)*a*(l?.[t]??0)))}var en=(e,t)=>F(I(lt,e),I(j,e),dt(t)),tn=e=>F(A.upright,A.sideways,dt(e)),L={back:[20,4],up:[.6,.2],looksUp:[4.2,2.6],ms:16e3},nn=2300;function rn({eye:e,to:t,fov:n},r){let i=Math.cos(r*S),a=Math.sin(r*S),o=([e,t,n])=>[e*i-n*a,t,e*a+n*i];return{eye:o(e),to:o(t),fov:n}}function an({eye:e,to:t,fov:n}){let[r,i,a]=[e[0]-t[0],e[1]-t[1],e[2]-t[2]],o=Math.hypot(r,i,a),s=180/Math.PI;return{target:t,azimuth:Math.atan2(r,a)*s,elevation:Math.asin(i/o)*s,fov:n,distance:o}}var R=e=>e.toFixed(5),z=`
#define STEP ${R(S)}
uniform sampler2D uGlass; uniform float uTime, uCaught, uSun; uniform vec3 uLamps[4], uFires[4]; uniform vec4 uHaze; uniform vec2 uSheet; uniform vec3 uGold;
${r}
/** Have the candles at this place caught fire? */
float caught(vec2 at) { return smoothstep(0.0, 2.5, uCaught - distance(at, vec2(${R(n[0])}, ${R(n[1])}))); }
/** A place in one window of the sheet; in: 0 to 1 from its lower left corner. */
vec2 onSheet(float window, vec2 p) { return vec2(mod(window, ${R(m[0])}) + p.x, ${R(m[1])} - 1.0 - floor(window / ${R(m[0])}) + p.y) * uSheet; }
/** The colour that falls from a window near a height: the picture, very blurred. */
vec3 tintOf(float window, float across, float y) { return textureLod(uGlass, onSheet(window, clamp(vec2(across / ${R(g.wide)} + 0.5, (y - ${R(g.sill)}) / ${R(g.high)}), 0.24, 0.80)), 5.6).rgb; }
`,B=`${z}
vec3 filmed(vec3 c) { c *= 0.92; return clamp(c * (2.35 * c + 0.05) / (c * (2.30 * c + 0.62) + 0.13), 0.0, 1.0); }
/** Haze by distance, then the curve of a film, then the screen. */
vec4 seen(vec3 c, float far) { c = mix(c, uHaze.rgb, 1.0 - exp(-far * uHaze.a)); return vec4(sRGBTransferOETF(vec4(filmed(c), 1.0)).rgb, 1.0); }
`,V=`
vec3 mirrored(vec3 at, vec3 r, vec3 tint) {
  float up = r.y, bay = atan(r.x, -r.z) / STEP, off = abs(fract(bay + 0.5) - 0.5), lit = caught(at.xz);
  vec3 c = mix(vec3(0.030, 0.024, 0.050), vec3(0.085, 0.070, 0.130), smoothstep(-0.6, 0.7, up)) + uLamps[0] * (0.10 + 0.42 * smoothstep(0.1, 1.0, up));
  c += tint * uLamps[1] * 1.5 * smoothstep(0.30, 0.20, off) * smoothstep(-0.12, 0.02, up) * smoothstep(0.62, 0.45, up);
  c += uLamps[2] * 0.9 * smoothstep(0.24, 0.16, off) * smoothstep(0.55, 0.66, up) * smoothstep(0.92, 0.80, up);
  vec3 to = normalize(vec3(${R(O[0])}, ${R(O[1])}, ${R(O[2])}) - at); float near = max(dot(r, to), 0.0);
  c += uLamps[0] * (2.2 * pow(near, 12.0) + 11.0 * pow(near, 160.0));
  c += uLamps[3] * lit * 1.6 * pow(max(0.0, 1.0 - abs(up + 0.02) * 3.4), 3.0) * (0.35 + 0.65 * smoothstep(0.30, 0.42, off));
  return c;
}
vec3 mirroredOutside(vec3 at, vec3 r) {
  vec3 c = mix(vec3(0.020, 0.022, 0.060), vec3(0.075, 0.105, 0.30), smoothstep(-0.5, 0.8, r.y)) * 1.2;
  for (int i = 0; i < 2; i++) { vec3 to = normalize(vec3(i == 0 ? -5.1 : 5.1, 1.2, 24.6) - at); float near = max(dot(r, to), 0.0); c += uFires[0] * (0.35 * pow(near, 5.0) + 2.4 * pow(near, 50.0)); }
  c += uFires[2] * (0.5 * pow(max(dot(r, normalize(vec3(-0.55, 0.72, 0.50))), 0.0), 10.0) + 3.0 * pow(max(dot(r, normalize(vec3(-0.55, 0.72, 0.50))), 0.0), 120.0));
  return c + uFires[1] * 0.7 * smoothstep(0.35, 0.95, -r.z) * smoothstep(-0.4, 0.1, r.y);
}
`,on=`
attribute vec4 light; attribute float aBay; attribute vec3 aTiles, aShine;
varying vec3 vAt, vLight, vShine; varying vec2 vHere; flat varying vec3 vTiles;
${z}
void main() {
  vec4 l = light * light; float s = sin(aBay * STEP), c = cos(aBay * STEP);
  vHere = vec2(position.x, -position.z); vAt = vec3(position.x * c - position.z * s, position.y, position.x * s + position.z * c); vTiles = aTiles; vShine = aShine;
  vLight = l.x * uLamps[0] + l.y * uLamps[1] * 0.16 * vec3(0.8, 0.7, 1.0) + l.z * uLamps[2] + l.w * uLamps[3] * caught(vAt.xz);
  gl_Position = projectionMatrix * viewMatrix * vec4(vAt, 1.0);
}
`,sn=`
uniform sampler2D uMirrored; uniform mat4 uSeen; uniform vec3 uStands;
varying vec3 vAt, vLight, vShine; varying vec2 vHere; flat varying vec3 vTiles;
${B}
const float TAU = 6.2831853;
float px;                                                                          // size of a point of the screen, in metres
float fill(float d) { return smoothstep(px, -px, d); }
float line(float d, float wide) { return smoothstep(wide + px, wide - px, abs(d)) * min(1.0, wide / px + 0.35); }
/** Distance to the edge of a star with n long points; below 0 inside. */
float star(float r, float a, float n, float outer, float inner, float turn) {
  float half_ = 3.14159265 / n, w = abs(mod(a + turn * half_ + half_, 2.0 * half_) - half_);
  vec2 p = r * vec2(cos(w), sin(w)), tip = vec2(outer, 0.0), notch = inner * vec2(cos(half_), sin(half_)), way = notch - tip;
  return dot(p - tip, normalize(vec2(-way.y, way.x))) * (way.x < 0.0 ? -1.0 : 1.0);
}
/** The mirror's picture, a little blurred, more so up and down: that is how light smears on a polished floor. */
vec3 polished(vec2 at) {
  vec3 c = vec3(0.0); float sum = 0.0;
  for (int i = -3; i <= 3; i++) { float k = float(i), w = exp(-k * k * 0.16); vec3 one = pow(texture2D(uMirrored, at + vec2(0.0, 0.0050 * k), 1.6).rgb, vec3(2.1)); c += one * w; sum += w; }
  c /= sum; return c * (1.0 + 0.7 * dot(c, vec3(0.33)));
}
struct Inlay { vec3 stone; float gold; };
Inlay pattern(vec2 at) {
  float r = length(at), a = atan(at.x, -at.y), bay = a / STEP;
  vec3 night = vec3(0.020, 0.024, 0.085), blue = vec3(0.045, 0.060, 0.20), pale = vec3(0.34, 0.31, 0.46), wine = vec3(0.12, 0.022, 0.075);
  vec3 c = night; float g = 0.0, d;
  if (r < 9.4) {
    c = mix(night, blue, step(0.0, sin(a * 24.0)) * 0.55);                         // rays between the points
    d = star(r, a, 12.0, 8.9, 4.4, 1.0); c = mix(c, blue * 1.25, fill(d)); g = max(g, line(d, 0.016));
    d = star(r, a, 12.0, 7.4, 2.9, 0.0); c = mix(c, wine, fill(d)); g = max(g, line(d, 0.020));
    d = star(r, a, 6.0, 6.2, 1.9, 0.0); { float w = abs(mod(a + TAU / 12.0, TAU / 6.0) - TAU / 12.0), s = step(0.0, sin(a * 6.0)); c = mix(c, mix(pale, pale * 0.45, s), fill(d)); } g = max(g, line(d, 0.024));
    d = r - 1.15; c = mix(c, night, fill(d)); g = max(g, line(d, 0.030)); g = max(g, line(r - 0.95, 0.015));
    d = star(r, a, 8.0, 0.86, 0.36, 0.0); g = max(g, fill(d));
  } else if (r < 10.9) {                                                           // a ring of diamonds
    c = pale * 0.62; float k = fract(bay * 4.0) - 0.5; d = (abs(k) * 1.33 + abs(r - 10.15) * 0.95) - 0.50; c = mix(c, night, fill(d)); g = max(g, line(d, 0.022));
    g = max(g, fill(star(length(vec2(k * 1.33, r - 10.15)), atan(k * 1.33, r - 10.15), 4.0, 0.24, 0.08, 0.0)));
  } else {                                                                         // slabs towards the windows
    vec2 k = vec2(bay * 6.0, (r - 10.9) / 1.02); float odd = mod(floor(k.x) + floor(k.y), 2.0); c = mix(night * 1.1, blue * 0.85, odd);
    vec2 e = abs(fract(k) - 0.5); g = max(g, line((0.5 - e.y) * 1.02, 0.010)); g = max(g, line((0.5 - e.x) * r * STEP / 6.0, 0.010));
  }
  g = max(g, max(line(r - 9.4, 0.030), line(r - 10.9, 0.030))); g = max(g, max(line(r - 9.58, 0.012), line(r - 10.72, 0.012)));
  return Inlay(c, g);
}
/** The light of the own window as it lies on the floor: long, soft, and wider the further it falls. */
vec3 pool() {
  float out_ = ${(16+g.deep).toFixed(2)} - vHere.y, high = out_ * 1.02, soft_ = clamp(1.6 + out_ * 0.22, 1.6, 4.6);
  vec2 p = vec2(vHere.x / (${g.wide.toFixed(2)} * (1.0 + out_ * 0.012)) + 0.5, (high - ${g.sill.toFixed(2)}) / ${g.high.toFixed(2)});
  float in_ = smoothstep(-0.02, 0.07, p.x) * smoothstep(1.02, 0.93, p.x) * smoothstep(-0.01, 0.04, p.y) * smoothstep(1.02, 0.80, p.y);
  return textureLod(uGlass, onSheet(vTiles.y, clamp(p, 0.01, 0.99)), soft_).rgb * in_ * (1.0 - 0.45 * p.y) * vShine.y;
}
void main() {
  vec3 away = cameraPosition - vAt, v = normalize(away); float far = length(away);
  px = max(fwidth(vAt.x), fwidth(vAt.z)) * 0.75;
  Inlay in_ = pattern(vAt.xz); vec4 vein = tile(vAt.xz * 0.55), fine = tile(vAt.xz * 2.7);
  vec3 stone = in_.stone * (0.60 + 0.75 * vein.b) + vec3(0.10, 0.09, 0.15) * smoothstep(0.62, 0.95, tile(vAt.xz * 0.35 + vein.b * 0.4).g) * 0.35;
  vec2 to = vAt.xz - uStands.xy; float shadow = 1.0 - uStands.z * 0.72 * exp(-dot(to, to) * 2.6);
  vec2 back = normalize(uStands.xy + vec2(0.0001)) * -1.0; float along = dot(to, back), wide = length(to - back * along) / (0.34 + 0.10 * max(along, 0.0));
  float falls = 1.0 - uStands.z * 0.55 * smoothstep(1.0, 0.35, wide) * smoothstep(-0.3, 0.2, along) * smoothstep(4.2, 0.6, along);
  vec3 e = vLight * shadow + pool() * uLamps[1] * 1.5 * shadow * falls, c = stone * e;
  vec2 bump = (fine.rg - 0.5) * 0.0007 + (vein.rg - 0.5) * 0.0018;
  vec4 s = uSeen * vec4(vAt.x + bump.x * far, vAt.y, vAt.z + bump.y * far, 1.0);
  vec3 other = polished(s.xy / s.w);
  float edge = pow(1.0 - max(v.y, 0.0), 4.0), shine = mix(0.16, 0.86, edge) * (0.78 + 0.3 * fine.b);
  c = c * (1.0 - 0.5 * edge) + other * shine * mix(vec3(0.86, 0.88, 1.0), vec3(1.0, 0.78, 0.42) * 1.25, in_.gold);
  c += in_.gold * uGold * (e * 0.55 + 0.010);
  gl_FragColor = seen(c, far);
}
`,H=`
attribute vec4 light; varying vec3 vAt, vLight;
${z}
void main() { vec4 l = light * light; vAt = position; vLight = l.x * uFires[0] + l.y * uFires[1] + l.z * uFires[2] + l.w * uFires[3]; vLight /= 1.0 + 0.42 * max(vLight.r, max(vLight.g, vLight.b)); gl_Position = projectionMatrix * viewMatrix * vec4(vAt, 1.0); }
`,U=`
uniform sampler2D uMirrored; uniform mat4 uSeen; varying vec3 vAt, vLight;
${B}
void main() {
  vec3 away = cameraPosition - vAt, v = normalize(away); float far = length(away);
  vec2 p = vAt.xz / 1.25; p.x += 0.5 * mod(floor(p.y), 2.0); vec2 e = abs(fract(p) - 0.5), w = fwidth(p) + 0.001; float gap = max(smoothstep(0.485 - w.x, 0.485, e.x), smoothstep(0.482 - w.y, 0.482, e.y)) * exp(-far * 0.03);
  float tone = fract(sin(dot(floor(p), vec2(127.1, 311.7))) * 43758.5453), wet = smoothstep(0.36, 0.60, tile(vAt.xz * 0.13).b + 0.05 - gap * 0.3), grain = tile(vAt.xz * 1.9).b;
  vec3 stone = vec3(0.16, 0.17, 0.30) * (0.62 + 0.42 * tone) * (0.65 + 0.7 * grain) * (1.0 - 0.62 * gap) * mix(1.0, 0.55, wet);
  vec2 bump = (tile(vAt.xz * 1.1).rg - 0.5) * mix(0.040, 0.004, wet);
  vec4 s = uSeen * vec4(vAt.x + bump.x * far * 0.4, vAt.y, vAt.z + bump.y * far * 0.4, 1.0);
  vec3 other = pow(texture2D(uMirrored, s.xy / s.w).rgb, vec3(2.1)); other *= 1.0 + 0.7 * dot(other, vec3(0.33));
  float edge = pow(1.0 - max(v.y, 0.0), 4.0);
  gl_FragColor = seen(stone * vLight + other * mix(0.10, 0.62, edge) * mix(0.35, 1.0, wet), far);
}
`,cn=(e,t)=>new C({vertexShader:H,fragmentShader:U,uniforms:{...e,...t}}),ln=86*Math.PI/180,un=320,dn=`
attribute vec4 color; varying vec3 vAt, vNormal, vOut; varying vec2 vUv; varying float vPlain;
void main() { vUv = uv; vPlain = color.a; vOut = normal; vNormal = mat3(modelMatrix) * normal; vAt = (modelMatrix * vec4(position, 1.0)).xyz; gl_Position = projectionMatrix * viewMatrix * vec4(vAt, 1.0); }
`,er=`
uniform sampler2D uDoor, uForm; uniform float uOpen; uniform vec3 uLeafX; varying vec3 vAt, vNormal, vOut; varying vec2 vUv; varying float vPlain;
${B}${V}
vec3 fireLight(vec3 n, vec3 v, vec3 metal, float gloss) {
  vec3 c = vec3(0.0);
  for (int i = 0; i < 2; i++) {
    vec3 to = vec3(i == 0 ? -5.1 : 5.1, 1.9, 24.6) - vAt; float far = length(to); to /= far; float falls = 26.0 / (far * far + 10.0);
    c += uFires[0] * falls * (metal * max(dot(n, to), 0.0) * 0.75 + metal * pow(max(dot(n, normalize(to + v)), 0.0), 26.0) * gloss * 1.6);
  }
  return c;
}
void main() {
  vec3 away = cameraPosition - vAt, v = normalize(away), n = normalize(vNormal), metal = texture2D(uDoor, vUv).rgb; float far = length(away), carved = step(vPlain, 0.004);
  if (carved > 0.5) { vec2 form = vec2(texture2D(uForm, vec2(vUv.x * 0.5, vUv.y)).r, texture2D(uForm, vec2(vUv.x * 0.5 + 0.5, vUv.y)).r) * 2.0 - 1.0; n = normalize(uLeafX * form.x * 1.5 + vec3(0.0, form.y * 1.5, 0.0) + n * sqrt(max(0.05, 1.0 - dot(form, form)))); }
  else metal = vec3(0.86, 0.50, 0.15) * mix(0.36, 1.0, step(0.9, abs(vOut.x)));      // the rings are darker than the gilded edges
  float gold = smoothstep(0.10, 0.55, metal.r), outside = step(${(e-1).toFixed(2)}, cameraPosition.z);
  vec3 moon = normalize(vec3(-0.55, 0.72, 0.50)), c = fireLight(n, v, metal, mix(0.45, 0.35 + gold, carved));
  c += uFires[2] * metal * (0.55 * max(dot(n, moon), 0.0) + 0.9 * gold * pow(max(dot(n, normalize(moon + v)), 0.0), 40.0));
  c += mix(mirrored(vAt, reflect(-v, n), vec3(0.6, 0.45, 0.7)), mirroredOutside(vAt, reflect(-v, n)), outside) * mix(vec3(0.10), metal, gold) * (0.18 + 0.42 * gold);
  c += metal * (uLamps[0] * 0.16 + uLamps[3] * caught(vAt.xz) * 0.18) * (1.0 - outside) + metal * vec3(0.018, 0.020, 0.045);
  // light through the gap runs along the edges that look at it
  c += uFires[1] * uOpen * metal * smoothstep(1.5, 0.0, abs(vAt.x)) * (mix(0.06, 0.45, carved) + 1.1 * max(0.0, -n.x * sign(vAt.x)));
  gl_FragColor = seen(c, far);
}
`,tr=`varying vec3 vWay; void main() { vWay = position; gl_Position = projectionMatrix * viewMatrix * vec4(position + cameraPosition, 1.0); }`,nr=`
varying vec3 vWay;
${B}
float dots(vec2 p, float share, float size) { vec2 id = floor(p), f = fract(p) - 0.5; float r = fract(sin(dot(id, vec2(127.1, 311.7))) * 43758.5453), s = fract(r * 91.7); vec2 off = (vec2(fract(r * 17.3), fract(r * 53.9)) - 0.5) * 0.7; return step(1.0 - share, r) * smoothstep(size, 0.0, length(f - off)) * (0.35 + 0.65 * s) * (0.8 + 0.2 * sin(uTime * (0.6 + s * 1.4) + r * 90.0)); }
void main() {
  vec3 w = normalize(vWay); float a = atan(w.x, -w.z), e = asin(w.y), up = smoothstep(-0.05, 1.1, e);
  vec3 c = mix(vec3(0.042, 0.036, 0.130), vec3(0.005, 0.008, 0.040), pow(up, 0.6));
  float band = exp(-pow((e - 0.72 - a * 0.42) * 2.6, 2.0)), cloud = tile(vec2(a * 3.2, e * 3.6 + a) + 2.0).b;
  c += band * (vec3(0.055, 0.050, 0.16) + vec3(0.10, 0.055, 0.14) * smoothstep(0.45, 0.8, cloud)) * 0.8;
  vec2 p = vec2(a, e) * 26.0; c += vec3(0.80, 0.88, 1.0) * (dots(p, 0.16, 0.10) * 1.2 + dots(p * 2.1 + 7.0, 0.20 + 0.25 * band, 0.13) * 0.45) * smoothstep(0.0, 0.25, e);
  vec3 moon = normalize(vec3(0.125, 0.70, -0.71)); float d = acos(clamp(dot(w, moon), -1.0, 1.0));
  float disc = smoothstep(0.056, 0.054, d); vec2 q = vec2(a, e) * 5.0;
  c = mix(c, vec3(1.0, 0.94, 0.80) * (0.34 + 0.75 * smoothstep(0.25, 0.75, tile(q).b)), disc); c += vec3(0.42, 0.46, 0.80) * (0.17 * exp(-d * 11.0) + 0.045 * exp(-d * 2.6));
  float veil = smoothstep(0.50, 0.82, tile(vec2(a * 1.9 + uTime * 0.004, e * 5.0)).a * 0.6 + tile(vec2(a * 4.6 + uTime * 0.007, e * 11.0)).b * 0.5) * smoothstep(0.95, 0.10, e);
  c = mix(c, vec3(0.036, 0.036, 0.110) + vec3(0.20, 0.20, 0.33) * exp(-d * 4.0), veil * 0.6);
  gl_FragColor = seen(c, 0.0);
}
`,rr=`varying vec2 vPlace; void main() { vPlace = uv * 2.0 - 1.0; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,ir=`
uniform float uOpen, uFlood; varying vec2 vPlace;
${B}
void main() {
  float gap = 0.012 + uOpen * 0.42, high = smoothstep(1.0, 0.45, abs(vPlace.y + 0.12)), side = max(0.0, abs(vPlace.x) - gap), ray = 0.75 + 0.5 * tile(vec2(vPlace.y * 5.0 + vPlace.x * 1.5, uTime * 0.12)).b;
  float a = (exp(-side * side * 160.0) * 0.80 + exp(-side * 5.5) * 0.26 * ray) * high * smoothstep(1.0, 0.7, abs(vPlace.x));
  gl_FragColor = vec4(vec3(1.0, 0.74, 0.36) * a * uFlood, 1.0);
}
`,W=new Float32Array([-1,-1,0,1,-1,0,1,1,0,-1,1,0]);function ar(e){let t=new c,n=Object.values(e)[0];t.setAttribute(`position`,new o(W,3)),t.setIndex([0,1,2,0,2,3]);for(let[n,r]of Object.entries(e))t.setAttribute(n,new y(Float32Array.from(r.flat()),r[0].length));return t.instanceCount=n.length,t}var or=(e,t,n,r,i)=>{let a=new E(e,new C({vertexShader:t,fragmentShader:n,uniforms:r,transparent:!0,depthWrite:!1,side:2,blending:2}));return a.frustumCulled=!1,a.renderOrder=i,a},sr=`
attribute vec4 aSpot; attribute vec2 aKind;
varying vec2 vCorner; varying float vBurns, vSeed, vKind;
${z}
void main() {
  vCorner = position.xy; vSeed = aKind.y; vKind = aKind.x;
  float flicker = 0.90 + 0.07 * sin(uTime * 7.3 + aKind.y * 60.0) * sin(uTime * 3.1 + aKind.y * 23.0) + 0.05 * sin(uTime * 11.0 + aKind.y * 90.0);
  vBurns = (aKind.x < 0.5 ? caught(aSpot.xz) : aKind.x < 1.5 ? smoothstep(0.15 * aKind.y, 0.4 + 0.5 * aKind.y, uSun) : aKind.x < 2.5 ? 1.0 : uSun) * flicker;
  vec4 at = viewMatrix * vec4(aSpot.xyz, 1.0);
  at.xy += position.xy * aSpot.w * (aKind.x > 1.5 ? vec2(1.0, 1.0) : vec2(1.0));
  at.z += 0.12;
  gl_Position = vBurns < 0.01 ? vec4(2.0, 2.0, 2.0, 1.0) : projectionMatrix * at;
}
`,cr=`
varying vec2 vCorner; varying float vBurns, vSeed, vKind;
${B}
void main() {
  float r = length(vCorner); if (r > 1.0) discard;
  float halo = pow(1.0 - r, 2.6); vec3 c;
  if (vKind > 2.5) {
    float a = atan(vCorner.y, vCorner.x), rays = 0.7 + 0.3 * sin(a * 12.0 + uTime * 0.10) * sin(a * 5.0 - uTime * 0.07);
    c = vec3(1.0, 0.70, 0.34) * (halo * 0.95 * rays + 0.9 * smoothstep(0.30, 0.16, r)) * 0.8;
  } else if (vKind < 1.5) {
    vec2 p = vCorner * 6.4; p.x += 0.10 * sin(uTime * 5.0 + vSeed * 50.0 + p.y * 1.4) * (p.y + 0.6); p.y -= 0.10;
    float wide = 0.44 * sqrt(clamp((p.y + 0.75) / 0.75, 0.0, 1.0)) * clamp((1.55 - p.y) / 1.55, 0.0, 1.0), flame = smoothstep(wide, wide * 0.35, abs(p.x)) * step(-0.75, p.y) * step(p.y, 1.55);
    c = vec3(1.0, 0.50, 0.16) * halo * 0.34 + mix(vec3(1.0, 0.50, 0.12), vec3(1.0, 0.93, 0.70), flame * smoothstep(1.4, -0.3, p.y)) * flame * 1.25;
  } else {
    vec2 p = vCorner * vec2(2.3, 1.75) + vec2(0.0, 0.72); float rise = uTime * 1.25;
    float torn = tile(vec2(p.x * 1.5 + vSeed * 5.0, p.y * 0.9 - rise)).a * 0.6 + tile(vec2(p.x * 3.2 - vSeed * 3.0, p.y * 1.9 - rise * 1.7)).b * 0.4;
    float wide = 0.62 * sqrt(clamp(p.y + 0.22, 0.0, 1.0) * 1.2) * clamp(1.35 - p.y * 0.72, 0.0, 1.0), body = wide - abs(p.x) - (1.0 - torn) * (0.16 + 0.42 * max(p.y, 0.0));
    float hot = smoothstep(0.0, 0.34, body) * smoothstep(-0.20, -0.05, p.y);
    c = vec3(1.0, 0.36, 0.08) * halo * 0.42 + mix(vec3(1.0, 0.26, 0.03), vec3(1.0, 0.86, 0.42), smoothstep(0.35, 1.0, hot)) * smoothstep(0.02, 0.30, hot) * 1.2;
  }
  gl_FragColor = vec4(c * vBurns, 1.0);
}
`,lr=.82,ur=4.6,dr=`
attribute vec4 aFrom, aTo; attribute float aBeam;                                 // place and half width; below 0 moonlight, or the bay of a window
varying vec2 vCorner; varying float vBeam, vWide;
${z}
void main() {
  vCorner = position.xy; vBeam = aBeam;
  vec4 a = viewMatrix * vec4(aFrom.xyz, 1.0), b = viewMatrix * vec4(aTo.xyz, 1.0), at = position.y > 0.0 ? a : b;
  vec2 along = a.xy - b.xy; float l = length(along); along = l > 0.001 ? along / l : vec2(0.0, 1.0);
  vWide = position.y > 0.0 ? aFrom.w : aTo.w; at.xy += vec2(along.y, -along.x) * position.x * vWide;
  gl_Position = projectionMatrix * at;
}
`,ei=`
varying vec2 vCorner; varying float vBeam, vWide;
${B}
void main() {
  float side = 1.0 - vCorner.x * vCorner.x, down = 0.5 - 0.5 * vCorner.y, dust = tile(vec2(vCorner.x * 1.2 + vBeam, down * 1.6 - uTime * 0.012)).b;
  float a = side * side * smoothstep(0.0, 0.10, down) * pow(1.0 - down, 1.25) * (0.45 + 1.0 * dust);
  gl_FragColor = vec4(sRGBTransferOETF(vec4(uLamps[2] * a * 0.20, 1.0)).rgb * a, 1.0);
}
`,ti=150,ni=`
attribute vec4 aSpot; varying vec2 vCorner; varying float vLit;
${z}
void main() {
  vCorner = position.xy; float s = aSpot.w;
  vec3 at = aSpot.xyz + vec3(sin(uTime * 0.11 + s * 40.0), sin(uTime * 0.07 + s * 70.0) * 1.4, cos(uTime * 0.09 + s * 90.0)) * 0.9;
  at.y = mod(at.y + uTime * 0.05 * (s - 0.3), 15.0);
  vLit = (0.35 + 0.65 * pow(0.5 + 0.5 * sin(uTime * (0.35 + s * 0.5) + s * 200.0), 3.0)) * (0.35 + 0.65 * uSun);
  vec4 seenAt = viewMatrix * vec4(at, 1.0); vLit *= smoothstep(0.8, 2.6, -seenAt.z);
  seenAt.xy += position.xy * (0.030 + 0.045 * s); gl_Position = projectionMatrix * seenAt;
}
`,ri=`varying vec2 vCorner; varying float vLit; void main() { float r = max(0.0, 1.0 - length(vCorner)); gl_FragColor = vec4(vec3(1.0, 0.86, 0.58) * r * r * vLit * 0.85, 1.0); }`,G=`
attribute vec4 color, light;
#ifdef BAYS
attribute float aBay; attribute vec3 aTiles, aShine;
#endif
varying vec3 vAt, vHere, vNormal, vHereNormal, vAlbedo, vLight, vTint; varying vec2 vUv; flat varying float vKind;
${z}
void main() {
  vec4 l = light * light;
  vHere = position; vHereNormal = normal; vUv = uv; vAlbedo = color.rgb; vKind = floor(color.a * 255.0 + 0.5);
  vec3 at = position, n = normal;
#ifdef BAYS
  float s = sin(aBay * STEP), c = cos(aBay * STEP);
  at.xz = vec2(at.x * c - at.z * s, at.x * s + at.z * c); n.xz = vec2(n.x * c - n.z * s, n.x * s + n.z * c);
  float bay = atan(position.x, -position.z) / STEP, over = smoothstep(0.28, 0.72, abs(bay)) * step(3.0, length(position.xz));
  vec3 own = tintOf(aTiles.y, position.x, position.y) * aShine.y, next = bay > 0.0 ? tintOf(aTiles.z, position.x - 8.0, position.y) * aShine.z : tintOf(aTiles.x, position.x + 8.0, position.y) * aShine.x;
  vTint = mix(own, next, over);
#else
  vTint = vec3(0.50, 0.40, 0.62);
#endif
#ifdef OUTSIDE
  vLight = l.x * uFires[0] + l.y * uFires[1] + l.z * uFires[2] + l.w * uFires[3];
  vLight /= 1.0 + 0.42 * max(vLight.r, max(vLight.g, vLight.b));                   // close to the fire
#else
  vLight = l.x * uLamps[0] + l.y * uLamps[1] * (vTint * 1.9 + 0.10) + l.z * uLamps[2] + l.w * uLamps[3] * caught(at.xz);
#endif
  vAt = (modelMatrix * vec4(at, 1.0)).xyz; vNormal = mat3(modelMatrix) * n;
  gl_Position = projectionMatrix * viewMatrix * vec4(vAt, 1.0);
}
`,K=`
varying vec3 vAt, vHere, vNormal, vHereNormal, vAlbedo, vLight, vTint; varying vec2 vUv; flat varying float vKind;
${B}${V}
float slot(float x, float wide) { float d = abs(fract(x - 0.5) - 0.5), w = fwidth(x) + 0.0001; return 1.0 - smoothstep(wide, wide + w * 1.2, d); }
void main() {
  vec3 n = normalize(vNormal), away = cameraPosition - vAt, v = normalize(away), a = vAlbedo, c;
  if (dot(n, v) < 0.0) n = -n;
  float far = length(away); int kind = int(vKind + 0.5);
  vec3 side = abs(vHereNormal); vec2 q = side.y > 0.72 ? vHere.xz : side.x > side.z ? vHere.zy : vHere.xy;
  if (kind == 3 || kind == 4) {                                                   // gold and iron
    float worn = tile(q * 2.3).b; vec3 r = reflect(-v, normalize(n + (tile(q * 5.0).rgb - 0.5) * 0.04)), metal = kind == 3 ? vec3(1.0, 0.64, 0.20) : vec3(0.46, 0.48, 0.60);
    float edge = pow(1.0 - max(dot(n, v), 0.0), 5.0);
#ifdef OUTSIDE
    vec3 seenIn = mirroredOutside(vAt, r);
#else
    vec3 seenIn = mirrored(vAt, r, vTint);
#endif
    float reach = min(1.0, 0.10 + 2.6 * dot(vLight, vec3(0.33)));                 // where hardly any light comes, there is little to mirror
    c = seenIn * mix(metal, vec3(1.0), edge) * (0.62 + 0.5 * worn) * reach + metal * vLight * (kind == 3 ? 0.55 : 0.16) * (0.7 + 0.6 * worn);
  } else if (kind == 10) {                                                        // the painted vault
    vec3 paint = texture2D(uGlass, onSheet(11.0, vec2(vUv.x, vUv.y))).rgb;
    float gold = smoothstep(0.02, 0.30, paint.r - paint.b), glint = tile(vUv * vec2(40.0, 86.0) + v.xz * 5.0).r;
    c = paint * (vLight * 1.25 + vec3(0.050, 0.055, 0.12)) + gold * vec3(1.0, 0.74, 0.34) * (vLight * 0.55 + 0.05) * smoothstep(0.35, 0.95, glint) * 2.2;
  } else if (kind == 6) {                                                         // glass that is not one of the worlds
#ifdef OUTSIDE
    c = texture2D(uGlass, onSheet(10.0, vUv)).rgb * 1.55;
#else
    c = texture2D(uGlass, onSheet(9.0, vUv)).rgb * (0.55 + 0.30 * tile(vUv * 1.6 + uTime * 0.012).b) * uLamps[2] * 2.1;
#endif
  } else if (kind == 7) {                                                         // what shines by itself
#ifdef OUTSIDE
    vec2 lead = abs(fract(mat2(0.707, 0.707, -0.707, 0.707) * q * 1.5) - 0.5);       // light behind leaded glass
    c = a * a * (0.55 + 0.55 * tile(q * 0.35).b) * (1.0 - 0.85 * smoothstep(0.44, 0.47, max(lead.x, lead.y)));
#else
    if (vAt.y > 32.0) a *= vec3(0.13, 0.20, 0.52);                                  // the night sky
    float burns = vAt.y > 32.0 ? 0.8 : length(vAt.xz) < 5.4 ? uSun : caught(vAt.xz);
    vec3 hot = length(vAt.xz) < 5.4 && vAt.y < 32.0 ? mix(vec3(1.5, 0.72, 0.20), vec3(2.6, 2.0, 1.15), pow(max(dot(n, v), 0.0), 1.6)) : a * 1.6;
    c = mix(a * vec3(0.05, 0.05, 0.10), hot, burns);
#endif
  } else {
    float grain = tile(q * 0.9).b * 0.6 + tile(q * 4.1).b * 0.4; a *= 0.62 + 0.72 * grain;
    float open = 1.0;
    if (kind == 1) {                                                              // courses of blocks
      vec2 p = q / vec2(1.7, 0.72); p.x += 0.5 * mod(floor(p.y), 2.0); vec2 id = floor(p + 0.5);
      open = 1.0 - 0.45 * max(slot(p.x + 0.5, 0.010), slot(p.y + 0.5, 0.022)) * exp(-far * 0.008);
      a *= 0.80 + 0.40 * fract(sin(dot(floor(p), vec2(127.1, 311.7))) * 43758.5453);
    } else if (kind == 2) {
      vec2 p = vAt.xz / vec2(1.5, 1.5); open = 1.0 - 0.40 * max(slot(p.x, 0.012), slot(p.y, 0.012)); a *= 0.80 + 0.40 * fract(sin(dot(floor(p + 0.5), vec2(27.1, 61.7))) * 43758.5453);
    }
    if (kind == 8) a *= 0.50 + 0.35 * tile(q * 1.3).r;
    c = a * vLight * open;
    float edge = pow(1.0 - max(dot(n, v), 0.0), 4.0);                             // stone that hands have polished for centuries
    if (kind != 8 && kind != 9) c += (dot(vLight, vec3(0.30)) + 0.02) * vTint * edge * 0.30;
    if (kind == 9) c = vec3(0.002, 0.002, 0.006);
  }
  gl_FragColor = seen(c, far);
}
`;function ii(e,t){return new C({vertexShader:G,fragmentShader:K,uniforms:e,side:2,defines:t===`bays`?{BAYS:1}:t===`outside`?{OUTSIDE:1}:{}})}function q(e,t){let n=new c;for(let[t,r]of Object.entries(e.attributes))n.setAttribute(t,r);n.setIndex(e.index);let[r,i,a]=[[`aBay`,1],[`aTiles`,3],[`aShine`,3]].map(([e,t])=>{let r=new y(new Float32Array(12*t),t).setUsage(_);return n.setAttribute(e,r),r}),o=new E(n,t);return o.frustumCulled=!1,{mesh:o,show(e){e.forEach((e,t)=>{r.setX(t,e.bay),i.setXYZ(t,...e.tiles),a.setXYZ(t,...e.shine)}),n.instanceCount=e.length,o.visible=e.length>0;for(let e of[r,i,a])e.needsUpdate=!0}}}var J=4,ai=1.75,oi=[`visitor-stand`,`visitor-push`,...Array.from({length:J},(e,t)=>`visitor-walk-${t}`)],si=`
attribute vec4 color; varying vec3 vAt, vNormal, vAlbedo; flat varying float vKind; varying float vHigh;
${z}
void main() {
  vec3 p = position; float hang = clamp(0.75 - p.y, 0.0, 1.0); p.x += hang * hang * 0.012 * sin(uTime * 1.1 + p.z * 9.0); p.z += hang * hang * 0.010 * sin(uTime * 0.83 + p.x * 11.0);
  vAlbedo = color.rgb; vKind = floor(color.a * 255.0 + 0.5); vHigh = p.y; vNormal = mat3(modelMatrix) * normal; vAt = (modelMatrix * vec4(p, 1.0)).xyz;
  gl_Position = projectionMatrix * viewMatrix * vec4(vAt, 1.0);
}
`,ci=`
uniform float uOutside, uFront, uShine, uGate; uniform vec3 uTowards;
varying vec3 vAt, vNormal, vAlbedo; flat varying float vKind; varying float vHigh;
${B}${V}
void main() {
  vec3 away = cameraPosition - vAt, v = normalize(away), n = normalize(vNormal); if (dot(n, v) < 0.0) n = -n;
  float far = length(away), edge = pow(1.0 - max(dot(n, v), 0.0), 3.0); vec3 tint = tintOf(uFront, 0.0, 6.0) * uShine, e, r = reflect(-v, n);
  // in the hall: the window in front, the chandelier above, the candles on both sides, and what the floor throws back
  vec3 lamp = normalize(vec3(0.0, 17.5, 0.0) - vAt), inside = uLamps[0] * (0.30 * max(dot(n, lamp), 0.0) + 0.05) + tint * uLamps[1] * (0.95 * max(dot(n, uTowards) * 0.8 + 0.2, 0.0) + 0.9 * edge + 0.05) + uLamps[2] * 0.10 * max(n.y, 0.0);
  inside += uLamps[3] * caught(vAt.xz) * (0.10 + 0.16 * abs(n.x)) + vec3(0.020, 0.018, 0.040);
  vec3 outside = uFires[2] * (0.60 * max(dot(n, normalize(vec3(-0.55, 0.72, 0.50))), 0.0) + 0.04) + uFires[1] * uGate * (1.0 * max(-n.z, 0.0) + 1.3 * edge);
  for (int i = 0; i < 2; i++) { vec3 to = vec3(i == 0 ? -5.1 : 5.1, 1.2, 24.6) - vAt; float d = length(to); outside += uFires[0] * max(dot(n, to / d), 0.0) * 30.0 / (d * d + 14.0); }
  e = mix(inside, outside, uOutside);
  vec3 c = vAlbedo * e * (0.86 + 0.28 * tile(vec2(vHigh * 30.0, atan(n.x, n.z) * 6.0)).b) + vAlbedo * edge * dot(e, vec3(0.2));
  if (vKind > 2.5 && vKind < 3.5) c = mix(mirrored(vAt, r, tint), mirroredOutside(vAt, r), uOutside) * vec3(1.0, 0.70, 0.29) * 0.8 + vec3(1.0, 0.68, 0.27) * e * 0.55;
  if (vKind > 8.5) c = vec3(0.001);
  gl_FragColor = seen(c * mix(0.62, 1.0, smoothstep(0.0, 0.5, vHigh)), far);
}
`,li=`
attribute vec4 color;                                                              // middle of the pane, and a number of its own
uniform float uTile, uParts; varying vec2 vPlace; varying vec3 vAt, vNormal; varying float vOwn, vGone;
${z}
void main() {
  vec2 size = vec2(${g.wide.toFixed(3)}, ${g.high.toFixed(3)}), middle = (color.rg - vec2(0.5, 0.0)) * size;
  vPlace = position.xy / size + vec2(0.5, 0.0); vOwn = color.b;
  vec2 from = middle - vec2(0.0, 4.6); float far = length(from), goes = smoothstep(0.0, 1.0, clamp(uParts * 1.9 - far * 0.13 - color.b * 0.18, 0.0, 1.0));
  vec3 p = position; float turn = goes * (color.b - 0.5) * 5.0, c = cos(turn), s = sin(turn), tip = goes * (fract(color.b * 7.0) - 0.5) * 5.0;
  p.xy -= middle; p.xy *= 1.0 - 0.45 * goes; p.xy = mat2(c, s, -s, c) * p.xy; p.z += p.x * sin(tip); p.x *= cos(tip);
  p.xy += middle + normalize(from + vec2(0.001)) * goes * (2.4 + 2.2 * color.b); p.z += goes * goes * (3.0 + 7.0 * fract(color.b * 13.0));
  vGone = goes;
  // no pane lies quite even, so each catches the light at another moment
  vNormal = normalize(mat3(modelMatrix) * normalize(vec3((color.b - 0.5) * 0.30 + goes * sin(tip), (fract(color.b * 5.0) - 0.5) * 0.30, 1.0)));
  vAt = (modelMatrix * vec4(p, 1.0)).xyz;
  gl_Position = projectionMatrix * viewMatrix * vec4(vAt, 1.0);
}
`,ui=`
uniform float uTile, uShine, uRush; varying vec2 vPlace; varying vec3 vAt, vNormal; varying float vOwn, vGone;
${B}
void main() {
  vec3 away = cameraPosition - vAt, v = normalize(away), c = texture2D(uGlass, onSheet(uTile, vPlace)).rgb;
  float cloud = tile(vPlace * vec2(1.3, 2.7) + vec2(uTime * 0.020, uTime * 0.006)).b, wave = tile(vPlace * vec2(7.0, 15.0) + vOwn * 7.0).b;
  float lit = (0.62 + 0.66 * cloud) * (0.80 + 0.36 * vOwn) * (0.84 + 0.32 * wave) + 0.16 * sin(uTime * (0.5 + vOwn) + vOwn * 40.0) * vOwn;
  // whoever turns fast sees the windows as soft colours, not as flickering panes
  c = mix(c, textureLod(uGlass, onSheet(uTile, clamp(vPlace, 0.06, 0.94)), 4.6).rgb, uRush); lit = mix(lit, 0.98, uRush);
  c = mix(vec3(dot(c, vec3(0.30, 0.55, 0.15))), c, 1.22); c = max(c, 0.0); c = c * c * 0.55 + c * 0.62;   // glass is deeper in colour than paint
  c *= lit * uShine * 1.35;
  vec3 r = reflect(-v, vNormal), to = normalize(vec3(0.0, 17.5, 0.0) - vAt); float near = max(dot(r, to), 0.0);
  c += uLamps[0] * (0.05 * pow(near, 6.0) + 0.55 * pow(near, 90.0)) + uLamps[3] * caught(vAt.xz) * 0.03 * pow(1.0 - max(dot(vNormal, v), 0.0), 2.0);
  c += vec3(1.0, 0.92, 0.74) * vGone * 0.9;
  gl_FragColor = seen(c, length(away) * 0.6);
}
`,di=`
uniform float uTile, uParts, uShine, uRush; varying vec2 vPlace;
${B}
void main() {
  float far = length((vPlace - vec2(0.5, 0.47)) * vec2(${g.wide.toFixed(2)}, ${g.high.toFixed(2)})), open = smoothstep(0.0, 1.0, uParts * 2.2 - far * 0.16);
  vec3 tint = textureLod(uGlass, onSheet(uTile, clamp(vPlace, 0.2, 0.8)), 5.0).rgb;
  gl_FragColor = seen(vec3(0.004, 0.004, 0.010) + tint * (0.012 + 0.75 * uRush * uShine) + (tint * 1.4 + vec3(1.0, 0.86, 0.62) * smoothstep(3.4, 0.0, far)) * open * 1.7, 0.0);
}
`,se=`varying vec2 vPlace; void main() { vPlace = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,ta=`
uniform float uTile, uShine, uParts; varying vec2 vPlace;
${B}
void main() {
  vec2 p = (vPlace - 0.5) * 2.0; float r = length(max(abs(p) - vec2(0.18, 0.40), 0.0) / vec2(0.82, 0.60)), soft_ = max(0.0, 1.0 - r);
  vec3 tint = textureLod(uGlass, onSheet(uTile, vec2(0.5, clamp(vPlace.y * 1.3 - 0.15, 0.25, 0.75))), 6.0).rgb;
  gl_FragColor = vec4(sRGBTransferOETF(vec4(tint, 1.0)).rgb * soft_ * soft_ * (0.17 * uShine + 0.5 * uParts), 1.0);
}
`,na=[.25,420],Y={chandelier:[.62,.4,.22],windows:[1.05,1,1.12],moon:[.2,.3,.68],candles:[1.5,.78,.3]},X={bowls:[2.3,.94,.25],gate:[2.4,1.5,.62],moon:[.15,.215,.46],rose:[.75,.5,.62]},ra={inside:[.022,.018,.07,.008],outside:[.02,.024,.075,.0055]},ia=262922,aa=3.6,oa=1.35,sa={low:[[-.55,0,.55],[12.6,18.4],[0,t]],post:[[.34,.5,.66],[12.6,17.8],[0,21]],high:[[-.62,0,.62],[3,19],[t-1,34]]},oe=[{where:`film`,filmMs:le.swing+700},{where:`film`,filmMs:le.unseen[0]},{where:`hall`},{where:`entering`,enterMs:D*.4}];function la(e,{visit:t,worlds:n,pictures:r}){let c=null,y=()=>c??t(),k=at(e),A=new ca,lt=new h,j=e=>ot(k.get(e)),M=function(e,t){return{uGlass:{value:e.glass},uTiles:{value:t},uTime:{value:0},uLamps:{value:[new w,new w,new w,new w]},uFires:{value:[new w,new w,new w,new w]},uCaught:{value:0},uSun:{value:0},uHaze:{value:new de},uStands:{value:new w},uGold:{value:new te(1,.72,.3)},uSheet:{value:new ce(1/m[0],1/m[1])}}}(r,ct()),N=ii(M,`bays`),P=ii(M,`inside`),ut=ii(M,`outside`),F=q(j(`low`),N),I=q(j(`post`),N),R=q(j(`high`),N),z=new E(j(`middle`),P),B=new E(j(`door-wall`),P),V=new E(j(`front`),ut),H=function(e,t){let n=new v,r=new ea(g.wide+.3,g.high+.3),i=new ea(g.wide*2.5,g.high*1.55),a=new v,o={value:0},s=Array.from({length:12},(a,s)=>{let c={uTile:{value:0},uShine:{value:0},uParts:{value:0}},l={...t,...c,uRush:o},u=new v,d=new E(e[0],new C({vertexShader:li,fragmentShader:ui,uniforms:l,side:2})),f=new E(r,new C({vertexShader:se,fragmentShader:di,uniforms:l})),p=new E(i,new C({vertexShader:se,fragmentShader:ta,uniforms:l,transparent:!0,depthWrite:!1,blending:2}));return d.frustumCulled=!1,f.position.set(0,g.high/2,-.05),p.position.set(0,g.high/2,1.15),p.renderOrder=5,u.add(d,f,p),u.position.set(Math.sin(s*S)*(16+g.deep),g.sill,-Math.cos(s*S)*(16+g.deep)),u.rotation.y=-s*S,n.add(u),{slot:u,panes:d,bloom:p,own:c}});return a.visible=!1,a.add(...e.map(e=>new E(e,s[0].panes.material))),n.add(a),{group:n,blooms:s.map(e=>e.bloom),show(t,n,r,i,a){o.value=b(.35,1.6,Math.abs(r));for(let{slot:e}of s)e.visible=!1;for(let{bay:r,tiles:o,shine:c}of t){let{slot:t,panes:l,own:u}=s[r];t.visible=!0,l.geometry=e[o[1]],u.uTile.value=o[1],u.uShine.value=c[1],u.uParts.value=r===n?b(0,1,i/a)*1.35:0}}}}(n.map(e=>j(`${e}-window`)),M),U=function(e,t){let{low:n,rest:r}=function(e){let t=t=>{let n=e.get(t);return Array.from({length:n.position.length/3},(e,t)=>[n.position[t*3],n.position[t*3+1],n.position[t*3+2],n.color[t*4+3]/127.5])},n=0,r=(e,r)=>r.flatMap(r=>{let i=Math.cos(r*S),a=Math.sin(r*S);return t(e).map(([e,t,r,o])=>[e*i-r*a,t+.05,e*a+r*i,o*lr,0,x(5,n++)])}),i=Array.from({length:12},(e,t)=>(7+t)%12);return{low:r(`low-flames`,i),rest:[...r(`high-flames`,i),...t(`lamp-flames`).map(([e,t,r,i])=>[e,t+.08,r,i*lr*1.15,1,x(6,n++)]),[...O,ur,3,.5],...nt.map(([e,t,n],r)=>[e,t+1.15,n,2.6,2,.2+r*.5])]}}(e),i=e=>or(ar({aSpot:e.map(e=>e.slice(0,4)),aKind:e.map(e=>e.slice(4))}),sr,cr,t,12),a=i(n),o=i(r),c=or(function(){let e=[{from:[0,33.5,0,2.7],to:[1.5,20.5,-1,4.4],beam:-1},...Array.from({length:12},(e,t)=>{let[n,r]=s(t,17.2),[i,a]=s(t+.25,7);return{from:[n,20.6,r,1.5],to:[i,5,a,2.6],beam:t}})];return ar({aFrom:e.map(e=>e.from),aTo:e.map(e=>e.to),aBeam:e.map(e=>[e.beam])})}(),dr,ei,t,9),l=or(ar({aSpot:Array.from({length:ti},(e,t)=>{let[n,r]=s(x(8,t)*12,Math.sqrt(x(9,t))*14);return[n,x(10,t)*15,r,x(11,t)]})}),ni,ri,t,14),u=n.length/12;return{meshes:[a,o,c,l],rays:c,dust:l,withDoors(e){a.geometry.instanceCount=n.length-(e?u:0)}}}(k,M),W=function(e,t){let n=oi.map(t=>e.get(t)),r=n[0],a=r.position.length/3,s=new i,c=new o(new Float32Array(a*3),3).setUsage(_),l=new o(new Float32Array(a*3),3).setUsage(_);s.setAttribute(`position`,c),s.setAttribute(`normal`,l),s.setAttribute(`color`,new o(r.color,4,!0)),s.setIndex(new o(r.index,1));let u={uOutside:{value:0},uFront:{value:0},uShine:{value:1},uGate:{value:0},uTowards:{value:new w(0,0,-1)}},d=new E(s,new C({vertexShader:si,fragmentShader:ci,uniforms:{...t,...u},side:2,transparent:!0}));d.renderOrder=16,d.frustumCulled=!1,d.scale.setScalar(ee);let f=``;return{mesh:d,update({x:e,z:r,yaw:i,far:o,walking:s,pushing:p,front:ee,shine:m,outside:h,gate:te}){let g=(o/ai%1+1)%1*J,_=Math.floor(g),v=(g-_)**2*(3-2*(g-_));(function(e){let t=e.map(e=>e.toFixed(3)).join();if(t===f)return;f=t;let r=c.array,i=l.array;r.fill(0),i.fill(0),e.forEach((e,t)=>{if(e<5e-4)return;let{position:o,normal:s}=n[t];for(let t=0;t<a;t++)for(let n=0;n<3;n++)r[t*3+n]+=o[t*3+n]*e,i[t*3+n]+=s[t*4+n]/127*e}),c.needsUpdate=l.needsUpdate=!0})([Math.max(0,1-s-p),p,...Array.from({length:J},(e,t)=>s*(t===_?1-v:t===(_+1)%J?v:0))]),d.position.set(e,0,r),d.rotation.y=Math.PI-i,u.uOutside.value=h,u.uFront.value=ee,u.uShine.value=m,u.uGate.value=te,u.uTowards.value.set(Math.sin(i),.25,-Math.cos(i)).normalize(),t.uStands.value.set(e,r,1)}}}(k,M),G=function(e,t,n){let r=new v,i={value:0},o={value:0},s=e.map((e,o)=>{let s={value:new w(1,0,0)},c=new E(e,new C({vertexShader:dn,fragmentShader:er,uniforms:{...t,uDoor:{value:n.door},uForm:{value:n.doorForm},uOpen:i,uLeafX:s},side:2}));return c.position.set((o?1:-1)*a.wide/2,0,a.z),r.add(c),{leaf:c,uLeafX:s,side:o?1:-1}}),c=new E(new ua(un,24,16),new C({vertexShader:tr,fragmentShader:nr,uniforms:t,side:1,depthWrite:!1}));c.frustumCulled=!1,c.renderOrder=-5;let l=new E(new ea(9,13),new C({vertexShader:rr,fragmentShader:ir,uniforms:{...t,uOpen:i,uFlood:o},transparent:!0,depthWrite:!1,blending:2}));return l.position.set(0,4.9,a.z+.3),l.renderOrder=15,{doors:r,sky:c,flood:l,update(e,t){for(let{leaf:t,uLeafX:n,side:r}of s)t.rotation.y=r*-1*e*ln,n.value.set(Math.cos(t.rotation.y),0,-Math.sin(t.rotation.y));i.value=e,o.value=.85*b(.004,.1,e)*(1-.6*b(.08,.4,e))*(1-b(.35,.9,e))*(1-t),l.visible=o.value>.003}}}([j(`leaf--1`),j(`leaf-1`)],M,r),K=0,la=[],Z=st(()=>[Q.mesh,$,U.dust,U.rays,G.flood,...H.blooms,...la],{height:()=>K,soft:!0}),et=function(e,t){return new C({vertexShader:on,fragmentShader:sn,uniforms:{...e,...t}})}(M,Z.uniforms),Q=q(j(`floor`),et),$=new E(j(`ground`),cn(M,Z.uniforms));Q.mesh.onBeforeRender=(e,t,n)=>{K===0&&Z.draw(e,A,n)},$.onBeforeRender=(e,t,n)=>{K===-1.44&&Z.draw(e,A,n)},Q.mesh.renderOrder=$.renderOrder=1,V.frustumCulled=z.frustumCulled=!1,A.background=new te(ia),A.add(G.sky,F.mesh,I.mesh,R.mesh,z,B,V,Q.mesh,$,G.doors,H.group,W.mesh,G.flood,...U.meshes),et.addEventListener(`dispose`,()=>Z.dispose());let da=function(){let e=new p,t=new d,n=new w,r=([e,t,n])=>Array.from({length:12},(r,i)=>e.flatMap(e=>t.flatMap(t=>n.map(n=>{let[r,a]=s(i+e,t);return[r,n,a]})))),i={low:r(sa.low),post:r(sa.post),high:r(sa.high)},a=(t,r)=>e.planes.some(e=>t.every(([t,i,a])=>e.distanceToPoint(n.set(t,i*r,a))<0));return{turnTo(n){n.updateMatrixWorld(),e.setFromProjectionMatrix(t.multiplyMatrices(n.projectionMatrix,n.matrixWorldInverse))},sees:(e,t)=>{let n=i[e][t];return!a(n,1)||!a(n,-1)}}}(),eo=[V,$,G.sky],to=e=>e.where!==`door`&&e.where!==`film`;return{scene:A,sun:lt,clip:na,sway:0,rehearse(e){let n=t();for(let t of oe)t.where===`film`&&to(n)||(c={...n,filmMs:ie,...t},e());c=null},views:[[1,an(tn(1))]],look:(e,t,n)=>an(function(e,t,n){let r=e.place-e.first;if(!to(e))return function(e,t,n){let{eye:r,to:i,fov:a}=en(e,n),o=(1-u(0,L.ms,t))**2*(1-b(0,nn,e)),s=([e,t])=>T(e,t,dt(n))*o;return{eye:[r[0],r[1]+s(L.up),r[2]+s(L.back)],to:[i[0],i[1]+s(L.looksUp),i[2]],fov:a}}(e.filmMs,e.waitedMs,n);let{eye:i,to:a,fov:o}=tn(n),s=t.ambientMs/1e3,c=+!t.calm,l=e.enterMs/D,d=l**2.2*17.5;return rn({eye:[i[0]+c*.1*Math.sin(s*.31),i[1]+c*.05*Math.sin(s*.43+1)+2.3*b(0,1,l),i[2]-d],to:[a[0],a[1]+c*.04*Math.sin(s*.37),a[2]-d],fov:o+9*b(.2,1,l)},r)}(y(),e,n)),update(e,{camera:t}){let r=y(),i=!to(r),o=r.place-r.first,c=t.position.z,u=function(e){let t=ne(e.filmMs),n=rt(e.filmMs),[r,i,a,o]=M.uLamps.value,[s,c,l,u]=M.uFires.value;r.set(...Y.chandelier).multiplyScalar(t),i.set(...Y.windows),a.set(...Y.moon).multiplyScalar(T(1.35,1,t)),o.set(...Y.candles);let d=b(.25,1,n);return s.set(...X.bowls),c.set(...X.gate).multiplyScalar(b(.004,.12,n)*T(1,.35,d)),l.set(...X.moon),u.set(...X.rose),M.uCaught.value=ae(e.filmMs),M.uSun.value=t,G.update(n,t),n}(r),d=!i||r.filmMs>le.push,p=i&&c>a.z-.4;M.uTime.value=e.calm?0:e.ambientMs/1e3;let ee=i?b(a.z-5,a.z+5,c):0;M.uHaze.value.fromArray(ra.inside.map((e,t)=>T(e,ra.outside[t],ee))),function(e,t){let r=e.place-e.first,i=re(e.filmMs),o=f(Math.round(e.place),n.length);if(!to(e)){W.update({...i,yaw:0,front:o,shine:1,outside:b(a.z-2.5,a.z+.2,i.z),gate:+(t>.004)});return}let[c,l]=s(r+Math.atan2(tt,-it)/S,Math.hypot(tt,it)),u=Math.min(1,Math.abs(e.speed)*1.6);W.update({x:c,z:l,yaw:r*S+Math.sign(e.speed)*.95*u,far:Math.abs(r)*S*-it*oa,walking:u,pushing:0,front:o,shine:1,outside:0,gate:0})}(r,u),W.mesh.visible=r.enterMs<D*.55;let m=Array.from({length:12},(e,t)=>{let i=l(t,o)+r.first,a=e=>.74+.36*(1-b(0,1,Math.abs(e-r.place)));return{bay:t,tiles:[f(i-1,n.length),f(i,n.length),f(i+1,n.length)],shine:[a(i-1),a(i),a(i+1)]}});da.turnTo(t);let h=e=>d?m.filter(({bay:t})=>(!i||c<a.z||Math.cos(t*S)>.4)&&(!i||e!==`low`||t!==6)&&da.sees(e,t)):[];F.show(h(`low`)),I.show(h(`post`)),R.show(h(`high`)),Q.show(d?m:[]),H.show(h(`low`),(Math.round(o)%12+12)%12,r.speed,r.enterMs,D),B.visible=i&&d,z.visible=d,G.doors.visible=i;for(let e of eo)e.visible=i&&c>a.z-1.5;U.withDoors(i),U.rays.visible=U.dust.visible=d&&!p,la=d?t.position.y<aa?[R.mesh,z,...eo]:eo:[],K=i&&!d?ue:0}}}export{la as createHall};