import{Di as C,Ei as D,Gi as k,Hi as M,Mi as i,Pi as a,Si as o,Vi as s,Wi as c,Ya as l,Za as u,aa as d,ai as f,ci as p,hi as m,ia as h,ii as g,la as _,ni as v,pa as y,qa as ee,qi as b,ti as x,ui as S}from"./index-CkoTjgdp.js";import{r as e}from"./glow-DLFqS4ST.js";var w=390/844,T=[[w,[1,0]],[.6949152542372882,[.9,.03]],[1.4390243902439024,[.72,.12]],[2.164102564102564,[.62,.17]]],E=Math.PI/180;function t({eye:e,aim:t,roll:n,fov:r},i,a=T){let[s,c]=o(a,i),l=i<.46208530805687204?w/i:1,u=p(e,t),d=g(u),f=Math.atan2(u[0],u[2]),m=Math.asin(u[1]/d),h=Math.tan(r*E/2)*s*l,_=m+Math.atan(h*c);return{target:[e[0]-Math.sin(f)*Math.cos(_)*d,e[1]-Math.sin(_)*d,e[2]-Math.cos(f)*Math.cos(_)*d],azimuth:f/E,elevation:_/E,fov:2*Math.atan(h)/E,distance:d,roll:n}}var O=60;function n(e,t,[n,r],i,a){let o=Math.tan(i*Math.PI/360),s=Math.cos(a*Math.PI/180),c=Math.sin(a*Math.PI/180),l=n*o*w,u=r*o,d=l*s-u*c,m=l*c+u*s,h=S(p(t,e)),g=h;for(let e=0;e<8;e++){let e=S(x(g,[0,1,0])),t=x(e,g),n=v(h,g);g=S(f(f(g,e,v(h,e)/n-d),t,v(h,t)/n-m))}return f(e,g,O)}var A=45,j=480,r=({hits:e},t)=>e.reduce((e,{ms:n,force:r})=>{let i=t-n;if(i<0||i>j)return e;let a=r*l(0,A,i)*(1-l(A,j,i)),o=u(41,Math.round(n))*2*Math.PI;return[e[0]+a*Math.cos(o),e[1]+a*Math.sin(o)]},[0,0]),N=e=>{let t=e.matrixWorld.elements;return[[t[0],t[1],t[2]],[t[4],t[5],t[6]],[t[8],t[9],t[10]]]},P={transparent:!0,depthWrite:!1,blending:5,blendSrc:201,blendDst:203},F=`vec3(0.03, 0.08, 0.62)`,I=30,L=4,R=5,te={from:[.18,.18],beyond:1.28,most:1},z=`
attribute vec3 aOn; varying vec3 vOn;
void main() { vOn = aOn; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0); }
`,B=`
uniform vec3 uHue; uniform float uDeep; varying vec3 vOn;
void main() {
  float t = 1.0 - vOn.x, s = vOn.y, streak = 0.70 + 0.30 * sin(s * 40.0) * sin(s * 17.0 + 1.0), edge = exp(-pow((s - 0.86) / 0.07, 2.0));
  float body = smoothstep(0.0, 0.55, s) * (1.0 - smoothstep(0.90, 1.0, s)) * pow(t, 1.5) * streak;
  vec3 hot = mix(uHue, vec3(1.0), 0.8) * edge * t * 0.9, c = uHue * body * 0.95 + hot + mix(uHue, vec3(1.0), 0.8) * smoothstep(0.80, 1.0, t) * body * 0.7;
  vec3 full = sRGBTransferOETF(vec4(min(c, vec3(1.0)), 1.0)).rgb, deep = ${F} * min(1.0, body * 1.3) + sRGBTransferOETF(vec4(min(hot, vec3(1.0)), 1.0)).rgb * smoothstep(0.35, 0.85, t);
  gl_FragColor = vec4(mix(full, deep, uDeep) * vOn.z, 1.0);
}
`;function V({from:e,beyond:t,most:n}=te){let r=new C,i=new D(new Float32Array(465),3).setUsage(a),o=new D(new Float32Array(465),3).setUsage(a),s=[];for(let e=0;e<I;e++)for(let t=0;t<L;t++){let n=e*R+t,r=n+R;s.push(n,r,r+1,n,r+1,n+1)}r.setAttribute(`position`,i),r.setAttribute(`aOn`,o),r.setIndex(s);let c={value:new y},l={value:0},u=new b(r,new _({vertexShader:z,fragmentShader:B,uniforms:{uHue:c,uDeep:l},side:2,...P}));return u.frustumCulled=!1,u.renderOrder=17,{mesh:u,update(r,a,s,d){let f=Array.from({length:31},(e,t)=>a(t/I*210)*n);if(u.visible=f.some(e=>e>.01),u.visible){c.value.set(...s),l.value=d;for(let n=0;n<=I;n++){let a=ee(e[0],e[1],(n/I)**.6),[s,c]=r(n/I*210);for(let e=0;e<R;e++){let r=e/L,l=n*R+e;i.setXYZ(l,...m(s,c,a+(t-a)*r)),o.setXYZ(l,n/I,r,f[n])}}i.needsUpdate=o.needsUpdate=!0}}}}var H=`
uniform vec3 uHue; uniform float uStrength, uDeep; varying vec3 vLooks, vEye;
void main() {
  float edge = 1.0 - abs(dot(normalize(vLooks), normalize(vEye)));
  vec3 c = mix(uHue, vec3(1.0), pow(edge, 5.0) * 0.45) * (0.07 + 1.0 * pow(edge, 1.9));
  gl_FragColor = vec4(mix(sRGBTransferOETF(vec4(c, 1.0)).rgb, ${F} * min(1.0, 0.22 + 1.1 * pow(edge, 1.4)), uDeep) * uStrength, 1.0);
}
`,U=(e,t)=>`
${e}varying vec3 vLooks, vEye;
void main() { vec3 looks; vec3 at = ${t}; vec4 seen = viewMatrix * vec4(at, 1.0); vLooks = mat3(viewMatrix) * looks; vEye = -seen.xyz; gl_Position = projectionMatrix * seen; }
`,W=()=>({uHue:{value:new y},uStrength:{value:0},uDeep:{value:0}}),G=256,K=8,q=.25;function J(){let e=new Uint8Array(G*G),t=(e,t,n)=>u(23,((t+K)%K*K+(e+K)%K)*2+n),n=2*Math.PI/K;for(let r=0;r<e.length;r++){let i=(r%G+.5)/G*K,a=(Math.floor(r/G)+.5)/G*K,o=i+.16*Math.sin(a*n*3+1)+.07*Math.sin(i*n*7+a*n*5),s=a+.16*Math.sin(i*n*4+2)+.07*Math.sin(a*n*9-i*n*4),c=Math.floor(o),l=Math.floor(s),u={far:9,x:0,y:0},d=[];for(let e=-2;e<=2;e++)for(let n=-2;n<=2;n++){let r=c+n+t(c+n,l+e,0)-o,i=l+e+t(c+n,l+e,1)-s,a={far:Math.hypot(r,i),x:r,y:i};d.push(a),a.far<u.far&&(u=a)}let f=d.reduce((e,t)=>{let n=t.x-u.x,r=t.y-u.y,i=Math.hypot(n,r);return i<1e-6?e:Math.min(e,((t.x+u.x)*n+(t.y+u.y)*r)/(2*i))},9);e[r]=Math.min(1,f/q)*255}let r=new i(e,G,G,h);return r.wrapS=r.wrapT=d,r.magFilter=c,r.minFilter=k,r.generateMipmaps=!0,r.needsUpdate=!0,r}var Y=`
uniform sampler2D uCracks;
float crackAway(vec2 p) { return texture2D(uCracks, p / ${K}.0).r * ${q.toFixed(2)}; }
`,X={crescent:0,slash:1,ring:2,star:3,halo:4,sign:5},Z=`
attribute vec3 aAt, aX, aY; attribute vec4 aInk, aLook;
varying vec2 vP; varying vec4 vInk; varying vec3 vLook;
void main() {
  vP = position.xy; vInk = aInk; vLook = aLook.xyz;
  vec4 seen = viewMatrix * vec4(aAt + aX * position.x + aY * position.y, 1.0); seen.xyz *= 1.0 - aLook.w;
  gl_Position = projectionMatrix * seen;
}
`,ne=`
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
`,re=new Float32Array([-1,-1,0,1,-1,0,1,1,0,-1,1,0]),Q=3,$=4;function ie(e){let t=new M;t.setAttribute(`position`,new D(re,3)),t.setIndex([0,1,2,0,2,3]);let n=(n,r)=>{let i=new s(new Float32Array(e*r),r).setUsage(a);return t.setAttribute(n,i),i},r=n(`aAt`,Q),i=n(`aX`,Q),o=n(`aY`,Q),c=n(`aInk`,$),l=n(`aLook`,$),u=[r,i,o,c,l],d=new b(t,new _({vertexShader:Z,fragmentShader:ne,side:2,...P}));d.frustumCulled=!1,d.renderOrder=18;let f=0;return{mesh:d,begin(){f=0},add({ink:t,at:n,x:a,y:s,color:u,power:d,age:p,seed:m=0,pull:h=0}){f>=e||d<=.004||(r.setXYZ(f,...n),i.setXYZ(f,...a),o.setXYZ(f,...s),c.setXYZW(f,...u,d),l.setXYZW(f,X[t],p,m,h),f++)},end(){t.instanceCount=f,d.visible=f>0;for(let e of u)e.clearUpdateRanges(),e.addUpdateRange(0,f*e.itemSize),e.needsUpdate=f>0}}}export{W as a,P as c,r as d,t as f,H as i,T as l,Y as n,U as o,N as p,J as r,V as s,ie as t,n as u};