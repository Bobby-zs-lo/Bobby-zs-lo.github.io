import{A as nn,Bn as rn,C as an,Ca as on,Ci as i,D as a,Da as o,E as s,Ei as c,Gi as l,Hi as u,Ki as d,Li as f,M as p,N,Ni as h,O,Oa as ee,Pi as te,Ri as ne,S as re,Sa as ie,T as ae,Ta as _,Ti as v,Vi as oe,Vn as y,Yr as w,_a as x,_i as S,ai as C,b,ba as se,bi as T,ci,di as le,ei as E,fi as ue,j,k as de,ka as et,ni as g,oi,pi as k,qi as nt,va as rt,w as it,x as at,xi as ot,ya as st,zn as A}from"./index-DnnXmLpc.js";import{t as ct}from"./glow-DqO_cHqD.js";import{a as lt,i as D,n as M,r as m}from"./models-Cysphycl.js";import{n as ut,r as dt,t as en}from"./daylight-CXhPfYRy.js";import{t as P}from"./place3-D0OPvyDO.js";var tn=(e,t)=>[e[0]*t,e[1]*t,e[2]*t];function e(e){let[t,n,r,i,a]=e.sky.map(A),[o,s,c]=e.river.map(A),[l,u,d]=e.clouds.map(A);return{sky0:t,sky1:n,sky2:r,sky3:i,sky4:a,rose:A(e.rose[0]),rosy:e.rose[1],halo:A(e.halo[0]),haloStrength:e.halo[1],deep:o,flow:s,crest:c,cloudLow:l,cloudHigh:u,cloudRim:d,moonlight:tn(A(e.moonlight[0]),e.moonlight[1]),glow:e.glow,keyFrom:dt([0,.5,1])}}var t=e({sky:[`#0c1250`,`#1c2a86`,`#3a4ab0`,`#1c2c7c`,`#070c36`],rose:[`#c86ab8`,.55],halo:[`#ff9a5a`,.25],river:[`#0a1c78`,`#1f62d0`,`#7ad8ff`],clouds:[`#8ab0ff`,`#eaf4ff`,`#1c3aa0`],moonlight:[`#ffc070`,.35],glow:.98}),n=e({sky:[`#0e1054`,`#2a2590`,`#4a3aae`,`#2a2480`,`#0a0a38`],rose:[`#e070b8`,.7],halo:[`#ff9a4a`,.45],river:[`#0c1c80`,`#1f78d8`,`#86e6ff`],clouds:[`#a0a8ff`,`#fff0ff`,`#3a30a8`],moonlight:[`#ffbc68`,.6],glow:1}),r=e({sky:[`#140e56`,`#40209a`,`#6a34aa`,`#3a1e84`,`#0e0838`],rose:[`#ff78a8`,.85],halo:[`#ff9040`,.65],river:[`#10208c`,`#1f8ae0`,`#96f0ff`],clouds:[`#c8a0ff`,`#fff0f4`,`#5a28a8`],moonlight:[`#ffb860`,.9],glow:1.03}),sn=e({sky:[`#1c0c58`,`#5a1c98`,`#9a349c`,`#4e1a82`,`#120636`],rose:[`#ff8a90`,.95],halo:[`#ff8a3a`,.85],river:[`#14248c`,`#2a9ae0`,`#aaf6ff`],clouds:[`#ffa0d8`,`#fff4e8`,`#7a2498`],moonlight:[`#ffb458`,1.15],glow:1.05}),cn=e({sky:[`#1c0a56`,`#4c1690`,`#a42a90`,`#4a147a`,`#10042c`],rose:[`#ff8a78`,1],halo:[`#ff9a40`,.95],river:[`#1a2890`,`#38a8e8`,`#c0fbff`],clouds:[`#ffb0c0`,`#fff8e0`,`#9a2a90`],moonlight:[`#ffc070`,1.35],glow:1.08}),ln=[[0,t],[.09,t],[.36,n],[.67,r],[.94,sn],[1,sn]];function un(e,t){let n=ut(ln,e);return t>0?en(n,cn,a(t)):n}var dn=({elapsedMs:e,finaleMs:t})=>e+t,er=(e,t)=>ie({elapsedMs:dn(e),settleMs:e.settleMs,stoodAtMs:e.stoodAtMs},t),tr=390/844,nr=820/1180,rr=1180/820,F=844/390,I=[0,4.9,-7],L=6.1,ir=24,ar=Math.tan(ir*Math.PI/360),R=(e,t)=>({target:[0,t,0],azimuth:0,elevation:0,fov:ir,distance:e/2/ar}),or=[[tr,R(51.9,-1.3)],[nr,R(37.4,-.2)],[rr,R(30,-.5)],[F,R(25,1)]],sr=[[tr,R(29.9,2.5)],[nr,R(25.2,2.7)],[rr,R(19,2.6)],[F,R(16.2,3)]],cr=1e3,lr=(e,t,n)=>Math.min(1,Math.max(0,Math.log(e/t)/Math.log(n/t))),ur={square:6.95,broad:3.1,back:1.06},dr=2800,ei=({phase:e,elapsedMs:t,calm:n})=>e===`ready`?1:n?0:1-o(0,dr,t);function ti(e,t,n,r,i=0){let a=g(sr,t*cr,cr),o=n**1.15,s=(e,t)=>_(e,t,o),c=lr(t,rr,F),l=z(t)?0:i,u=_(1,_(ur.back,1,c),l);return{...e,target:[-l*_(ur.square,ur.broad,c),s(e.target[1],a.target[1]),0],fov:s(e.fov,a.fov),distance:s(e.distance,a.distance)*(1-j(r))*u}}var z=e=>e<1,ni=[[3,-19.9,5.1,1.12],[-1.7,-19.4,5,1.08],[.6,-17.3,4.9,.96],[-3.6,-16.6,4.8,.92],[2,-15.1,4.7,.84],[-2,-13.9,4.6,.78],[1.3,-12.5,4.5,.72],[-1.9,-11.1,4.4,.66],[1.5,-9.8,4.3,.62],[-1,-8.4,4.2,.58]],ri=-7,ii=.62,ai=e=>_(1,ii,lr(e,tr,nr)),tt=(e,t)=>ri+(e-ri)*t,B={from:-.8,to:.8,y:-.845,dip:.035,depth:-9,size:.118},si=(e,t)=>Math.tan(e.fov*Math.PI/360)*(e.distance+t);function ce(e,t,n){if(z(n)){let[t,r,i,a]=ni[e],o=ai(n);return{at:[t,tt(r,o),i],size:a*_(.86,1,(o-ii)/.38)}}let{at:r}=E(t,n,_(B.from,B.to,e/(b-1)),B.y-B.dip*(e%2),B.depth);return{at:r,size:B.size*si(t,B.depth)*Math.min(1,n/F*1.2)}}var li=[[-9,-24.4,5.6,1.15],[-3.2,-25.6,5.6,1],[3.2,-25.6,5.6,1],[9,-24.2,5.6,1.15]],ui=[{y:-.915,depth:-8},{y:-.985,depth:-10}],di=7,V={square:5,broad:7,broadFrom:1.8},ea=ui.length*V.broad,ta=8.9,na=2.62,ra=1.28,H=14.8,ia=1.35,U=e=>-.04*e*e,aa=e=>Math.atan(-.08*e),oa=[[.055,.55,1.5],[.03,1.15,-2.3]],W=(e,t)=>t===0?0:oa.reduce((n,[r,i,a])=>n+r*Math.sin(e*i+t*a),0),sa=({walk:e,finaleMs:t})=>t>0?_(na,ra,nn(t)):_(ta,na,e),ca=e=>e.finaleMs>0?1.27*(1-nn(e.finaleMs)):sa(e)-ia,la=e=>o(0,.9,ca(e)),ua=.26,da=4;function eo(e){if(e.finaleMs>0){let t=Math.min(1,Math.max(0,(e.finaleMs-300)/(s-300)))*da,n=ua*Math.max(0,Math.sin(t%1*Math.PI)),r=Math.floor(t)%2==0;return{front:{ahead:0,lift:r?n:0},back:{ahead:0,lift:r?0:n},bob:n*.22}}let{second:t,even:n,eased:r}=re(e),i=6.28*x/e.durationMs*(r-.5),a=n>=1?0:ua*Math.sin(Math.PI*n),o={ahead:i,lift:a},c={ahead:-i,lift:0};return t%2==0?{front:o,back:c,bob:a*.22}:{front:c,back:o,bob:a*.22}}var to=1.1,no=.22,ro=.3;function io(e,t){let n=(e===`he`?-1:1)*sa(t),r=1-de(t.finaleMs);return w([n,U(n)+W(n,t.seconds)+no+eo(t).bob,to],0,1,ro*aa(n)*r)}var G=[`blue`,`violet`,`teal`,`rose`],ao=7071,oo=2*Math.PI,K=e=>et(ao,e),q=(e,t)=>(K(e)*2-1)*t,so={slowest:.7,fastest:.82},co=(e,t)=>(t*_(so.slowest,so.fastest,K(e+1))+K(e))*oo,lo=[{drop:1.2,gap:1.62,z:1.9,size:.84},{drop:2.55,gap:1.85,z:1.2,size:.82},{drop:3.95,gap:2.35,z:.4,size:.7}],uo=13.6,es=.3,ts=1,ns=1.2,J=lo.flatMap(({drop:e,gap:t,z:n,size:r},i)=>[-1,1].flatMap((a,o)=>{let s=uo-i%2*t/2,c=Math.floor((s-es)/t)+1;return Array.from({length:c},(c,l)=>{let u=5e3+i*400+o*200+l*4,d=s-l*t,f=a*d+q(u,.22);return{side:a,at:[f,U(f)-e+q(u+1,.2),n+l%3*.12],tilt:q(u+2,.13)+.05,size:r,needed:d+ts-ns*i}})})),rs=5600,is=Math.ceil(rs/x)+1,as=-1e9,os=3e3,ss=230,cs=12,ls=12,us=e=>11.5-4.6*e;function ds(e,t,n){let r=us(e/t),i=J.flatMap((e,t)=>n[t].length&&Math.abs(e.at[0])<r?[t]:[]),a=i[0],o=-1/0;for(let t=0;t<ls;t++){let r=i[Math.floor(K(e*31+t)*i.length)],s=e*x-n[r].at(-1);if(s>cs*1e3)return r;s>o&&(a=r,o=s)}return a}var ec=new Map,tc=(e,t,n,r)=>{let i=1-r,a=a=>i*i*e[a]+2*i*r*t[a]+r*r*n[a];return[a(0),a(1),a(2)]};function nc(e,t,n,r){let i=(1-r)*(t[0]-e[0])+r*(n[0]-t[0]),a=(1-r)*(t[1]-e[1])+r*(n[1]-t[1]);return Math.min(.95,Math.max(-.7,Math.atan2(a,Math.abs(i)+.4)))}var rc=e=>1-(1-e)**1.7,ic=.8,ac=4200;function oc({side:e,at:[t,n,r],tilt:i,size:a},o,s){let c=o===0?0:.055*Math.sin(s-1.1);return w([t,n+W(t,o)+c,r],0,a,-e*(Math.atan(.08*Math.abs(t))+i))}var sc=J.length+12;function cc(e){let{visits:t}=function(e){let t=ec.get(e);if(t)return t;let n=function(e){let t=Math.round(e/x),n=e=>(ta-J[e].needed)/(ta-na)*t-is,r=J.map((e,t)=>t).toSorted((e,t)=>J[t].needed-J[e].needed),i=r.filter(e=>n(e)<1),a=J.map((e,t)=>i.includes(t)?[as]:[]),o=[],s=r.filter(e=>n(e)>=1&&J[e].needed>2.62),c=r.filter(e=>J[e].needed<=2.62&&n(e)>=1),l=(e,t,n)=>{o.push({at:e,slot:t,relieves:n}),a[t].push(e)};for(let e=1;e<=t;e++)s.length>0&&n(s[0])<=e?l(e*x,s.shift(),!1):l(e*x,ds(e,t,a),!0);return[...s,...c].forEach((t,n)=>l(e-os+(n+.5)*ss,t,!1)),{here:i,arrivals:o,visits:a}}(e);return ec.set(e,n),n}(e.durationMs),n=dn(e),r=[];return J.forEach((i,a)=>{let s=t[a],c=s.findLastIndex(t=>e.started?t<=n:t===as),l=-i.side,u=(t,n,i)=>{let o=2e4+a*6e3+t*9,s=co(o,e.seconds);r.push({id:`${a}-${t}`,place:n(o,s),facing:l,coat:G[Math.floor(K(o+8)*G.length)],beat:s,carries:i})},d=(t,n)=>oc(i,e.seconds,n);if(c<0)return;let f=s[c]===as||e.calm?1/0:er(e,s[c]),p=on(f/rs),N=f-ic*rs;u(c,p>=1?d:(t,n)=>function(e,t,n,r,i){let{side:a,at:[s,c,l],size:u}=e,d=oc(e,r,i),f=3+3.5*K(t+2),p=[s+a*(f-1),c-15-4*K(t+3),l+3],N=[s+f*.8*a,c-3.6-3*K(t+4),l+2.4],h=rc(n),O=o(.72,1,h),ee=tc(p,N,d.at,h),te=nc(p,N,[s,c,l],h);return w(ee,0,u*_(.62,1,h),_(-a*te,d.roll,O))}(i,t,p,e.seconds,n),p>=ic),c!==0&&(N<0?u(c-1,d,!0):N<ac&&u(c-1,(t,n)=>function(e,t,n,r,i){let{side:a,size:s}=e,c=oc(e,r,i),[l,u,d]=c.at,f=n*n*(1.6-.6*n),p=[l-a*.5,u-5.5-2*K(t+5),d-1],N=[l-a*(5+4*K(t+6)),u-1+3*K(t+7),-11];return w(tc(c.at,p,N,f),0,s*_(1,.22,f)*o(1,.86,n),_(c.roll,-a*nc(c.at,p,N,f),o(0,.2,f)))}(i,t,N/ac,e.seconds,n),!1))}),r}var lc=4,uc=20,dc=.6,el=350,tl=.8,nl=6e3,rl=11;function il(e){return Array.from({length:40},(t,n)=>{let r=9e5+n*11,i=n>=24,a=n<lc?-1:i?dc:(n-lc+.5)/uc,o=se(e,a)-(i?(n-lc-uc)*el:0);if(a>=0&&o<0)return null;let s=a<0?1:rt(e,o,nl),c=8.2+4.4*K(r)+rl*(1-s),l=3.6+1.6*K(r+1),u=.1+.06*K(r+2),d=q(r+3,.42),f=n%4==3?-4.2:8.9+q(r+4,2.7),p=K(r+5)*oo+e.seconds*u,N=c*Math.cos(p),h=-c*Math.sin(p),O=l*Math.cos(p),ee=Math.atan2(-O,h),te=Math.atan2(d*h,Math.hypot(h,O));return{place:{at:[N,f+d*N,-7.6+l*Math.sin(p)],yaw:ee,pitch:0,roll:te,scale:.3+.14*K(r+6)},coat:G[n%G.length],beat:co(r+7,e.seconds*tl)}}).filter(e=>e!==null)}var al=128,ol=`
uniform sampler2D uGrain;
float soft(vec2 p) { vec2 i = floor(p), f = p - i; return texture2D(uGrain, (i + f * f * (3.0 - 2.0 * f) + 0.5) / ${al}.0).r; }
`,sl=()=>({uTime:{value:0},uGlow:{value:1},uMoonAt:{value:new d(...I)},uMoonlight:{value:new d},uHaze:{value:new d},uGrain:{value:function(){let e=new le(Uint8Array.from({length:16384},(e,t)=>Math.floor(et(99,t)*256)),al,al,f);return e.wrapS=e.wrapT=ne,e.magFilter=e.minFilter=i,e.needsUpdate=!0,e}()}}),Y=(e,t)=>{e.value.set(t[0],t[1],t[2])},cl=(e,t)=>`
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
`,ll=(e,t,n,r)=>`
uniform float uTime, uGlow;
uniform vec3 uMoonAt, uMoonlight, uHaze;
varying vec3 vColor, vNormalAt, vAt, vLocal;
${ol}${e}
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
`;function X(e,{uniforms:t={},head:n=``,stainHead:r=``,bend:i=``,stain:a=``,bright:o=`1.0`,haze:s=.42}={}){return new u({vertexShader:cl(n,i),fragmentShader:ll(r,a,o,s.toFixed(2)),uniforms:{...e,...t},side:2})}function ul(e,t,n={}){return X(e,{...n,uniforms:t,bend:`vTone = aTone;`,head:`attribute float aTone; varying float vTone;`,stainHead:`varying float vTone; uniform vec3 uLow[4], uHigh[4], uRim[4];`,stain:`
      int tone = int(vTone + 0.5);
      vec3 mask = vColor;
      c = mix(uLow[tone], uHigh[tone], mask.r) * mask.g;
      c = mix(c, uRim[tone] * 0.45, smoothstep(0.2, 0.45, mask.b));
      c = mix(c, uRim[tone], smoothstep(0.6, 0.95, mask.b));`})}var dl=()=>{let e=()=>({value:Array.from({length:4},()=>new d)});return{uLow:e(),uHigh:e(),uRim:e()}},eu=`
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
`,tu=`c *= mix(0.52, 1.0, smoothstep(0.3, 1.8, vAt.z)) + 0.25 * smoothstep(-1.0, -3.0, vAt.z);`,nu=new d(-1,1,1),ru=[[`#ff5a3a`,`#ffe06a`],[`#ff4a8a`,`#ffc0a0`],[`#ffa02a`,`#fff4a0`],[`#c04aff`,`#ffb0f0`]].map(([e,t])=>[A(e),A(t)]),iu=5.2,au=.5,ou=16,su=A(`#8ad4ff`),cu=A(`#ff9ce0`),lu=`
varying vec2 vCorner; varying vec4 vGlow;
void main() {
  vec2 p = abs(vCorner), q = abs(mat2(0.7071, -0.7071, 0.7071, 0.7071) * vCorner);
  float r = length(vCorner), long_ = max(0.0, 1.0 - max(p.x, p.y)) * exp(-min(p.x, p.y) * 34.0), brief = max(0.0, 1.0 - 2.4 * max(q.x, q.y)) * exp(-min(q.x, q.y) * 40.0);
  float light = long_ * long_ * 1.1 + brief * 0.7 + exp(-r * r * 160.0) * 1.6 + 0.16 * pow(max(0.0, 1.0 - r), 3.0);
  vec3 c = mix(vGlow.rgb, vec3(1.0), clamp(light * 0.75 - 0.15, 0.0, 1.0)) * light * vGlow.a;
  gl_FragColor = vec4(sRGBTransferOETF(vec4(min(c, vec3(1.0)), 1.0)).rgb, 1.0);
}
`,uu=`
attribute vec4 aSpot, aGlow; varying vec2 vCorner; varying vec4 vGlow;
void main() { vCorner = position.xy; vGlow = aGlow; vec4 at = viewMatrix * vec4(aSpot.xyz, 1.0); at.xy += position.xy * aSpot.w; gl_Position = projectionMatrix * at; }
`,du=`uniform float uMeet; uniform vec4 uFeet; uniform vec2 uWind;       // feet: front ahead and up, back ahead and up; wind: strength, phase`,ed=`
  p.xy += uv * uMeet;
  float code = color.a * 255.0;
  if (code < 127.5) {
    float loose = code / 126.0, wave = uTime * 2.1 + p.x * 1.5 + p.y * 0.8 + uWind.y;
    p.y += loose * uWind.x * 0.17 * sin(wave); p.x += loose * uWind.x * 0.07 * cos(wave * 0.7); p.z += loose * uWind.x * 0.10 * cos(wave);
    n = normalize(n + vec3(0.35 * loose * cos(wave), 0.25 * loose * sin(wave), 0.0));
    p.y += 0.014 * sin(uTime * 1.5 + uWind.y) * smoothstep(2.6, 4.4, p.y);
  } else if (code < 191.5) p.xy += uFeet.xy * (code - 128.0) / 63.0;
  else p.xy += uFeet.zw * (code - 192.0) / 63.0;
`,td={every:4.3,long:.16},nd=(e,t)=>e>0&&(e+t)%td.every<td.long,rd=[{who:`he`,model:`cowherd`,eye:`his-eye`,lid:`his-lid`,phase:0},{who:`she`,model:`weaver`,eye:`her-eye`,lid:`her-lid`,phase:2.1}],id=-22,ad=190,od=150;function sd(e){let t=Math.min(1.6,Math.max(0,(-4-e)/26));return[1.5*Math.sin(e*.16+.5)*Math.min(1,Math.max(.3,1.15-t*.4)),2.5+Math.min(1,Math.max(0,(e-6)/20))+7.5*t**1.35]}var cd=`
varying vec2 vAt;
void main() { vec4 at = modelMatrix * vec4(position, 1.0); vAt = at.xy; gl_Position = projectionMatrix * viewMatrix * at; }
`,ld=`
uniform vec3 uSky[5], uRose, uHalo, uDeep, uFlow, uCrest;
uniform float uRosy, uHaloStrength, uLit, uTime;
varying vec2 vAt;
${ol}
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
  vec2 way = vec2(x, y - ${I[1].toFixed(1)});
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
`,Z=2400,ud=.62,dd=`
attribute vec3 aTint; attribute vec2 aStar;       // size, phase
uniform float uTime, uPixels;
varying vec3 vTint;
void main() {
  gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0);
  float size = aStar.x * uPixels * projectionMatrix[1][1] / gl_Position.w;
  gl_PointSize = max(size, 1.6);
  vTint = aTint * (0.62 + 0.38 * sin(uTime * (0.6 + aStar.y) + aStar.y * 60.0)) * min(1.0, size / 1.6);
}
`,ef=`
varying vec3 vTint;
void main() { gl_FragColor = vec4(sRGBTransferOETF(vec4(vTint, 1.0)).rgb * smoothstep(1.0, 0.35, length(gl_PointCoord * 2.0 - 1.0)), 0.0); }
`,tf=`
uniform float uLit, uTime;
varying vec2 vAt;
${ol}
void main() {
  vec2 p = vAt - vec2(${I[0].toFixed(1)}, ${I[1].toFixed(1)});
  float r = length(p) / ${L.toFixed(1)}, pixel = fwidth(r);
  if (r > 1.045) discard;
  float reach = sqrt(max(0.0001, 1.0 - pow(p.y / ${L.toFixed(1)}, 2.0))), u = p.x / ${L.toFixed(1)} / reach;
  float on = smoothstep(-0.03, 0.03, u - (1.0 - 2.0 * uLit)) * step(0.0005, uLit); on = uLit >= 0.9995 ? 1.0 : on;
  float spot = 0.55 * soft(p * 0.30 + 12.0) + 0.30 * soft(p * 0.62 + 31.0) + 0.15 * soft(p * 1.4 + 57.0);
  vec2 low = p / ${L.toFixed(1)} - vec2(0.10, -0.16);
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
`,nf=[{drop:-.62,half:.3,from:A(`#7a3af0`),to:A(`#ff6ad0`),z:0,seed:0},{drop:-.3,half:.34,from:A(`#2ab8ff`),to:A(`#b0fff0`),z:.25,seed:1.3},{drop:0,half:.26,from:A(`#ffb43a`),to:A(`#fff4a8`),z:.5,seed:2.6}],rf=A(`#1d0f2e`),Q=120,af=.024,of=`
  float x = aSide * max(position.x, uEnd), lift = uTime == 0.0 ? 0.0 : ${oa.map(([e,t,n])=>`${e.toFixed(3)} * sin(x * ${t.toFixed(3)} + uTime * ${n.toFixed(3)})`).join(` + `)};
  p = vec3(x, -0.040 * x * x + lift + position.y + 0.03 * sin(x * 1.9 + position.z * 9.0 + uTime * 1.1), position.z + 0.10 * sin(x * 0.55 + position.z * 5.0));
  n = normalize(vec3(0.080 * x, normal.y, normal.z));
  vLocal = vec3(x, position.y, 0.0);
`,sf=[{drop:.95,shift:0},{drop:1.75,shift:1}],cf=.27,lf=A(`#ffe9a0`),uf=.155,df=.7,$={radius:.66,z:.95,x:.05,y:-.16},ep=2*sf.length*Math.ceil(H/cf),tp=`float w = color.a; w *= w; p.x += w * 0.11 * sin(uTime * 0.85 + position.y * 0.35); p.y += w * 0.05 * sin(uTime * 1.3 + position.x * 0.9);`,np=`
  if (vWay.y > 0.0) { float wave = sin(vWay.y * 1.7 - uTime * 2.2 + vWay.x), fine = sin(vWay.y * 4.6 - uTime * 3.6 + vWay.x * 2.3); c *= 0.80 + 0.26 * wave * wave + 0.10 * fine; }
`,rp=`p.y += color.a * 0.055 * sin(uTime * 1.15) * step(0.0, position.y); p.x += color.a * 0.02 * sin(uTime * 1.15);`,ip=[{at:[-9.8,-5.6,1],wide:1.9,flip:!1},{at:[10,-5.8,1],wide:1.9,flip:!0},{at:[-6.6,-13.4,3.6],wide:1.55,flip:!0},{at:[9.6,-14.6,3.4],wide:1.5,flip:!1},{at:[-10.2,-18.4,3.8],wide:2,flip:!1},{at:[4.6,-9.6,-3],wide:1.25,flip:!1},{at:[-4.4,-6.9,-4],wide:1.1,flip:!0},{at:[10.6,-20.6,4],wide:1.8,flip:!0},{at:[-9.6,7.8,-9],wide:1.5,flip:!1,far:!0,sideways:[-12.8,0,-9]},{at:[9.9,9.4,-9],wide:1.35,flip:!0,far:!0},{at:[-10.4,15,-9],wide:.95,flip:!0,far:!0},{at:[8.6,4.6,-9],wide:1,flip:!1,far:!0},{at:[-15.6,-9,2.2],wide:1.6,flip:!0},{at:[21.6,-9.4,2.6],wide:1.9,flip:!1},{at:[-23.8,-8.6,2.4],wide:2.1,flip:!1},{at:[14,-10.3,3],wide:1.4,flip:!0},{at:[-20.4,3.2,-9],wide:1.9,flip:!0,far:!0,sideways:[-21.4,1.8,-9]},{at:[20,6.4,-9],wide:2,flip:!1,far:!0},{at:[27.5,1.4,-9],wide:1.6,flip:!0,far:!0},{at:[-28,7.4,-9],wide:1.7,flip:!1,far:!0}],ap=[[-16.9,-8.1,1.2,1.9,.34],[18.2,-7.7,1.2,3.2,.3],[18.2,-5.1,1,2.2,.34],[15.3,-7.4,1.4,.9,.3],[21.1,-7.4,1.4,.9,.3],[8.9,-6.3,1.6,1.2,.16]],op=A(`#ffb04a`),sp=3,cp=110,lp=31,up=14,dp=11,em=24,tm=3.2,nm=90,rm=A(`#ffe08a`),im=A(`#ff9a3a`),am=`vOpen = mix(1.0, aOpen, color.a); vPetal = color.a; p.xy += uv * (1.0 - aOpen); p.z = position.z;`,om=`c = mix(vec3(0.20, 0.09, 0.42) * (0.35 + 1.5 * dot(c, vec3(0.30, 0.59, 0.11))), c, vOpen);`,sm=A(`#ff6aa8`),cm=A(`#ffc04a`),lm=new d(-1,1,1),um=.6,dm=12;function eh(e,{daylight:t=un}={}){let n=lt(e),r=sl(),i=new oe,s=new ue,f=function(e){let t=new S,n=()=>({value:new d}),r={value:0},i={...e,uSky:{value:Array.from({length:5},()=>new d)},uRose:n(),uHalo:n(),uDeep:n(),uFlow:n(),uCrest:n(),uRosy:{value:0},uHaloStrength:{value:0},uLit:r},a=new c(new h(ad,od),new u({vertexShader:cd,fragmentShader:ld,uniforms:i,depthWrite:!1}));a.position.z=id,a.renderOrder=10,a.frustumCulled=!1;let o=new c(new ci(L*1.05,96),new u({vertexShader:cd,fragmentShader:tf,uniforms:{...e,uLit:r},transparent:!0,depthWrite:!1}));return o.position.set(...I),o.renderOrder=12,t.add(a,function(e){let t=ee(3),n=()=>t.next(),r=[`#ffffff`,`#cfe4ff`,`#ffe6b0`,`#ffc8e8`].map(A),i=new Float32Array(Z*3),a=new Float32Array(Z*3),o=new Float32Array(Z*2),s=()=>(n()+n()+n()+n()-2)*1.05;for(let e=0;e<Z;e++){let t=n()*78-40,[c,l]=sd(t),u=n()<ud?c+s()*.75*l:(n()-.5)*100;i.set([u,t,-21.6],e*3),a.set(r[Math.floor(n()*r.length)],e*3),o.set([(.05+.13*n()**7)*(Math.abs(u)<8&&t>11?.7:1),n()],e*2)}let c=new oi;c.setAttribute(`position`,new C(i,3)),c.setAttribute(`aTint`,new C(a,3)),c.setAttribute(`aStar`,new C(o,2));let l={uTime:e.uTime,uPixels:{value:1e3}},d=new te(c,new u({vertexShader:dd,fragmentShader:ef,uniforms:l,transparent:!0,depthWrite:!1,blending:2,premultipliedAlpha:!0}));return d.frustumCulled=!1,d.renderOrder=11,d.onBeforeRender=e=>{l.uPixels.value=e.domElement.height},d}(e),o),{group:t,update(e,t){[e.sky0,e.sky1,e.sky2,e.sky3,e.sky4].forEach((e,t)=>Y({value:i.uSky.value[t]},e)),Y(i.uRose,e.rose),Y(i.uHalo,e.halo),Y(i.uDeep,e.deep),Y(i.uFlow,e.flow),Y(i.uCrest,e.crest),i.uRosy.value=e.rosy,i.uHaloStrength.value=e.haloStrength,r.value=t.finaleMs>0?1:t.walk}}}(r),ne=function(e,t){let n=new S,r=function(e,t){let n=new S,r=dl(),i=ul(t,r,{haze:.2}),a=new v,o=Array.from({length:sp},(t,r)=>{let a=ip.map((e,t)=>({spot:e,i:t})).filter(({i:e})=>e%sp===r),o=D(e.get(`cloud-${r}`)),s=m(o,i,a.length);return o.setAttribute(`aTone`,new T(Float32Array.from(a,({spot:e})=>+!!e.far),1)),s.instanceMatrix.setUsage(k),n.add(s),{mine:a,mesh:s}});return{group:n,update({cloudLow:e,cloudHigh:t,cloudRim:n,sky2:i},{seconds:s,tall:c}){[y(e,1.06),y(e,.9)].forEach((e,t)=>Y({value:r.uLow.value[t]},e)),[y(t,1.06),y(t,.92)].forEach((e,t)=>Y({value:r.uHigh.value[t]},e)),[n,i].forEach((e,t)=>Y({value:r.uRim.value[t]},e));for(let{mine:e,mesh:t}of o)e.forEach(({spot:{at:e,sideways:n=e,wide:r,flip:i,far:o},i:l},u)=>{let[d,f,p]=c?e:n,N=(o?.9:.35)*Math.sin(s*(o?.05:.11)+l*1.9);if(P(a,w([d+N,f+.1*Math.sin(s*.4+l),p],0,r)),i){let e=a.elements;e[0]=-e[0]}t.setMatrixAt(u,a)}),t.instanceMatrix.needsUpdate=!0}}}(e,t),i=t=>D(e.get(t)),a=X(t,{head:`varying vec2 vWay;`,stainHead:`varying vec2 vWay;`,bend:`vWay = uv; ${tp}`,stain:np}),o=M(i(`pine`),a),s=M(i(`ox`),X(t,{bend:rp})),c=M(i(`homes`),a);return o.position.set(-5.5,-11,2.9),o.scale.setScalar(.84),s.position.set(-8.7,-8.3,.9),s.scale.setScalar(.92),n.add(M(i(`shores`),a),o,s,c,r.group),n.traverse(e=>{e.frustumCulled=!1}),{group:n,update(e,t,n,i){c.visible=n,r.update(e,t),n&&ap.forEach(([e,n,r,a,o],s)=>i.add(e,n,r,a,op,o*(.92+.08*Math.sin(t.seconds*1.9+s*2))))}}}(n,r),re=function(e,t){let n=new S,r=new v,i=D(e.get(`lotus`)),a=new T(new Float32Array(b),1).setUsage(k);i.setAttribute(`aOpen`,a);let o=m(i,X(t,{head:`attribute float aOpen; varying float vOpen, vPetal;`,stainHead:`varying float vOpen, vPetal;`,bend:am,stain:om,bright:`(1.0 + 0.22 * vOpen * vPetal)`}),b),s=X(t),c=[0,1].map(t=>m(D(e.get(`wave-${t}`)),s,ea));for(let e of[o,...c])e.instanceMatrix.setUsage(k),n.add(e);return{group:n,update(e,t,n,i){let{seconds:s}=e;for(let c=0;c<b;c++){let{at:[l,u,d],size:f}=ce(c,t,n),p=at(c,e),N=s===0?0:.07*Math.sin(s*.9+c*1.7),h=1+.16*Math.sin(Math.PI*p)*p;o.setMatrixAt(c,P(r,w([l,u+N*f,d],0,f*h,s===0?0:.045*Math.sin(s*.7+c)))),a.setX(c,p),i.add(l,u+.45*f,d+.9,2.5*f,sm,.34*p*(.92+.08*Math.sin(s*1.6+c*2.3))),i.add(l,u+.25*f,d+1,.85*f,cm,.42*p)}o.instanceMatrix.needsUpdate=!0,a.needsUpdate=!0;let l=[0,0];(function(e,t){if(z(t))return li.map(([e,n,r,i])=>({at:[e,tt(n,ai(t)),r],size:i}));let n=t>V.broadFrom?V.broad:V.square;return ui.flatMap(({y:r,depth:i},a)=>Array.from({length:n},(o,s)=>({at:E(e,t,((s+.5+.13*a)/n*2-1)*1.04,r,i).at,size:2.16*si(e,i)*t/(n*di)})))})(t,n).forEach(({at:[e,t,n],size:i},a)=>{let o=a%2,u=s*.8+a*1.3,d=s===0?0:1;P(r,w([e+d*.28*i*Math.sin(u),t+d*.12*i*Math.cos(u*1.3),n],0,i)),c[o].setMatrixAt(l[o]++,a%3==1?r.scale(lm):r)}),c.forEach((e,t)=>{e.count=l[t],e.instanceMatrix.needsUpdate=!0})}}}(n,r),ie=function(e,t){let n=new S,r={uEnd:{value:H}},i=X(t),a=new c(function(){let e=[],t=[],n=[],r=[],i=[],a=(a,o)=>{let s=e.length/3;for(let[i,s,c,l]of o)for(let o=0;o<121;o++){let u=H*(1-o/Q),d=l(o/Q,u);e.push(u,i,s),t.push(0,c,Math.sqrt(1-c*c)),n.push(...d,1),r.push(a)}for(let e=0;e<o.length-1;e++)for(let t=0;t<Q;t++){let n=s+e*121+t;i.push(n,n+1,n+121+1,n,n+121+1,n+121)}};for(let e of[-1,1])for(let{drop:t,half:n,from:r,to:i,z:o,seed:s}of nf){let c=e=>(t,n)=>{let a=rn(r,i,t),o=(.8+.3*Math.sin(n*1.25+s)**2)*(1.1-.36*Math.abs(e));return[Math.min(1,a[0]*o),Math.min(1,a[1]*o),Math.min(1,a[2]*o)]};a(e,[-1,-.5,0,.5,1].map(e=>[t+n*e,o+.1*(1-e*e),e*.55,c(e)]));for(let r of[-1,1])a(e,[-1,1].map(e=>[t+n*r+e*af,o+.02,0,()=>rf]))}let o=new oi;return o.setAttribute(`position`,new C(new Float32Array(e),3)),o.setAttribute(`normal`,new C(new Float32Array(t),3)),o.setAttribute(`color`,new C(new Float32Array(n),4)),o.setAttribute(`aSide`,new C(new Float32Array(r),1)),o.setIndex(i),o}(),X(t,{uniforms:r,head:`attribute float aSide; uniform float uEnd;`,bend:of}));a.frustumCulled=!1;let o=D(e.get(`roll`)),s=[-1,1].map(e=>{let t=M(o,i);return t.scale.x=-e,t.frustumCulled=!1,{side:e,mesh:t}});return n.add(a,...s.map(({mesh:e})=>e)),{group:n,update(e,t){let n=ca(e),i=la(e),{seconds:a}=e;r.uEnd.value=n;for(let{side:t,mesh:r}of s){let o=t*(n-$.x);r.visible=i>.01,r.position.set(o,U(o)+W(o,a)+$.y,$.z),r.scale.set(-t*Math.max(.01,i),Math.max(.01,i),1),r.rotation.z=t*sa(e)/$.radius}for(let{drop:e,shift:r}of sf)for(let i=H-cf/2;i>n;i-=cf)for(let o of[-1,1]){let s=o*i,c=U(s)+W(s,a)-e-.22*Math.abs(Math.sin(s*1.4+r)),l=.86+.14*Math.sin(i*9+r*2+a*1.7);t.add(s,c,df,uf,lf,l*Math.min(1,(i-n)*3))}}}}(n,r),_=function(e,t){let n=new S,r=t=>D(e.get(t)),i=rd.map(({who:e,model:i,eye:a,lid:o,phase:s})=>{let c={uMeet:{value:0},uFeet:{value:new nt},uWind:{value:new l(1,s)}},u=X(t,{uniforms:c,head:du,bend:ed}),d=new S,f=M(r(a),u),p=M(r(o),u);return d.add(M(r(i),u),f,p),d.traverse(e=>{e.frustumCulled=!1}),n.add(d),{who:e,phase:s,uniforms:c,body:d,open:f,shut:p}});return{group:n,update(e){let{front:t,back:n,bob:r}=eo(e),a=de(e.finaleMs);for(let{who:o,phase:s,uniforms:c,body:l,open:u,shut:d}of i){let{at:i,roll:f}=io(o,e),p=o===`she`&&O(e.finaleMs)||!e.finaleMs&&nd(e.seconds,s);l.position.set(...i),l.rotation.z=f,l.scale.x=o===`he`?1:-1,c.uMeet.value=a,c.uFeet.value.set(t.ahead,t.lift-r,n.ahead,n.lift-r),c.uWind.value.x=e.calm?.6:1,u.visible=!p,d.visible=p}}}}(n,r),x=function(e,t){let n=new S,r=X(t,{head:`attribute float aBeat;`,bend:eu,stain:tu}),i=new v,a=sc+40,o=new Map(G.map(t=>{let i=D(e.get(`magpie-${t}`)),o=new T(new Float32Array(a),1).setUsage(k),s=m(i,r,a);return i.setAttribute(`aBeat`,o),s.instanceMatrix.setUsage(k),n.add(s),[t,{mesh:s,beats:o,count:0}]})),s=(e,t,n)=>{let r=o.get(e);r.mesh.setMatrixAt(r.count,t),r.beats.setX(r.count,n),r.count++};return{group:n,update(e){for(let e of o.values())e.count=0;for(let{place:t,facing:n,coat:r,beat:a}of cc(e))P(i,t),s(r,n<0?i.scale(nu):i,a);for(let{place:t,coat:n,beat:r}of il(e))s(n,P(i,t),r);for(let{mesh:e,beats:t,count:n}of o.values())e.count=n,e.visible=n>0,e.instanceMatrix.needsUpdate=!0,t.needsUpdate=!0}}}(n,r),se=function(e,t){let n=new S,r=dl(),i=new v,a=D(e.get(`sky-lamp`)),o=new T(new Float32Array(64),1).setUsage(k),s=function(){let e=new ot,t=new T(new Float32Array(8),4),n=new T(new Float32Array(8),4);e.setAttribute(`position`,new C(new Float32Array([-1,-1,0,1,-1,0,1,1,0,-1,1,0]),3)),e.setIndex([0,1,2,0,2,3]),e.setAttribute(`aSpot`,t),e.setAttribute(`aGlow`,n),e.instanceCount=2;let r=new c(e,new u({vertexShader:uu,fragmentShader:lu,transparent:!0,depthWrite:!1,blending:2}));return r.frustumCulled=!1,r.renderOrder=13,{mesh:r,update(e,r,i){let a=st(e);ae(e).forEach(([o,s],c)=>{let{at:l,scale:u}=E(r,i,o,s,ou),d=Math.tan(r.fov*Math.PI/360)*r.distance;t.setXYZW(c,...l,d*u*(e.tall?.085:.15)*(.94+.06*Math.sin(e.seconds*1.1+c*2)+.24*a)),n.setXYZW(c,...c?cu:su,.95+.1*a)}),t.needsUpdate=!0,n.needsUpdate=!0}}}();a.setAttribute(`aTone`,o);let l=m(a,ul(t,r,{bright:`1.35`,haze:0}),64);return ru.forEach(([e,t],n)=>{Y({value:r.uLow.value[n]},e),Y({value:r.uHigh.value[n]},t),Y({value:r.uRim.value[n]},e)}),l.instanceMatrix.setUsage(k),n.add(l,s.mesh),{group:n,update(e,t,n,r){let a=it(e);a.forEach(({x:e,y:a,size:s,tone:c,lean:u},d)=>{let{at:f}=E(t,n,e,a,iu),p=s*au;l.setMatrixAt(d,P(i,w(f,0,p,u))),o.setX(d,c),r.add(f[0],f[1],f[2]-.4,p*3.4,ru[c][0],.5),r.add(f[0],f[1]-.1*p,f[2]+.5,p*.95,ru[c][1],.34)}),l.count=a.length,l.visible=a.length>0,l.instanceMatrix.needsUpdate=!0,o.needsUpdate=!0,s.update(e,t,n)}}}(n,r),le=function(e,t){let n=new S,r=m(D(e.get(`petal`)),X(t),cp),i=new v;r.instanceMatrix.setUsage(k),n.add(r);let s=(e,t)=>et(lp,e*9+t);function c({finaleMs:e,tall:t}){let n=0;for(let a=0;a<cp;a++){let o=(e-p-a*nm)/1e3;if(o<0)break;let c=o*(1.1+1.1*s(a,0)),l=Math.floor(c/28),u=up-c%28,d=o*(.8+.6*s(a,1))+a,f=(s(a+l*131,2)*2-1)*(t?dp:em)+.7*Math.sin(d),N=Math.abs(f)<tm?-1.5-2.5*s(a,3):2+4*s(a,3);P(i,{at:[f,u,N],yaw:.9*Math.sin(d*1.1),pitch:.7*Math.cos(d*.8),roll:6.28*s(a,4)+.9*Math.sin(d*.7),scale:.2+.24*s(a,5)}),r.setMatrixAt(n++,i)}r.count=n,r.visible=n>0,r.instanceMatrix.needsUpdate=!0}return{group:n,update(e,t,n){let{finaleMs:r,tall:i}=e,l=a(r);if(c(e),!(l<=0)){t.add(0,3.4,-.6,8.5,im,.22*l),t.add(0,3.9,2.2,1.7,rm,.3*o(.1,.6,l));for(let e=0;e<150;e++){let t=(r/1e3*(.05+.05*s(e,6))+s(e,7))%1,a=(s(e,8)*2-1)*(i?7:13)+.5*Math.sin(t*9+e),o=-8+20*t;(Math.abs(a)>2.4||o>7)&&n.add(a,o,-3+7*s(e,5),.07+.12*s(e,4)**2,rm,l*Math.sin(Math.PI*t)*(.6+.4*Math.sin(t*40+e)))}}}}}(n,r),j=ct(128+2*b+dm,`halo`),g=ct(ep+150,`spark`);return i.add(...[f,ne,re,ie,_,x,se,le].map(e=>e.group),j.mesh,g.mesh),{scene:i,views:or,sun:s,sway:.25,look:(e,t,n)=>ti(t,n,e.progress,N(e.finaleMs,e.calm),ei(e)),update(e,{shape:n,view:i}){var a={...e,started:e.phase!==`ready`,tall:z(n)};let o={...a,finaleMs:N(a.finaleMs,a.calm),seconds:a.calm?0:a.ambientMs/1e3,walk:an(a)},s=t(o.progress,o.finaleMs);r.uTime.value=o.seconds,r.uGlow.value=s.glow,Y(r.uMoonlight,s.moonlight),Y(r.uHaze,s.sky2),j.begin(),g.begin(),f.update(s,o),ne.update(s,o,n>um,j),re.update(o,i,n,j),ie.update(o,g),_.update(o),x.update(o),se.update(o,i,n,j),le.update(o,j,g),j.end(),g.end()}}}export{eh as createMagpie};