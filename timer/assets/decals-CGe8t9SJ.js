import{Ci as w,Da as D,Ei as j,Fr as M,Hi as i,Jr as a,Ki as o,Li as s,Lr as c,Pr as l,Ri as u,Rr as d,Ta as f,Ur as p,Vr as m,ai as h,bi as g,di as _,ka as v,oi as y,pi as b,ti as ee,wi as x,xi as S}from"./index-DnnXmLpc.js";import{i as C}from"./models-Cysphycl.js";import{r as e}from"./glow-DqO_cHqD.js";var te=`varying vec2 vAt; void main() { vAt = position.xy; gl_Position = vec4(position.xy, 0.0, 1.0); }`,T=`
uniform vec3 uHue, uTo; uniform float uShape, uTime, uPower; varying vec2 vAt;
${e}
void main() {
  vec2 p = (vAt - uTo.xy) * vec2(uShape, 1.0); float r = length(p), a = (atan(p.y, p.x) / 6.28318 + 0.5) * 96.0, k = floor(a), one = chance(vec2(k, 1.0)), two = chance(vec2(k, 2.0));
  float inner = uTo.z * (0.80 + 0.9 * one), off = abs(fract(a) - 0.5) * 6.28318 / 96.0 * r, wide = (0.0015 + 0.0075 * two) * smoothstep(inner, inner + 0.9, r);
  float run = 0.55 + 0.45 * sin(r * 3.0 - uTime * 9.0 + one * 40.0), line = smoothstep(wide, wide * 0.4, off) * step(inner, r) * run * step(0.35, chance(vec2(k, 3.0)));
  gl_FragColor = vec4(sRGBTransferOETF(vec4(uHue, 1.0)).rgb * line * uPower * mix(1.0, 0.25, smoothstep(0.35, 0.75, vAt.y)), 1.0);
}
`,E=`uniform float uPower; void main() { gl_FragColor = vec4(0.05, 0.03, 0.14, 0.86 * uPower); }`;function t(){let e=()=>{let e=new y;return e.setAttribute(`position`,new h(new Float32Array([-1,-1,0,3,-1,0,-1,3,0]),3)),e},t={vertexShader:te,transparent:!0,depthWrite:!1,depthTest:!1},n={uHue:{value:new o},uTo:{value:new o},uShape:{value:1},uTime:{value:0},uPower:{value:0}},r={value:0},a=new j(e(),new i({...t,uniforms:n,fragmentShader:T,blending:2})),s=new j(e(),new i({...t,uniforms:{uPower:r},fragmentShader:E}));return a.frustumCulled=s.frustumCulled=!1,a.renderOrder=30,s.renderOrder=14,{meshes:[a,s],update(e,t,i,o,c,l){a.visible=i>.01,s.visible=o>.01,n.uHue.value.set(...t),n.uTo.value.set(...e),n.uPower.value=i,n.uShape.value=l,n.uTime.value=c,r.value=o}}}var O=390/844,k=[[O,[1,0]],[.6949152542372882,[.9,.03]],[1.4390243902439024,[.72,.12]],[2.164102564102564,[.62,.17]]],A=Math.PI/180;function n({eye:e,aim:t,roll:n,fov:r},i,a=k){let[o,s]=ee(a,i),l=i<.46208530805687204?O/i:1,u=m(e,t),d=c(u),f=Math.atan2(u[0],u[2]),p=Math.asin(u[1]/d),h=Math.tan(r*A/2)*o*l,g=p+Math.atan(h*s);return{target:[e[0]-Math.sin(f)*Math.cos(g)*d,e[1]-Math.sin(g)*d,e[2]-Math.cos(f)*Math.cos(g)*d],azimuth:f/A,elevation:g/A,fov:2*Math.atan(h)/A,distance:d,roll:n}}var ne=60;function r(e,t,[n,r],i,a){let o=Math.tan(i*Math.PI/360),s=Math.cos(a*Math.PI/180),c=Math.sin(a*Math.PI/180),u=n*o*O,f=r*o,h=u*s-f*c,g=u*c+f*s,_=p(m(t,e)),v=_;for(let e=0;e<8;e++){let e=p(l(v,[0,1,0])),t=l(e,v),n=M(_,v);v=p(d(d(v,e,M(_,e)/n-h),t,M(_,t)/n-g))}return d(e,v,ne)}var N=45,P=480,re=({hits:e},t)=>e.reduce((e,{ms:n,force:r})=>{let i=t-n;if(i<0||i>P)return e;let a=r*D(0,N,i)*(1-D(N,P,i)),o=v(41,Math.round(n))*2*Math.PI;return[e[0]+a*Math.cos(o),e[1]+a*Math.sin(o)]},[0,0]),ie=e=>{let t=e.matrixWorld.elements;return[[t[0],t[1],t[2]],[t[4],t[5],t[6]],[t[8],t[9],t[10]]]},F={transparent:!0,depthWrite:!1,blending:5,blendSrc:201,blendDst:203},I=`vec3(0.03, 0.08, 0.62)`,L=30,R=4,z=5,B={from:[.18,.18],beyond:1.28,most:1},V=`
attribute vec3 aOn; varying vec3 vOn;
void main() { vOn = aOn; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0); }
`,H=`
uniform vec3 uHue; uniform float uDeep; varying vec3 vOn;
void main() {
  float t = 1.0 - vOn.x, s = vOn.y, streak = 0.70 + 0.30 * sin(s * 40.0) * sin(s * 17.0 + 1.0), edge = exp(-pow((s - 0.86) / 0.07, 2.0));
  float body = smoothstep(0.0, 0.55, s) * (1.0 - smoothstep(0.90, 1.0, s)) * pow(t, 1.5) * streak;
  vec3 hot = mix(uHue, vec3(1.0), 0.8) * edge * t * 0.9, c = uHue * body * 0.95 + hot + mix(uHue, vec3(1.0), 0.8) * smoothstep(0.80, 1.0, t) * body * 0.7;
  vec3 full = sRGBTransferOETF(vec4(min(c, vec3(1.0)), 1.0)).rgb, deep = ${I} * min(1.0, body * 1.3) + sRGBTransferOETF(vec4(min(hot, vec3(1.0)), 1.0)).rgb * smoothstep(0.35, 0.85, t);
  gl_FragColor = vec4(mix(full, deep, uDeep) * vOn.z, 1.0);
}
`;function U({from:e,beyond:t,most:n}=B){let r=new y,s=new h(new Float32Array(465),3).setUsage(b),c=new h(new Float32Array(465),3).setUsage(b),l=[];for(let e=0;e<L;e++)for(let t=0;t<R;t++){let n=e*z+t,r=n+z;l.push(n,r,r+1,n,r+1,n+1)}r.setAttribute(`position`,s),r.setAttribute(`aOn`,c),r.setIndex(l);let u={value:new o},d={value:0},p=new j(r,new i({vertexShader:V,fragmentShader:H,uniforms:{uHue:u,uDeep:d},side:2,...F}));return p.frustumCulled=!1,p.renderOrder=17,{mesh:p,update(r,i,o,l){let m=Array.from({length:31},(e,t)=>i(t/L*210)*n);if(p.visible=m.some(e=>e>.01),p.visible){u.value.set(...o),d.value=l;for(let n=0;n<=L;n++){let i=f(e[0],e[1],(n/L)**.6),[o,l]=r(n/L*210);for(let e=0;e<z;e++){let r=e/R,u=n*z+e;s.setXYZ(u,...a(o,l,i+(t-i)*r)),c.setXYZ(u,n/L,r,m[n])}}s.needsUpdate=c.needsUpdate=!0}}}}function W(e,t){let n=t.map(([t,n])=>{let r=e.get(t);if(!r)throw Error(`There is no model "${t}"`);return{g:C(r),bone:n,points:r.position.length/3,index:r.index}}),r=n.reduce((e,t)=>e+t.points,0),i=n.reduce((e,t)=>e+t.index.length,0),a=new Float32Array(r*3),o=new Int8Array(r*3),s=new Uint8Array(r*4),c=new Float32Array(r*2),l=new Float32Array(r),u=new Uint32Array(i),d=0,f=0;for(let{g:e,bone:t,points:r,index:i}of n){a.set(e.getAttribute(`position`).array,d*3),o.set(e.getAttribute(`normal`).array,d*3),s.set(e.getAttribute(`color`).array,d*4);let n=e.getAttribute(`uv`);n&&c.set(n.array,d*2),l.fill(t,d,d+r);for(let e=0;e<i.length;e++)u[f+e]=i[e]+d;d+=r,f+=i.length}let p=new y;return p.setAttribute(`position`,new h(a,3)),p.setAttribute(`normal`,new h(o,3,!0)),p.setAttribute(`color`,new h(s,4,!0)),p.setAttribute(`uv`,new h(c,2)),p.setAttribute(`aBone`,new h(l,1)),p.setIndex(new h(u,1)),p}function G(e){return{...e,position:e.position.map((e,t)=>t%3==0?-e:e),normal:e.normal.map((e,t)=>t%4==0?-e:e),index:e.index.map((e,t,n)=>n[t%3==0?t:t%3==1?t+1:t-1])}}function K(e){let t=new Float32Array(e*12);return{uniform:{value:t},set(e,{at:n,way:[r,i,a],scale:o}){let s=e*12;for(let e=0;e<3;e++)t[s+e*4]=r[e]*o,t[s+e*4+1]=i[e]*o,t[s+e*4+2]=a[e]*o,t[s+e*4+3]=n[e]}}}var q=e=>`
attribute float aBone; uniform vec4 uBones[${e*3}];
varying vec3 vLocal, vTurn; varying float vKind;
vec3 hung(vec3 p, float w) { int b = int(aBone + 0.5) * 3; vec4 q = vec4(p, w); return vec3(dot(uBones[b], q), dot(uBones[b + 1], q), dot(uBones[b + 2], q)); }
`,J=`vTurn = objectNormal; vKind = uv.x * 6.0; objectNormal = normalize(hung(objectNormal, 0.0));`,ae=`vLocal = transformed; transformed = hung(transformed, 1.0);`,oe=`
varying vec3 vLocal, vTurn; varying float vKind;
bool isKind(float k) { return abs(vKind - k) < 0.4; }
`,se=`
uniform vec3 uHue; uniform float uStrength, uDeep; varying vec3 vLooks, vEye;
void main() {
  float edge = 1.0 - abs(dot(normalize(vLooks), normalize(vEye)));
  vec3 c = mix(uHue, vec3(1.0), pow(edge, 5.0) * 0.45) * (0.07 + 1.0 * pow(edge, 1.9));
  gl_FragColor = vec4(mix(sRGBTransferOETF(vec4(c, 1.0)).rgb, ${I} * min(1.0, 0.22 + 1.1 * pow(edge, 1.4)), uDeep) * uStrength, 1.0);
}
`,ce=(e,t)=>`
${e}varying vec3 vLooks, vEye;
void main() { vec3 looks; vec3 at = ${t}; vec4 seen = viewMatrix * vec4(at, 1.0); vLooks = mat3(viewMatrix) * looks; vEye = -seen.xyz; gl_Position = projectionMatrix * seen; }
`,le=()=>({uHue:{value:new o},uStrength:{value:0},uDeep:{value:0}}),Y=256,X=8,Z=.25;function ue(){let e=new Uint8Array(Y*Y),t=(e,t,n)=>v(23,((t+X)%X*X+(e+X)%X)*2+n),n=2*Math.PI/X;for(let r=0;r<e.length;r++){let i=(r%Y+.5)/Y*X,a=(Math.floor(r/Y)+.5)/Y*X,o=i+.16*Math.sin(a*n*3+1)+.07*Math.sin(i*n*7+a*n*5),s=a+.16*Math.sin(i*n*4+2)+.07*Math.sin(a*n*9-i*n*4),c=Math.floor(o),l=Math.floor(s),u={far:9,x:0,y:0},d=[];for(let e=-2;e<=2;e++)for(let n=-2;n<=2;n++){let r=c+n+t(c+n,l+e,0)-o,i=l+e+t(c+n,l+e,1)-s,a={far:Math.hypot(r,i),x:r,y:i};d.push(a),a.far<u.far&&(u=a)}let f=d.reduce((e,t)=>{let n=t.x-u.x,r=t.y-u.y,i=Math.hypot(n,r);return i<1e-6?e:Math.min(e,((t.x+u.x)*n+(t.y+u.y)*r)/(2*i))},9);e[r]=Math.min(1,f/Z)*255}let r=new _(e,Y,Y,s);return r.wrapS=r.wrapT=u,r.magFilter=w,r.minFilter=x,r.generateMipmaps=!0,r.needsUpdate=!0,r}var de=`
uniform sampler2D uCracks;
float crackAway(vec2 p) { return texture2D(uCracks, p / ${X}.0).r * ${Z.toFixed(2)}; }
`,et={crescent:0,slash:1,ring:2,star:3,halo:4,sign:5},tt=`
attribute vec3 aAt, aX, aY; attribute vec4 aInk, aLook;
varying vec2 vP; varying vec4 vInk; varying vec3 vLook;
void main() {
  vP = position.xy; vInk = aInk; vLook = aLook.xyz;
  vec4 seen = viewMatrix * vec4(aAt + aX * position.x + aY * position.y, 1.0); seen.xyz *= 1.0 - aLook.w;
  gl_Position = projectionMatrix * seen;
}
`,nt=`
varying vec2 vP; varying vec4 vInk; varying vec3 vLook;
${e}
float bell(float x, float w) { x /= w; return exp(-x * x); }
/** Uneven streaks along an arc. */
float streaks(float x, float seed) { float k = floor(x), f = smoothstep(0.0, 1.0, fract(x)); return mix(chance(vec2(k, seed)), chance(vec2(k + 1.0, seed)), f); }
void main() {
  vec2 p = vP; float age = vLook.y, seed = vLook.z, r = length(p), body = 0.0, core = 0.0;
  int ink = int(vLook.x + 0.5);
  if (ink == 0) {
    float s = atan(p.x, p.y) / 1.9, taper = max(0.0, 1.0 - s * s), thin = 1.0 - 0.65 * smoothstep(0.35, 1.0, age), wide = 0.40 * pow(taper, 1.2) * thin + 0.001, q = (0.93 - r) / wide, head = -1.15 + 2.5 * smoothstep(0.0, 0.22, age);
    float shown = 1.0 - smoothstep(head - 0.30, head, s);
    body = step(0.0, q) * step(q, 1.0) * pow(max(0.0, 1.0 - q), 1.7) * sqrt(taper) * (0.55 + 0.75 * streaks(q * 7.0, seed)) + 0.35 * bell(r - 0.94, 0.05) * taper;
    core = bell(r - 0.915, 0.022 * thin) * pow(taper, 0.7) + 0.5 * bell(r - 0.80, 0.010) * taper * thin;
    body *= 0.8 * shown; core *= shown;
  } else if (ink == 1) {
    float lens = max(0.0, 1.0 - p.x * p.x), head = -1.1 + 2.4 * smoothstep(0.0, 0.16, age), shown = 1.0 - smoothstep(head - 0.2, head, p.x), thin = 1.0 - 0.8 * smoothstep(0.30, 1.0, age);
    body = bell(p.y, 0.42 * lens * thin + 0.01) * lens * 0.8 * shown; core = bell(p.y, 0.10 * lens * thin + 0.004) * sqrt(lens) * shown;
  } else if (ink == 2) {
    float a = atan(p.y, p.x), wave = r + 0.018 * sin(a * 7.0 + seed) + 0.010 * sin(a * 13.0 - seed * 2.0);
    body = bell(wave - 0.86, 0.055) * (0.65 + 0.5 * sin(a * 3.0 + seed)) + 0.07 * smoothstep(0.30, 0.86, wave) * step(wave, 0.86); core = 0.6 * bell(wave - 0.875, 0.014);
    body *= 1.0 - smoothstep(0.93, 1.0, r);
  } else if (ink == 3) {
    float n = 26.0, a = (atan(p.y, p.x) / 6.28318 + 0.5) * n, near = 0.0;
    for (int i = -1; i <= 1; i++) {
      float cell = mod(floor(a) + float(i), n), one = chance(vec2(cell, seed)), two = chance(vec2(cell, seed + 3.0)), far = mod(cell, 3.0) < 0.5 ? 0.70 + 0.30 * one : 0.22 + 0.35 * one;
      float off = abs(a - floor(a) - float(i) - 0.25 - 0.5 * two) * 6.28318 / n * r, w = 0.045 * (0.5 + one) * max(0.0, 1.0 - r / far);
      near += w > 0.0 ? smoothstep(w, w * 0.35, off) * (1.0 - r / far) : 0.0;
    }
    body = near * 1.2 + 0.32 * pow(max(0.0, 1.0 - r), 3.5); core = bell(r, 0.085) * 1.3 + near * 0.35;
  } else if (ink == 4) body = pow(max(0.0, 1.0 - r), 2.2);
  else {
    float a = atan(p.y, p.x) + age, tick = abs(fract(a * 24.0 / 6.28318) - 0.5), w = fwidth(r) + 0.004;
    body = bell(r - 0.95, w + 0.004) + bell(r - 0.80, w) * 0.8 + bell(r - 0.42, w) * 0.7 + step(0.83, r) * step(r, 0.92) * smoothstep(0.30, 0.22, tick) * step(0.35, chance(vec2(floor(a * 24.0 / 6.28318), seed)));
    vec2 q = vec2(cos(a), sin(a)) * r; float three = min(abs(q.y + 0.40), min(abs(q.x * 0.866 - q.y * 0.5 + 0.40), abs(-q.x * 0.866 - q.y * 0.5 + 0.40)));
    body += bell(three, w) * step(r, 0.80) * 0.8; core = 0.25 * body;
  }
  vec3 c = vInk.rgb * body + (vInk.rgb * 0.25 + 0.75) * core;
  gl_FragColor = vec4(sRGBTransferOETF(vec4(min(c, vec3(1.0)), 1.0)).rgb * vInk.a, 1.0);
}
`,rt=new Float32Array([-1,-1,0,1,-1,0,1,1,0,-1,1,0]),Q=3,$=4;function it(e){let t=new S;t.setAttribute(`position`,new h(rt,3)),t.setIndex([0,1,2,0,2,3]);let n=(n,r)=>{let i=new g(new Float32Array(e*r),r).setUsage(b);return t.setAttribute(n,i),i},r=n(`aAt`,Q),a=n(`aX`,Q),o=n(`aY`,Q),s=n(`aInk`,$),c=n(`aLook`,$),l=[r,a,o,s,c],u=new j(t,new i({vertexShader:tt,fragmentShader:nt,side:2,...F}));u.frustumCulled=!1,u.renderOrder=18;let d=0;return{mesh:u,begin(){d=0},add({ink:t,at:n,x:i,y:l,color:u,power:f,age:p,seed:m=0,pull:h=0}){d>=e||f<=.004||(r.setXYZ(d,...n),a.setXYZ(d,...i),o.setXYZ(d,...l),s.setXYZW(d,...u,f),c.setXYZW(d,et[t],p,m,h),d++)},end(){t.instanceCount=d,u.visible=d>0;for(let e of l)e.clearUpdateRanges(),e.addUpdateRange(0,d*e.itemSize),e.needsUpdate=d>0}}}export{r as _,le as a,ie as b,ae as c,K as d,W as f,k as g,F as h,se as i,oe as l,U as m,de as n,ce as o,G as p,ue as r,J as s,it as t,q as u,re as v,t as x,n as y};