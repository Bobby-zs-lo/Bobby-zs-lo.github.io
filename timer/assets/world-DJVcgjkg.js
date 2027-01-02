import{$ as tn,Ba as nn,Ci as rn,Di as an,Ei as i,G as a,Ga as o,H as s,Hi as c,J as l,K as u,Ki as d,Mi as f,Ni as p,Pi as m,Q,Ra as g,Ri as _,U,V,Va as ee,Vi as b,W as te,Wa as ne,Wi as re,X as ie,Xa as ae,Y as oe,Ya as x,Z,Za as se,aa as ce,ca,cr as C,ea,et,fa as de,gi as w,ia as T,ki as tt,la as E,ma as nt,or as D,pa as O,q,qa as A,qi as rt,sr,ta,xi as j,za as ot}from"./index-CkoTjgdp.js";import{t as st}from"./glow-DLFqS4ST.js";import{a as ct,i as M,n as N,r as P}from"./models-BDBGG02s.js";import{n as lt,r as ut,t as dt}from"./daylight-DfzHSLgi.js";import{t as F}from"./place3-CidfkC6l.js";var en=(e,t)=>[e[0]*t,e[1]*t,e[2]*t];function e(e){let[t,n,r,i,a]=e.sky.map(D),[o,s,c]=e.river.map(D),[l,u,d]=e.clouds.map(D);return{sky0:t,sky1:n,sky2:r,sky3:i,sky4:a,rose:D(e.rose[0]),rosy:e.rose[1],halo:D(e.halo[0]),haloStrength:e.halo[1],deep:o,flow:s,crest:c,cloudLow:l,cloudHigh:u,cloudRim:d,moonlight:en(D(e.moonlight[0]),e.moonlight[1]),glow:e.glow,keyFrom:ut([0,.5,1])}}var t=e({sky:[`#0c1250`,`#1c2a86`,`#3a4ab0`,`#1c2c7c`,`#070c36`],rose:[`#c86ab8`,.55],halo:[`#ff9a5a`,.25],river:[`#0a1c78`,`#1f62d0`,`#7ad8ff`],clouds:[`#8ab0ff`,`#eaf4ff`,`#1c3aa0`],moonlight:[`#ffc070`,.35],glow:.98}),n=e({sky:[`#0e1054`,`#2a2590`,`#4a3aae`,`#2a2480`,`#0a0a38`],rose:[`#e070b8`,.7],halo:[`#ff9a4a`,.45],river:[`#0c1c80`,`#1f78d8`,`#86e6ff`],clouds:[`#a0a8ff`,`#fff0ff`,`#3a30a8`],moonlight:[`#ffbc68`,.6],glow:1}),r=e({sky:[`#140e56`,`#40209a`,`#6a34aa`,`#3a1e84`,`#0e0838`],rose:[`#ff78a8`,.85],halo:[`#ff9040`,.65],river:[`#10208c`,`#1f8ae0`,`#96f0ff`],clouds:[`#c8a0ff`,`#fff0f4`,`#5a28a8`],moonlight:[`#ffb860`,.9],glow:1.03}),on=e({sky:[`#1c0c58`,`#5a1c98`,`#9a349c`,`#4e1a82`,`#120636`],rose:[`#ff8a90`,.95],halo:[`#ff8a3a`,.85],river:[`#14248c`,`#2a9ae0`,`#aaf6ff`],clouds:[`#ffa0d8`,`#fff4e8`,`#7a2498`],moonlight:[`#ffb458`,1.15],glow:1.05}),sn=e({sky:[`#1c0a56`,`#4c1690`,`#a42a90`,`#4a147a`,`#10042c`],rose:[`#ff8a78`,1],halo:[`#ff9a40`,.95],river:[`#1a2890`,`#38a8e8`,`#c0fbff`],clouds:[`#ffb0c0`,`#fff8e0`,`#9a2a90`],moonlight:[`#ffc070`,1.35],glow:1.08}),cn=[[0,t],[.09,t],[.36,n],[.67,r],[.94,on],[1,on]];function ln(e,t){let n=lt(cn,e);return t>0?dt(n,sn,l(t)):n}var un=({elapsedMs:e,finaleMs:t})=>e+t,dn=(e,t)=>ne({elapsedMs:un(e),settleMs:e.settleMs,stoodAtMs:e.stoodAtMs},t),er=390/844,tr=820/1180,nr=1180/820,I=844/390,L=[0,4.9,-7],R=6.1,rr=24,ir=Math.tan(rr*Math.PI/360),z=(e,t)=>({target:[0,t,0],azimuth:0,elevation:0,fov:rr,distance:e/2/ir}),ar=[[er,z(51.9,-1.3)],[tr,z(37.4,-.2)],[nr,z(30,-.5)],[I,z(25,1)]],or=[[er,z(29.9,2.5)],[tr,z(25.2,2.7)],[nr,z(19,2.6)],[I,z(16.2,3)]],it=1e3,cr=(e,t,n)=>Math.min(1,Math.max(0,Math.log(e/t)/Math.log(n/t))),lr={square:6.95,broad:3.1,back:1.06},ur=2800,dr=({phase:e,elapsedMs:t,calm:n})=>e===`ready`?1:n?0:1-x(0,ur,t);function ei(e,t,n,r,i=0){let a=rn(or,t*it,it),o=n**1.15,s=(e,t)=>A(e,t,o),c=cr(t,nr,I),l=B(t)?0:i,u=A(1,A(lr.back,1,c),l);return{...e,target:[-l*A(lr.square,lr.broad,c),s(e.target[1],a.target[1]),0],fov:s(e.fov,a.fov),distance:s(e.distance,a.distance)*(1-Q(r))*u}}var B=e=>e<1,ti=[[3,-19.9,5.1,1.12],[-1.7,-19.4,5,1.08],[.6,-17.3,4.9,.96],[-3.6,-16.6,4.8,.92],[2,-15.1,4.7,.84],[-2,-13.9,4.6,.78],[1.3,-12.5,4.5,.72],[-1.9,-11.1,4.4,.66],[1.5,-9.8,4.3,.62],[-1,-8.4,4.2,.58]],ni=-7,ri=.62,ii=e=>A(1,ri,cr(e,er,tr)),ai=(e,t)=>ni+(e-ni)*t,y={from:-.8,to:.8,y:-.845,dip:.035,depth:-9,size:.118},oi=(e,t)=>Math.tan(e.fov*Math.PI/360)*(e.distance+t);function si(e,t,n){if(B(n)){let[t,r,i,a]=ti[e],o=ii(n);return{at:[t,ai(r,o),i],size:a*A(.86,1,(o-ri)/.38)}}let{at:r}=j(t,n,A(y.from,y.to,e/(V-1)),y.y-y.dip*(e%2),y.depth);return{at:r,size:y.size*oi(t,y.depth)*Math.min(1,n/I*1.2)}}var ci=[[-9,-24.4,5.6,1.15],[-3.2,-25.6,5.6,1],[3.2,-25.6,5.6,1],[9,-24.2,5.6,1.15]],li=[{y:-.915,depth:-8},{y:-.985,depth:-10}],ui=7,H={square:5,broad:7,broadFrom:1.8},di=li.length*H.broad,ue=8.9,at=2.62,na=1.28,v=14.8,ra=1.35,W=e=>-.04*e*e,ia=e=>Math.atan(-.08*e),aa=[[.055,.55,1.5],[.03,1.15,-2.3]],G=(e,t)=>t===0?0:aa.reduce((n,[r,i,a])=>n+r*Math.sin(e*i+t*a),0),oa=({walk:e,finaleMs:t})=>t>0?A(at,na,Z(t)):A(ue,at,e),sa=e=>e.finaleMs>0?1.27*(1-Z(e.finaleMs)):oa(e)-ra,le=e=>x(0,.9,sa(e)),la=.26,ua=4;function da(e){if(e.finaleMs>0){let t=Math.min(1,Math.max(0,(e.finaleMs-300)/(q-300)))*ua,n=la*Math.max(0,Math.sin(t%1*Math.PI)),r=Math.floor(t)%2==0;return{front:{ahead:0,lift:r?n:0},back:{ahead:0,lift:r?0:n},bob:n*.22}}let{second:t,even:n,eased:r}=U(e),i=6.28*g/e.durationMs*(r-.5),a=n>=1?0:la*Math.sin(Math.PI*n),o={ahead:i,lift:a},s={ahead:-i,lift:0};return t%2==0?{front:o,back:s,bob:a*.22}:{front:s,back:o,bob:a*.22}}var eo=1.1,to=.22,no=.3;function ro(e,t){let n=(e===`he`?-1:1)*oa(t),r=1-ie(t.finaleMs);return w([n,W(n)+G(n,t.seconds)+to+da(t).bob,eo],0,1,no*ia(n)*r)}var K=[`blue`,`violet`,`teal`,`rose`],io=7071,ao=2*Math.PI,k=e=>se(io,e),J=(e,t)=>(k(e)*2-1)*t,oo={slowest:.7,fastest:.82},so=(e,t)=>(t*A(oo.slowest,oo.fastest,k(e+1))+k(e))*ao,co=[{drop:1.2,gap:1.62,z:1.9,size:.84},{drop:2.55,gap:1.85,z:1.2,size:.82},{drop:3.95,gap:2.35,z:.4,size:.7}],lo=13.6,uo=.3,es=1,ts=1.2,Y=co.flatMap(({drop:e,gap:t,z:n,size:r},i)=>[-1,1].flatMap((a,o)=>{let s=lo-i%2*t/2,c=Math.floor((s-uo)/t)+1;return Array.from({length:c},(c,l)=>{let u=5e3+i*400+o*200+l*4,d=s-l*t,f=a*d+J(u,.22);return{side:a,at:[f,W(f)-e+J(u+1,.2),n+l%3*.12],tilt:J(u+2,.13)+.05,size:r,needed:d+es-ts*i}})})),ns=5600,rs=Math.ceil(ns/g)+1,is=-1e9,as=3e3,os=230,ss=12,cs=12,ls=e=>11.5-4.6*e;function us(e,t,n){let r=ls(e/t),i=Y.flatMap((e,t)=>n[t].length&&Math.abs(e.at[0])<r?[t]:[]),a=i[0],o=-1/0;for(let t=0;t<cs;t++){let r=i[Math.floor(k(e*31+t)*i.length)],s=e*g-n[r].at(-1);if(s>ss*1e3)return r;s>o&&(a=r,o=s)}return a}var ds=new Map,ec=(e,t,n,r)=>{let i=1-r,a=a=>i*i*e[a]+2*i*r*t[a]+r*r*n[a];return[a(0),a(1),a(2)]};function tc(e,t,n,r){let i=(1-r)*(t[0]-e[0])+r*(n[0]-t[0]),a=(1-r)*(t[1]-e[1])+r*(n[1]-t[1]);return Math.min(.95,Math.max(-.7,Math.atan2(a,Math.abs(i)+.4)))}var nc=e=>1-(1-e)**1.7,rc=.8,ic=4200;function ac({side:e,at:[t,n,r],tilt:i,size:a},o,s){let c=o===0?0:.055*Math.sin(s-1.1);return w([t,n+G(t,o)+c,r],0,a,-e*(Math.atan(.08*Math.abs(t))+i))}var oc=Y.length+12;function sc(e){let{visits:t}=function(e){let t=ds.get(e);if(t)return t;let n=function(e){let t=Math.round(e/g),n=e=>(ue-Y[e].needed)/(ue-at)*t-rs,r=Y.map((e,t)=>t).toSorted((e,t)=>Y[t].needed-Y[e].needed),i=r.filter(e=>n(e)<1),a=Y.map((e,t)=>i.includes(t)?[is]:[]),o=[],s=r.filter(e=>n(e)>=1&&Y[e].needed>2.62),c=r.filter(e=>Y[e].needed<=2.62&&n(e)>=1),l=(e,t,n)=>{o.push({at:e,slot:t,relieves:n}),a[t].push(e)};for(let e=1;e<=t;e++)s.length>0&&n(s[0])<=e?l(e*g,s.shift(),!1):l(e*g,us(e,t,a),!0);return[...s,...c].forEach((t,n)=>l(e-as+(n+.5)*os,t,!1)),{here:i,arrivals:o,visits:a}}(e);return ds.set(e,n),n}(e.durationMs),n=un(e),r=[];return Y.forEach((i,a)=>{let s=t[a],c=s.findLastIndex(t=>e.started?t<=n:t===is),l=-i.side,u=(t,n,i)=>{let o=2e4+a*6e3+t*9,s=so(o,e.seconds);r.push({id:`${a}-${t}`,place:n(o,s),facing:l,coat:K[Math.floor(k(o+8)*K.length)],beat:s,carries:i})},d=(t,n)=>ac(i,e.seconds,n);if(c<0)return;let f=s[c]===is||e.calm?1/0:dn(e,s[c]),p=o(f/ns),m=f-rc*ns;u(c,p>=1?d:(t,n)=>function(e,t,n,r,i){let{side:a,at:[o,s,c],size:l}=e,u=ac(e,r,i),d=3+3.5*k(t+2),f=[o+a*(d-1),s-15-4*k(t+3),c+3],p=[o+d*.8*a,s-3.6-3*k(t+4),c+2.4],m=nc(n),Q=x(.72,1,m),g=ec(f,p,u.at,m),_=tc(f,p,[o,s,c],m);return w(g,0,l*A(.62,1,m),A(-a*_,u.roll,Q))}(i,t,p,e.seconds,n),p>=rc),c!==0&&(m<0?u(c-1,d,!0):m<ic&&u(c-1,(t,n)=>function(e,t,n,r,i){let{side:a,size:o}=e,s=ac(e,r,i),[c,l,u]=s.at,d=n*n*(1.6-.6*n),f=[c-a*.5,l-5.5-2*k(t+5),u-1],p=[c-a*(5+4*k(t+6)),l-1+3*k(t+7),-11];return w(ec(s.at,f,p,d),0,o*A(1,.22,d)*x(1,.86,n),A(s.roll,-a*tc(s.at,f,p,d),x(0,.2,d)))}(i,t,m/ic,e.seconds,n),!1))}),r}var cc=4,lc=20,uc=.6,dc=350,el=.8,tl=6e3,nl=11;function rl(e){return Array.from({length:40},(t,n)=>{let r=9e5+n*11,i=n>=24,a=n<cc?-1:i?uc:(n-cc+.5)/lc,o=ee(e,a)-(i?(n-cc-lc)*dc:0);if(a>=0&&o<0)return null;let s=a<0?1:ot(e,o,tl),c=8.2+4.4*k(r)+nl*(1-s),l=3.6+1.6*k(r+1),u=.1+.06*k(r+2),d=J(r+3,.42),f=n%4==3?-4.2:8.9+J(r+4,2.7),p=k(r+5)*ao+e.seconds*u,m=c*Math.cos(p),Q=-c*Math.sin(p),g=l*Math.cos(p),_=Math.atan2(-g,Q),U=Math.atan2(d*Q,Math.hypot(Q,g));return{place:{at:[m,f+d*m,-7.6+l*Math.sin(p)],yaw:_,pitch:0,roll:U,scale:.3+.14*k(r+6)},coat:K[n%K.length],beat:so(r+7,e.seconds*el)}}).filter(e=>e!==null)}var il=128,al=`
uniform sampler2D uGrain;
float soft(vec2 p) { vec2 i = floor(p), f = p - i; return texture2D(uGrain, (i + f * f * (3.0 - 2.0 * f) + 0.5) / ${il}.0).r; }
`,ol=()=>({uTime:{value:0},uGlow:{value:1},uMoonAt:{value:new O(...L)},uMoonlight:{value:new O},uHaze:{value:new O},uGrain:{value:function(){let e=new f(Uint8Array.from({length:16384},(e,t)=>Math.floor(se(99,t)*256)),il,il,T);return e.wrapS=e.wrapT=ce,e.magFilter=e.minFilter=re,e.needsUpdate=!0,e}()}}),X=(e,t)=>{e.value.set(t[0],t[1],t[2])},sl=(e,t)=>`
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
`;function S(e,{uniforms:t={},head:n=``,stainHead:r=``,bend:i=``,stain:a=``,bright:o=`1.0`,haze:s=.42}={}){return new E({vertexShader:sl(n,i),fragmentShader:cl(r,a,o,s.toFixed(2)),uniforms:{...e,...t},side:2})}function ll(e,t,n={}){return S(e,{...n,uniforms:t,bend:`vTone = aTone;`,head:`attribute float aTone; varying float vTone;`,stainHead:`varying float vTone; uniform vec3 uLow[4], uHigh[4], uRim[4];`,stain:`
      int tone = int(vTone + 0.5);
      vec3 mask = vColor;
      c = mix(uLow[tone], uHigh[tone], mask.r) * mask.g;
      c = mix(c, uRim[tone] * 0.45, smoothstep(0.2, 0.45, mask.b));
      c = mix(c, uRim[tone], smoothstep(0.6, 0.95, mask.b));`})}var ul=()=>{let e=()=>({value:Array.from({length:4},()=>new O)});return{uLow:e(),uHigh:e(),uRim:e()}},dl=`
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
`,eu=`c *= mix(0.52, 1.0, smoothstep(0.3, 1.8, vAt.z)) + 0.25 * smoothstep(-1.0, -3.0, vAt.z);`,tu=new O(-1,1,1),nu=[[`#ff5a3a`,`#ffe06a`],[`#ff4a8a`,`#ffc0a0`],[`#ffa02a`,`#fff4a0`],[`#c04aff`,`#ffb0f0`]].map(([e,t])=>[D(e),D(t)]),ru=5.2,iu=.5,au=16,ou=D(`#8ad4ff`),su=D(`#ff9ce0`),cu=`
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
  vec2 way = vec2(x, y - ${L[1].toFixed(1)});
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
`,h=2400,ld=.62,ud=`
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
  vec2 p = vAt - vec2(${L[0].toFixed(1)}, ${L[1].toFixed(1)});
  float r = length(p) / ${R.toFixed(1)}, pixel = fwidth(r);
  if (r > 1.045) discard;
  float reach = sqrt(max(0.0001, 1.0 - pow(p.y / ${R.toFixed(1)}, 2.0))), u = p.x / ${R.toFixed(1)} / reach;
  float on = smoothstep(-0.03, 0.03, u - (1.0 - 2.0 * uLit)) * step(0.0005, uLit); on = uLit >= 0.9995 ? 1.0 : on;
  float spot = 0.55 * soft(p * 0.30 + 12.0) + 0.30 * soft(p * 0.62 + 31.0) + 0.15 * soft(p * 1.4 + 57.0);
  vec2 low = p / ${R.toFixed(1)} - vec2(0.10, -0.16);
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
`,tf=[{drop:-.62,half:.3,from:D(`#7a3af0`),to:D(`#ff6ad0`),z:0,seed:0},{drop:-.3,half:.34,from:D(`#2ab8ff`),to:D(`#b0fff0`),z:.25,seed:1.3},{drop:0,half:.26,from:D(`#ffb43a`),to:D(`#fff4a8`),z:.5,seed:2.6}],nf=D(`#1d0f2e`),rf=120,af=.024,of=`
  float x = aSide * max(position.x, uEnd), lift = uTime == 0.0 ? 0.0 : ${aa.map(([e,t,n])=>`${e.toFixed(3)} * sin(x * ${t.toFixed(3)} + uTime * ${n.toFixed(3)})`).join(` + `)};
  p = vec3(x, -0.040 * x * x + lift + position.y + 0.03 * sin(x * 1.9 + position.z * 9.0 + uTime * 1.1), position.z + 0.10 * sin(x * 0.55 + position.z * 5.0));
  n = normalize(vec3(0.080 * x, normal.y, normal.z));
  vLocal = vec3(x, position.y, 0.0);
`,sf=[{drop:.95,shift:0},{drop:1.75,shift:1}],cf=.27,lf=D(`#ffe9a0`),uf=.155,df=.7,$={radius:.66,z:.95,x:.05,y:-.16},ep=2*sf.length*Math.ceil(v/cf),tp=`float w = color.a; w *= w; p.x += w * 0.11 * sin(uTime * 0.85 + position.y * 0.35); p.y += w * 0.05 * sin(uTime * 1.3 + position.x * 0.9);`,np=`
  if (vWay.y > 0.0) { float wave = sin(vWay.y * 1.7 - uTime * 2.2 + vWay.x), fine = sin(vWay.y * 4.6 - uTime * 3.6 + vWay.x * 2.3); c *= 0.80 + 0.26 * wave * wave + 0.10 * fine; }
`,rp=`p.y += color.a * 0.055 * sin(uTime * 1.15) * step(0.0, position.y); p.x += color.a * 0.02 * sin(uTime * 1.15);`,ip=[{at:[-9.8,-5.6,1],wide:1.9,flip:!1},{at:[10,-5.8,1],wide:1.9,flip:!0},{at:[-6.6,-13.4,3.6],wide:1.55,flip:!0},{at:[9.6,-14.6,3.4],wide:1.5,flip:!1},{at:[-10.2,-18.4,3.8],wide:2,flip:!1},{at:[4.6,-9.6,-3],wide:1.25,flip:!1},{at:[-4.4,-6.9,-4],wide:1.1,flip:!0},{at:[10.6,-20.6,4],wide:1.8,flip:!0},{at:[-9.6,7.8,-9],wide:1.5,flip:!1,far:!0,sideways:[-12.8,0,-9]},{at:[9.9,9.4,-9],wide:1.35,flip:!0,far:!0},{at:[-10.4,15,-9],wide:.95,flip:!0,far:!0},{at:[8.6,4.6,-9],wide:1,flip:!1,far:!0},{at:[-15.6,-9,2.2],wide:1.6,flip:!0},{at:[21.6,-9.4,2.6],wide:1.9,flip:!1},{at:[-23.8,-8.6,2.4],wide:2.1,flip:!1},{at:[14,-10.3,3],wide:1.4,flip:!0},{at:[-20.4,3.2,-9],wide:1.9,flip:!0,far:!0,sideways:[-21.4,1.8,-9]},{at:[20,6.4,-9],wide:2,flip:!1,far:!0},{at:[27.5,1.4,-9],wide:1.6,flip:!0,far:!0},{at:[-28,7.4,-9],wide:1.7,flip:!1,far:!0}],ap=[[-16.9,-8.1,1.2,1.9,.34],[18.2,-7.7,1.2,3.2,.3],[18.2,-5.1,1,2.2,.34],[15.3,-7.4,1.4,.9,.3],[21.1,-7.4,1.4,.9,.3],[8.9,-6.3,1.6,1.2,.16]],op=D(`#ffb04a`),sp=3,cp=110,lp=31,up=14,dp=11,em=24,tm=3.2,nm=90,rm=D(`#ffe08a`),im=D(`#ff9a3a`),am=`vOpen = mix(1.0, aOpen, color.a); vPetal = color.a; p.xy += uv * (1.0 - aOpen); p.z = position.z;`,om=`c = mix(vec3(0.20, 0.09, 0.42) * (0.35 + 1.5 * dot(c, vec3(0.30, 0.59, 0.11))), c, vOpen);`,sm=D(`#ff6aa8`),cm=D(`#ffc04a`),lm=new O(-1,1,1),um=.6,dm=12;function eh(e,{daylight:t=ln}={}){let n=ct(e),r=ol(),o=new ca,f=new p,Q=function(e){let t=new _,n=()=>({value:new O}),r={value:0},a={...e,uSky:{value:Array.from({length:5},()=>new O)},uRose:n(),uHalo:n(),uDeep:n(),uFlow:n(),uCrest:n(),uRosy:{value:0},uHaloStrength:{value:0},uLit:r},o=new rt(new ea(id,ad),new E({vertexShader:sd,fragmentShader:cd,uniforms:a,depthWrite:!1}));o.position.z=rd,o.renderOrder=10,o.frustumCulled=!1;let s=new rt(new tt(R*1.05,96),new E({vertexShader:sd,fragmentShader:ef,uniforms:{...e,uLit:r},transparent:!0,depthWrite:!1}));return s.position.set(...L),s.renderOrder=12,t.add(o,function(e){let t=ae(3),n=()=>t.next(),r=[`#ffffff`,`#cfe4ff`,`#ffe6b0`,`#ffc8e8`].map(D),a=new Float32Array(h*3),o=new Float32Array(h*3),s=new Float32Array(h*2),c=()=>(n()+n()+n()+n()-2)*1.05;for(let e=0;e<h;e++){let t=n()*78-40,[i,l]=od(t),u=n()<ld?i+c()*.75*l:(n()-.5)*100;a.set([u,t,-21.6],e*3),o.set(r[Math.floor(n()*r.length)],e*3),s.set([(.05+.13*n()**7)*(Math.abs(u)<8&&t>11?.7:1),n()],e*2)}let l=new an;l.setAttribute(`position`,new i(a,3)),l.setAttribute(`aTint`,new i(o,3)),l.setAttribute(`aStar`,new i(s,2));let u={uTime:e.uTime,uPixels:{value:1e3}},d=new ta(l,new E({vertexShader:ud,fragmentShader:dd,uniforms:u,transparent:!0,depthWrite:!1,blending:2,premultipliedAlpha:!0}));return d.frustumCulled=!1,d.renderOrder=11,d.onBeforeRender=e=>{u.uPixels.value=e.domElement.height},d}(e),s),{group:t,update(e,t){[e.sky0,e.sky1,e.sky2,e.sky3,e.sky4].forEach((e,t)=>X({value:a.uSky.value[t]},e)),X(a.uRose,e.rose),X(a.uHalo,e.halo),X(a.uDeep,e.deep),X(a.uFlow,e.flow),X(a.uCrest,e.crest),a.uRosy.value=e.rosy,a.uHaloStrength.value=e.haloStrength,r.value=t.finaleMs>0?1:t.walk}}}(r),g=function(e,t){let n=new _,r=function(e,t){let n=new _,r=ul(),i=ll(t,r,{haze:.2}),a=new d,o=Array.from({length:sp},(t,r)=>{let a=ip.map((e,t)=>({spot:e,i:t})).filter(({i:e})=>e%sp===r),o=M(e.get(`cloud-${r}`)),s=P(o,i,a.length);return o.setAttribute(`aTone`,new b(Float32Array.from(a,({spot:e})=>+!!e.far),1)),s.instanceMatrix.setUsage(m),n.add(s),{mine:a,mesh:s}});return{group:n,update({cloudLow:e,cloudHigh:t,cloudRim:n,sky2:i},{seconds:s,tall:c}){[C(e,1.06),C(e,.9)].forEach((e,t)=>X({value:r.uLow.value[t]},e)),[C(t,1.06),C(t,.92)].forEach((e,t)=>X({value:r.uHigh.value[t]},e)),[n,i].forEach((e,t)=>X({value:r.uRim.value[t]},e));for(let{mine:e,mesh:t}of o)e.forEach(({spot:{at:e,sideways:n=e,wide:r,flip:i,far:o},i:l},u)=>{let[d,f,p]=c?e:n,m=(o?.9:.35)*Math.sin(s*(o?.05:.11)+l*1.9);if(F(a,w([d+m,f+.1*Math.sin(s*.4+l),p],0,r)),i){let e=a.elements;e[0]=-e[0]}t.setMatrixAt(u,a)}),t.instanceMatrix.needsUpdate=!0}}}(e,t),i=t=>M(e.get(t)),a=S(t,{head:`varying vec2 vWay;`,stainHead:`varying vec2 vWay;`,bend:`vWay = uv; ${tp}`,stain:np}),o=N(i(`pine`),a),s=N(i(`ox`),S(t,{bend:rp})),c=N(i(`homes`),a);return o.position.set(-5.5,-11,2.9),o.scale.setScalar(.84),s.position.set(-8.7,-8.3,.9),s.scale.setScalar(.92),n.add(N(i(`shores`),a),o,s,c,r.group),n.traverse(e=>{e.frustumCulled=!1}),{group:n,update(e,t,n,i){c.visible=n,r.update(e,t),n&&ap.forEach(([e,n,r,a,o],s)=>i.add(e,n,r,a,op,o*(.92+.08*Math.sin(t.seconds*1.9+s*2))))}}}(n,r),U=function(e,t){let n=new _,r=new d,i=M(e.get(`lotus`)),a=new b(new Float32Array(V),1).setUsage(m);i.setAttribute(`aOpen`,a);let o=P(i,S(t,{head:`attribute float aOpen; varying float vOpen, vPetal;`,stainHead:`varying float vOpen, vPetal;`,bend:am,stain:om,bright:`(1.0 + 0.22 * vOpen * vPetal)`}),V),c=S(t),l=[0,1].map(t=>P(M(e.get(`wave-${t}`)),c,di));for(let e of[o,...l])e.instanceMatrix.setUsage(m),n.add(e);return{group:n,update(e,t,n,i){let{seconds:c}=e;for(let l=0;l<V;l++){let{at:[u,d,f],size:p}=si(l,t,n),m=s(l,e),Q=c===0?0:.07*Math.sin(c*.9+l*1.7),g=1+.16*Math.sin(Math.PI*m)*m;o.setMatrixAt(l,F(r,w([u,d+Q*p,f],0,p*g,c===0?0:.045*Math.sin(c*.7+l)))),a.setX(l,m),i.add(u,d+.45*p,f+.9,2.5*p,sm,.34*m*(.92+.08*Math.sin(c*1.6+l*2.3))),i.add(u,d+.25*p,f+1,.85*p,cm,.42*m)}o.instanceMatrix.needsUpdate=!0,a.needsUpdate=!0;let u=[0,0];(function(e,t){if(B(t))return ci.map(([e,n,r,i])=>({at:[e,ai(n,ii(t)),r],size:i}));let n=t>H.broadFrom?H.broad:H.square;return li.flatMap(({y:r,depth:i},a)=>Array.from({length:n},(o,s)=>({at:j(e,t,((s+.5+.13*a)/n*2-1)*1.04,r,i).at,size:2.16*oi(e,i)*t/(n*ui)})))})(t,n).forEach(({at:[e,t,n],size:i},a)=>{let o=a%2,s=c*.8+a*1.3,d=c===0?0:1;F(r,w([e+d*.28*i*Math.sin(s),t+d*.12*i*Math.cos(s*1.3),n],0,i)),l[o].setMatrixAt(u[o]++,a%3==1?r.scale(lm):r)}),l.forEach((e,t)=>{e.count=u[t],e.instanceMatrix.needsUpdate=!0})}}}(n,r),ee=function(e,t){let n=new _,r={uEnd:{value:v}},a=S(t),o=new rt(function(){let e=[],t=[],n=[],r=[],a=[],o=(i,o)=>{let s=e.length/3;for(let[a,s,c,l]of o)for(let o=0;o<121;o++){let u=v*(1-o/rf),d=l(o/rf,u);e.push(u,a,s),t.push(0,c,Math.sqrt(1-c*c)),n.push(...d,1),r.push(i)}for(let e=0;e<o.length-1;e++)for(let t=0;t<rf;t++){let n=s+e*121+t;a.push(n,n+1,n+121+1,n,n+121+1,n+121)}};for(let e of[-1,1])for(let{drop:t,half:n,from:r,to:i,z:a,seed:s}of tf){let c=e=>(t,n)=>{let a=sr(r,i,t),o=(.8+.3*Math.sin(n*1.25+s)**2)*(1.1-.36*Math.abs(e));return[Math.min(1,a[0]*o),Math.min(1,a[1]*o),Math.min(1,a[2]*o)]};o(e,[-1,-.5,0,.5,1].map(e=>[t+n*e,a+.1*(1-e*e),e*.55,c(e)]));for(let r of[-1,1])o(e,[-1,1].map(e=>[t+n*r+e*af,a+.02,0,()=>nf]))}let s=new an;return s.setAttribute(`position`,new i(new Float32Array(e),3)),s.setAttribute(`normal`,new i(new Float32Array(t),3)),s.setAttribute(`color`,new i(new Float32Array(n),4)),s.setAttribute(`aSide`,new i(new Float32Array(r),1)),s.setIndex(a),s}(),S(t,{uniforms:r,head:`attribute float aSide; uniform float uEnd;`,bend:of}));o.frustumCulled=!1;let s=M(e.get(`roll`)),c=[-1,1].map(e=>{let t=N(s,a);return t.scale.x=-e,t.frustumCulled=!1,{side:e,mesh:t}});return n.add(o,...c.map(({mesh:e})=>e)),{group:n,update(e,t){let n=sa(e),i=le(e),{seconds:a}=e;r.uEnd.value=n;for(let{side:t,mesh:r}of c){let o=t*(n-$.x);r.visible=i>.01,r.position.set(o,W(o)+G(o,a)+$.y,$.z),r.scale.set(-t*Math.max(.01,i),Math.max(.01,i),1),r.rotation.z=t*oa(e)/$.radius}for(let{drop:e,shift:r}of sf)for(let i=v-cf/2;i>n;i-=cf)for(let o of[-1,1]){let s=o*i,c=W(s)+G(s,a)-e-.22*Math.abs(Math.sin(s*1.4+r)),l=.86+.14*Math.sin(i*9+r*2+a*1.7);t.add(s,c,df,uf,lf,l*Math.min(1,(i-n)*3))}}}}(n,r),ne=function(e,t){let n=new _,r=t=>M(e.get(t)),i=nd.map(({who:e,model:i,eye:a,lid:o,phase:s})=>{let c={uMeet:{value:0},uFeet:{value:new nt},uWind:{value:new de(1,s)}},l=S(t,{uniforms:c,head:uu,bend:du}),u=new _,d=N(r(a),l),f=N(r(o),l);return u.add(N(r(i),l),d,f),u.traverse(e=>{e.frustumCulled=!1}),n.add(u),{who:e,phase:s,uniforms:c,body:u,open:d,shut:f}});return{group:n,update(e){let{front:t,back:n,bob:r}=da(e),a=ie(e.finaleMs);for(let{who:o,phase:s,uniforms:c,body:l,open:u,shut:d}of i){let{at:i,roll:f}=ro(o,e),p=o===`she`&&oe(e.finaleMs)||!e.finaleMs&&td(e.seconds,s);l.position.set(...i),l.rotation.z=f,l.scale.x=o===`he`?1:-1,c.uMeet.value=a,c.uFeet.value.set(t.ahead,t.lift-r,n.ahead,n.lift-r),c.uWind.value.x=e.calm?.6:1,u.visible=!p,d.visible=p}}}}(n,r),re=function(e,t){let n=new _,r=S(t,{head:`attribute float aBeat;`,bend:dl,stain:eu}),i=new d,a=oc+40,o=new Map(K.map(t=>{let i=M(e.get(`magpie-${t}`)),o=new b(new Float32Array(a),1).setUsage(m),s=P(i,r,a);return i.setAttribute(`aBeat`,o),s.instanceMatrix.setUsage(m),n.add(s),[t,{mesh:s,beats:o,count:0}]})),s=(e,t,n)=>{let r=o.get(e);r.mesh.setMatrixAt(r.count,t),r.beats.setX(r.count,n),r.count++};return{group:n,update(e){for(let e of o.values())e.count=0;for(let{place:t,facing:n,coat:r,beat:a}of sc(e))F(i,t),s(r,n<0?i.scale(tu):i,a);for(let{place:t,coat:n,beat:r}of rl(e))s(n,F(i,t),r);for(let{mesh:e,beats:t,count:n}of o.values())e.count=n,e.visible=n>0,e.instanceMatrix.needsUpdate=!0,t.needsUpdate=!0}}}(n,r),Z=function(e,t){let n=new _,r=ul(),o=new d,s=M(e.get(`sky-lamp`)),l=new b(new Float32Array(64),1).setUsage(m),f=function(){let e=new c,t=new b(new Float32Array(8),4),n=new b(new Float32Array(8),4);e.setAttribute(`position`,new i(new Float32Array([-1,-1,0,1,-1,0,1,1,0,-1,1,0]),3)),e.setIndex([0,1,2,0,2,3]),e.setAttribute(`aSpot`,t),e.setAttribute(`aGlow`,n),e.instanceCount=2;let r=new rt(e,new E({vertexShader:lu,fragmentShader:cu,transparent:!0,depthWrite:!1,blending:2}));return r.frustumCulled=!1,r.renderOrder=13,{mesh:r,update(e,r,i){let a=nn(e);u(e).forEach(([o,s],c)=>{let{at:l,scale:u}=j(r,i,o,s,au),d=Math.tan(r.fov*Math.PI/360)*r.distance;t.setXYZW(c,...l,d*u*(e.tall?.085:.15)*(.94+.06*Math.sin(e.seconds*1.1+c*2)+.24*a)),n.setXYZW(c,...c?su:ou,.95+.1*a)}),t.needsUpdate=!0,n.needsUpdate=!0}}}();s.setAttribute(`aTone`,l);let p=P(s,ll(t,r,{bright:`1.35`,haze:0}),64);return nu.forEach(([e,t],n)=>{X({value:r.uLow.value[n]},e),X({value:r.uHigh.value[n]},t),X({value:r.uRim.value[n]},e)}),p.instanceMatrix.setUsage(m),n.add(p,f.mesh),{group:n,update(e,t,n,r){let i=a(e);i.forEach(({x:e,y:i,size:a,tone:s,lean:c},u)=>{let{at:d}=j(t,n,e,i,ru),f=a*iu;p.setMatrixAt(u,F(o,w(d,0,f,c))),l.setX(u,s),r.add(d[0],d[1],d[2]-.4,f*3.4,nu[s][0],.5),r.add(d[0],d[1]-.1*f,d[2]+.5,f*.95,nu[s][1],.34)}),p.count=i.length,p.visible=i.length>0,p.instanceMatrix.needsUpdate=!0,l.needsUpdate=!0,f.update(e,t,n)}}}(n,r),ce=function(e,t){let n=new _,r=P(M(e.get(`petal`)),S(t),cp),i=new d;r.instanceMatrix.setUsage(m),n.add(r);let a=(e,t)=>se(lp,e*9+t);function o({finaleMs:e,tall:t}){let n=0;for(let o=0;o<cp;o++){let s=(e-tn-o*nm)/1e3;if(s<0)break;let c=s*(1.1+1.1*a(o,0)),l=Math.floor(c/28),u=up-c%28,d=s*(.8+.6*a(o,1))+o,f=(a(o+l*131,2)*2-1)*(t?dp:em)+.7*Math.sin(d),p=Math.abs(f)<tm?-1.5-2.5*a(o,3):2+4*a(o,3);F(i,{at:[f,u,p],yaw:.9*Math.sin(d*1.1),pitch:.7*Math.cos(d*.8),roll:6.28*a(o,4)+.9*Math.sin(d*.7),scale:.2+.24*a(o,5)}),r.setMatrixAt(n++,i)}r.count=n,r.visible=n>0,r.instanceMatrix.needsUpdate=!0}return{group:n,update(e,t,n){let{finaleMs:r,tall:i}=e,s=l(r);if(o(e),!(s<=0)){t.add(0,3.4,-.6,8.5,im,.22*s),t.add(0,3.9,2.2,1.7,rm,.3*x(.1,.6,s));for(let e=0;e<150;e++){let t=(r/1e3*(.05+.05*a(e,6))+a(e,7))%1,o=(a(e,8)*2-1)*(i?7:13)+.5*Math.sin(t*9+e),c=-8+20*t;(Math.abs(o)>2.4||c>7)&&n.add(o,c,-3+7*a(e,5),.07+.12*a(e,4)**2,rm,s*Math.sin(Math.PI*t)*(.6+.4*Math.sin(t*40+e)))}}}}}(n,r),T=st(128+2*V+dm,`halo`),q=st(ep+150,`spark`);return o.add(...[Q,g,U,ee,ne,re,Z,ce].map(e=>e.group),T.mesh,q.mesh),{scene:o,views:ar,sun:f,sway:.25,look:(e,t,n)=>ei(t,n,e.progress,et(e.finaleMs,e.calm),dr(e)),update(e,{shape:n,view:i}){var a={...e,started:e.phase!==`ready`,tall:B(n)};let o={...a,finaleMs:et(a.finaleMs,a.calm),seconds:a.calm?0:a.ambientMs/1e3,walk:te(a)},s=t(o.progress,o.finaleMs);r.uTime.value=o.seconds,r.uGlow.value=s.glow,X(r.uMoonlight,s.moonlight),X(r.uHaze,s.sky2),T.begin(),q.begin(),Q.update(s,o),g.update(s,o,n>um,T),U.update(o,i,n,T),ee.update(o,q),ne.update(o),re.update(o),Z.update(o,i,n,T),ce.update(o,T,q),T.end(),q.end()}}}export{eh as createMagpie};