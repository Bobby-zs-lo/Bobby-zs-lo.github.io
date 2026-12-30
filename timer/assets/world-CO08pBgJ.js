import{A as en,Bn as tn,C as nn,Ci as rn,D as i,Da as a,E as o,Ei as s,Gi as c,Hi as l,Ki as u,Li as d,M as f,N as p,Ni as m,O,Pi as g,Ri as _,S,Sa as ee,T as te,Ta as ne,Ti as y,Vi as re,Vn as w,Yr as x,_a as ie,_i as v,ai as C,b,ba as ae,bi as T,ci,di as se,ei as E,fi as ce,j as le,k as ue,ka as D,ni as h,oi,pi as k,qi as et,va as tt,w as nt,wa as A,x as rt,xa as it,xi as at,ya as j,zn as M}from"./index-CYHq_EMe.js";import{t as ot}from"./glow-KEo2MC3_.js";import{a as st,i as N,n as P,r as F}from"./models-BVWY1aSq.js";import{n as ct,r as lt,t as ut}from"./daylight-AhaBS2gH.js";import{t as I}from"./place3-CkgvW5-h.js";var dt=(e,t)=>[e[0]*t,e[1]*t,e[2]*t];function e(e){let[t,n,r,i,a]=e.sky.map(M),[o,s,c]=e.river.map(M),[l,u,d]=e.clouds.map(M);return{sky0:t,sky1:n,sky2:r,sky3:i,sky4:a,rose:M(e.rose[0]),rosy:e.rose[1],halo:M(e.halo[0]),haloStrength:e.halo[1],deep:o,flow:s,crest:c,cloudLow:l,cloudHigh:u,cloudRim:d,moonlight:dt(M(e.moonlight[0]),e.moonlight[1]),glow:e.glow,keyFrom:lt([0,.5,1])}}var t=e({sky:[`#0c1250`,`#1c2a86`,`#3a4ab0`,`#1c2c7c`,`#070c36`],rose:[`#c86ab8`,.55],halo:[`#ff9a5a`,.25],river:[`#0a1c78`,`#1f62d0`,`#7ad8ff`],clouds:[`#8ab0ff`,`#eaf4ff`,`#1c3aa0`],moonlight:[`#ffc070`,.35],glow:.98}),n=e({sky:[`#0e1054`,`#2a2590`,`#4a3aae`,`#2a2480`,`#0a0a38`],rose:[`#e070b8`,.7],halo:[`#ff9a4a`,.45],river:[`#0c1c80`,`#1f78d8`,`#86e6ff`],clouds:[`#a0a8ff`,`#fff0ff`,`#3a30a8`],moonlight:[`#ffbc68`,.6],glow:1}),r=e({sky:[`#140e56`,`#40209a`,`#6a34aa`,`#3a1e84`,`#0e0838`],rose:[`#ff78a8`,.85],halo:[`#ff9040`,.65],river:[`#10208c`,`#1f8ae0`,`#96f0ff`],clouds:[`#c8a0ff`,`#fff0f4`,`#5a28a8`],moonlight:[`#ffb860`,.9],glow:1.03}),an=e({sky:[`#1c0c58`,`#5a1c98`,`#9a349c`,`#4e1a82`,`#120636`],rose:[`#ff8a90`,.95],halo:[`#ff8a3a`,.85],river:[`#14248c`,`#2a9ae0`,`#aaf6ff`],clouds:[`#ffa0d8`,`#fff4e8`,`#7a2498`],moonlight:[`#ffb458`,1.15],glow:1.05}),on=e({sky:[`#1c0a56`,`#4c1690`,`#a42a90`,`#4a147a`,`#10042c`],rose:[`#ff8a78`,1],halo:[`#ff9a40`,.95],river:[`#1a2890`,`#38a8e8`,`#c0fbff`],clouds:[`#ffb0c0`,`#fff8e0`,`#9a2a90`],moonlight:[`#ffc070`,1.35],glow:1.08}),sn=[[0,t],[.09,t],[.36,n],[.67,r],[.94,an],[1,an]];function cn(e,t){let n=ct(sn,e);return t>0?ut(n,on,i(t)):n}var ln=({elapsedMs:e,finaleMs:t})=>e+t,un=(e,t)=>A({elapsedMs:ln(e),settleMs:e.settleMs,stoodAtMs:e.stoodAtMs},t),dn=390/844,er=820/1180,tr=1180/820,L=844/390,R=[0,4.9,-7],z=6.1,nr=24,rr=Math.tan(nr*Math.PI/360),B=(e,t)=>({target:[0,t,0],azimuth:0,elevation:0,fov:nr,distance:e/2/rr}),ir=[[dn,B(51.9,-1.3)],[er,B(37.4,-.2)],[tr,B(30,-.5)],[L,B(25,1)]],ar=[[dn,B(29.9,2.5)],[er,B(25.2,2.7)],[tr,B(19,2.6)],[L,B(16.2,3)]],or=1e3,sr=(e,t,n)=>Math.min(1,Math.max(0,Math.log(e/t)/Math.log(n/t))),cr={square:6.95,broad:3.1,back:1.06},lr=2800,ur=({phase:e,elapsedMs:t,calm:n})=>e===`ready`?1:n?0:1-D(0,lr,t);function dr(e,t,n,r,i=0){let o=h(ar,t*or,or),s=n**1.15,c=(e,t)=>a(e,t,s),l=sr(t,tr,L),u=V(t)?0:i,d=a(1,a(cr.back,1,l),u);return{...e,target:[-u*a(cr.square,cr.broad,l),c(e.target[1],o.target[1]),0],fov:c(e.fov,o.fov),distance:c(e.distance,o.distance)*(1-le(r))*d}}var V=e=>e<1,ei=[[3,-19.9,5.1,1.12],[-1.7,-19.4,5,1.08],[.6,-17.3,4.9,.96],[-3.6,-16.6,4.8,.92],[2,-15.1,4.7,.84],[-2,-13.9,4.6,.78],[1.3,-12.5,4.5,.72],[-1.9,-11.1,4.4,.66],[1.5,-9.8,4.3,.62],[-1,-8.4,4.2,.58]],ti=-7,ni=.62,ri=e=>a(1,ni,sr(e,dn,er)),ii=(e,t)=>ti+(e-ti)*t,H={from:-.8,to:.8,y:-.845,dip:.035,depth:-9,size:.118},ai=(e,t)=>Math.tan(e.fov*Math.PI/360)*(e.distance+t);function de(e,t,n){if(V(n)){let[t,r,i,o]=ei[e],s=ri(n);return{at:[t,ii(r,s),i],size:o*a(.86,1,(s-ni)/.38)}}let{at:r}=E(t,n,a(H.from,H.to,e/(b-1)),H.y-H.dip*(e%2),H.depth);return{at:r,size:H.size*ai(t,H.depth)*Math.min(1,n/L*1.2)}}var si=[[-9,-24.4,5.6,1.15],[-3.2,-25.6,5.6,1],[3.2,-25.6,5.6,1],[9,-24.2,5.6,1.15]],oe=[{y:-.915,depth:-8},{y:-.985,depth:-10}],li=7,U={square:5,broad:7,broadFrom:1.8},ui=oe.length*U.broad,di=8.9,ea=2.62,ta=1.28,W=14.8,na=1.35,G=e=>-.04*e*e,ra=e=>Math.atan(-.08*e),ia=[[.055,.55,1.5],[.03,1.15,-2.3]],aa=(e,t)=>t===0?0:ia.reduce((n,[r,i,a])=>n+r*Math.sin(e*i+t*a),0),oa=({walk:e,finaleMs:t})=>t>0?a(ea,ta,en(t)):a(di,ea,e),sa=e=>e.finaleMs>0?1.27*(1-en(e.finaleMs)):oa(e)-na,ca=e=>D(0,.9,sa(e)),la=.26,ua=4;function da(e){if(e.finaleMs>0){let t=Math.min(1,Math.max(0,(e.finaleMs-300)/(o-300)))*ua,n=la*Math.max(0,Math.sin(t%1*Math.PI)),r=Math.floor(t)%2==0;return{front:{ahead:0,lift:r?n:0},back:{ahead:0,lift:r?0:n},bob:n*.22}}let{second:t,even:n,eased:r}=S(e),i=6.28*j/e.durationMs*(r-.5),a=n>=1?0:la*Math.sin(Math.PI*n),s={ahead:i,lift:a},c={ahead:-i,lift:0};return t%2==0?{front:s,back:c,bob:a*.22}:{front:c,back:s,bob:a*.22}}var eo=1.1,to=.22,no=.3;function ro(e,t){let n=(e===`he`?-1:1)*oa(t),r=1-ue(t.finaleMs);return x([n,G(n)+aa(n,t.seconds)+to+da(t).bob,eo],0,1,no*ra(n)*r)}var K=[`blue`,`violet`,`teal`,`rose`],io=7071,ao=2*Math.PI,q=e=>tt(io,e),J=(e,t)=>(q(e)*2-1)*t,oo={slowest:.7,fastest:.82},so=(e,t)=>(t*a(oo.slowest,oo.fastest,q(e+1))+q(e))*ao,co=[{drop:1.2,gap:1.62,z:1.9,size:.84},{drop:2.55,gap:1.85,z:1.2,size:.82},{drop:3.95,gap:2.35,z:.4,size:.7}],lo=13.6,uo=.3,es=1,ts=1.2,Y=co.flatMap(({drop:e,gap:t,z:n,size:r},i)=>[-1,1].flatMap((a,o)=>{let s=lo-i%2*t/2,c=Math.floor((s-uo)/t)+1;return Array.from({length:c},(c,l)=>{let u=5e3+i*400+o*200+l*4,d=s-l*t,f=a*d+J(u,.22);return{side:a,at:[f,G(f)-e+J(u+1,.2),n+l%3*.12],tilt:J(u+2,.13)+.05,size:r,needed:d+es-ts*i}})})),ns=5600,rs=Math.ceil(ns/j)+1,is=-1e9,as=3e3,os=230,ss=12,cs=12,ls=e=>11.5-4.6*e;function us(e,t,n){let r=ls(e/t),i=Y.flatMap((e,t)=>n[t].length&&Math.abs(e.at[0])<r?[t]:[]),a=i[0],o=-1/0;for(let t=0;t<cs;t++){let r=i[Math.floor(q(e*31+t)*i.length)],s=e*j-n[r].at(-1);if(s>ss*1e3)return r;s>o&&(a=r,o=s)}return a}var ds=new Map,ec=(e,t,n,r)=>{let i=1-r,a=a=>i*i*e[a]+2*i*r*t[a]+r*r*n[a];return[a(0),a(1),a(2)]};function tc(e,t,n,r){let i=(1-r)*(t[0]-e[0])+r*(n[0]-t[0]),a=(1-r)*(t[1]-e[1])+r*(n[1]-t[1]);return Math.min(.95,Math.max(-.7,Math.atan2(a,Math.abs(i)+.4)))}var nc=e=>1-(1-e)**1.7,rc=.8,ic=4200;function ac({side:e,at:[t,n,r],tilt:i,size:a},o,s){let c=o===0?0:.055*Math.sin(s-1.1);return x([t,n+aa(t,o)+c,r],0,a,-e*(Math.atan(.08*Math.abs(t))+i))}var oc=Y.length+12;function sc(e){let{visits:t}=function(e){let t=ds.get(e);if(t)return t;let n=function(e){let t=Math.round(e/j),n=e=>(di-Y[e].needed)/(di-ea)*t-rs,r=Y.map((e,t)=>t).toSorted((e,t)=>Y[t].needed-Y[e].needed),i=r.filter(e=>n(e)<1),a=Y.map((e,t)=>i.includes(t)?[is]:[]),o=[],s=r.filter(e=>n(e)>=1&&Y[e].needed>2.62),c=r.filter(e=>Y[e].needed<=2.62&&n(e)>=1),l=(e,t,n)=>{o.push({at:e,slot:t,relieves:n}),a[t].push(e)};for(let e=1;e<=t;e++)s.length>0&&n(s[0])<=e?l(e*j,s.shift(),!1):l(e*j,us(e,t,a),!0);return[...s,...c].forEach((t,n)=>l(e-as+(n+.5)*os,t,!1)),{here:i,arrivals:o,visits:a}}(e);return ds.set(e,n),n}(e.durationMs),n=ln(e),r=[];return Y.forEach((i,o)=>{let s=t[o],c=s.findLastIndex(t=>e.started?t<=n:t===is),l=-i.side,u=(t,n,i)=>{let a=2e4+o*6e3+t*9,s=so(a,e.seconds);r.push({id:`${o}-${t}`,place:n(a,s),facing:l,coat:K[Math.floor(q(a+8)*K.length)],beat:s,carries:i})},d=(t,n)=>ac(i,e.seconds,n);if(c<0)return;let f=s[c]===is||e.calm?1/0:un(e,s[c]),p=ne(f/ns),m=f-rc*ns;u(c,p>=1?d:(t,n)=>function(e,t,n,r,i){let{side:o,at:[s,c,l],size:u}=e,d=ac(e,r,i),f=3+3.5*q(t+2),p=[s+o*(f-1),c-15-4*q(t+3),l+3],m=[s+f*.8*o,c-3.6-3*q(t+4),l+2.4],O=nc(n),g=D(.72,1,O),_=ec(p,m,d.at,O),S=tc(p,m,[s,c,l],O);return x(_,0,u*a(.62,1,O),a(-o*S,d.roll,g))}(i,t,p,e.seconds,n),p>=rc),c!==0&&(m<0?u(c-1,d,!0):m<ic&&u(c-1,(t,n)=>function(e,t,n,r,i){let{side:o,size:s}=e,c=ac(e,r,i),[l,u,d]=c.at,f=n*n*(1.6-.6*n),p=[l-o*.5,u-5.5-2*q(t+5),d-1],m=[l-o*(5+4*q(t+6)),u-1+3*q(t+7),-11];return x(ec(c.at,p,m,f),0,s*a(1,.22,f)*D(1,.86,n),a(c.roll,-o*tc(c.at,p,m,f),D(0,.2,f)))}(i,t,m/ic,e.seconds,n),!1))}),r}var cc=4,lc=20,uc=.6,dc=350,el=.8,tl=6e3,nl=11;function rl(e){return Array.from({length:40},(t,n)=>{let r=9e5+n*11,i=n>=24,a=n<cc?-1:i?uc:(n-cc+.5)/lc,o=ee(e,a)-(i?(n-cc-lc)*dc:0);if(a>=0&&o<0)return null;let s=a<0?1:ae(e,o,tl),c=8.2+4.4*q(r)+nl*(1-s),l=3.6+1.6*q(r+1),u=.1+.06*q(r+2),d=J(r+3,.42),f=n%4==3?-4.2:8.9+J(r+4,2.7),p=q(r+5)*ao+e.seconds*u,m=c*Math.cos(p),O=-c*Math.sin(p),g=l*Math.cos(p),_=Math.atan2(-g,O),S=Math.atan2(d*O,Math.hypot(O,g));return{place:{at:[m,f+d*m,-7.6+l*Math.sin(p)],yaw:_,pitch:0,roll:S,scale:.3+.14*q(r+6)},coat:K[n%K.length],beat:so(r+7,e.seconds*el)}}).filter(e=>e!==null)}var il=128,al=`
uniform sampler2D uGrain;
float soft(vec2 p) { vec2 i = floor(p), f = p - i; return texture2D(uGrain, (i + f * f * (3.0 - 2.0 * f) + 0.5) / ${il}.0).r; }
`,ol=()=>({uTime:{value:0},uGlow:{value:1},uMoonAt:{value:new u(...R)},uMoonlight:{value:new u},uHaze:{value:new u},uGrain:{value:function(){let e=new se(Uint8Array.from({length:16384},(e,t)=>Math.floor(tt(99,t)*256)),il,il,d);return e.wrapS=e.wrapT=_,e.magFilter=e.minFilter=rn,e.needsUpdate=!0,e}()}}),X=(e,t)=>{e.value.set(t[0],t[1],t[2])},sl=(e,t)=>`
attribute vec4 color;
uniform float uTime;
varying vec3 vColor, vNormalAt, vAt, vLocal;
${e}
void main() {
  vec3 p = position, n = normal;
  vColor = color.rgb; vLocal = position;
  ${t}
  mat4 at = modelMatrix;
  #ifdef USE_INSTANCING
    at = modelMatrix * instanceMatrix;
  #endif
  vec4 world = at * vec4(p, 1.0);
  vAt = world.xyz; vNormalAt = mat3(at) * n;
  gl_Position = projectionMatrix * viewMatrix * world;
}
`,cl=(e,t,n,r)=>`
uniform float uTime, uGlow;
uniform vec3 uMoonAt, uMoonlight, uHaze;
varying vec3 vColor, vNormalAt, vAt, vLocal;
${al}${e}
/** Threads of the silk: only near enough to be seen. */
float weave(vec2 p) {
  vec2 q = p * 88.0, wide = fwidth(q);
  float near = 1.0 - smoothstep(0.7, 2.2, max(wide.x, wide.y));
  return near <= 0.0 ? 1.0 : 1.0 + near * 0.07 * (sin(q.x) + sin(q.y)) * 0.5;
}
void main() {
  vec3 c = vColor, n = normalize(vNormalAt);
  if (n.z < 0.0) n = -n;
  ${t}
  float own = dot(c, vec3(0.30, 0.59, 0.11));
  vec2 toMoon = normalize(uMoonAt.xy - vAt.xy + 0.001);
  float rim = 1.0 - n.z, gold = rim * sqrt(rim) * max(0.0, dot(n.xy, toMoon) * 1.2), sheen = pow(max(0.0, dot(n, vec3(-0.30, 0.52, 0.80))), 14.0);
  float lit = 0.74 + 0.30 * n.z + 0.17 * dot(n.xy, vec2(-0.35, 0.94));                             // brightest where the silk faces us, a little more from above
  c *= lit * weave(vLocal.xy) * ${n};
  c += c * own * 0.42 * n.z * n.z;                                                                   // bright silk shines more than it is painted
  c += uMoonlight * gold * (0.10 + own) + sheen * (0.05 + own * 0.20);
  c *= uGlow * (0.965 + 0.07 * soft(vAt.xy * 0.35 + uTime * 0.35));
  c = mix(c, uHaze, smoothstep(-2.0, -9.0, vAt.z) * ${r});
  gl_FragColor = vec4(c, 1.0);
  #include <colorspace_fragment>
}
`;function Z(e,{uniforms:t={},head:n=``,stainHead:r=``,bend:i=``,stain:a=``,bright:o=`1.0`,haze:s=.42}={}){return new l({vertexShader:sl(n,i),fragmentShader:cl(r,a,o,s.toFixed(2)),uniforms:{...e,...t},side:2})}function ll(e,t,n={}){return Z(e,{...n,uniforms:t,bend:`vTone = aTone;`,head:`attribute float aTone; varying float vTone;`,stainHead:`varying float vTone; uniform vec3 uLow[4], uHigh[4], uRim[4];`,stain:`
      int tone = int(vTone + 0.5);
      vec3 mask = vColor;
      c = mix(uLow[tone], uHigh[tone], mask.r) * mask.g;
      c = mix(c, uRim[tone] * 0.45, smoothstep(0.2, 0.45, mask.b));
      c = mix(c, uRim[tone], smoothstep(0.6, 0.95, mask.b));`})}var ul=()=>{let e=()=>({value:Array.from({length:4},()=>new u)});return{uLow:e(),uHigh:e(),uRim:e()}},dl=`
  float beat = aBeat;
  if (abs(uv.x) > 0.001) {
    float side = sign(uv.x), out_ = abs(uv.x), up = 0.34 - 0.16 * side + 0.72 * sin(beat - out_ * 0.66);
    float s = sin(up), c = cos(up), over = uv.y * (s < 0.0 ? -1.0 : 1.0);
    vec3 along = vec3(0.0, s, side * c), above = vec3(0.0, -side * c, s);
    p = vec3(position.x - 0.10 * out_ * cos(beat), 0.10, side > 0.0 ? 0.20 : -0.42) + along * out_ + above * over;
    n = vec3(normal.x, 0.0, 0.0) + along * normal.y + above * normal.z;
    if (side < 0.0) vColor = vColor * vec3(0.30, 0.22, 0.56);                                         // the far wing is in shade
    else vColor = min(vColor, vec3(0.68, 0.73, 0.90));                                                // mother-of-pearl, not white: many wings beat here
  } else p.y += 0.05 * sin(beat * 0.5 + 1.0) * smoothstep(-0.6, -2.2, p.x);
`,eu=`c *= mix(0.52, 1.0, smoothstep(0.3, 1.8, vAt.z)) + 0.25 * smoothstep(-1.0, -3.0, vAt.z);`,tu=new u(-1,1,1),nu=[[`#ff5a3a`,`#ffe06a`],[`#ff4a8a`,`#ffc0a0`],[`#ffa02a`,`#fff4a0`],[`#c04aff`,`#ffb0f0`]].map(([e,t])=>[M(e),M(t)]),ru=5.2,iu=.5,au=16,ou=M(`#8ad4ff`),su=M(`#ff9ce0`),cu=`
varying vec2 vCorner; varying vec4 vGlow;
void main() {
  vec2 p = abs(vCorner), q = abs(mat2(0.7071, -0.7071, 0.7071, 0.7071) * vCorner);
  float r = length(vCorner), long_ = max(0.0, 1.0 - max(p.x, p.y)) * exp(-min(p.x, p.y) * 34.0), brief = max(0.0, 1.0 - 2.4 * max(q.x, q.y)) * exp(-min(q.x, q.y) * 40.0);
  float light = long_ * long_ * 1.1 + brief * 0.7 + exp(-r * r * 160.0) * 1.6 + 0.16 * pow(max(0.0, 1.0 - r), 3.0);
  vec3 c = mix(vGlow.rgb, vec3(1.0), clamp(light * 0.75 - 0.15, 0.0, 1.0)) * light * vGlow.a;
  gl_FragColor = vec4(sRGBTransferOETF(vec4(min(c, vec3(1.0)), 1.0)).rgb, 1.0);
}
`,lu=`
attribute vec4 aSpot, aGlow; varying vec2 vCorner; varying vec4 vGlow;
void main() { vCorner = position.xy; vGlow = aGlow; vec4 at = viewMatrix * vec4(aSpot.xyz, 1.0); at.xy += position.xy * aSpot.w; gl_Position = projectionMatrix * at; }
`,uu=`uniform float uMeet; uniform vec4 uFeet; uniform vec2 uWind;       // feet: front ahead and up, back ahead and up; wind: strength, phase`,du=`
  p.xy += uv * uMeet;
  float code = color.a * 255.0;
  if (code < 127.5) {
    float loose = code / 126.0, wave = uTime * 2.1 + p.x * 1.5 + p.y * 0.8 + uWind.y;
    p.y += loose * uWind.x * 0.17 * sin(wave); p.x += loose * uWind.x * 0.07 * cos(wave * 0.7); p.z += loose * uWind.x * 0.10 * cos(wave);
    n = normalize(n + vec3(0.35 * loose * cos(wave), 0.25 * loose * sin(wave), 0.0));
    p.y += 0.014 * sin(uTime * 1.5 + uWind.y) * smoothstep(2.6, 4.4, p.y);
  } else if (code < 191.5) p.xy += uFeet.xy * (code - 128.0) / 63.0;
  else p.xy += uFeet.zw * (code - 192.0) / 63.0;
`,ed={every:4.3,long:.16},td=(e,t)=>e>0&&(e+t)%ed.every<ed.long,nd=[{who:`he`,model:`cowherd`,eye:`his-eye`,lid:`his-lid`,phase:0},{who:`she`,model:`weaver`,eye:`her-eye`,lid:`her-lid`,phase:2.1}],rd=-22,id=190,ad=150;function od(e){let t=Math.min(1.6,Math.max(0,(-4-e)/26));return[1.5*Math.sin(e*.16+.5)*Math.min(1,Math.max(.3,1.15-t*.4)),2.5+Math.min(1,Math.max(0,(e-6)/20))+7.5*t**1.35]}var sd=`
varying vec2 vAt;
void main() { vec4 at = modelMatrix * vec4(position, 1.0); vAt = at.xy; gl_Position = projectionMatrix * viewMatrix * at; }
`,cd=`
uniform vec3 uSky[5], uRose, uHalo, uDeep, uFlow, uCrest;
uniform float uRosy, uHaloStrength, uLit, uTime;
varying vec2 vAt;
${al}
vec2 river(float y) {
  float down = clamp((-4.0 - y) / 26.0, 0.0, 1.6);
  return vec2(1.5 * sin(y * 0.16 + 0.5) * clamp(1.15 - down * 0.4, 0.3, 1.0), 2.5 + clamp((y - 6.0) / 20.0, 0.0, 1.0) + 7.5 * pow(down, 1.35));
}

vec3 ramp(float t) {
  vec3 c = mix(uSky[0], uSky[1], smoothstep(0.0, 0.38, t));
  c = mix(c, uSky[2], smoothstep(0.38, 0.52, t)); c = mix(c, uSky[3], smoothstep(0.52, 0.66, t));
  return mix(c, uSky[4], smoothstep(0.66, 1.0, t));
}
void main() {
  float x = vAt.x, y = vAt.y, wind = uTime * 0.018;
  vec3 c = ramp((y + 44.0) / 80.0);
  vec2 drift = vec2(x * 0.055 + wind * 0.6, y * 0.30 + 0.35 * sin(x * 0.11 + 1.0)), veil = vec2(soft(vec2(x * 0.22 + 9.0, y * 0.7 + wind)), soft(vec2(x * 0.18 + 33.0, y * 0.8))) - 0.5;
  float bank = 0.62 * soft(drift + veil * 0.30 + 3.0), wisps = 0.26 * soft(vec2(x * 0.17 + wind * 1.6, y * 1.05 + 17.0) + veil * 0.8) + 0.12 * soft(vec2(x * 0.42 + wind * 2.4, y * 2.7 + 41.0) + veil * 1.2);
  float cloud = bank + wisps, below = 0.62 * soft(drift + veil * 0.30 + vec2(3.0, 2.72)) + wisps;               // the same bank a little lower: where it ends, moonlight catches the edge
  float belt = exp(-pow((y - 2.0) / 10.5, 2.0)) * uRosy, body = smoothstep(0.36, 0.74, cloud);
  c = mix(c, uRose * 0.58, belt * body * 0.62);
  belt *= smoothstep(0.46, 0.84, cloud);                                                                       // their hearts are the brightest
  c = mix(c, uRose, belt * 0.72);
  c += (uRose * 0.30 + vec3(0.05, 0.03, 0.0)) * belt * clamp((cloud - below) * 7.0, 0.0, 1.0);
  vec2 way = vec2(x, y - ${R[1].toFixed(1)});
  float far = length(way) / 10.5, turn = atan(way.y, way.x);
  float rays = 0.86 + 0.28 * soft(vec2(turn * 5.0 + 30.0, uTime * 0.05)) * soft(vec2(turn * 11.0 + 60.0, 7.0 - uTime * 0.04));
  c += uHalo * exp(-far * far) * uHaloStrength * 0.55 * rays + vec3(1.0, 0.25, 0.024) * pow(max(0.0, 1.0 - far * 0.74), 2.0) * (0.10 + 0.24 * uLit);
  vec2 bed = river(y);
  float s = (x - bed.x + soft(vec2(x * 0.5, y * 0.22 + 70.0 + uTime * 0.03)) * 1.6 - 0.8) / bed.y;
  float inside = exp(-pow(abs(s), 3.2) * 1.3), fall = 1.0 - smoothstep(-9.0, -3.0, y), run = uTime * 0.26;                                       // one pace everywhere, or it would shear apart
  float flow = 0.60 * soft(vec2(s * 9.0 + 0.6 * sin(y * 0.5 + run) + 40.0, y * 0.16 + run)) + 0.40 * soft(vec2(s * 22.0 + 80.0, y * 0.26 + run * 1.7));
  float k = clamp(flow * 1.15 - 0.06 + 0.12 * fall, 0.0, 1.0);
  vec3 stream = mix(uDeep, uFlow, smoothstep(0.0, 0.42, k));
  stream = mix(stream, uCrest, smoothstep(0.42, 0.68, k)); stream = mix(stream, vec3(1.0), smoothstep(0.68, 1.0, k));
  c = mix(c, stream, inside * (0.34 + 0.58 * fall) * (1.0 - 0.55 * smoothstep(9.0, 13.0, y)));
  float track = exp(-pow((x - bed.x * 0.5) / (1.0 + 0.10 * clamp(-y - 6.0, 0.0, 40.0)), 2.0)) * (1.0 - smoothstep(-8.0, -5.0, y)) * smoothstep(-34.0, -14.0, y);
  c = mix(c, vec3(1.0, 0.62, 0.16), track * (0.05 + 0.20 * uLit));
  vec2 dash = vec2(x * (1.1 - 0.010 * clamp(-y, 0.0, 40.0)), y * 4.2 + run * 2.0);                       // moonlight breaks on the water, more as the moon grows
  float glint = smoothstep(0.80 - 0.16 * uLit, 0.97, soft(dash + 90.0) * (0.72 + 0.42 * soft(vec2(x * 3.0 + run * 3.0, floor(dash.y) * 7.0))));
  c = mix(c, vec3(1.0, 0.80, 0.40), glint * min(1.0, track * 1.5) * (0.35 + 0.65 * uLit));
  gl_FragColor = vec4(c, 1.0);
  #include <colorspace_fragment>
  gl_FragColor.rgb += (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) / 255.0;
}
`,Q=2400,ld=.62,ud=`
attribute vec3 aTint; attribute vec2 aStar;       // size, phase
uniform float uTime, uPixels;
varying vec3 vTint;
void main() {
  gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0);
  float size = aStar.x * uPixels * projectionMatrix[1][1] / gl_Position.w;
  gl_PointSize = max(size, 1.6);
  vTint = aTint * (0.62 + 0.38 * sin(uTime * (0.6 + aStar.y) + aStar.y * 60.0)) * min(1.0, size / 1.6);
}
`,dd=`
varying vec3 vTint;
void main() { gl_FragColor = vec4(sRGBTransferOETF(vec4(vTint, 1.0)).rgb * smoothstep(1.0, 0.35, length(gl_PointCoord * 2.0 - 1.0)), 0.0); }
`,ef=`
uniform float uLit, uTime;
varying vec2 vAt;
${al}
void main() {
  vec2 p = vAt - vec2(${R[0].toFixed(1)}, ${R[1].toFixed(1)});
  float r = length(p) / ${z.toFixed(1)}, pixel = fwidth(r);
  if (r > 1.045) discard;
  float reach = sqrt(max(0.0001, 1.0 - pow(p.y / ${z.toFixed(1)}, 2.0))), u = p.x / ${z.toFixed(1)} / reach;
  float on = smoothstep(-0.03, 0.03, u - (1.0 - 2.0 * uLit)) * step(0.0005, uLit); on = uLit >= 0.9995 ? 1.0 : on;
  float spot = 0.55 * soft(p * 0.30 + 12.0) + 0.30 * soft(p * 0.62 + 31.0) + 0.15 * soft(p * 1.4 + 57.0);
  vec2 low = p / ${z.toFixed(1)} - vec2(0.10, -0.16);
  float heart = clamp(1.10 - 0.95 * dot(low, low) - 0.42 * smoothstep(0.42, 0.74, spot), 0.0, 1.0);             // the bulbs hang a little below the middle; the seas of the moon stay darker
  vec3 gold = mix(vec3(0.82, 0.155, 0.006), vec3(1.0, 0.40, 0.036), smoothstep(0.0, 0.45, heart));
  gold = mix(gold, vec3(1.0, 0.70, 0.18), smoothstep(0.36, 0.86, heart)); gold = mix(gold, vec3(1.0, 0.90, 0.52), smoothstep(0.80, 1.10, heart) * 0.8);
  gold *= (1.0 - 0.20 * pow(r, 7.0)) * (0.98 + 0.03 * sin(uTime * 0.9));
  vec3 dark = mix(vec3(0.069, 0.034, 0.352), vec3(0.018, 0.012, 0.133), r) * (0.70 + 0.65 * spot);
  vec3 c = mix(dark, gold, on);
  float seam = 1.0;
  for (int i = 0; i < 4; i++) { float at = -0.62 + float(i) * 0.42, away = abs(u - at) * reach; seam = min(seam, smoothstep(0.0022, 0.0022 + 1.6 * pixel, away)); }
  c = mix(c * 0.42, c, seam);
  vec3 wire = vec3(0.012, 0.005, 0.027), edge = vec3(1.0, 0.479, 0.069) * (0.45 + 0.75 * uLit);
  c = mix(c, wire, smoothstep(1.0 - pixel, 1.0, r)); c = mix(c, edge, smoothstep(1.022 - pixel, 1.022, r));
  float cover = 1.0 - smoothstep(1.045 - 1.5 * pixel, 1.045, r);
  gl_FragColor = vec4(c, cover);
  #include <colorspace_fragment>
}
`,tf=[{drop:-.62,half:.3,from:M(`#7a3af0`),to:M(`#ff6ad0`),z:0,seed:0},{drop:-.3,half:.34,from:M(`#2ab8ff`),to:M(`#b0fff0`),z:.25,seed:1.3},{drop:0,half:.26,from:M(`#ffb43a`),to:M(`#fff4a8`),z:.5,seed:2.6}],nf=M(`#1d0f2e`),rf=120,af=.024,of=`
  float x = aSide * max(position.x, uEnd), lift = uTime == 0.0 ? 0.0 : ${ia.map(([e,t,n])=>`${e.toFixed(3)} * sin(x * ${t.toFixed(3)} + uTime * ${n.toFixed(3)})`).join(` + `)};
  p = vec3(x, -0.040 * x * x + lift + position.y + 0.03 * sin(x * 1.9 + position.z * 9.0 + uTime * 1.1), position.z + 0.10 * sin(x * 0.55 + position.z * 5.0));
  n = normalize(vec3(0.080 * x, normal.y, normal.z));
  vLocal = vec3(x, position.y, 0.0);
`,sf=[{drop:.95,shift:0},{drop:1.75,shift:1}],cf=.27,lf=M(`#ffe9a0`),uf=.155,df=.7,$={radius:.66,z:.95,x:.05,y:-.16},ep=2*sf.length*Math.ceil(W/cf),tp=`float w = color.a; w *= w; p.x += w * 0.11 * sin(uTime * 0.85 + position.y * 0.35); p.y += w * 0.05 * sin(uTime * 1.3 + position.x * 0.9);`,np=`
  if (vWay.y > 0.0) { float wave = sin(vWay.y * 1.7 - uTime * 2.2 + vWay.x), fine = sin(vWay.y * 4.6 - uTime * 3.6 + vWay.x * 2.3); c *= 0.80 + 0.26 * wave * wave + 0.10 * fine; }
`,rp=`p.y += color.a * 0.055 * sin(uTime * 1.15) * step(0.0, position.y); p.x += color.a * 0.02 * sin(uTime * 1.15);`,ip=[{at:[-9.8,-5.6,1],wide:1.9,flip:!1},{at:[10,-5.8,1],wide:1.9,flip:!0},{at:[-6.6,-13.4,3.6],wide:1.55,flip:!0},{at:[9.6,-14.6,3.4],wide:1.5,flip:!1},{at:[-10.2,-18.4,3.8],wide:2,flip:!1},{at:[4.6,-9.6,-3],wide:1.25,flip:!1},{at:[-4.4,-6.9,-4],wide:1.1,flip:!0},{at:[10.6,-20.6,4],wide:1.8,flip:!0},{at:[-9.6,7.8,-9],wide:1.5,flip:!1,far:!0,sideways:[-12.8,0,-9]},{at:[9.9,9.4,-9],wide:1.35,flip:!0,far:!0},{at:[-10.4,15,-9],wide:.95,flip:!0,far:!0},{at:[8.6,4.6,-9],wide:1,flip:!1,far:!0},{at:[-15.6,-9,2.2],wide:1.6,flip:!0},{at:[21.6,-9.4,2.6],wide:1.9,flip:!1},{at:[-23.8,-8.6,2.4],wide:2.1,flip:!1},{at:[14,-10.3,3],wide:1.4,flip:!0},{at:[-20.4,3.2,-9],wide:1.9,flip:!0,far:!0,sideways:[-21.4,1.8,-9]},{at:[20,6.4,-9],wide:2,flip:!1,far:!0},{at:[27.5,1.4,-9],wide:1.6,flip:!0,far:!0},{at:[-28,7.4,-9],wide:1.7,flip:!1,far:!0}],ap=[[-16.9,-8.1,1.2,1.9,.34],[18.2,-7.7,1.2,3.2,.3],[18.2,-5.1,1,2.2,.34],[15.3,-7.4,1.4,.9,.3],[21.1,-7.4,1.4,.9,.3],[8.9,-6.3,1.6,1.2,.16]],op=M(`#ffb04a`),sp=3,cp=110,lp=31,up=14,dp=11,em=24,tm=3.2,nm=90,rm=M(`#ffe08a`),im=M(`#ff9a3a`),am=`vOpen = mix(1.0, aOpen, color.a); vPetal = color.a; p.xy += uv * (1.0 - aOpen); p.z = position.z;`,om=`c = mix(vec3(0.20, 0.09, 0.42) * (0.35 + 1.5 * dot(c, vec3(0.30, 0.59, 0.11))), c, vOpen);`,sm=M(`#ff6aa8`),cm=M(`#ffc04a`),lm=new u(-1,1,1),um=.6,dm=12;function eh(e,{daylight:t=cn}={}){let n=st(e),r=ol(),a=new re,o=new ce,d=function(e){let t=new v,n=()=>({value:new u}),r={value:0},i={...e,uSky:{value:Array.from({length:5},()=>new u)},uRose:n(),uHalo:n(),uDeep:n(),uFlow:n(),uCrest:n(),uRosy:{value:0},uHaloStrength:{value:0},uLit:r},a=new s(new m(id,ad),new l({vertexShader:sd,fragmentShader:cd,uniforms:i,depthWrite:!1}));a.position.z=rd,a.renderOrder=10,a.frustumCulled=!1;let o=new s(new ci(z*1.05,96),new l({vertexShader:sd,fragmentShader:ef,uniforms:{...e,uLit:r},transparent:!0,depthWrite:!1}));return o.position.set(...R),o.renderOrder=12,t.add(a,function(e){let t=ie(3),n=()=>t.next(),r=[`#ffffff`,`#cfe4ff`,`#ffe6b0`,`#ffc8e8`].map(M),i=new Float32Array(Q*3),a=new Float32Array(Q*3),o=new Float32Array(Q*2),s=()=>(n()+n()+n()+n()-2)*1.05;for(let e=0;e<Q;e++){let t=n()*78-40,[c,l]=od(t),u=n()<ld?c+s()*.75*l:(n()-.5)*100;i.set([u,t,-21.6],e*3),a.set(r[Math.floor(n()*r.length)],e*3),o.set([(.05+.13*n()**7)*(Math.abs(u)<8&&t>11?.7:1),n()],e*2)}let c=new oi;c.setAttribute(`position`,new C(i,3)),c.setAttribute(`aTint`,new C(a,3)),c.setAttribute(`aStar`,new C(o,2));let u={uTime:e.uTime,uPixels:{value:1e3}},d=new g(c,new l({vertexShader:ud,fragmentShader:dd,uniforms:u,transparent:!0,depthWrite:!1,blending:2,premultipliedAlpha:!0}));return d.frustumCulled=!1,d.renderOrder=11,d.onBeforeRender=e=>{u.uPixels.value=e.domElement.height},d}(e),o),{group:t,update(e,t){[e.sky0,e.sky1,e.sky2,e.sky3,e.sky4].forEach((e,t)=>X({value:i.uSky.value[t]},e)),X(i.uRose,e.rose),X(i.uHalo,e.halo),X(i.uDeep,e.deep),X(i.uFlow,e.flow),X(i.uCrest,e.crest),i.uRosy.value=e.rosy,i.uHaloStrength.value=e.haloStrength,r.value=t.finaleMs>0?1:t.walk}}}(r),_=function(e,t){let n=new v,r=function(e,t){let n=new v,r=ul(),i=ll(t,r,{haze:.2}),a=new y,o=Array.from({length:sp},(t,r)=>{let a=ip.map((e,t)=>({spot:e,i:t})).filter(({i:e})=>e%sp===r),o=N(e.get(`cloud-${r}`)),s=F(o,i,a.length);return o.setAttribute(`aTone`,new T(Float32Array.from(a,({spot:e})=>+!!e.far),1)),s.instanceMatrix.setUsage(k),n.add(s),{mine:a,mesh:s}});return{group:n,update({cloudLow:e,cloudHigh:t,cloudRim:n,sky2:i},{seconds:s,tall:c}){[w(e,1.06),w(e,.9)].forEach((e,t)=>X({value:r.uLow.value[t]},e)),[w(t,1.06),w(t,.92)].forEach((e,t)=>X({value:r.uHigh.value[t]},e)),[n,i].forEach((e,t)=>X({value:r.uRim.value[t]},e));for(let{mine:e,mesh:t}of o)e.forEach(({spot:{at:e,sideways:n=e,wide:r,flip:i,far:o},i:l},u)=>{let[d,f,p]=c?e:n,m=(o?.9:.35)*Math.sin(s*(o?.05:.11)+l*1.9);if(I(a,x([d+m,f+.1*Math.sin(s*.4+l),p],0,r)),i){let e=a.elements;e[0]=-e[0]}t.setMatrixAt(u,a)}),t.instanceMatrix.needsUpdate=!0}}}(e,t),i=t=>N(e.get(t)),a=Z(t,{head:`varying vec2 vWay;`,stainHead:`varying vec2 vWay;`,bend:`vWay = uv; ${tp}`,stain:np}),o=P(i(`pine`),a),s=P(i(`ox`),Z(t,{bend:rp})),c=P(i(`homes`),a);return o.position.set(-5.5,-11,2.9),o.scale.setScalar(.84),s.position.set(-8.7,-8.3,.9),s.scale.setScalar(.92),n.add(P(i(`shores`),a),o,s,c,r.group),n.traverse(e=>{e.frustumCulled=!1}),{group:n,update(e,t,n,i){c.visible=n,r.update(e,t),n&&ap.forEach(([e,n,r,a,o],s)=>i.add(e,n,r,a,op,o*(.92+.08*Math.sin(t.seconds*1.9+s*2))))}}}(n,r),S=function(e,t){let n=new v,r=new y,i=N(e.get(`lotus`)),a=new T(new Float32Array(b),1).setUsage(k);i.setAttribute(`aOpen`,a);let o=F(i,Z(t,{head:`attribute float aOpen; varying float vOpen, vPetal;`,stainHead:`varying float vOpen, vPetal;`,bend:am,stain:om,bright:`(1.0 + 0.22 * vOpen * vPetal)`}),b),s=Z(t),c=[0,1].map(t=>F(N(e.get(`wave-${t}`)),s,ui));for(let e of[o,...c])e.instanceMatrix.setUsage(k),n.add(e);return{group:n,update(e,t,n,i){let{seconds:s}=e;for(let c=0;c<b;c++){let{at:[l,u,d],size:f}=de(c,t,n),p=rt(c,e),m=s===0?0:.07*Math.sin(s*.9+c*1.7),O=1+.16*Math.sin(Math.PI*p)*p;o.setMatrixAt(c,I(r,x([l,u+m*f,d],0,f*O,s===0?0:.045*Math.sin(s*.7+c)))),a.setX(c,p),i.add(l,u+.45*f,d+.9,2.5*f,sm,.34*p*(.92+.08*Math.sin(s*1.6+c*2.3))),i.add(l,u+.25*f,d+1,.85*f,cm,.42*p)}o.instanceMatrix.needsUpdate=!0,a.needsUpdate=!0;let l=[0,0];(function(e,t){if(V(t))return si.map(([e,n,r,i])=>({at:[e,ii(n,ri(t)),r],size:i}));let n=t>U.broadFrom?U.broad:U.square;return oe.flatMap(({y:r,depth:i},a)=>Array.from({length:n},(o,s)=>({at:E(e,t,((s+.5+.13*a)/n*2-1)*1.04,r,i).at,size:2.16*ai(e,i)*t/(n*li)})))})(t,n).forEach(({at:[e,t,n],size:i},a)=>{let o=a%2,u=s*.8+a*1.3,d=s===0?0:1;I(r,x([e+d*.28*i*Math.sin(u),t+d*.12*i*Math.cos(u*1.3),n],0,i)),c[o].setMatrixAt(l[o]++,a%3==1?r.scale(lm):r)}),c.forEach((e,t)=>{e.count=l[t],e.instanceMatrix.needsUpdate=!0})}}}(n,r),ee=function(e,t){let n=new v,r={uEnd:{value:W}},i=Z(t),a=new s(function(){let e=[],t=[],n=[],r=[],i=[],a=(a,o)=>{let s=e.length/3;for(let[i,s,c,l]of o)for(let o=0;o<121;o++){let u=W*(1-o/rf),d=l(o/rf,u);e.push(u,i,s),t.push(0,c,Math.sqrt(1-c*c)),n.push(...d,1),r.push(a)}for(let e=0;e<o.length-1;e++)for(let t=0;t<rf;t++){let n=s+e*121+t;i.push(n,n+1,n+121+1,n,n+121+1,n+121)}};for(let e of[-1,1])for(let{drop:t,half:n,from:r,to:i,z:o,seed:s}of tf){let c=e=>(t,n)=>{let a=tn(r,i,t),o=(.8+.3*Math.sin(n*1.25+s)**2)*(1.1-.36*Math.abs(e));return[Math.min(1,a[0]*o),Math.min(1,a[1]*o),Math.min(1,a[2]*o)]};a(e,[-1,-.5,0,.5,1].map(e=>[t+n*e,o+.1*(1-e*e),e*.55,c(e)]));for(let r of[-1,1])a(e,[-1,1].map(e=>[t+n*r+e*af,o+.02,0,()=>nf]))}let o=new oi;return o.setAttribute(`position`,new C(new Float32Array(e),3)),o.setAttribute(`normal`,new C(new Float32Array(t),3)),o.setAttribute(`color`,new C(new Float32Array(n),4)),o.setAttribute(`aSide`,new C(new Float32Array(r),1)),o.setIndex(i),o}(),Z(t,{uniforms:r,head:`attribute float aSide; uniform float uEnd;`,bend:of}));a.frustumCulled=!1;let o=N(e.get(`roll`)),c=[-1,1].map(e=>{let t=P(o,i);return t.scale.x=-e,t.frustumCulled=!1,{side:e,mesh:t}});return n.add(a,...c.map(({mesh:e})=>e)),{group:n,update(e,t){let n=sa(e),i=ca(e),{seconds:a}=e;r.uEnd.value=n;for(let{side:t,mesh:r}of c){let o=t*(n-$.x);r.visible=i>.01,r.position.set(o,G(o)+aa(o,a)+$.y,$.z),r.scale.set(-t*Math.max(.01,i),Math.max(.01,i),1),r.rotation.z=t*oa(e)/$.radius}for(let{drop:e,shift:r}of sf)for(let i=W-cf/2;i>n;i-=cf)for(let o of[-1,1]){let s=o*i,c=G(s)+aa(s,a)-e-.22*Math.abs(Math.sin(s*1.4+r)),l=.86+.14*Math.sin(i*9+r*2+a*1.7);t.add(s,c,df,uf,lf,l*Math.min(1,(i-n)*3))}}}}(n,r),ne=function(e,t){let n=new v,r=t=>N(e.get(t)),i=nd.map(({who:e,model:i,eye:a,lid:o,phase:s})=>{let l={uMeet:{value:0},uFeet:{value:new et},uWind:{value:new c(1,s)}},u=Z(t,{uniforms:l,head:uu,bend:du}),d=new v,f=P(r(a),u),p=P(r(o),u);return d.add(P(r(i),u),f,p),d.traverse(e=>{e.frustumCulled=!1}),n.add(d),{who:e,phase:s,uniforms:l,body:d,open:f,shut:p}});return{group:n,update(e){let{front:t,back:n,bob:r}=da(e),a=ue(e.finaleMs);for(let{who:o,phase:s,uniforms:c,body:l,open:u,shut:d}of i){let{at:i,roll:f}=ro(o,e),p=o===`she`&&O(e.finaleMs)||!e.finaleMs&&td(e.seconds,s);l.position.set(...i),l.rotation.z=f,l.scale.x=o===`he`?1:-1,c.uMeet.value=a,c.uFeet.value.set(t.ahead,t.lift-r,n.ahead,n.lift-r),c.uWind.value.x=e.calm?.6:1,u.visible=!p,d.visible=p}}}}(n,r),ae=function(e,t){let n=new v,r=Z(t,{head:`attribute float aBeat;`,bend:dl,stain:eu}),i=new y,a=oc+40,o=new Map(K.map(t=>{let i=N(e.get(`magpie-${t}`)),o=new T(new Float32Array(a),1).setUsage(k),s=F(i,r,a);return i.setAttribute(`aBeat`,o),s.instanceMatrix.setUsage(k),n.add(s),[t,{mesh:s,beats:o,count:0}]})),s=(e,t,n)=>{let r=o.get(e);r.mesh.setMatrixAt(r.count,t),r.beats.setX(r.count,n),r.count++};return{group:n,update(e){for(let e of o.values())e.count=0;for(let{place:t,facing:n,coat:r,beat:a}of sc(e))I(i,t),s(r,n<0?i.scale(tu):i,a);for(let{place:t,coat:n,beat:r}of rl(e))s(n,I(i,t),r);for(let{mesh:e,beats:t,count:n}of o.values())e.count=n,e.visible=n>0,e.instanceMatrix.needsUpdate=!0,t.needsUpdate=!0}}}(n,r),se=function(e,t){let n=new v,r=ul(),i=new y,a=N(e.get(`sky-lamp`)),o=new T(new Float32Array(64),1).setUsage(k),c=function(){let e=new at,t=new T(new Float32Array(8),4),n=new T(new Float32Array(8),4);e.setAttribute(`position`,new C(new Float32Array([-1,-1,0,1,-1,0,1,1,0,-1,1,0]),3)),e.setIndex([0,1,2,0,2,3]),e.setAttribute(`aSpot`,t),e.setAttribute(`aGlow`,n),e.instanceCount=2;let r=new s(e,new l({vertexShader:lu,fragmentShader:cu,transparent:!0,depthWrite:!1,blending:2}));return r.frustumCulled=!1,r.renderOrder=13,{mesh:r,update(e,r,i){let a=it(e);te(e).forEach(([o,s],c)=>{let{at:l,scale:u}=E(r,i,o,s,au),d=Math.tan(r.fov*Math.PI/360)*r.distance;t.setXYZW(c,...l,d*u*(e.tall?.085:.15)*(.94+.06*Math.sin(e.seconds*1.1+c*2)+.24*a)),n.setXYZW(c,...c?su:ou,.95+.1*a)}),t.needsUpdate=!0,n.needsUpdate=!0}}}();a.setAttribute(`aTone`,o);let u=F(a,ll(t,r,{bright:`1.35`,haze:0}),64);return nu.forEach(([e,t],n)=>{X({value:r.uLow.value[n]},e),X({value:r.uHigh.value[n]},t),X({value:r.uRim.value[n]},e)}),u.instanceMatrix.setUsage(k),n.add(u,c.mesh),{group:n,update(e,t,n,r){let a=nt(e);a.forEach(({x:e,y:a,size:s,tone:c,lean:l},d)=>{let{at:f}=E(t,n,e,a,ru),p=s*iu;u.setMatrixAt(d,I(i,x(f,0,p,l))),o.setX(d,c),r.add(f[0],f[1],f[2]-.4,p*3.4,nu[c][0],.5),r.add(f[0],f[1]-.1*p,f[2]+.5,p*.95,nu[c][1],.34)}),u.count=a.length,u.visible=a.length>0,u.instanceMatrix.needsUpdate=!0,o.needsUpdate=!0,c.update(e,t,n)}}}(n,r),le=function(e,t){let n=new v,r=F(N(e.get(`petal`)),Z(t),cp),a=new y;r.instanceMatrix.setUsage(k),n.add(r);let o=(e,t)=>tt(lp,e*9+t);function s({finaleMs:e,tall:t}){let n=0;for(let i=0;i<cp;i++){let s=(e-f-i*nm)/1e3;if(s<0)break;let c=s*(1.1+1.1*o(i,0)),l=Math.floor(c/28),u=up-c%28,d=s*(.8+.6*o(i,1))+i,p=(o(i+l*131,2)*2-1)*(t?dp:em)+.7*Math.sin(d),m=Math.abs(p)<tm?-1.5-2.5*o(i,3):2+4*o(i,3);I(a,{at:[p,u,m],yaw:.9*Math.sin(d*1.1),pitch:.7*Math.cos(d*.8),roll:6.28*o(i,4)+.9*Math.sin(d*.7),scale:.2+.24*o(i,5)}),r.setMatrixAt(n++,a)}r.count=n,r.visible=n>0,r.instanceMatrix.needsUpdate=!0}return{group:n,update(e,t,n){let{finaleMs:r,tall:a}=e,c=i(r);if(s(e),!(c<=0)){t.add(0,3.4,-.6,8.5,im,.22*c),t.add(0,3.9,2.2,1.7,rm,.3*D(.1,.6,c));for(let e=0;e<150;e++){let t=(r/1e3*(.05+.05*o(e,6))+o(e,7))%1,i=(o(e,8)*2-1)*(a?7:13)+.5*Math.sin(t*9+e),s=-8+20*t;(Math.abs(i)>2.4||s>7)&&n.add(i,s,-3+7*o(e,5),.07+.12*o(e,4)**2,rm,c*Math.sin(Math.PI*t)*(.6+.4*Math.sin(t*40+e)))}}}}}(n,r),h=ot(128+2*b+dm,`halo`),A=ot(ep+150,`spark`);return a.add(...[d,_,S,ee,ne,ae,se,le].map(e=>e.group),h.mesh,A.mesh),{scene:a,views:ir,sun:o,sway:.25,look:(e,t,n)=>dr(t,n,e.progress,p(e.finaleMs,e.calm),ur(e)),update(e,{shape:n,view:i}){var a={...e,started:e.phase!==`ready`,tall:V(n)};let o={...a,finaleMs:p(a.finaleMs,a.calm),seconds:a.calm?0:a.ambientMs/1e3,walk:nn(a)},s=t(o.progress,o.finaleMs);r.uTime.value=o.seconds,r.uGlow.value=s.glow,X(r.uMoonlight,s.moonlight),X(r.uHaze,s.sky2),h.begin(),A.begin(),d.update(s,o),_.update(s,o,n>um,h),S.update(o,i,n,h),ee.update(o,A),ne.update(o),ae.update(o),se.update(o,i,n,h),le.update(o,h,A),h.end(),A.end()}}}export{eh as createMagpie};