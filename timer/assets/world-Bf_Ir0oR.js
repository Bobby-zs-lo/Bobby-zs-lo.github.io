import{$n as at,Ar as ot,Bn as P,Br as F,Ca as i,Cr as a,Da as o,Di as s,Dr as c,Ei as l,Er as u,Gn as d,Hi as f,Hr as p,Ir as m,Jn as h,Jr as g,Ki as _,Kn as v,Lr as y,Mr as b,Or as x,Pr as S,Qn as ee,Rr as C,Sr as w,Ta as T,Ti as te,Tr as ne,Ur as E,Vi as re,Vr as D,Wn as ie,Wr as ae,Xn as oe,Yn as se,Zn as ce,_a as le,_i as O,_r as ue,ai as k,ar as A,ba as de,bi as et,br as j,cr,dr as nt,er,fr as it,gr as e,hr as t,ir as M,ji as st,jr as ct,ka as N,lr,mr as n,ni as ut,nr as dt,oi,or,pi as nn,pr as rn,qn as an,rr as r,sr,ti as sn,tr as I,ur as cn,va as ln,vr as un,wr as dn,xa as rt,xi as tr,xr as L,ya as nr,yr as rr,zn as R,zr as z}from"./index-DnnXmLpc.js";import{a as ir,i as B,n as V,r as ar}from"./models-Cysphycl.js";import{i as tn,n as on,r as tt,t as lt}from"./shine-LaWp3AS0.js";import{a as ur,b as dr,d as ei,f as ti,g as ni,h as ri,i as ii,l as ai,m as en,n as si,o as ci,p as li,r as ui,s as di,t as ea,u as ta,v as na,x as ra,y as ia}from"./decals-CGe8t9SJ.js";import{n as aa,r as oa,t as sa}from"./daylight-CXhPfYRy.js";import{n as ca,r as la,t as ua}from"./glow-DqO_cHqD.js";import{n as da,t as eo}from"./tiles-Cpt_knr_.js";import{t as to}from"./mirror-Dg9gkSeX.js";var no=[{nod:.44,eyes:0,open:[0,0,0],flare:0},{nod:.42,eyes:0,open:[0,0,.04],flare:0},{nod:.34,eyes:0,open:[0,.03,.08],flare:0},{nod:.12,eyes:1,open:[0,.1,.14],flare:0},{nod:.09,eyes:1,open:[0,.14,.17],flare:.04},{nod:.05,eyes:1,open:[.04,.2,.2],flare:.08},{nod:.02,eyes:1,open:[.1,.3,.24],flare:.12},{nod:0,eyes:1,open:[.2,.38,.27],flare:.16},{nod:-.03,eyes:1,open:[.32,.45,.29],flare:.2},{nod:-.06,eyes:1,open:[.4,.5,.31],flare:.25}];if(no.length!==ie.length)throw Error(`Every chapter needs its part of the mech`);var ro=2800,io=.012,ao=.1;function oo(e){let{nod:t,eyes:n,open:r,flare:i}=function(e){return no.reduce((t,n,r)=>{let i=r===0||e.finaleMs>0?1:ln(e,de(e,ie[r].start),ro);return i<=0?t:{nod:T(t.nod,n.nod,i),eyes:T(t.eyes,n.eyes,i),open:g(t.open,n.open,i),flare:T(t.flare,n.flare,i)}},no[0])}(e),a=Math.sin(e.seconds*.9)*io*(.3+.7*e.progress),o=nr(e)*ao,s={...it,chest:[a,0,0],head:[t-a,0,0],eyes:n,flare:i,open:[r[0]+o*.6,r[1]+o,r[2]+o*.7]};return{at:[j[0],j[1]+rr,j[2]],yaw:0,pitch:0,roll:0,scale:rn,pose:s}}var so=12e3,co=(e,t)=>t&&e>0?so:e,lo=.07;function uo(e){let{finaleMs:t,seconds:n}=e;if(t<=0)return oo(e);let r=nt(t,oo(e)),i=o(M,M+1500,t),a=Math.sin(n*1.1);return{...r,at:[r.at[0],r.at[1]+lo*i*a,r.at[2]],pose:{...r.pose,chest:[r.pose.chest[0]+.012*i*a,r.pose.chest[1],r.pose.chest[2]],open:[r.pose.open[0]-.05*i*(1+a),r.pose.open[1]-.04*i*(1+a),r.pose.open[2]-.03*i*(1+a)]}}}var es=e=>o(100,1500,e),ts=e=>o(I,I+220,e),ns=e=>o(I+60,M+250,e),rs=e=>o(I+180,A+350,e),is=e=>o(A-200,M+1300,e),as=e=>o(A-500,M-100,e),os=M-120,ss=e=>o(A+200,M+900,e),cs=e=>o(1080,1480,e)*(1-o(I-40,I+110,e)),ls=e=>.82*o(150,900,e)*(1-o(I+50,A+300,e))+.18*o(dt-250,dt+100,e)*(1-o(I+50,A,e)),us=e=>({...e,finaleMs:co(e.finaleMs,e.calm),seconds:e.calm?0:e.ambientMs/1e3});function H(e){let t=e.sky.map(([e,t])=>[e,R(t)]),n=t.length===5?t:[t[0],t[1],t[2],[(t[2][0]+1)/2,P(t[2][1],t[3][1],.5)],t[3]],[r,i,a,o]=e.glass;return{sky0:n[0][1],sky1:n[1][1],sky2:n[2][1],sky3:n[3][1],sky4:n[4][1],skyA:n[1][0],skyB:n[2][0],skyC:n[3][0],stars:e.stars,auroraLow:R(e.aurora[0]),auroraHigh:R(e.aurora[1]),aurora:e.aurora[2],cloud:R(e.cloud[0]),clouds:e.cloud[1],far:R(e.hills[0]),near:R(e.hills[1]),lit:R(e.hills[2]),deep:R(e.ice[0]),mirror:R(e.ice[1]),snow:e.ice[2],tint:R(r),glow:R(i),power:a,milk:o,sun:e.sun[0],sunColor:R(e.sun[1]),key:R(e.key[1]),keyStrength:e.key[0],keyFrom:oa(e.from),ambient:R(e.ambient[1]),ambientStrength:e.ambient[0],rim:R(e.fill[1]),rimStrength:e.fill[0]}}var U=[-.45,.62,.64],ds=H({sky:[[0,`#3fa7a8`],[.16,`#1c6a8c`],[.42,`#123a6e`],[1,`#060f30`]],stars:1,aurora:[`#58ffc0`,`#2a7cff`,.95],cloud:[`#0f3a5c`,.5],hills:[`#124a6e`,`#0a2444`,`#8fe0e8`],ice:[`#041a30`,`#b8dcf0`,.55],glass:[`#b4ecf4`,`#4fdcf0`,.3,.42],key:[2.6,`#c4e8ff`],fill:[.75,`#5a9ad8`],ambient:[.55,`#2a5a8c`],sun:[0,`#ffd0b0`],from:U}),ec=H({sky:[[0,`#7a90e0`],[.15,`#4a5cc0`],[.42,`#2c2f8c`],[1,`#0e0f3e`]],stars:.9,aurora:[`#7ad8ff`,`#a45cff`,1.05],cloud:[`#3a3c98`,.5],hills:[`#3c4aa0`,`#1c2262`,`#c0c8ff`],ice:[`#0a1040`,`#c2ccf4`,.58],glass:[`#c0e2fa`,`#7ab8ff`,.3,.42],key:[2.8,`#d4dcff`],fill:[.85,`#7a8ae8`],ambient:[.6,`#444c9c`],sun:[0,`#ffd0b0`],from:U}),tc=H({sky:[[0,`#ffb8b0`],[.14,`#e08cb8`],[.4,`#7a5cb8`],[1,`#262a74`]],stars:.5,aurora:[`#ffa0d8`,`#8a7cff`,.45],cloud:[`#c878b4`,.75],hills:[`#9a6cb0`,`#4a3a80`,`#ffd8dc`],ice:[`#221c50`,`#ecd0ec`,.62],glass:[`#e2dcf8`,`#d0a0ff`,.26,.3],key:[3,`#ffd0cc`],fill:[1,`#a88ae0`],ambient:[.65,`#8a6cac`],sun:[.3,`#ffd0b0`],from:U}),nc=H({sky:[[0,`#ffe09a`],[.13,`#ffa878`],[.36,`#d8709a`],[1,`#46408e`]],stars:.2,aurora:[`#ffc0a0`,`#ff8ac0`,.2],cloud:[`#ff9a88`,.9],hills:[`#c87a90`,`#5e3c74`,`#ffe6c0`],ice:[`#3a2450`,`#ffdcd0`,.66],glass:[`#ffeadc`,`#ffb890`,.24,.16],key:[3.4,`#ffd8a8`],fill:[1.1,`#c090d0`],ambient:[.7,`#b07c98`],sun:[.62,`#ffe0a0`],from:U}),rc=H({sky:[[0,`#ff9a6a`],[.08,`#b04a6e`],[.3,`#3a2a68`],[1,`#0c0e30`]],stars:.25,aurora:[`#ff8a9a`,`#7a5cff`,.18],cloud:[`#4a2a62`,1],hills:[`#5a3060`,`#241a44`,`#f0a090`],ice:[`#140e30`,`#b89cc8`,.5],glass:[`#cfe4ff`,`#7ab0ff`,.42,.2],key:[2.9,`#d8e0ff`],fill:[.95,`#ffbca8`],ambient:[.55,`#5a4a8c`],sun:[.25,`#ffb080`],from:U}),W=H({sky:[[0,`#fff4c4`],[.14,`#ffd88a`],[.36,`#8fd8e0`],[.62,`#4a9ee0`],[1,`#1e4aa4`]],stars:0,aurora:[`#ffe0b0`,`#a0d8ff`,0],cloud:[`#fff0d8`,1],hills:[`#8fb0cc`,`#4a6c9c`,`#fff6dc`],ice:[`#2a5c88`,`#fff0dc`,.75],glass:[`#e4f6ff`,`#a4d4f8`,.34,.3],key:[4.6,`#ffe2a8`],fill:[1.5,`#a8d0ff`],ambient:[.85,`#9cc0dc`],sun:[1,`#fff2c0`],from:U}),ic=[[0,ds],[.12,ds],[.36,ec],[.67,tc],[.94,nc],[1,nc]];function ac(e,t){let n=aa(ic,e);if(t<=0)return n;let r=es(t),i=ns(t);return i>=1?W:sa(sa(n,rc,r),W,o(0,1,i))}var oc=[`coat`,`face`,`violin`,`bow`,`upper_left`,`upper_right`,`fore_left`,`fore_right`],sc=[.112,.8,0],cc=.215,lc=.235,uc=[.008,.94,.006];function dc(e){return e.calm?.4:Math.cos((e.elapsedMs+e.settleMs)/le*Math.PI)*.86*(1-rt(e))}var G=E([.66,.1,.75]),K=E([.42,1,-.3]),el=[.075,.872,.05],tl=(()=>{let e=E(S(G,K));return e[0]>0?F(e,-1):e})(),nl=E(C([0,.62,0],tl,-1)),rl={rest:[.235,.47,.11],along:E([.1,1,.3]),face:E([.75,0,.7]),left:[.225,.6,.15],leftPole:[.3,-.2,-1],right:[-.15,1.115,.13],rightPole:[-1,.1,-.2],stick:E([-.35,1,.25]),hair:[0,-.2,-1],head:[.62,.3,0]},il=(e,t,n)=>n<=0?e:n>=1?t:{rest:g(e.rest,t.rest,n),along:E(g(e.along,t.along,n)),face:E(g(e.face,t.face,n)),left:g(e.left,t.left,n),leftPole:g(e.leftPole,t.leftPole,n),right:g(e.right,t.right,n),rightPole:g(e.rightPole,t.rightPole,n),stick:E(g(e.stick,t.stick,n)),hair:E(g(e.hair,t.hair,n)),head:[T(e.head[0],t.head[0],n),T(e.head[1],t.head[1],n),T(e.head[2],t.head[2],n)]},q={at:n,way:p(0,e),scale:t},al=7.3,ol=e=>.02+.055*Math.sin(e.seconds/al*2*Math.PI)*(1-.7*rt(e)),sl=(e,t)=>e*Math.max(0,t-.1)**1.4,J=z(q,C(el,G,.13)),cl=e=>e.finaleMs>0?1-o(0,600,e.finaleMs)+.8*as(e.finaleMs):(1-.75*rt(e))*(.82+.18*(1-i(Math.abs(dc(e))))),ll=390/844,ul=820/1180,dl=1180/820,eu=844/390,tu=Math.PI/180,nu=[.5,420],ru=10,iu=1e3,Y=(e,t,n)=>({target:[e[0],e[1]+Math.sin(t*tu)*ru,e[2]-Math.cos(t*tu)*ru],azimuth:0,elevation:-t,fov:n,distance:ru}),au=[[ll,Y([0,2.2,8.5],3.5,50)],[ul,Y([0,2.2,8.5],4.5,48.5)],[dl,Y([-1.75,2.1,8.5],2.3,39.5)],[eu,Y([-.95,2.1,8.5],2.3,39.5)]],ou=[[ll,Y([0,2.2,10.8],3.6,54)],[ul,Y([0,2.2,8.5],4.5,48.5)],[dl,Y([-1.75,2.1,9.6],5.6,41)],[eu,Y([-.95,2.1,9.6],5.6,41)]],su=ni.map(([e],t)=>[e,[[1,0],[.95,0],[.88,-.1],[.84,-.12]][t]]),cu=[[ll,[0,0,1.04]],[ul,[0,0,1.12]],[dl,[3.6,-.3,1]],[eu,[1.6,-.2,1]]],lu=2800,uu=({phase:e,elapsedMs:t,calm:n})=>e===`ready`?1:n?0:1-o(0,lu,t),du=.93,ed=8500,td=e=>e>=450&&e<5700;function nd(e,t,n,r=0){let[i,a,s]=sn(cu,t),[c,l,u]=e.target,d={...e,target:[c+a*r,l,u],azimuth:e.azimuth+i*r,fov:e.fov*T(1,s,r)};if(n<450)return d;if(td(n))return ia(cn(n),t,su);let f=ut(ou,t*iu,iu);return{...f,fov:f.fov*T(du,1,o(A-1500,ed,n))}}var X={violin:0,heart:1,front:2,line:3,blow:4},rd=5,Z=(e,t,n=1)=>{e.value.set(t[0]*n,t[1]*n,t[2]*n)},id=`${ai}const float SONG = 1.0, HEART = 2.0, EYE = 3.0, EDGE = 4.0, GEM = 5.0, CLOTH = 6.0;
`,ad=`
uniform float uDim;
vec3 dimmed(vec3 c) { float l = dot(c, vec3(0.2126, 0.7152, 0.0722)); return c * mix(1.0, 0.10 / (l + 0.16), uDim * smoothstep(0.0, 0.05, l)); }
`,od=(e,t)=>`#define FIGURE
#define BURNS ${e}
#define MOONEDGE ${t}
`,sd=lt({world:`angel`,lamps:rd,vertexTop:`varying vec3 vWorld;
`,light:`vWorld = at;`,fragmentTop:`varying vec3 vWorld; uniform vec3 uRim;
${eo}${ad}
uniform float uNight;
vec3 moonlit(vec3 c, vec3 burns, float edge) {
  vec3 seen = max(c - burns, vec3(0.0)); float l = dot(seen, vec3(0.2126, 0.7152, 0.0722));
  vec3 night = mix(vec3(0.003, 0.006, 0.026), vec3(0.030, 0.060, 0.270), l / (l + 0.45)) + seen * 0.016 / (l + 0.20) + vec3(0.34, 0.68, 1.0) * edge;
  return mix(c, night + burns, uNight);
}

/** Light from behind catches every edge, as in a drawing. */
#define rimmed() (uRim * pow(1.0 - saturate(dot(normalize(vNormal), normalize(vViewPosition))), 3.2))
`,last:`#ifdef BEHIND
  outgoingLight = dimmed(outgoingLight);
#endif
#ifdef FIGURE
  outgoingLight = moonlit(outgoingLight, BURNS, MOONEDGE);
#endif
`}),Q=(e,t,n)=>sd.material(e,t,n),cd=(e,t)=>sd.shadow(e,t),ld=L.length,ud=e=>L.indexOf(e);function dd(e,t,n=[]){let r=new Map,i=[];return L.forEach((a,o)=>{let[s,c]=a.split(`_`),l=e.get(`${t}-${s}`);if(!n.includes(s)){if(!l)throw Error(`There is no model "${t}-${s}"`);r.set(a,c===`right`?li(l):l),i.push([a,o])}}),ti(r,i)}var ef=`
uniform float uBend;
vec3 bent(vec3 p) { int b = int(aBone + 0.5); if (b != ${ud(`sword_left`)} && b != ${ud(`sword_right`)}) return p; float k = clamp((-p.y - 0.72) / 5.30, 0.0, 1.0); return p + vec3((b == ${ud(`sword_left`)} ? 1.0 : -1.0) * uBend * k * k, 0.0, 0.0); }
`,tf={name:`mech`,vertexTop:`${ta(ld)}${ef}`,normal:di,shape:`transformed = bent(transformed); vLocal = transformed; transformed = hung(transformed, 1.0);`,fragmentTop:`${od(`(vKind > 0.5 ? own * (isKind(EDGE) ? 1.0 + 1.6 * uNight : 0.8) : vec3(0.0))`,`0.8 * smoothstep(0.66, 0.94, 1.0 - saturate(dot(normalize(vNormal), normalize(vViewPosition))))`)}${id}uniform vec4 uAwake; uniform float uBreak;`,color:`{
    float free = smoothstep(uBreak - 0.20, uBreak + 0.20, vWorld.y); vec3 lamp = diffuseColor.rgb;
    if (vKind > 0.5) { glow = 0.0; diffuseColor.rgb *= 0.12; }
    if (isKind(SONG)) own += lamp * free * uAwake.z * 1.5;
    if (isKind(GEM)) own += lamp * (0.06 + 0.45 * free);
    if (isKind(EYE)) own += lamp * uAwake.x * 1.6;
    if (isKind(HEART)) own += lamp * (0.25 + uAwake.y);
    if (isKind(EDGE)) own += lamp * (0.08 + 0.50 * free) * uAwake.w;
    own += rimmed() * 0.75 + (vKind < 0.5 ? diffuseColor.rgb * 0.07 : vec3(0.0));
  }`},nf=`
attribute vec3 aRoot, aWay, aFace; attribute vec4 aSize;     // length, width, bow, layer
uniform vec4 uTrunk[3];
varying vec2 vOn;
vec3 carried(vec3 p, float w) { vec4 q = vec4(p, w); return vec3(dot(uTrunk[0], q), dot(uTrunk[1], q), dot(uTrunk[2], q)); }
vec3 featherLooks(vec3 n) { return normalize(carried(cross(aFace, aWay) * n.x / aSize.y + aWay * n.y / aSize.x + aFace * n.z / aSize.y, 0.0)); }
vec3 featherAt(vec3 p) {
  float t = p.y;
  return carried(aRoot + aWay * (t * aSize.x * (1.0 - 0.5 * abs(aSize.z) * t)) + cross(aFace, aWay) * (p.x * aSize.y + aSize.z * aSize.x * pow(max(t, 0.0), 2.2)) + aFace * (p.z * aSize.y), 1.0);
}
`,rf={name:`feather`,vertexTop:nf,normal:`objectNormal = featherLooks(objectNormal);`,shape:`vOn = vec2(position.y, aSize.w); transformed = featherAt(transformed);`,fragmentTop:`${od(`vec3(0.0)`,`0.16 * smoothstep(0.55, 1.0, vOn.x)`)}varying vec2 vOn;`,color:`{
    vec3 root = vOn.y > 1.5 ? vec3(0.485, 0.565, 0.792) : vec3(0.275, 0.456, 0.871);
    diffuseColor.rgb *= mix(root, vec3(1.0), clamp(vOn.x * 2.2, 0.0, 1.0)); own += diffuseColor.rgb * (0.20 + uRim * 0.16) + rimmed() * 0.35;
  }`};function af(e,t){let n=new tr,r=new Float32Array(12);n.setIndex(e.getIndex());for(let t of[`position`,`normal`,`color`])n.setAttribute(t,e.getAttribute(t));let i=(e,r)=>{let i=new et(new Float32Array(t*r),r).setUsage(nn);return n.setAttribute(e,i),i},a=i(`aRoot`,3),o=i(`aWay`,3),s=i(`aFace`,3),c=i(`aSize`,4);return{geometry:n,uTrunk:{value:r},set(e,{at:t,way:[i,l,u],scale:d}){e.forEach((e,t)=>{a.setXYZ(t,...e.root),o.setXYZ(t,...e.way),s.setXYZ(t,...e.face),c.setXYZW(t,e.long,e.wide,e.bow,e.layer)});for(let e=0;e<3;e++)r.set([i[e]*d,l[e]*d,u[e]*d,t[e]],e*4);n.instanceCount=e.length,a.needsUpdate=o.needsUpdate=s.needsUpdate=c.needsUpdate=!0}}}var of=(e,t)=>{let n={...rf,uniforms:{uTrunk:t}};return{material:Q(e,n,{side:2}),shadow:cd(e,n)}},sf=0,cf=70,lf=34,uf=[1,.66,.24],df=[1,.82,.45],ep=[1,1,1],tp={at:[0,0,0],way:p(0),scale:1},np=190,rp=1150,ip=e=>e<=0?0:e>=1?1:1+1.7*(e-1)**3+.7*(e-1)**2;function ap({at:e,lean:t}){let n=E([j[0]-e[0],0,j[2]-e[2]]);return{at:e,way:b([n[0]*t,1,n[2]*t],[0,0,1]),scale:1}}var op=sr.length*2,sp=e=>z(ap(e),[0,e.high*e.cutAt,0]),cp=({risesMs:e},t)=>t<e?0:1-i((t-e)/700),lp=`varying vec3 vAt, vLooks, vSide; varying vec4 vHow;
`,up=`
uniform vec3 uTint, uGlowColor, uAbove, uLow, uSunFrom, uSunLight, uGoldLight; uniform float uPower, uMilk, uTime, uFace, uNight;
varying vec3 vAt, vLooks, vSide; varying vec4 vHow;
CUT_TOP
${eo}${ad}
vec3 shown(vec3 c) { return sRGBTransferOETF(vec4(dimmed(clamp(c, 0.0, 1.0)), 1.0)).rgb; }
void main() {
  CUT
  vec3 n = normalize(vLooks) * uFace, eye = normalize(cameraPosition - vAt); float facing = abs(dot(n, eye)), edge = pow(1.0 - facing, 1.7);
  float px = fwidth(vSide.x) + 0.0001, rim = smoothstep(px * 1.25, px * 0.25, vSide.x), soft_ = exp(-vSide.x / (px * 5.0 + 0.02));
  // fine planes and bubbles deep in the ice, seen through the side
  vec3 in_ = vAt - eye * 0.55; vec2 deep = vec2(in_.x + in_.z * 0.6, in_.y * 0.55 + in_.z * 0.3); vec4 grain = tile(deep * 1.1 + vHow.w * 3.0);
  float veins = smoothstep(0.40, 0.75, grain.g) * 0.5 + smoothstep(0.52, 0.78, grain.b) * 0.35;
  vec3 back = reflect(-eye, n), sky = mix(uLow, uAbove, smoothstep(-0.15, 0.75, back.y)); float spot = pow(max(0.0, dot(back, uSunFrom)), 42.0), wide = pow(max(0.0, dot(back, uSunFrom)), 5.0);
  float lit = vSide.y;
  // the ice itself: a colour that covers a little of what is behind, so that many layers grow deep and never white
  vec3 rich = pow(uGlowColor, vec3(1.7)), body = rich * (0.16 + 0.10 * uPower + (0.10 + uPower) * (1.50 * lit * lit + 0.70 * veins)) + sky * 0.06 + uTint * uSunLight * 0.05 * lit;
  body *= 1.0 - 0.62 * uNight;                      // the ice steps back behind the figure in moonlight
  float cover = clamp(0.24 + (0.10 + uMilk) * (0.10 + 0.55 * lit * lit + 0.42 * veins) + 0.26 * edge, 0.0, 0.80) * (uFace > 0.0 ? 1.0 : 0.75);
  cover = clamp(cover + rim * 0.10, 0.0, 0.9) * (1.0 - 0.45 * uNight);
  // what it throws back: the sky at its edges, the sun, and light in every rim. Colours are brightened before they are made faint, or they would all turn white.
  float faces = uFace > 0.0 ? 1.0 : 0.4; vec3 pale = mix(rich, vec3(1.0), 0.30);
  vec3 c = shown(body) * cover + shown(sky) * edge * 0.13 * faces + shown(uTint * uSunLight) * (0.05 * wide + spot * (0.16 + 0.22 * veins + 0.16 * soft_)) * faces;   // a flat side mirrors the sun all at once: only a gleam, or it would look like paper
  c += shown(pale) * (rim * (0.13 + 0.24 * vSide.z) + soft_ * 0.05) * vHow.y * (0.4 + 0.6 * faces) * (1.0 - 0.35 * uNight);
  c += shown(uGoldLight) * vHow.x * (rim * 0.95 + soft_ * 0.30 + 0.07 + 0.22 * veins);
  c += CUT_GLOW;
  // what shines adds its light, and what is milky covers what is behind
  gl_FragColor = vec4(min(c, vec3(1.0)), cover) * vHow.z;
}
`;function dp(e,t,{vertex:n,uniforms:r,cutTop:i=``,cut:a=``,cutGlow:o=`vec3(0.0)`}){let s=()=>({value:new _}),c={uTiles:e.uTiles,uTime:e.uTime,uDim:e.uDim,uNight:e.uNight,uTint:s(),uGlowColor:s(),uAbove:s(),uLow:s(),uSunFrom:s(),uSunLight:s(),uGoldLight:{value:new _(1,.62,.2)},uPower:{value:0},uMilk:{value:0},...r},u=up.replace(`CUT_TOP`,i).replace(`CUT
`,`${a}
`).replace(`CUT_GLOW`,o);return{meshes:[[1,-1,12],[0,1,13]].map(([e,r,i])=>{let a=new l(t,new f({vertexShader:n,fragmentShader:u,uniforms:{...c,uFace:{value:r}},side:e,transparent:!0,depthWrite:!1,blending:5,blendSrc:201,blendDst:205}));return a.frustumCulled=!1,a.renderOrder=i,a}),update(e){Z(c.uTint,e.tint),Z(c.uGlowColor,e.glow),Z(c.uAbove,e.sky2),Z(c.uLow,e.sky0),Z(c.uSunLight,e.key,e.keyStrength*.34),c.uSunFrom.value.set(...e.keyFrom),c.uPower.value=e.power,c.uMilk.value=e.milk}}}var em=`
attribute vec4 color;
attribute vec4 aRow0, aRow1, aRow2, aCut;     // the joint; where the cut is, how it slants, which half, light of the cut
attribute vec4 aForm;                         // width, height, how much is there, a number of its own
varying vec2 vCut;
${lp}
void main() {
  vec3 p = position * vec3(aForm.x, aForm.y, aForm.x); vec4 q = vec4(p, 1.0); vec3 n = normal / vec3(aForm.x, max(aForm.y, 0.01), aForm.x);
  vAt = vec3(dot(aRow0, q), dot(aRow1, q), dot(aRow2, q)); vLooks = vec3(dot(aRow0.xyz, n), dot(aRow1.xyz, n), dot(aRow2.xyz, n));
  vSide = color.rgb; vHow = vec4(0.10 * aCut.w, 1.6, aForm.z, aForm.w);
  vCut = vec2((p.y - aCut.x - aCut.y * p.x) * aCut.z, aCut.w);
  gl_Position = aForm.z < 0.003 ? vec4(2.0, 2.0, 2.0, 1.0) : projectionMatrix * viewMatrix * vec4(vAt, 1.0);
}
`,tm=`
attribute vec4 color; attribute vec3 aMiddle; uniform vec3 uStands; uniform float uGone, uFollow, uKeep, uFloat, uTime;
${lp}
float one(float k, float n) { return fract(sin(k * 12.9898 + n * 78.233) * 43758.5453); }
mat3 spun(vec3 axis, float a) { axis = normalize(axis); float s = sin(a), c = cos(a), o = 1.0 - c; return mat3(o * axis.x * axis.x + c, o * axis.x * axis.y + axis.z * s, o * axis.z * axis.x - axis.y * s, o * axis.x * axis.y - axis.z * s, o * axis.y * axis.y + c, o * axis.y * axis.z + axis.x * s, o * axis.z * axis.x + axis.y * s, o * axis.y * axis.z - axis.x * s, o * axis.z * axis.z + c); }
/** Its way: out of the crystal, slowly outwards and up; it grows small. Nothing passes in front of the face and the chest. */
vec4 flown(float k, float age) {
  float a = atan(aMiddle.x, aMiddle.z) + (one(k, 1.0) - 0.5) * 1.3 * smoothstep(0.0, 0.4, age), out_ = smoothstep(0.0, 0.16, age);
  float r = length(aMiddle.xz) + 0.62 * out_ + 2.6 * age * (0.6 + 0.6 * one(k, 2.0));
  vec3 at = vec3(sin(a) * r, aMiddle.y + 0.30 * out_ + (1.5 - 1.2 * one(k, 3.0)) * age + 0.05 * sin(uTime * 0.9 + k), cos(a) * r);
  float near = smoothstep(-1.4, 0.2, at.z) * smoothstep(4.4, 5.2, at.y); at.x = mix(at.x, sign(at.x + 0.0001) * max(abs(at.x), 1.75 + 0.9 * one(k, 4.0)), near * out_);
  return vec4(at, mix(1.0, 0.80 - 0.52 * age, out_) * smoothstep(1.0, 0.86, age));
}
/** After the fight all of them float around the mech. */
vec4 floating(float k) {
  float a = one(k, 5.0) * 6.28318 + uTime * 0.03 * (0.5 + one(k, 6.0)), r = 3.1 + 5.5 * pow(one(k, 7.0), 0.8);
  vec3 at = vec3(sin(a) * r * 0.95, 0.4 + 11.5 * one(k, 8.0) + 0.12 * sin(uTime * 0.7 + k), cos(a) * r * 0.8 - 2.6);
  // in front of the mech only a few, low over the ice
  float front = smoothstep(-1.6, -0.6, at.z) * smoothstep(3.1, 2.5, abs(at.x)); at.y = mix(at.y, 0.2 + 0.8 * one(k, 8.0), front);
  return vec4(mix(vec3(at.x * 1.12, -1.6, at.z), at, uFloat), (0.14 + 0.28 * one(k, 9.0)) * uFloat * (1.0 - front * step(0.30, one(k, 10.0))));
}
void main() {
  float k = uv.x, next = uv.y - 1.0, age = (uGone - k - 1.0) / uFollow, heat = clamp(uGone - k, 0.0, 1.0), waits = clamp(1.0 - (k - uGone) / 9.0, 0.0, 1.0);
  bool stands = age < 0.0, inner = next >= 0.0 && uGone < next + 1.0;
  vec3 at = position + uStands, looks = normal;
  vHow = vec4(0.0, 1.0, 1.0, one(k, 11.0)); vSide = color.rgb;
  if (stands && inner) {
    // hidden in the ice; only the cracks around a piece that leaves soon are seen, and never in front of the chest
    float chest = smoothstep(1.3, 0.9, abs(aMiddle.x)) * smoothstep(5.0, 5.8, aMiddle.y) * smoothstep(8.4, 7.4, aMiddle.y);
    vHow = vec4(waits * waits * 0.85, 0.0, step(0.05, waits) * (1.0 - chest) * 0.55 * waits, 0.0); vSide.yz = vec2(0.0);
  } else if (stands) { vHow.x = heat * heat * 0.75 + waits * 0.10; vHow.y = 1.0 + 0.4 * heat; }
  else {
    vec4 to = uFloat > 0.0 ? floating(k) : flown(k, min(age, 1.0)); to.w *= uFloat > 0.0 ? 1.0 : uKeep;
    mat3 turn_ = spun(vec3(one(k, 12.0), one(k, 13.0), one(k, 14.0)) - 0.5, uFloat > 0.0 ? one(k, 15.0) * 6.0 + uTime * 0.25 * (one(k, 16.0) - 0.3) : age * uFollow * 0.09 * (0.6 + one(k, 15.0)) * smoothstep(0.0, 0.05, age));
    at = turn_ * (position - aMiddle) * to.w + to.xyz + uStands; looks = turn_ * normal;
    vHow.x = 0.75 * exp(-age * uFollow * 0.9) * (1.0 - uFloat); vHow.y = 1.5; vSide.z = 0.8; if (to.w < 0.002) vHow.z = 0.0;
  }
  vAt = at; vLooks = looks;
  gl_Position = vHow.z <= 0.001 ? vec4(2.0, 2.0, 2.0, 1.0) : projectionMatrix * viewMatrix * vec4(at, 1.0);
}
`,nm=`uniform mat4 uSeen; varying vec4 vSeen; varying vec3 vAt; void main() { vAt = position; vSeen = uSeen * vec4(position, 1.0); gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0); }`,rm=`
uniform sampler2D uMirrored; uniform vec3 uDeep, uTone, uSnowLit, uDial, uMist, uSongAt; uniform vec4 uLamps[2]; uniform vec3 uLampColors[2]; uniform float uSnow, uNotes, uDialPower;
varying vec4 vSeen; varying vec3 vAt;
${si}${eo}${ad}
/** A white crack in the ice; far away it grows faint instead of thin. */
float crack(vec2 p, float wide) { float aa = fwidth(p.x) + fwidth(p.y); return smoothstep(wide + aa * 0.8, wide * 0.25, max(0.0, crackAway(p) - 0.012)) * wide / (wide + aa * 0.45); }
vec3 mirrored(vec2 at) { return pow(texture2D(uMirrored, at).rgb, vec3(2.2)); }
float band(float r, float middle, float wide, float aa) { return smoothstep(wide * 0.5 + aa, wide * 0.5 - aa * 0.2, abs(r - middle)) * min(1.0, wide / aa); }
/** Marks around the dial: how much of one covers this place. gap: free space at both ends of a mark, as an angle. */
float marks(float a, float r, float aa, float count, float gap) { float step_ = 6.28318 / count, q = abs(fract(a / step_) - 0.5) * step_; return smoothstep(step_ * 0.5 - gap + aa / r, step_ * 0.5 - gap - aa / r, q); }
float dial(vec2 q) {
  float r = length(q), aa = fwidth(r) + 0.002;
  if (r > 4.6 || r < 2.7) return 0.0;
  float a = atan(q.x, q.y); a += step(a, 0.0) * 6.28318;
  float all = band(r, 4.25, 0.030, aa) + 0.6 * band(r, 4.02, 0.014, aa) + 0.8 * band(r, 3.10, 0.022, aa) + 0.5 * band(r, 2.98, 0.012, aa);
  all += 0.8 * band(r, 3.92, 0.11, aa) * marks(a + 0.026, r, aa, 120.0, 0.0215);
  float k = floor(a / 6.28318 * 30.0), lit = clamp(uNotes - k, 0.0, 1.0);
  return all + band(r, 3.42, 0.20, aa) * marks(a, r, aa, 30.0, 0.024) * mix(0.10, 1.5, lit);
}
void main() {
  vec3 away = vAt - cameraPosition; float far = length(away); vec3 look = away / far; vec2 p = vAt.xz;
  vec4 fine = tile(p * 1.3), slow = tile(p * 0.16 + 3.0);
  vec2 warp = (fine.bg - 0.5) * 0.14;
  float near = smoothstep(70.0, 10.0, far), white = 0.85 * crack((p + warp * 1.6) * 0.23, 0.0032) + near * (0.55 * crack((p + warp) * 0.62 + 3.0, 0.0055) + 0.20 * crack((p + warp * 0.4) * 1.9 + 1.7, 0.010));
  float drift = smoothstep(0.47, 0.66, slow.b * 0.62 + slow.a * 0.22 + fine.b * 0.18 + 0.05 * tile(p * 0.7).g), snow = drift * uSnow;
  vec2 at = vSeen.xy / vSeen.w + (fine.br - 0.5) * vec2(0.007, 0.012) * near + (tile(p * 6.0).b - 0.5) * 0.003;
  // ice is a little rough: the picture in it is drawn out towards us
  float blur = 0.0035 + 0.006 * fine.a;
  vec3 seen = mirrored(at) * 0.34 + (mirrored(at + vec2(0.0, blur)) + mirrored(at - vec2(0.0, blur))) * 0.20 + (mirrored(at + vec2(blur * 0.4, blur * 2.2)) + mirrored(at - vec2(blur * 0.4, blur * 2.2))) * 0.13;
  float flat_ = 1.0 + look.y; vec3 c = mix(uDeep, seen * uTone, 0.52 + 0.40 * flat_ * flat_);
  for (int i = 0; i < 2; i++) { vec3 to = uLamps[i].xyz - vAt; float d = dot(to, to); c += uLampColors[i] * uLamps[i].w * (0.05 + 0.5 * (white + snow * 0.6)) / (d + 0.6); }
  vec3 lit = uSnowLit * (0.78 + 0.45 * (fine.b - 0.5) * 2.0);
  c = mix(c, lit, snow * 0.55); c = mix(c, lit * 2.0 + 0.16, clamp(white * (1.0 - 0.65 * uDim), 0.0, 1.0));
  c += uDial * dial(p - uSongAt.xz) * uDialPower;
  c = mix(c, uMist, smoothstep(40.0, 320.0, far) * 0.75);
  gl_FragColor = vec4(dimmed(c), 1.0);
  #include <colorspace_fragment>
}
`,im=420,am=16,om=-410,sm={name:`player`,vertexTop:`${ta(oc.length)}
uniform float uLean;
vec3 leaning(vec3 p) {
  if (int(aBone + 0.5) != 0) return p;
  float hem = pow(clamp((0.52 - p.y) / 0.45, 0.0, 1.0), 1.5), blown = hem * (0.026 * sin(uTime * 1.5 + p.y * 7.0 + p.z * 5.0) + 0.012 * sin(uTime * 3.3 + p.x * 11.0));
  return p + vec3(uLean * pow(max(0.0, p.y - 0.1), 1.4) + blown, 0.0, blown * 0.7);
}
`,normal:di,shape:`transformed = leaning(transformed); vLocal = transformed; transformed = hung(transformed, 1.0);`,fragmentTop:`${id}uniform float uSound;`,color:`{ if (isKind(SONG)) { own += diffuseColor.rgb * uSound; glow = 0.0; } own += rimmed() * (isKind(CLOTH) ? 0.55 : 0.40); }`},cm={coat:`player-coat`,face:`player-face`,violin:`player-violin`,bow:`player-bow`,upper_left:`player-upper`,upper_right:`player-upper`,fore_left:`player-fore`,fore_right:`player-fore`},lm=[1,.69,.26],um={name:`ring`,vertexTop:`uniform float uGems[${d}], uMarks; varying vec2 vLit;`,shape:`vLit = vec2(0.0); if (uv.y > 0.5) vLit = vec2(uGems[int(uv.y - 0.5)], 1.0); else if (uv.x > 0.5) vLit = vec2(clamp(uMarks - (uv.x - 1.0), 0.0, 1.0), 0.0);`,fragmentTop:`#define BEHIND
varying vec2 vLit; uniform vec3 uShine;`,color:`{ vec3 shine = mix(uShine, vec3(1.0), vLit.y > 0.5 ? 0.45 : 0.22); diffuseColor.rgb *= 1.0 - 0.9 * vLit.x; own += shine * vLit.x * (vLit.y > 0.5 ? 1.25 : 0.95) + rimmed() * 0.30; }`},dm=`const vec3 MORNING_SKY[5] = vec3[5](${[W.sky0,W.sky1,W.sky2,W.sky3,W.sky4].map(on).join(`, `)}); const vec3 MORNING_AT = ${on([W.skyA,W.skyB,W.skyC])};`,eh=`
varying vec3 vWay;
void main() {
  gl_Position = vec4(position.xy, 0.9999, 1.0);
  vWay = transpose(mat3(viewMatrix)) * vec3((position.x + projectionMatrix[2][0]) / projectionMatrix[0][0], (position.y + projectionMatrix[2][1]) / projectionMatrix[1][1], -1.0);
}
`,th=`
uniform vec3 uSky[5], uSkyAt, uAuroraLow, uAuroraHigh, uCloud, uFar, uNear, uLit, uSunColor; uniform float uStars, uAurora, uClouds, uSun, uTime, uSlash, uOpen, uDawn;
varying vec3 vWay;
${la}${eo}${ad}
const float SHORE = -0.13;
${dm}
vec3 ramp(float h) {
  vec3 c = mix(uSky[0], uSky[1], smoothstep(0.0, uSkyAt.x, h));
  c = mix(c, uSky[2], smoothstep(uSkyAt.x, uSkyAt.y, h)); c = mix(c, uSky[3], smoothstep(uSkyAt.y, uSkyAt.z, h)); return mix(c, uSky[4], smoothstep(uSkyAt.z, 1.0, h));
}
vec3 morning(float h) { vec3 c = mix(MORNING_SKY[0], MORNING_SKY[1], smoothstep(0.0, MORNING_AT.x, h)); c = mix(c, MORNING_SKY[2], smoothstep(MORNING_AT.x, MORNING_AT.y, h)); c = mix(c, MORNING_SKY[3], smoothstep(MORNING_AT.y, MORNING_AT.z, h)); return mix(c, MORNING_SKY[4], smoothstep(MORNING_AT.z, 1.0, h)); }
/** One star in every cell, small ones and a few great ones with rays. */
float stars(vec2 p, float px) {
  float all = 0.0;
  for (int i = 0; i < 2; i++) {
    float size = i == 0 ? 0.021 : 0.075; vec2 q = p / size, k = floor(q), f = fract(q); float seed = float(i) * 7.0;
    vec2 at = 0.2 + 0.6 * vec2(chance(k + seed), chance(k + 13.0 + seed)); float one = chance(k + 29.0 + seed), power = i == 0 ? pow(one, 6.0) : step(0.88, one) * 1.1, r = length(f - at) * size;
    power *= 0.82 + 0.18 * sin(uTime * (0.6 + one) + one * 40.0);
    all += power * (smoothstep(px * 1.5, px * 0.3, r) + (i == 1 ? 0.35 * exp(-r / px * 0.30) + 0.5 * smoothstep(px * 0.9, 0.0, min(abs(f.x - at.x), abs(f.y - at.y)) * size) * smoothstep(px * 11.0, 0.0, r) : 0.0));
  }
  return all;
}
vec3 curtains(vec2 s) {
  vec3 c = vec3(0.0);
  for (int i = 0; i < 3; i++) {
    float n = float(i), y0 = i == 0 ? 0.10 : i == 1 ? 0.42 : 0.74, tall = i == 0 ? 0.55 : i == 1 ? 0.75 : 0.60, w = i == 0 ? 0.9 : i == 1 ? 1.0 : 0.55;
    float x = s.x + 0.20 * sin(s.y * 4.0 + n * 2.0 + uTime * 0.05), base = y0 + 0.16 * sin(x * 2.6 + n * 1.9 + uTime * 0.07) + 0.07 * sin(x * 6.1 + n - uTime * 0.11) - 0.10 * (n - 1.0) * x, h = (s.y - base) / tall;
    if (h < -0.25 || h > 1.6) continue;
    float rays = 0.45 + 1.1 * tile(vec2(x * 17.0 + 5.0 * n + uTime * 0.10, s.y * 0.5 + n)).b * (0.3 + 1.1 * tile(vec2(x * 3.0 + n - uTime * 0.03, s.y * 0.4 + 4.0)).b);
    float fall = h > 0.0 ? exp(-h * 3.2) : exp(h * 26.0);
    c += fall * rays * w * mix(uAuroraLow, uAuroraHigh, smoothstep(0.05, 0.75, h));
  }
  return c * uAurora * 0.72;
}
/** Height of a range over the shore, and how much snow lies there. */
vec2 range(vec2 s, float high, float scale, float seed) {
  float x = s.x * scale, line = SHORE + high * (0.30 + 1.45 * abs(2.0 * tile(vec2(x * 0.55 + seed, seed)).a - 0.55) + 0.35 * (tile(vec2(x * 2.2 + seed, seed * 2.0)).b - 0.5)) * (0.72 + 0.40 * min(abs(s.x), 2.0));
  float deep = line - s.y, slope = tile(vec2(x * 2.6 + deep * 26.0, deep * 15.0 + seed)).b * 0.7 + tile(vec2(x * 7.0 - deep * 40.0, deep * 34.0)).g * 0.45;
  return vec2(deep, smoothstep(0.40, 0.62, slope) * smoothstep(high * 1.15, 0.0, deep));
}
void main() {
  float high = vWay.y / length(vWay.xz), turn = atan(vWay.x, -vWay.z); vec2 s = vec2(turn / 0.215, (high - 0.061) / 0.466), px = fwidth(vec2(turn, high));
  vec3 n_ = normalize(vWay); vec2 dome = n_.xz / (1.0 + max(n_.y, 0.0));          // the same everywhere, also straight above
  vec3 c = ramp(clamp((s.y - SHORE) / 1.25, 0.0, 1.0));
  if (uStars > 0.01) c += vec3(0.82, 0.90, 1.0) * stars(dome, max(length(dFdx(dome)), length(dFdy(dome)))) * uStars * smoothstep(0.0, 0.7, s.y);
  if (uAurora > 0.01) c += curtains(s);
  vec2 sun = vec2(s.x, s.y / 0.462 + 0.16); float r = length(sun), a = atan(sun.y, sun.x);
  if (uSun > 0.01) {
    float beams = smoothstep(0.36, 0.70, 0.6 * tile(vec2(a * 4.5, 1.5 + uTime * 0.012)).b + 0.4 * tile(vec2(a * 11.0, 3.5 - uTime * 0.02)).b);
    c += uSunColor * uSun * (1.5 * uSun * exp(-r * r / 0.04) + 0.55 * exp(-r / 0.50) + 0.55 * uSun * beams * exp(-r / 1.25));
  }
  vec2 q = vec2(s.x * 0.75 + uTime * 0.004, s.y * 5.2); vec4 cloud = tile(q + 0.35 * tile(q * 0.8).b);
  float puff = smoothstep(0.42, 0.74, cloud.b * 0.72 + tile(q * 2.3 + 2.0).b * 0.30) * smoothstep(1.05, 0.10, s.y) * uClouds, lit = smoothstep(0.35, 0.75, tile(q + vec2(0.03, 0.16)).b);
  c = mix(c, mix(uCloud * 0.72, uCloud * 1.15 + 0.05 + uSunColor * uSun * 0.35 * exp(-r / 0.9), lit), puff * 0.62);
  // the last cut leaves a line of light in the night; it opens, and behind it is the morning
  if (uSlash > 0.0 && uDawn < 1.0) {
    vec2 q2 = s - vec2(0.0, 0.40); float across = abs(dot(q2, normalize(vec2(-0.62, 0.78)))), along = dot(q2, normalize(vec2(0.78, 0.62))), drawn = smoothstep(-2.6 + 6.0 * uSlash, -3.2 + 6.0 * uSlash, along), wide = 0.006 + 2.6 * uOpen * uOpen;
    c = mix(c, morning(clamp((s.y - SHORE) / 1.25, 0.0, 1.0)), smoothstep(wide, wide * 0.82, across) * drawn);
    c += vec3(1.0, 0.72, 0.30) * drawn * (1.0 - uOpen) * (1.2 * exp(-abs(across - wide) / 0.010) + 0.35 * exp(-max(0.0, across - wide) / 0.10));
  }
  for (int i = 0; i < 3; i++) {
    float n = float(i); vec2 hill = range(s, i == 0 ? 0.150 : i == 1 ? 0.105 : 0.055, i == 0 ? 2.2 : i == 1 ? 3.4 : 5.5, i == 0 ? 3.0 : i == 1 ? 8.0 : 14.0);
    vec3 body = mix(mix(uFar, uNear, (n + 0.4) / 2.6), uLit, hill.y * (0.62 - 0.14 * n));
    body = mix(body, uSky[0], smoothstep(0.075, 0.0, s.y - SHORE) * 0.50);
    c = mix(c, body, smoothstep(-px.y * 1.6, px.y * 1.6, hill.x));
  }
  gl_FragColor = vec4(dimmed(min(c, vec3(1.4))), 1.0);
  #include <colorspace_fragment>
  gl_FragColor.rgb += (chance(gl_FragCoord.xy) - 0.5) / 255.0;
}
`;function nh(e,t){let n=Math.max(0,Math.min(e.length-2,e.findLastIndex(([e])=>e<=t))),[r,a]=e[n],[o,s]=e[n+1];return T(a,s,i((t-r)/(o-r)))}var rh=[[0,1.25],[.11,1.15],[.35,2],[.66,2.45],[.8,6.2],[1,9.3]],ih=[[0,3.55],[.5,3.7],[.75,3.75],[1,3.2]],ah=1.95,oh=78*Math.PI/180,sh=60,ch=8;function lh(e){let t=Array.from({length:sh},(e,t)=>{let n=t/59,r=oh-2*Math.PI*ah*n,i=nh(ih,n);return[j[0]+Math.sin(r)*i,nh(rh,n),j[2]+Math.cos(r)*i]}),n=function(e,t){let n=t=>e[Math.max(0,Math.min(e.length-1,t))],r=(e,t,r)=>{let[i,a,o,s]=[n(e-1)[r],n(e)[r],n(e+1)[r],n(e+2)[r]];return .5*(2*a+(o-i)*t+(2*i-5*a+4*o-s)*t*t+(3*a-i-3*o+s)*t**3)};return[...e.slice(0,-1).flatMap((e,n)=>Array.from({length:t},(e,i)=>[r(n,i/t,0),r(n,i/t,1),r(n,i/t,2)])),e.at(-1)]}([e,C(e,[-.25,.55,-1.2],1),[1.05,2.15,-4.2],[2.75,1.75,-7.6],...t],ch),r=n.map(()=>0);for(let e=1;e<n.length;e++)r[e]=r[e-1]+y(D(n[e],n[e-1]));return n.map((e,t)=>{let i=r[t]/r.at(-1),a=E(D(n[Math.min(n.length-1,t+1)],n[Math.max(0,t-1)])),o=E([e[0]-j[0],0,e[2]-j[2]]),s=E(D([0,1,0],[a[0]*a[1],a[1]*a[1],a[2]*a[1]]));return{at:e,t:i,up:E(C(s,o,.55*Math.sin(21*i)))}})}var uh=.125,dh=e=>Math.min(1,Math.max(.1,e/.05)),eg=[[0,.26],[.05,.36],[.15,.86],[1,.86]],tg=7,ng=(e,t)=>E(S(t,e),[0,0,1]),rg=`
attribute vec3 aAhead, aUp; attribute vec4 aOn;     // share of the way, number of the line, side, how far the ribbon is open
uniform float uSung, uKeep, uTime, uWide, uPixel;
varying vec2 vOn; varying float vT;
void main() {
  float t = aOn.x, thin = 0.0135 * mix(0.42, 1.0, smoothstep(0.0, 0.16, t));
  // it unrolls from the violin, and its end is a point
  float grown = clamp((uSung - t) / 0.02, 0.0, 1.0), wave = 0.05 * sin(t * 46.0 + aOn.y * 0.35 - uTime * 1.6) * smoothstep(0.0, 0.05, t);
  vec3 at = position + aUp * ((aOn.y - 2.0) * ${uh} * aOn.w * mix(0.25, 1.0, grown) + wave);
  vec4 seen = viewMatrix * vec4(at, 1.0); vec2 way = (viewMatrix * vec4(aAhead, 0.0)).xy; way = length(way) > 0.001 ? normalize(way) : vec2(1.0, 0.0);
  // never thinner than a pixel, or it would flicker
  float wide = max(thin, -seen.z * uPixel) * uWide * step(0.0001, grown) * mix(0.35, 1.0, grown) * uKeep;
  seen.xy += vec2(-way.y, way.x) * aOn.z * wide;
  vOn = vec2(aOn.z, grown); vT = t; gl_Position = grown <= 0.0 || uKeep < 0.01 ? vec4(2.0, 2.0, 2.0, 1.0) : projectionMatrix * seen;
}
`,ig=`
uniform vec3 uGoldTone, uPale; uniform float uSung, uTime; varying vec2 vOn; varying float vT;
${ad}
void main() {
  // light runs along it, from the violin to the newest note
  float run = pow(0.5 + 0.5 * sin(vT * 34.0 - uTime * 2.2), 6.0), fresh = exp(-(uSung - vT) * 26.0);
  gl_FragColor = vec4(dimmed(mix(uGoldTone, uPale, clamp(0.35 + 0.5 * run + fresh, 0.0, 1.0)) * (0.92 + 0.35 * run + 0.5 * fresh)), 1.0);
  #include <colorspace_fragment>
}
`,ag=`
uniform vec3 uGoldTone; uniform float uSung, uTime, uDim; varying vec2 vOn; varying float vT;
void main() { float side = 1.0 - abs(vOn.x), fresh = exp(-(uSung - vT) * 26.0); gl_FragColor = vec4(uGoldTone * side * side * (0.11 + 0.25 * fresh) * (1.0 - 0.8 * uDim), 1.0); }
`,og=R(`#ffcf6a`),sg=R(`#ffe6b0`),cg=R(`#ffd98a`),lg=62e-5,ug=9,dg=R(`#f4fbff`),e_=R(`#9fd8ff`),t_=R(`#ffd27a`),n_=1600,r_=300,i_=200,a_=R(`#9fd8ff`),o_=R(`#ffd27a`),s_=R(`#fff0c8`),c_=560,l_=520,u_=750,d_=900,e1=1050,t1=[[r+250,[0,0,j[2]],2.6],[I+10,[0,0,j[2]+4],4.6]],n1={right:-.35,left:.75,both:.05},r1=(e,t)=>1-.62*o(.3,.95,e/t),i1=.22,a1=.68,$=([e,t],n,r)=>{let i=Math.cos(n)*r,a=Math.sin(n)*r;return[C(F(e,i),t,a),C(F(t,i),e,-a)]};function o1(e,{ms:t,eye:n,from:r}){let i=(t-I+20)/d_,a=[0,4.6,j[2]+5.4],s=o(0,.05,i)*(1-o(.3,1,i))*r1(5,y(D(a,r)));if(!(i<0||i>1))for(let t of[1,-1]){let[r,o]=$(n,t*.72,6.4*(1+.06*i));e.add({ink:`slash`,at:a,x:F(r,t),y:F(o,.055),color:o_,power:s,age:.02+.98*i})}}function s1(e,{ms:t,eye:n,from:r}){let i=(t-M+90)/u_/1.5,a=[j[0],6.2,j[2]-.8];if(i<0||i>1)return;let[o,s]=$(n,0,9*(.2+.8*(1-(1-i)**2.6)));e.add({ink:`ring`,at:a,x:o,y:s,color:o_,power:.75*(1-i)**1.4*r1(9,y(D(a,r))),age:i,seed:2});let[c,l]=$(n,0,6);e.add({ink:`halo`,at:a,x:c,y:l,color:o_,power:.42*(1-i)**1.6,age:i})}var c1=13,l1=[.55,.62,.75],u1=1.15,d1=.95,e0=[.35,.48,.72],t0=[1,.62,.2],n0=[.42,.7,1],r0={from:[.74,.985],beyond:1.05,most:.7},i0=75,a0=4,o0=[0,.05,.45],s0=1.35,c0=.16;function l0(e,t,{heart:n,heartPower:r,line:i,linePower:a,eye:o}){let s=(t,n,r,i)=>{e.uLampAt.value[t].set(...n,r),e.uLampColor.value[t].set(...i)};s(X.violin,[J[0],J[1]+.05,J[2]],.1*cl(t),[1,.58,.19]),s(X.heart,[n[0],n[1],n[2]+.5],1.1*r,[1,.66,.26]),s(X.front,[n[0],n[1]-.6,n[2]+2.6],2.2*r,[1,.7,.34]),s(X.line,[j[0],i+.3,j[2]+1.9],2.2*a,[1,.62,.21]);let c=at.findLast(e=>e.ms<=t.finaleMs),l=c?(t.finaleMs-c.ms)/480:1;s(X.blow,[n[0]+o[2][0]*2.4,n[1]+1,n[2]+o[2][2]*2.4],c&&l<1?(1-l)**2*c.force*7:0,[.62,.84,1])}function u0(e,{daylight:t=ac}={}){let n=ir(e),r={...tt(rd),uTiles:{value:da()},uBreak:{value:0},uRim:{value:new _},uDim:{value:0},uNight:{value:0}},T=new re,ie=tn(T,{reach:c1,middle:[0,4,-8],bounce:l1}),le=function(e){let t=new oi,n=()=>({value:new _}),r=()=>({value:0});t.setAttribute(`position`,new k(new Float32Array([-1,-1,0,3,-1,0,-1,3,0]),3));let i={uTiles:e.uTiles,uTime:e.uTime,uDim:e.uDim,uSky:{value:Array.from({length:5},()=>new _)},uSkyAt:n(),uAuroraLow:n(),uAuroraHigh:n(),uCloud:n(),uFar:n(),uNear:n(),uLit:n(),uSunColor:n(),uStars:r(),uAurora:r(),uClouds:r(),uSun:r(),uSlash:r(),uOpen:r(),uDawn:r()},a=new l(t,new f({vertexShader:eh,fragmentShader:th,uniforms:i,depthWrite:!1}));return a.frustumCulled=!1,a.renderOrder=10,{mesh:a,update(e,t){[t.sky0,t.sky1,t.sky2,t.sky3,t.sky4].forEach((e,t)=>i.uSky.value[t].set(...e)),i.uSkyAt.value.set(t.skyA,t.skyB,t.skyC),Z(i.uAuroraLow,t.auroraLow),Z(i.uAuroraHigh,t.auroraHigh),Z(i.uCloud,t.cloud),Z(i.uFar,t.far),Z(i.uNear,t.near),Z(i.uLit,t.lit),Z(i.uSunColor,t.sunColor),i.uStars.value=t.stars,i.uAurora.value=t.aurora,i.uClouds.value=t.clouds,i.uSun.value=t.sun,i.uSlash.value=e.finaleMs>0?ts(e.finaleMs):0,i.uOpen.value=e.finaleMs>0?rs(e.finaleMs):0,i.uDawn.value=e.finaleMs>0?ns(e.finaleMs):0}}}(r),A=function(e,t){let n=new O,r={uGems:{value:new Float32Array(d)},uMarks:{value:0},uShine:{value:new _}};return n.add(V(B(e.get(`ring`)),Q(t,{...um,uniforms:r}))),n.position.set(...ue),{group:n,jewel(e){let t=e/d*2*Math.PI;return{at:[ue[0]+Math.sin(t)*un,ue[1]+Math.cos(t)*un,ue[2]+.35],lit:r.uGems.value[e]}},shine:e=>P(e.glow,lm,.45),update(e,t){for(let t=0;t<d;t++)r.uGems.value[t]=h(t,e);r.uMarks.value=e.finaleMs>0?1e4:se(e.progress),Z(r.uShine,P(t.glow,lm,.45))}}}(n,r),de=function(e,t){let n=e.get(`crystal`),r=B(n),i=n.uv,a=i.length/2,o=Array.from({length:300},()=>[0,0,0,0]);for(let e=0;e<a;e++){let t=o[Math.round(i[e*2])];for(let r=0;r<3;r++)t[r]+=n.position[e*3+r];t[3]++}let s=o.map(([e,t,n,r])=>[e/r,t/r,n/r]),c=new Float32Array(a*3);for(let e=0;e<a;e++)c.set(s[Math.round(i[e*2])],e*3);r.setAttribute(`aMiddle`,new k(c,3));let l={uStands:{value:new _(...j)},uGone:{value:0},uFollow:{value:1},uKeep:{value:1},uFloat:{value:0}},u=dp(t,r,{vertex:tm,uniforms:l}),d=e=>{let t=Math.min(299,Math.max(0,Math.floor(e))),n=s.slice(t,t+24);return Math.max(...n.map(e=>e[1]))};return{meshes:u.meshes,update(e,t){let n=e.durationMs/300,r=v(e.progress,e.finaleMs,e.durationMs);return l.uGone.value=r+1e-4,l.uFollow.value=an(e.durationMs)/n,l.uKeep.value=1-es(e.finaleMs),l.uFloat.value=e.finaleMs>0?is(e.finaleMs):0,u.update(t),{line:e.finaleMs>0?-1:d(r)}}}}(n,r),nt=function(e,t){let n=B(e.get(`spike`)),r=new tr;r.setIndex(n.getIndex());for(let e of[`position`,`normal`,`color`])r.setAttribute(e,n.getAttribute(e));let i=[`aRow0`,`aRow1`,`aRow2`,`aCut`,`aForm`].map(e=>{let t=new et(new Float32Array(op*4),4).setUsage(nn);return r.setAttribute(e,t),t}),a=dp(t,r,{vertex:em,uniforms:{},cutTop:`varying vec2 vCut;`,cut:`if (vCut.x < 0.0) discard;`,cutGlow:`vec3(1.0, 0.80, 0.42) * vCut.y * (1.6 * exp(-vCut.x * 9.0) + (uFace < 0.0 ? 0.35 * exp(-vCut.x * 1.5) : 0.0))`});for(let e of a.meshes)e.visible=!1;return{meshes:a.meshes,update(e,t){let n=!1;sr.forEach((t,r)=>[0,1].forEach(a=>{let{joint:{at:s,way:[c,l,u]},wide:d,high:f,shown:m,hot:h}=function(e,t,n){let{high:r,wide:i,risesMs:a,cutMs:s,fallsMs:c,cutAt:l,slant:u}=e,d=ip((n-a)/np),f=ap(e),m=n<s?0:Math.exp(-(n-s)/420),h=Math.max(0,n-c)/1e3;if(d<=0)return{joint:f,wide:i,high:0,shown:0,hot:0};let g=1-o(t?rp*.55:rp*.7,t?rp:rp*1.3,h*1e3),_={wide:i*(.6+.4*Math.min(1,d)),high:r*d,shown:g,hot:m};if(!t||h<=0)return{joint:t||h<=0?f:{...f,at:C(f.at,[0,1,0],-r*.35*o(.35,1.3,h))},..._};let v=E([e.at[0]-j[0],0,e.at[2]-j[2]]),y=Math.sign(u)*Math.min(h,.5)*2.4,b=[0,r*l,0],x=p(v[2]*.9*h*h,0,-v[0]*.9*h*h-Math.sign(u)*.35*h),S=ae(f.way,x),ee=C(C(C(z(f,b),v,1.6*h),[-y,0,0],1),[0,1,0],-6.5*h*h);return{joint:{at:C(ee,ct(S,b),-1),way:S,scale:1},..._}}(t,a,e),g=r*2+a,_=e<t.cutMs;n||=m>0;for(let e=0;e<3;e++)i[e].setXYZW(g,c[e],l[e],u[e],s[e]);i[3].setXYZW(g,_&&!a?1e4:f*t.cutAt,_?0:t.slant,a?1:-1,h),i[4].setXYZW(g,d,f,_&&a?0:m,r*.37%1)}));for(let e of a.meshes)e.visible=n;if(n){for(let e of i)e.needsUpdate=!0;a.update({...t,milk:Math.max(.55,t.milk)})}}}}(n,r),it=function(e,t){let n=new O,r=function(){let e=lh(J),t=e.length*5*2,n=new oi,r=[],i={position:new Float32Array(t*3),aAhead:new Float32Array(t*3),aUp:new Float32Array(t*3),aOn:new Float32Array(t*4)};for(let t=0,n=0;t<5;t++)e.forEach(({at:a,up:o,t:s},c)=>{let l=E(D(e[Math.min(e.length-1,c+1)].at,e[Math.max(0,c-1)].at));for(let e of[-1,1])i.position.set(a,n*3),i.aAhead.set(l,n*3),i.aUp.set(o,n*3),i.aOn.set([s,t,e,dh(s)],n*4),n++;c>0&&r.push(n-4,n-3,n-2,n-3,n-1,n-2)});for(let[e,t]of Object.entries(i))n.setAttribute(e,new k(t,e===`aOn`?4:3));return n.setIndex(r),n}(),a={value:0},o={value:1},c={uSung:a,uKeep:o,uTime:t.uTime,uDim:t.uDim,uPixel:{value:lg},uGoldTone:{value:new _},uPale:{value:new _}};Z(c.uGoldTone,og),Z(c.uPale,sg);let u=new l(r,new f({vertexShader:rg,fragmentShader:ig,uniforms:{...c,uWide:{value:1}},side:2})),d=new l(r,new f({vertexShader:rg,fragmentShader:ag,uniforms:{...c,uWide:{value:ug}},side:2,transparent:!0,depthWrite:!1,blending:2}));u.frustumCulled=d.frustumCulled=!1,u.renderOrder=4,d.renderOrder=16;let p=function(e){return Array.from({length:30},(t,n)=>{let r=(n+.55)/30,a=Math.max(0,e.findLastIndex(e=>e.t<=r)),o=e[a],s=e[Math.min(e.length-1,a+1)],c=i((r-o.t)/Math.max(1e-6,s.t-o.t)),l=Math.floor(N(77,n)*tg)-3,u=E(g(o.up,s.up,c));return{at:C(g(o.at,s.at,c),u,l*uh/2*dh(r)),up:u,size:nh(eg,r),pair:n%3==1,t:r}})}(lh(J)),m=new s,h=[`note-one`,`note-two`].map((t,n)=>{let r=p.map((e,t)=>({...e,k:t})).filter(e=>e.pair===(n===1)),i=ar(B(e.get(t)),m,r.length);return i.instanceMatrix.setUsage(nn),i.renderOrder=4,{list:r,mesh:i}});n.add(u,d,...h.map(e=>e.mesh));let v=new te,y=new _,b=new _,x=new _;function w(e,t,n,r,i,a){let o=E(D(n,a)),s=ng(r,E(S(o,r))),c=E(S(r,s)),l=s[2]*o[2]+s[0]*o[0]+s[1]*o[1]>0?-1:1;v.makeBasis(y.set(...c).multiplyScalar(i*l),b.set(...r).multiplyScalar(i),x.set(...s).multiplyScalar(i*l)).setPosition(...n),e.setMatrixAt(t,v)}return{group:n,update(e,r){let{finaleMs:i}=e,s=1-es(i)*(1-ss(i));if(a.value=i>0?1.05:ee(e.progress)*1.02,o.value=s,n.visible=s>.01,n.visible){m.color.setRGB(...cg).multiplyScalar(1-.7*t.uDim.value);for(let{list:t,mesh:n}of h)t.forEach(({at:t,up:i,size:a,k:o},c)=>{let l=oe(o,e),u=l*(1+.45*Math.sin(Math.min(1,l)*Math.PI))*s;w(n,c,C(t,i,.03*Math.sin(e.seconds*1.3+o)),i,Math.max(1e-4,a*u),r)}),n.instanceMatrix.needsUpdate=!0}}}}(n,r),M=function(e,t){let n=new O,r=ei(ld),i={value:0},a={value:[0,0,0,0]},o={...tf,uniforms:{uBones:r.uniform,uBend:i,uAwake:a}},s=V(dd(e,`mech`),Q(t,o),{casts:!0,receives:!0,shape:cd(t,o)}),d=B(e.get(`feather`)),p=af(d,u),{material:m,shadow:h}=of(t,p.uTrunk),g=V(p.geometry,m,{casts:!0,receives:!0,shape:h});s.frustumCulled=g.frustumCulled=!1;let _=dd(e,`ghost`,[`string`,`link`,`inner`,`outer`,`middle`,`hip`]),v=Array.from({length:4},()=>function(e,t){let n=ei(ld),r=af(t,u),i=ur(),a={value:0},o=e=>e.replace(`varying vec3 vLocal, vTurn; varying float vKind;`,``).replace(`varying vec2 vOn;`,``),s=new l(e,new f({...ri,uniforms:{uBones:n.uniform,uBend:a,...i},fragmentShader:ii,vertexShader:ci(o(`${ta(ld)}${ef}`),`hung(bent(position), 1.0); looks = hung(normal, 0.0)`)})),d=new l(r.geometry,new f({...ri,side:2,uniforms:{uTrunk:r.uTrunk,...i},fragmentShader:ii,vertexShader:ci(o(nf),`featherAt(position); looks = featherLooks(normal)`)}));for(let e of[s,d])e.frustumCulled=!1,e.renderOrder=14,e.visible=!1;return{meshes:[s,d],show(e){if(s.visible=d.visible=e!==void 0&&e.strength>.01,!e||!s.visible)return;let t=dn(e.body);L.forEach((e,r)=>n.set(r,t[e])),r.set(c(e.body.pose.open,0).filter(e=>e.layer===sf),t.trunk),a.value=w(e.body.pose.apart),i.uHue.value.set(...e.hue),i.uStrength.value=e.strength,i.uDeep.value=1}}}(_,d));return n.add(s,g,...v.flatMap(e=>e.meshes)),{group:n,ghosts:v.flatMap(e=>e.meshes),update(e,n,o,s,{heart:l,song:u,blade:d}){let f=dn(e);return L.forEach((e,t)=>r.set(t,f[e])),p.set(c(e.pose.open,n),f.trunk),i.value=w(e.pose.apart),a.value=[e.pose.eyes,l,u,d],Z(t.uRim,s),v.forEach((e,t)=>e.show(o[t])),f}}}(n,r),ut=function(e,t){let n=ei(oc.length),r={value:0},i={value:0},a={...sm,uniforms:{uBones:n.uniform,uLean:r,uSound:i}},s=V(ti(e,oc.map((e,t)=>[cm[e],t])),Q(t,a),{casts:!0,receives:!0,shape:cd(t,a)});return s.frustumCulled=!1,{mesh:s,update(e){let t=function(e){let t=ol(e),n=.17+.07*Math.sin(e.seconds*.6),r=il(function(e,t,n){let r=C(C(el,G,.128),K,.04+.045*t);return{rest:el,along:G,face:K,left:C(C(el,G,.295),K,-.012),leftPole:[.35,-1,.1],right:C(r,nl,-(.215-.15*e)),rightPole:[-.8,-.6,-.15],stick:nl,hair:K,head:[n,.3,-.14]}}(dc(e),rt(e)*(e.finaleMs>0?0:1)+o(0,300,e.finaleMs),n),rl,as(e.finaleMs)),i=e=>C(e,[1,0,0],sl(t,e[1])),a=(e,t,n=1)=>({at:z(q,i(e)),way:ae(t,q.way),scale:q.scale*n}),s=(e,t,n)=>{let r=[sc[0]*e,sc[1],sc[2]],{middle:i,end:o}=m(r,t,cc,lc,n);return[a(r,b(D(r,i),[e,0,.4])),a(i,b(D(i,o),[e,0,.4]))]},[c,l]=s(1,r.left,r.leftPole),[u,d]=s(-1,r.right,r.rightPole),[f,h,g]=r.head;return{coat:q,face:a(uc,p(-f,h,g)),violin:a(r.rest,b(r.along,r.face)),bow:a(r.right,b(r.stick,r.hair)),upper_left:c,fore_left:l,upper_right:u,fore_right:d}}(e);oc.forEach((e,r)=>n.set(r,t[e])),r.value=ol(e),i.value=cl(e)}}}(n,r),dt=function(e,t){let n=new O,r=ua(24,`halo`),i=ua(cf,`spark`),a=ca(40),s=af(B(e.get(`feather`)),lf),{material:c}=of(t,s.uTrunk),l=V(s.geometry,c);l.frustumCulled=!1,n.add(r.mesh,i.mesh,a.mesh,l);function u({seconds:e,finaleMs:t},n,r){i.begin();for(let a=0;a<cf;a++){let s=e=>N(31+e,a),c=(s(1)+e*(.006+.01*s(2)))%1,l=s(3)*2*Math.PI+e*.02,u=1.5+6*s(4),d=.55+.45*Math.sin(e*(.7+s(5))+a*2.1);i.add(j[0]+Math.sin(l)*u,.2+11*c,j[2]+2+Math.cos(l)*u*.9,.02+.03*s(6),P(n.glow,t>0?df:ep,.5),.75*d*o(0,.1,c)*o(0,.1,1-c)*r)}i.end()}return{group:n,update(e,t,n){r.begin(),r.add(...n.heart,2.2,uf,.32*n.heartPower*n.quiet),r.add(...n.heart,.75,df,.55*n.heartPower*n.quiet),r.add(...n.violin,.6,uf,.42*n.violinPower),n.linePower>0&&r.add(j[0],n.line,j[2],3,df,.24*n.linePower);for(let{at:e,lit:t}of n.jewels)t>0&&r.add(...e,.62,n.jewel,.55*t*n.quiet);r.end(),u(e,t,n.quiet),a.begin();for(let{from:e,to:t,power:r}of x(n.open))for(let i of[1,-1]){let o=z(n.chest,[e[0]*i,e[1],e[2]]),s=z(n.chest,[t[0]*i,t[1],t[2]]);a.add(o,.012,s,.007,df,.85*r)}a.end();let i=function(e){let t=(e.finaleMs-os)/1e3;return t<=0?[]:Array.from({length:lf},(e,n)=>{let r=e=>N(61+e,n),i=r(1)*1.2,a=Math.max(0,t-i),s=9+7*r(2),c=a%s/s,l=a<s,u=l?1-Math.exp(-a*1.8):1,d=r(3)*2*Math.PI,f=1.2+4.6*r(4)*u,m=.55*Math.sin(a*(.7+.5*r(5))+n),h=[j[0]+Math.sin(d)*f*1.05+m,.05+(6+5*r(6))*(1-c),j[2]+1.5+Math.cos(d)*f*.8+.3*m],g=p(.5*Math.sin(a*.9+n)+1.1,a*.35*(r(7)-.5)*3+n,.9*Math.cos(a*.8+n)),_=(.55+.5*r(8))*o(0,.25,a)*o(0,.05,1-c)*o(0,.02,l?1:c);return{root:h,way:g[1],face:g[2],long:Math.max(.001,_),wide:Math.max(.001,_*.15),bow:.22,layer:0}})}(e);l.visible=i.length>0,s.set(i,tp)}}}(n,r),rn=function(e){let t=new O,n=ea(60),r=ua(110,`puff`),i=function(e){let t=ar(function(){let e=new st(.5),t=e.getAttribute(`position`).count,n=new Uint8Array(t*4);for(let e=0;e<t;e++){let t=70+Math.round(185*N(19,Math.floor(e/3)));n.set([t,t,t,i_],e*4)}return e.setAttribute(`color`,new k(n,4,!0)),e.deleteAttribute(`uv`),e}(),Q(e,{name:`splinter`,color:`diffuseColor.rgb = mix(vec3(0.06, 0.20, 0.52), vec3(0.55, 0.80, 1.0), vColor.g * vColor.g); gloss = 0.66; glow = 0.0; own += diffuseColor.rgb * 0.16 + rimmed() * 1.2;`}),r_);t.instanceMatrix.setUsage(nn);let n=new te,r=new _,i=new _,a=new _,s=0;function c(e,o,c,l){s>=r_||c<.004||(n.makeBasis(r.set(...o[0]).multiplyScalar(l),i.set(...o[1]).multiplyScalar(c),a.set(...o[2]).multiplyScalar(l)).setPosition(...e),t.setMatrixAt(s++,n))}return{mesh:t,fly:function(e,t,n,r,i,a,s,l){if(a<0||a>1600)return;let u=a/1e3;for(let d=0;d<n;d++){let n=e=>N(s,d*7+e),f=E(C([n(0)*2-1,n(1)*2-1,n(2)*2-1],t,.8)),m=C(C(e,f,r*(.35+n(3))*(1-Math.exp(-2.6*u))),[0,1,0],r*.6*n(4)*u-7*u*u),h=i*(.4+n(5))*(1-o(.65,1,a/n_)),g=o(3.5,8,y(D(m,l)));m[1]>-.1&&c(m,p(n(6)*6+u*7*(n(0)-.5),n(2)*6+u*5*(n(1)-.5),n(4)*6),h*g,h*g*(.22+.16*n(1)))}},begin(){s=0},end(){t.count=s,t.visible=s>0,t.instanceMatrix.needsUpdate=s>0}}}(e),a=function(){let e=ca(420);return{mesh:e.mesh,fly:function(t,n,r,i,a,s){for(let c=0;c<r;c++){let r=e=>N(s,c*6+e),l=E(C([r(0)*2-1,r(1)*2-1,r(2)*2-1],n,.45)),u=a/(.45+.55*r(3));if(u>=1||a<.015)continue;let d=e=>C(C(t,l,i*(.15+.85*r(4))*(1-(1-e)**2.6)),[0,-1,0],i*.4*e*e),f=i*(.0025+.004*r(5)),p=P(dg,r(5)>.5?e_:t_,o(0,.5,u)),m=d(u-Math.min(u,.16)*.25);e.add(d(Math.max(0,u-.16)),f*.15,m,f,p,(1-u)**.7),e.add(m,f,d(u),f*.2,p,(1-u)**.7)}},begin:e.begin,end:e.end}}();t.add(n.mesh,a.mesh,r.mesh,i.mesh);function s(e,{ms:t,eye:r,from:s,rush:c}){let l=t-e.ms,u=e.ms%97,d=l/c_,f=e.ms===I;l<0||l>1600||e.spikes.forEach((t,p)=>{let m=sp(sr[t]),h=y(D(m,s)),g=E([m[0]-j[0],.3,m[2]-j[2]]),_=Math.min(2.3*e.force,i1*h)*(1-.32*c);if(i.fly(m,g,f?40:26,4.6*e.force**.5,.36,l,u+p*13,s),d>=1)return;let v=(1-a1*c)*(1-d)**1.8/(1+.35*(e.spikes.length-1)),[b,x]=$(r,.6*t,_*(.7+.8*(1-(1-d)**3))),[S,ee]=$(r,0,_*1.4);n.add({ink:`star`,at:m,x:b,y:x,color:s_,power:v*.9,age:d,seed:(u+t)%17,pull:.08}),n.add({ink:`halo`,at:m,x:S,y:ee,color:a_,power:v*.3,age:d,pull:.1});let[C,w]=$(r,n1[e.hand]+(p%2?.5:0),f?11:4.2*e.force),T=(1-.6*a1*c)*(1-o(.35,1,l/l_))*r1(f?11:4.2,h);l<l_&&n.add({ink:`slash`,at:m,x:C,y:F(w,f?.05:.07),color:f?o_:a_,power:T,age:l/l_,pull:.12}),a.fly(m,r[2],Math.round(26*(1-.75*c)),_*2.6,d,u+t*5)})}function c([e,t,a],{ms:o,snow:s,from:c}){let l=o-e,u=l/e1;if(i.fly(C(t,[0,1,0],.2),[0,1.3,0],Math.round(a*7),a*1.5,.075*a,l,Math.round(e),c),u<0||u>1)return;let d=a*(.3+1.1*(1-(1-u)**3)),f=C(t,[0,1,0],.06);n.add({ink:`ring`,at:f,x:[d,0,0],y:[0,0,-d],color:s_,power:.8*(1-u)**2,age:u,seed:4});for(let n=0;n<26;n++){let i=n*.93+e,o=N(Math.round(e),n),c=d*(.6+.45*o);r.add(t[0]+Math.sin(i)*c,.15+(.5+o)*u*a*.22,t[2]+Math.cos(i)*c,a*(.1+.18*u)*(.7+.6*o),s,.32*(1-u)**1.3)}}function l({ms:e,snow:t,from:n}){sr.forEach((a,o)=>{let s=cp(a,e),c=1-s;if(i.fly(C(a.at,[0,1,0],.1),[0,1.6,0],5,2.4,.2,e-a.risesMs,300+o,n),!(s<=0))for(let e=0;e<4;e++){let n=e*1.7+o,i=a.wide*(.5+1.4*c);r.add(a.at[0]+Math.sin(n)*i,.1+.9*c,a.at[2]+Math.cos(n)*i,.35+.75*c,t,.3*s)}})}return{group:t,hidden:[r.mesh],update(e){if(n.begin(),a.begin(),r.begin(),i.begin(),e.ms>0){for(let t of at)s(t,e);for(let t of t1)c(t,e);l(e),o1(n,e),s1(n,e)}n.end(),a.end(),r.end(),i.end()}}}(r),sn=ra(),cn={left:en(r0),right:en(r0)},ln=[...sn.meshes,...rn.hidden,...M.ghosts],rr=function(e,t){let n=to(()=>[s,...t()]),r=new oi,i=(e=0)=>({value:e}),a=()=>({value:new _});r.setAttribute(`position`,new k(new Float32Array([-420,0,am,im,0,am,im,0,om,-420,0,om]),3)),r.setIndex([0,1,2,0,2,3]);let o={...n.uniforms,uTiles:e.uTiles,uDim:e.uDim,uCracks:{value:ui()},uDeep:a(),uTone:a(),uSnowLit:a(),uDial:a(),uMist:a(),uSongAt:{value:new _(...j)},uSnow:i(),uNotes:i(),uDialPower:i(),uLamps:{value:e.uLampAt.value.slice(0,2)},uLampColors:{value:e.uLampColor.value.slice(0,2)}},s=new l(r,new f({vertexShader:nm,fragmentShader:rm,uniforms:o}));return s.frustumCulled=!1,s.renderOrder=5,s.onBeforeRender=(e,t,r)=>n.draw(e,t,r),r.addEventListener(`dispose`,n.dispose),{mesh:s,update(e,t){let{ambient:n,key:r}=t,i=e=>n[e]*t.ambientStrength*.55+r[e]*t.keyStrength*.13;Z(o.uDeep,t.deep),Z(o.uTone,t.mirror),Z(o.uSnowLit,[.8*i(0),.89*i(1),i(2)]),Z(o.uDial,t.glow),Z(o.uMist,t.sky0,.55);let a=ce(e.progress);o.uSnow.value=t.snow,o.uNotes.value=e.finaleMs>0?30:Math.max(0,a-1)+(a>0?oe(a-1,e):0),o.uDialPower.value=.85}}}(r,()=>ln);return T.add(le.mesh,A.group,...de.meshes,...nt.meshes,it.group,M.group,ut.mesh,dt.group,rn.group,rr.mesh,cn.left.mesh,cn.right.mesh,...sn.meshes),{scene:T,views:au,sun:ie.key,sway:0,clip:nu,look(e,t,n){let r=co(e.finaleMs,e.calm),i=nd(t,n,r,uu(e));return e.calm?i:function(e,t,n){if(!td(t))return e;let[r,i]=na({hits:at},t);return{...e,azimuth:e.azimuth+s0*r+c0*Math.sin(n*.9),elevation:e.elevation+s0*i+c0*Math.sin(n*1.02+2),roll:(e.roll??0)+r*.9}}(i,r,e.ambientMs/1e3)},update(e,{shape:n,camera:i}){let s=us({...e,started:e.phase!==`ready`}),{finaleMs:c,progress:l,seconds:u,calm:f}=s,p=t(l,c),m=uo(s),h=a(m),g=Math.max(0,c);i.updateMatrixWorld();let _=dr(i),v=[i.position.x,i.position.y,i.position.z],b=f?0:ot(or,g,160);ie.update({...p,keyStrength:p.keyStrength*u1,rimStrength:p.rimStrength*d1}),r.uTime.value=s.seconds,r.uGold.value=.6,Z(r.uSkyTop,p.sky3),Z(r.uSkyLow,p.sky0),r.uDim.value=s.calm?0:ls(s.finaleMs),r.uNight.value=s.calm?0:cs(s.finaleMs);let{line:x}=de.update(s,p),S=nr(s),ee=g>0?0:1,C=o(.36,.44,l),w=g>0?1:.28+.42*C+.6*S;r.uBreak.value=x;let T=ee*o(0,.01,l)*(1-.6*o(.7,.95,l)),te=P(p.glow,p.key,.5);le.update(s,p),rr.update(s,p),A.update(s,p),it.update(s,v),ut.update(s),ut.mesh.visible=!td(g),nt.update(g,p);let E=M.update(m,u,function(e,t){return e.calm||e.finaleMs<=0?[]:Array.from({length:a0},(e,t)=>t+1).flatMap(n=>{let r=e.finaleMs-n*i0,i=ot(er,r,90)*(1-(n-.5)/a0);if(i<=0)return[];let a=uo({...e,finaleMs:Math.max(1,r)});return[{body:a,hue:n0,strength:i*o(.5,2,y(D(a.at,t.at)))*.9}]})}(s,m),te,{heart:w,song:.85+.35*S,blade:g>0?1:o(.5,.56,l)*.9});l0(r,s,{heart:h,heartPower:w,line:x,linePower:T,eye:_});let re=1-.85*r.uDim.value;dt.update(s,p,{heart:h,heartPower:w,violin:J,violinPower:cl(s),line:x,linePower:T,jewels:Array.from({length:d},(e,t)=>A.jewel(t)),jewel:A.shine(p),open:m.pose.open[2],chest:E.trunk,quiet:re}),rn.update({ms:g,eye:_,from:v,snow:P(p.mirror,e0,.5),rush:b});for(let e of[`left`,`right`])cn[e].update(t=>ne(uo({...s,finaleMs:Math.max(1,g-t)}),e),t=>f||g-t<=0?0:ot(cr[e],g-t,40)*lr(g-t),t0,b);sn.update(o0,p.glow,g<6600?b*.5:0,0,u,n)}}}export{u0 as createAngel};