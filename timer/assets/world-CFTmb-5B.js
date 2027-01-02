import{$r as u,Ar as h,Ba as y,Br as an,Ci as i,Cr as a,Di as o,Dr as s,Ei as c,Er as l,Fr as e,Ga as d,Gr as f,Hi as p,Hr as m,Ir as t,Ji as g,Jr as _,Ki as v,Kr as ee,Lr as n,Mr as b,Nr as te,Or as x,Pi as S,Pr as ne,Qi as re,Qr as ie,Ra as ae,Ri as C,Rr as w,Si as oe,Sr as T,Tr as E,Ua as D,Ur as se,Va as ce,Vi as le,Vr as O,Wr as ue,Ya as k,Yr as de,Za as A,Zr as et,_r as tt,ai as j,br as nt,ca,ci as M,di,dr as N,fr as at,gr as ot,hi as P,hr as st,ii as F,jr as ct,kr as lt,la as I,li as L,mr as ut,oi as R,or as z,pa as B,pr as dt,qa as V,qi as H,qr as en,ri,si as U,sr as W,ti,ui as G,vr as rn,wr as r,xr as on,yr as sn,za as cn,zr as ln}from"./index-CkoTjgdp.js";import{a as un,i as K,n as dn,r as er}from"./models-BDBGG02s.js";import{i as tr,n as nr,r as rr,t as ir}from"./shine-C-l6Ps-k.js";import{a as ar,c as or,i as sr,o as cr,r as lr,s as ur,t as dr}from"./bones-DRLxcnwY.js";import{a as ei,c as nn,d as ni,f as tn,i as ii,l as ai,n as oi,o as si,p as ci,r as li,s as ui,t as it}from"./decals-B0rw9pED.js";import{n as ea,r as ta,t as na}from"./daylight-DfzHSLgi.js";import{n as ra,r as ia,t as aa}from"./glow-DLFqS4ST.js";import{n as oa,t as sa}from"./tiles-ZutIqIee.js";import{t as rt}from"./mirror-Q_Km-TWa.js";var la=[{nod:.44,eyes:0,open:[0,0,0],flare:0},{nod:.42,eyes:0,open:[0,0,.04],flare:0},{nod:.34,eyes:0,open:[0,.03,.08],flare:0},{nod:.12,eyes:1,open:[0,.1,.14],flare:0},{nod:.09,eyes:1,open:[0,.14,.17],flare:.04},{nod:.05,eyes:1,open:[.04,.2,.2],flare:.08},{nod:.02,eyes:1,open:[.1,.3,.24],flare:.12},{nod:0,eyes:1,open:[.2,.38,.27],flare:.16},{nod:-.03,eyes:1,open:[.32,.45,.29],flare:.2},{nod:-.06,eyes:1,open:[.4,.5,.31],flare:.25}];if(la.length!==N.length)throw Error(`Every chapter needs its part of the mech`);var ua=2800,da=.012,eo=.1;function to(e){let{nod:t,eyes:n,open:r,flare:i}=function(e){return la.reduce((t,n,r)=>{let i=r===0||e.finaleMs>0?1:cn(e,ce(e,N[r].start),ua);return i<=0?t:{nod:V(t.nod,n.nod,i),eyes:V(t.eyes,n.eyes,i),open:P(t.open,n.open,i),flare:V(t.flare,n.flare,i)}},la[0])}(e),a=Math.sin(e.seconds*.9)*da*(.3+.7*e.progress),o=y(e)*eo,s={...te,chest:[a,0,0],head:[t-a,0,0],eyes:n,flare:i,open:[r[0]+o*.6,r[1]+o,r[2]+o*.7]};return{at:[O[0],O[1]+an,O[2]],yaw:0,pitch:0,roll:0,scale:ne,pose:s}}var no=12e3,ro=(e,t)=>t&&e>0?no:e,io=.07;function ao(e){let{finaleMs:t,seconds:n}=e;if(t<=0)return to(e);let r=b(t,to(e)),i=k(E,E+1500,t),a=Math.sin(n*1.1);return{...r,at:[r.at[0],r.at[1]+io*i*a,r.at[2]],pose:{...r.pose,chest:[r.pose.chest[0]+.012*i*a,r.pose.chest[1],r.pose.chest[2]],open:[r.pose.open[0]-.05*i*(1+a),r.pose.open[1]-.04*i*(1+a),r.pose.open[2]-.03*i*(1+a)]}}}var oo=e=>k(100,1500,e),so=e=>k(T,T+220,e),co=e=>k(T+60,E+250,e),lo=e=>k(T+180,l+350,e),uo=e=>k(l-200,E+1300,e),es=e=>k(l-500,E-100,e),ts=E-120,ns=e=>k(l+200,E+900,e),rs=e=>k(1080,1480,e)*(1-k(T-40,T+110,e)),is=e=>.82*k(150,900,e)*(1-k(T+50,l+300,e))+.18*k(a-250,a+100,e)*(1-k(T+50,l,e)),as=e=>({...e,finaleMs:ro(e.finaleMs,e.calm),seconds:e.calm?0:e.ambientMs/1e3});function q(e){let t=e.sky.map(([e,t])=>[e,z(t)]),n=t.length===5?t:[t[0],t[1],t[2],[(t[2][0]+1)/2,W(t[2][1],t[3][1],.5)],t[3]],[r,i,a,o]=e.glass;return{sky0:n[0][1],sky1:n[1][1],sky2:n[2][1],sky3:n[3][1],sky4:n[4][1],skyA:n[1][0],skyB:n[2][0],skyC:n[3][0],stars:e.stars,auroraLow:z(e.aurora[0]),auroraHigh:z(e.aurora[1]),aurora:e.aurora[2],cloud:z(e.cloud[0]),clouds:e.cloud[1],far:z(e.hills[0]),near:z(e.hills[1]),lit:z(e.hills[2]),deep:z(e.ice[0]),mirror:z(e.ice[1]),snow:e.ice[2],tint:z(r),glow:z(i),power:a,milk:o,sun:e.sun[0],sunColor:z(e.sun[1]),key:z(e.key[1]),keyStrength:e.key[0],keyFrom:ta(e.from),ambient:z(e.ambient[1]),ambientStrength:e.ambient[0],rim:z(e.fill[1]),rimStrength:e.fill[0]}}var J=[-.45,.62,.64],os=q({sky:[[0,`#3fa7a8`],[.16,`#1c6a8c`],[.42,`#123a6e`],[1,`#060f30`]],stars:1,aurora:[`#58ffc0`,`#2a7cff`,.95],cloud:[`#0f3a5c`,.5],hills:[`#124a6e`,`#0a2444`,`#8fe0e8`],ice:[`#041a30`,`#b8dcf0`,.55],glass:[`#b4ecf4`,`#4fdcf0`,.3,.42],key:[2.6,`#c4e8ff`],fill:[.75,`#5a9ad8`],ambient:[.55,`#2a5a8c`],sun:[0,`#ffd0b0`],from:J}),ss=q({sky:[[0,`#7a90e0`],[.15,`#4a5cc0`],[.42,`#2c2f8c`],[1,`#0e0f3e`]],stars:.9,aurora:[`#7ad8ff`,`#a45cff`,1.05],cloud:[`#3a3c98`,.5],hills:[`#3c4aa0`,`#1c2262`,`#c0c8ff`],ice:[`#0a1040`,`#c2ccf4`,.58],glass:[`#c0e2fa`,`#7ab8ff`,.3,.42],key:[2.8,`#d4dcff`],fill:[.85,`#7a8ae8`],ambient:[.6,`#444c9c`],sun:[0,`#ffd0b0`],from:J}),cs=q({sky:[[0,`#ffb8b0`],[.14,`#e08cb8`],[.4,`#7a5cb8`],[1,`#262a74`]],stars:.5,aurora:[`#ffa0d8`,`#8a7cff`,.45],cloud:[`#c878b4`,.75],hills:[`#9a6cb0`,`#4a3a80`,`#ffd8dc`],ice:[`#221c50`,`#ecd0ec`,.62],glass:[`#e2dcf8`,`#d0a0ff`,.26,.3],key:[3,`#ffd0cc`],fill:[1,`#a88ae0`],ambient:[.65,`#8a6cac`],sun:[.3,`#ffd0b0`],from:J}),ls=q({sky:[[0,`#ffe09a`],[.13,`#ffa878`],[.36,`#d8709a`],[1,`#46408e`]],stars:.2,aurora:[`#ffc0a0`,`#ff8ac0`,.2],cloud:[`#ff9a88`,.9],hills:[`#c87a90`,`#5e3c74`,`#ffe6c0`],ice:[`#3a2450`,`#ffdcd0`,.66],glass:[`#ffeadc`,`#ffb890`,.24,.16],key:[3.4,`#ffd8a8`],fill:[1.1,`#c090d0`],ambient:[.7,`#b07c98`],sun:[.62,`#ffe0a0`],from:J}),us=q({sky:[[0,`#ff9a6a`],[.08,`#b04a6e`],[.3,`#3a2a68`],[1,`#0c0e30`]],stars:.25,aurora:[`#ff8a9a`,`#7a5cff`,.18],cloud:[`#4a2a62`,1],hills:[`#5a3060`,`#241a44`,`#f0a090`],ice:[`#140e30`,`#b89cc8`,.5],glass:[`#cfe4ff`,`#7ab0ff`,.42,.2],key:[2.9,`#d8e0ff`],fill:[.95,`#ffbca8`],ambient:[.55,`#5a4a8c`],sun:[.25,`#ffb080`],from:J}),Y=q({sky:[[0,`#fff4c4`],[.14,`#ffd88a`],[.36,`#8fd8e0`],[.62,`#4a9ee0`],[1,`#1e4aa4`]],stars:0,aurora:[`#ffe0b0`,`#a0d8ff`,0],cloud:[`#fff0d8`,1],hills:[`#8fb0cc`,`#4a6c9c`,`#fff6dc`],ice:[`#2a5c88`,`#fff0dc`,.75],glass:[`#e4f6ff`,`#a4d4f8`,.34,.3],key:[4.6,`#ffe2a8`],fill:[1.5,`#a8d0ff`],ambient:[.85,`#9cc0dc`],sun:[1,`#fff2c0`],from:J}),ds=[[0,os],[.12,os],[.36,ss],[.67,cs],[.94,ls],[1,ls]];function ec(e,t){let n=ea(ds,e);if(t<=0)return n;let r=oo(t),i=co(t);return i>=1?Y:na(na(n,us,r),Y,k(0,1,i))}var tc=[`coat`,`face`,`violin`,`bow`,`upper_left`,`upper_right`,`fore_left`,`fore_right`],nc=[.112,.8,0],rc=.215,ic=.235,ac=[.008,.94,.006];function oc(e){return e.calm?.4:Math.cos((e.elapsedMs+e.settleMs)/ae*Math.PI)*.86*(1-D(e))}var sc=G([.66,.1,.75]),cc=G([.42,1,-.3]),lc=[.075,.872,.05],uc=(()=>{let e=G(ti(sc,cc));return e[0]>0?U(e,-1):e})(),dc=G(j([0,.62,0],uc,-1)),el={rest:[.235,.47,.11],along:G([.1,1,.3]),face:G([.75,0,.7]),left:[.225,.6,.15],leftPole:[.3,-.2,-1],right:[-.15,1.115,.13],rightPole:[-1,.1,-.2],stick:G([-.35,1,.25]),hair:[0,-.2,-1],head:[.62,.3,0]},tl=(e,t,n)=>n<=0?e:n>=1?t:{rest:P(e.rest,t.rest,n),along:G(P(e.along,t.along,n)),face:G(P(e.face,t.face,n)),left:P(e.left,t.left,n),leftPole:P(e.leftPole,t.leftPole,n),right:P(e.right,t.right,n),rightPole:P(e.rightPole,t.rightPole,n),stick:G(P(e.stick,t.stick,n)),hair:G(P(e.hair,t.hair,n)),head:[V(e.head[0],t.head[0],n),V(e.head[1],t.head[1],n),V(e.head[2],t.head[2],n)]},nl={at:e,way:L(0,n),scale:t},rl=7.3,il=e=>.02+.055*Math.sin(e.seconds/rl*2*Math.PI)*(1-.7*D(e)),al=(e,t)=>e*Math.max(0,t-.1)**1.4,X=R(nl,j(lc,sc,.13)),ol=e=>e.finaleMs>0?1-k(0,600,e.finaleMs)+.8*es(e.finaleMs):(1-.75*D(e))*(.82+.18*(1-d(Math.abs(oc(e))))),sl=390/844,cl=820/1180,ll=1180/820,ul=844/390,dl=Math.PI/180,eu=[.5,420],tu=10,nu=1e3,Z=(e,t,n)=>({target:[e[0],e[1]+Math.sin(t*dl)*tu,e[2]-Math.cos(t*dl)*tu],azimuth:0,elevation:-t,fov:n,distance:tu}),ru=[[sl,Z([0,2.2,8.5],3.5,50)],[cl,Z([0,2.2,8.5],4.5,48.5)],[ll,Z([-1.75,2.1,8.5],2.3,39.5)],[ul,Z([-.95,2.1,8.5],2.3,39.5)]],iu=[[sl,Z([0,2.2,10.8],3.6,54)],[cl,Z([0,2.2,8.5],4.5,48.5)],[ll,Z([-1.75,2.1,9.6],5.6,41)],[ul,Z([-.95,2.1,9.6],5.6,41)]],au=ai.map(([e],t)=>[e,[[1,0],[.95,0],[.88,-.1],[.84,-.12]][t]]),ou=[[sl,[0,0,1.04]],[cl,[0,0,1.12]],[ll,[3.6,-.3,1]],[ul,[1.6,-.2,1]]],su=2800,cu=({phase:e,elapsedMs:t,calm:n})=>e===`ready`?1:n?0:1-k(0,su,t),lu=.93,uu=8500,du=e=>e>=450&&e<5700;function ed(e,t,n,r=0){let[a,o,s]=oe(ou,t),[c,u,d]=e.target,f={...e,target:[c+o*r,u,d],azimuth:e.azimuth+a*r,fov:e.fov*V(1,s,r)};if(n<450)return f;if(du(n))return tn(ct(n),t,au);let p=i(iu,t*nu,nu);return{...p,fov:p.fov*V(lu,1,k(l-1500,uu,n))}}var td={violin:0,heart:1,front:2,line:3,blow:4},nd=5,Q=(e,t,n=1)=>{e.value.set(t[0]*n,t[1]*n,t[2]*n)},rd=`${lr}const float SONG = 1.0, HEART = 2.0, EYE = 3.0, EDGE = 4.0, GEM = 5.0, CLOTH = 6.0;
`,id=`
uniform float uDim;
vec3 dimmed(vec3 c) { float l = dot(c, vec3(0.2126, 0.7152, 0.0722)); return c * mix(1.0, 0.10 / (l + 0.16), uDim * smoothstep(0.0, 0.05, l)); }
`,ad=(e,t)=>`#define FIGURE
#define BURNS ${e}
#define MOONEDGE ${t}
`,od=ir({world:`angel`,lamps:nd,vertexTop:`varying vec3 vWorld;
`,light:`vWorld = at;`,fragmentTop:`varying vec3 vWorld; uniform vec3 uRim;
${sa}${id}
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
`}),sd=(e,t,n)=>od.material(e,t,n),cd=(e,t)=>od.shadow(e,t),ld=m.length,ud=e=>m.indexOf(e);function dd(e,t,n=[]){let r=new Map,i=[];return m.forEach((a,o)=>{let[s,c]=a.split(`_`),l=e.get(`${t}-${s}`);if(!n.includes(s)){if(!l)throw Error(`There is no model "${t}-${s}"`);r.set(a,c===`right`?ur(l):l),i.push([a,o])}}),cr(r,i)}var ef=`
uniform float uBend;
vec3 bent(vec3 p) { int b = int(aBone + 0.5); if (b != ${ud(`sword_left`)} && b != ${ud(`sword_right`)}) return p; float k = clamp((-p.y - 0.72) / 5.30, 0.0, 1.0); return p + vec3((b == ${ud(`sword_left`)} ? 1.0 : -1.0) * uBend * k * k, 0.0, 0.0); }
`,tf={name:`mech`,vertexTop:`${sr(ld)}${ef}`,normal:dr,shape:`transformed = bent(transformed); vLocal = transformed; transformed = hung(transformed, 1.0);`,fragmentTop:`${ad(`(vKind > 0.5 ? own * (isKind(EDGE) ? 1.0 + 1.6 * uNight : 0.8) : vec3(0.0))`,`0.8 * smoothstep(0.66, 0.94, 1.0 - saturate(dot(normalize(vNormal), normalize(vViewPosition))))`)}${rd}uniform vec4 uAwake; uniform float uBreak;`,color:`{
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
`,rf={name:`feather`,vertexTop:nf,normal:`objectNormal = featherLooks(objectNormal);`,shape:`vOn = vec2(position.y, aSize.w); transformed = featherAt(transformed);`,fragmentTop:`${ad(`vec3(0.0)`,`0.16 * smoothstep(0.55, 1.0, vOn.x)`)}varying vec2 vOn;`,color:`{
    vec3 root = vOn.y > 1.5 ? vec3(0.485, 0.565, 0.792) : vec3(0.275, 0.456, 0.871);
    diffuseColor.rgb *= mix(root, vec3(1.0), clamp(vOn.x * 2.2, 0.0, 1.0)); own += diffuseColor.rgb * (0.20 + uRim * 0.16) + rimmed() * 0.35;
  }`};function af(e,t){let n=new p,r=new Float32Array(12);n.setIndex(e.getIndex());for(let t of[`position`,`normal`,`color`])n.setAttribute(t,e.getAttribute(t));let i=(e,r)=>{let i=new le(new Float32Array(t*r),r).setUsage(S);return n.setAttribute(e,i),i},a=i(`aRoot`,3),o=i(`aWay`,3),s=i(`aFace`,3),c=i(`aSize`,4);return{geometry:n,uTrunk:{value:r},set(e,{at:t,way:[i,l,u],scale:d}){e.forEach((e,t)=>{a.setXYZ(t,...e.root),o.setXYZ(t,...e.way),s.setXYZ(t,...e.face),c.setXYZW(t,e.long,e.wide,e.bow,e.layer)});for(let e=0;e<3;e++)r.set([i[e]*d,l[e]*d,u[e]*d,t[e]],e*4);n.instanceCount=e.length,a.needsUpdate=o.needsUpdate=s.needsUpdate=c.needsUpdate=!0}}}var of=(e,t)=>{let n={...rf,uniforms:{uTrunk:t}};return{material:sd(e,n,{side:2}),shadow:cd(e,n)}},sf=0,cf=70,lf=34,uf=[1,.66,.24],df=[1,.82,.45],ep=[1,1,1],tp={at:[0,0,0],way:L(0),scale:1},np=190,rp=1150,ip=e=>e<=0?0:e>=1?1:1+1.7*(e-1)**3+.7*(e-1)**2;function ap({at:e,lean:t}){let n=G([O[0]-e[0],0,O[2]-e[2]]);return{at:e,way:u([n[0]*t,1,n[2]*t],[0,0,1]),scale:1}}var op=x.length*2,sp=e=>R(ap(e),[0,e.high*e.cutAt,0]),cp=({risesMs:e},t)=>t<e?0:1-d((t-e)/700),lp=`varying vec3 vAt, vLooks, vSide; varying vec4 vHow;
`,up=`
uniform vec3 uTint, uGlowColor, uAbove, uLow, uSunFrom, uSunLight, uGoldLight; uniform float uPower, uMilk, uTime, uFace, uNight;
varying vec3 vAt, vLooks, vSide; varying vec4 vHow;
CUT_TOP
${sa}${id}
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
`;function dp(e,t,{vertex:n,uniforms:r,cutTop:i=``,cut:a=``,cutGlow:o=`vec3(0.0)`}){let s=()=>({value:new B}),c={uTiles:e.uTiles,uTime:e.uTime,uDim:e.uDim,uNight:e.uNight,uTint:s(),uGlowColor:s(),uAbove:s(),uLow:s(),uSunFrom:s(),uSunLight:s(),uGoldLight:{value:new B(1,.62,.2)},uPower:{value:0},uMilk:{value:0},...r},l=up.replace(`CUT_TOP`,i).replace(`CUT
`,`${a}
`).replace(`CUT_GLOW`,o);return{meshes:[[1,-1,12],[0,1,13]].map(([e,r,i])=>{let a=new H(t,new I({vertexShader:n,fragmentShader:l,uniforms:{...c,uFace:{value:r}},side:e,transparent:!0,depthWrite:!1,blending:5,blendSrc:201,blendDst:205}));return a.frustumCulled=!1,a.renderOrder=i,a}),update(e){Q(c.uTint,e.tint),Q(c.uGlowColor,e.glow),Q(c.uAbove,e.sky2),Q(c.uLow,e.sky0),Q(c.uSunLight,e.key,e.keyStrength*.34),c.uSunFrom.value.set(...e.keyFrom),c.uPower.value=e.power,c.uMilk.value=e.milk}}}var em=`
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
${oi}${sa}${id}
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
`,im=420,am=16,om=-410,sm={name:`player`,vertexTop:`${sr(tc.length)}
uniform float uLean;
vec3 leaning(vec3 p) {
  if (int(aBone + 0.5) != 0) return p;
  float hem = pow(clamp((0.52 - p.y) / 0.45, 0.0, 1.0), 1.5), blown = hem * (0.026 * sin(uTime * 1.5 + p.y * 7.0 + p.z * 5.0) + 0.012 * sin(uTime * 3.3 + p.x * 11.0));
  return p + vec3(uLean * pow(max(0.0, p.y - 0.1), 1.4) + blown, 0.0, blown * 0.7);
}
`,normal:dr,shape:`transformed = leaning(transformed); vLocal = transformed; transformed = hung(transformed, 1.0);`,fragmentTop:`${rd}uniform float uSound;`,color:`{ if (isKind(SONG)) { own += diffuseColor.rgb * uSound; glow = 0.0; } own += rimmed() * (isKind(CLOTH) ? 0.55 : 0.40); }`},cm={coat:`player-coat`,face:`player-face`,violin:`player-violin`,bow:`player-bow`,upper_left:`player-upper`,upper_right:`player-upper`,fore_left:`player-fore`,fore_right:`player-fore`},lm=[1,.69,.26],um={name:`ring`,vertexTop:`uniform float uGems[${at}], uMarks; varying vec2 vLit;`,shape:`vLit = vec2(0.0); if (uv.y > 0.5) vLit = vec2(uGems[int(uv.y - 0.5)], 1.0); else if (uv.x > 0.5) vLit = vec2(clamp(uMarks - (uv.x - 1.0), 0.0, 1.0), 0.0);`,fragmentTop:`#define BEHIND
varying vec2 vLit; uniform vec3 uShine;`,color:`{ vec3 shine = mix(uShine, vec3(1.0), vLit.y > 0.5 ? 0.45 : 0.22); diffuseColor.rgb *= 1.0 - 0.9 * vLit.x; own += shine * vLit.x * (vLit.y > 0.5 ? 1.25 : 0.95) + rimmed() * 0.30; }`},dm=`const vec3 MORNING_SKY[5] = vec3[5](${[Y.sky0,Y.sky1,Y.sky2,Y.sky3,Y.sky4].map(nr).join(`, `)}); const vec3 MORNING_AT = ${nr([Y.skyA,Y.skyB,Y.skyC])};`,eh=`
varying vec3 vWay;
void main() {
  gl_Position = vec4(position.xy, 0.9999, 1.0);
  vWay = transpose(mat3(viewMatrix)) * vec3((position.x + projectionMatrix[2][0]) / projectionMatrix[0][0], (position.y + projectionMatrix[2][1]) / projectionMatrix[1][1], -1.0);
}
`,th=`
uniform vec3 uSky[5], uSkyAt, uAuroraLow, uAuroraHigh, uCloud, uFar, uNear, uLit, uSunColor; uniform float uStars, uAurora, uClouds, uSun, uTime, uSlash, uOpen, uDawn;
varying vec3 vWay;
${ia}${sa}${id}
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
`;function nh(e,t){let n=Math.max(0,Math.min(e.length-2,e.findLastIndex(([e])=>e<=t))),[r,i]=e[n],[a,o]=e[n+1];return V(i,o,d((t-r)/(a-r)))}var rh=[[0,1.25],[.11,1.15],[.35,2],[.66,2.45],[.8,6.2],[1,9.3]],ih=[[0,3.55],[.5,3.7],[.75,3.75],[1,3.2]],ah=1.95,oh=78*Math.PI/180,sh=60,ch=8;function lh(e){let t=Array.from({length:sh},(e,t)=>{let n=t/59,r=oh-2*Math.PI*ah*n,i=nh(ih,n);return[O[0]+Math.sin(r)*i,nh(rh,n),O[2]+Math.cos(r)*i]}),n=function(e,t){let n=t=>e[Math.max(0,Math.min(e.length-1,t))],r=(e,t,r)=>{let[i,a,o,s]=[n(e-1)[r],n(e)[r],n(e+1)[r],n(e+2)[r]];return .5*(2*a+(o-i)*t+(2*i-5*a+4*o-s)*t*t+(3*a-i-3*o+s)*t**3)};return[...e.slice(0,-1).flatMap((e,n)=>Array.from({length:t},(e,i)=>[r(n,i/t,0),r(n,i/t,1),r(n,i/t,2)])),e.at(-1)]}([e,j(e,[-.25,.55,-1.2],1),[1.05,2.15,-4.2],[2.75,1.75,-7.6],...t],ch),r=n.map(()=>0);for(let e=1;e<n.length;e++)r[e]=r[e-1]+F(M(n[e],n[e-1]));return n.map((e,t)=>{let i=r[t]/r.at(-1),a=G(M(n[Math.min(n.length-1,t+1)],n[Math.max(0,t-1)])),o=G([e[0]-O[0],0,e[2]-O[2]]),s=G(M([0,1,0],[a[0]*a[1],a[1]*a[1],a[2]*a[1]]));return{at:e,t:i,up:G(j(s,o,.55*Math.sin(21*i)))}})}var uh=.125,dh=e=>Math.min(1,Math.max(.1,e/.05)),eg=[[0,.26],[.05,.36],[.15,.86],[1,.86]],tg=7,ng=(e,t)=>G(ti(t,e),[0,0,1]),rg=`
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
${id}
void main() {
  // light runs along it, from the violin to the newest note
  float run = pow(0.5 + 0.5 * sin(vT * 34.0 - uTime * 2.2), 6.0), fresh = exp(-(uSung - vT) * 26.0);
  gl_FragColor = vec4(dimmed(mix(uGoldTone, uPale, clamp(0.35 + 0.5 * run + fresh, 0.0, 1.0)) * (0.92 + 0.35 * run + 0.5 * fresh)), 1.0);
  #include <colorspace_fragment>
}
`,ag=`
uniform vec3 uGoldTone; uniform float uSung, uTime, uDim; varying vec2 vOn; varying float vT;
void main() { float side = 1.0 - abs(vOn.x), fresh = exp(-(uSung - vT) * 26.0); gl_FragColor = vec4(uGoldTone * side * side * (0.11 + 0.25 * fresh) * (1.0 - 0.8 * uDim), 1.0); }
`,og=z(`#ffcf6a`),sg=z(`#ffe6b0`),cg=z(`#ffd98a`),lg=62e-5,ug=9,dg=z(`#f4fbff`),e_=z(`#9fd8ff`),t_=z(`#ffd27a`),n_=1600,r_=300,i_=200,a_=z(`#9fd8ff`),o_=z(`#ffd27a`),s_=z(`#fff0c8`),c_=560,l_=520,u_=750,d_=900,e1=1050,t1=[[r+250,[0,0,O[2]],2.6],[T+10,[0,0,O[2]+4],4.6]],n1={right:-.35,left:.75,both:.05},r1=(e,t)=>1-.62*k(.3,.95,e/t),i1=.22,a1=.68,$=([e,t],n,r)=>{let i=Math.cos(n)*r,a=Math.sin(n)*r;return[j(U(e,i),t,a),j(U(t,i),e,-a)]};function o1(e,{ms:t,eye:n,from:r}){let i=(t-T+20)/d_,a=[0,4.6,O[2]+5.4],o=k(0,.05,i)*(1-k(.3,1,i))*r1(5,F(M(a,r)));if(!(i<0||i>1))for(let t of[1,-1]){let[r,s]=$(n,t*.72,6.4*(1+.06*i));e.add({ink:`slash`,at:a,x:U(r,t),y:U(s,.055),color:o_,power:o,age:.02+.98*i})}}function s1(e,{ms:t,eye:n,from:r}){let i=(t-E+90)/u_/1.5,a=[O[0],6.2,O[2]-.8];if(i<0||i>1)return;let[o,s]=$(n,0,9*(.2+.8*(1-(1-i)**2.6)));e.add({ink:`ring`,at:a,x:o,y:s,color:o_,power:.75*(1-i)**1.4*r1(9,F(M(a,r))),age:i,seed:2});let[c,l]=$(n,0,6);e.add({ink:`halo`,at:a,x:c,y:l,color:o_,power:.42*(1-i)**1.6,age:i})}var c1=13,l1=[.55,.62,.75],u1=1.15,d1=.95,e0=[.35,.48,.72],t0=[1,.62,.2],n0=[.42,.7,1],r0={from:[.74,.985],beyond:1.05,most:.7},i0=75,a0=4,o0=[0,.05,.45],s0=1.35,c0=.16;function l0(e,t,{heart:n,heartPower:r,line:i,linePower:a,eye:o}){let s=(t,n,r,i)=>{e.uLampAt.value[t].set(...n,r),e.uLampColor.value[t].set(...i)};s(td.violin,[X[0],X[1]+.05,X[2]],.1*ol(t),[1,.58,.19]),s(td.heart,[n[0],n[1],n[2]+.5],1.1*r,[1,.66,.26]),s(td.front,[n[0],n[1]-.6,n[2]+2.6],2.2*r,[1,.7,.34]),s(td.line,[O[0],i+.3,O[2]+1.9],2.2*a,[1,.62,.21]);let c=nt.findLast(e=>e.ms<=t.finaleMs),l=c?(t.finaleMs-c.ms)/480:1;s(td.blow,[n[0]+o[2][0]*2.4,n[1]+1,n[2]+o[2][2]*2.4],c&&l<1?(1-l)**2*c.force*7:0,[.62,.84,1])}function u0(e,{daylight:t=ec}={}){let n=un(e),r={...rr(nd),uTiles:{value:oa()},uBreak:{value:0},uRim:{value:new B},uDim:{value:0},uNight:{value:0}},i=new ca,a=tr(i,{reach:c1,middle:[0,4,-8],bounce:l1}),l=function(e){let t=new o,n=()=>({value:new B}),r=()=>({value:0});t.setAttribute(`position`,new c(new Float32Array([-1,-1,0,3,-1,0,-1,3,0]),3));let i={uTiles:e.uTiles,uTime:e.uTime,uDim:e.uDim,uSky:{value:Array.from({length:5},()=>new B)},uSkyAt:n(),uAuroraLow:n(),uAuroraHigh:n(),uCloud:n(),uFar:n(),uNear:n(),uLit:n(),uSunColor:n(),uStars:r(),uAurora:r(),uClouds:r(),uSun:r(),uSlash:r(),uOpen:r(),uDawn:r()},a=new H(t,new I({vertexShader:eh,fragmentShader:th,uniforms:i,depthWrite:!1}));return a.frustumCulled=!1,a.renderOrder=10,{mesh:a,update(e,t){[t.sky0,t.sky1,t.sky2,t.sky3,t.sky4].forEach((e,t)=>i.uSky.value[t].set(...e)),i.uSkyAt.value.set(t.skyA,t.skyB,t.skyC),Q(i.uAuroraLow,t.auroraLow),Q(i.uAuroraHigh,t.auroraHigh),Q(i.uCloud,t.cloud),Q(i.uFar,t.far),Q(i.uNear,t.near),Q(i.uLit,t.lit),Q(i.uSunColor,t.sunColor),i.uStars.value=t.stars,i.uAurora.value=t.aurora,i.uClouds.value=t.clouds,i.uSun.value=t.sun,i.uSlash.value=e.finaleMs>0?so(e.finaleMs):0,i.uOpen.value=e.finaleMs>0?lo(e.finaleMs):0,i.uDawn.value=e.finaleMs>0?co(e.finaleMs):0}}}(r),b=function(e,t){let n=new C,r={uGems:{value:new Float32Array(at)},uMarks:{value:0},uShine:{value:new B}};return n.add(dn(K(e.get(`ring`)),sd(t,{...um,uniforms:r}))),n.position.set(...w),{group:n,jewel(e){let t=e/at*2*Math.PI;return{at:[w[0]+Math.sin(t)*ln,w[1]+Math.cos(t)*ln,w[2]+.35],lit:r.uGems.value[e]}},shine:e=>W(e.glow,lm,.45),update(e,t){for(let t=0;t<at;t++)r.uGems.value[t]=st(t,e);r.uMarks.value=e.finaleMs>0?1e4:ot(e.progress),Q(r.uShine,W(t.glow,lm,.45))}}}(n,r),te=function(e,t){let n=e.get(`crystal`),r=K(n),i=n.uv,a=i.length/2,o=Array.from({length:300},()=>[0,0,0,0]);for(let e=0;e<a;e++){let t=o[Math.round(i[e*2])];for(let r=0;r<3;r++)t[r]+=n.position[e*3+r];t[3]++}let s=o.map(([e,t,n,r])=>[e/r,t/r,n/r]),l=new Float32Array(a*3);for(let e=0;e<a;e++)l.set(s[Math.round(i[e*2])],e*3);r.setAttribute(`aMiddle`,new c(l,3));let u={uStands:{value:new B(...O)},uGone:{value:0},uFollow:{value:1},uKeep:{value:1},uFloat:{value:0}},d=dp(t,r,{vertex:tm,uniforms:u}),f=e=>{let t=Math.min(299,Math.max(0,Math.floor(e))),n=s.slice(t,t+24);return Math.max(...n.map(e=>e[1]))};return{meshes:d.meshes,update(e,t){let n=e.durationMs/300,r=dt(e.progress,e.finaleMs,e.durationMs);return u.uGone.value=r+1e-4,u.uFollow.value=ut(e.durationMs)/n,u.uKeep.value=1-oo(e.finaleMs),u.uFloat.value=e.finaleMs>0?uo(e.finaleMs):0,d.update(t),{line:e.finaleMs>0?-1:f(r)}}}}(n,r),ne=function(e,t){let n=K(e.get(`spike`)),r=new p;r.setIndex(n.getIndex());for(let e of[`position`,`normal`,`color`])r.setAttribute(e,n.getAttribute(e));let i=[`aRow0`,`aRow1`,`aRow2`,`aCut`,`aForm`].map(e=>{let t=new le(new Float32Array(op*4),4).setUsage(S);return r.setAttribute(e,t),t}),a=dp(t,r,{vertex:em,uniforms:{},cutTop:`varying vec2 vCut;`,cut:`if (vCut.x < 0.0) discard;`,cutGlow:`vec3(1.0, 0.80, 0.42) * vCut.y * (1.6 * exp(-vCut.x * 9.0) + (uFace < 0.0 ? 0.35 * exp(-vCut.x * 1.5) : 0.0))`});for(let e of a.meshes)e.visible=!1;return{meshes:a.meshes,update(e,t){let n=!1;x.forEach((t,r)=>[0,1].forEach(a=>{let{joint:{at:o,way:[s,c,l]},wide:u,high:d,shown:f,hot:p}=function(e,t,n){let{high:r,wide:i,risesMs:a,cutMs:o,fallsMs:s,cutAt:c,slant:l}=e,u=ip((n-a)/np),d=ap(e),f=n<o?0:Math.exp(-(n-o)/420),p=Math.max(0,n-s)/1e3;if(u<=0)return{joint:d,wide:i,high:0,shown:0,hot:0};let m=1-k(t?rp*.55:rp*.7,t?rp:rp*1.3,p*1e3),h={wide:i*(.6+.4*Math.min(1,u)),high:r*u,shown:m,hot:f};if(!t||p<=0)return{joint:t||p<=0?d:{...d,at:j(d.at,[0,1,0],-r*.35*k(.35,1.3,p))},...h};let g=G([e.at[0]-O[0],0,e.at[2]-O[2]]),_=Math.sign(l)*Math.min(p,.5)*2.4,v=[0,r*c,0],ee=L(g[2]*.9*p*p,0,-g[0]*.9*p*p-Math.sign(l)*.35*p),y=di(d.way,ee),b=j(j(j(R(d,v),g,1.6*p),[-_,0,0],1),[0,1,0],-6.5*p*p);return{joint:{at:j(b,ie(y,v),-1),way:y,scale:1},...h}}(t,a,e),m=r*2+a,h=e<t.cutMs;n||=f>0;for(let e=0;e<3;e++)i[e].setXYZW(m,s[e],c[e],l[e],o[e]);i[3].setXYZW(m,h&&!a?1e4:d*t.cutAt,h?0:t.slant,a?1:-1,p),i[4].setXYZW(m,u,d,h&&a?0:f,r*.37%1)}));for(let e of a.meshes)e.visible=n;if(n){for(let e of i)e.needsUpdate=!0;a.update({...t,milk:Math.max(.55,t.milk)})}}}}(n,r),ae=function(e,t){let n=new C,r=function(){let e=lh(X),t=e.length*5*2,n=new o,r=[],i={position:new Float32Array(t*3),aAhead:new Float32Array(t*3),aUp:new Float32Array(t*3),aOn:new Float32Array(t*4)};for(let t=0,n=0;t<5;t++)e.forEach(({at:a,up:o,t:s},c)=>{let l=G(M(e[Math.min(e.length-1,c+1)].at,e[Math.max(0,c-1)].at));for(let e of[-1,1])i.position.set(a,n*3),i.aAhead.set(l,n*3),i.aUp.set(o,n*3),i.aOn.set([s,t,e,dh(s)],n*4),n++;c>0&&r.push(n-4,n-3,n-2,n-3,n-1,n-2)});for(let[e,t]of Object.entries(i))n.setAttribute(e,new c(t,e===`aOn`?4:3));return n.setIndex(r),n}(),i={value:0},a={value:1},s={uSung:i,uKeep:a,uTime:t.uTime,uDim:t.uDim,uPixel:{value:lg},uGoldTone:{value:new B},uPale:{value:new B}};Q(s.uGoldTone,og),Q(s.uPale,sg);let l=new H(r,new I({vertexShader:rg,fragmentShader:ig,uniforms:{...s,uWide:{value:1}},side:2})),u=new H(r,new I({vertexShader:rg,fragmentShader:ag,uniforms:{...s,uWide:{value:ug}},side:2,transparent:!0,depthWrite:!1,blending:2}));l.frustumCulled=u.frustumCulled=!1,l.renderOrder=4,u.renderOrder=16;let f=function(e){return Array.from({length:30},(t,n)=>{let r=(n+.55)/30,i=Math.max(0,e.findLastIndex(e=>e.t<=r)),a=e[i],o=e[Math.min(e.length-1,i+1)],s=d((r-a.t)/Math.max(1e-6,o.t-a.t)),c=Math.floor(A(77,n)*tg)-3,l=G(P(a.up,o.up,s));return{at:j(P(a.at,o.at,s),l,c*uh/2*dh(r)),up:l,size:nh(eg,r),pair:n%3==1,t:r}})}(lh(X)),p=new g,m=[`note-one`,`note-two`].map((t,n)=>{let r=f.map((e,t)=>({...e,k:t})).filter(e=>e.pair===(n===1)),i=er(K(e.get(t)),p,r.length);return i.instanceMatrix.setUsage(S),i.renderOrder=4,{list:r,mesh:i}});n.add(l,u,...m.map(e=>e.mesh));let h=new v,_=new B,ee=new B,y=new B;function b(e,t,n,r,i,a){let o=G(M(n,a)),s=ng(r,G(ti(o,r))),c=G(ti(r,s)),l=s[2]*o[2]+s[0]*o[0]+s[1]*o[1]>0?-1:1;h.makeBasis(_.set(...c).multiplyScalar(i*l),ee.set(...r).multiplyScalar(i),y.set(...s).multiplyScalar(i*l)).setPosition(...n),e.setMatrixAt(t,h)}return{group:n,update(e,r){let{finaleMs:o}=e,s=1-oo(o)*(1-ns(o));if(i.value=o>0?1.05:sn(e.progress)*1.02,a.value=s,n.visible=s>.01,n.visible){p.color.setRGB(...cg).multiplyScalar(1-.7*t.uDim.value);for(let{list:t,mesh:n}of m)t.forEach(({at:t,up:i,size:a,k:o},c)=>{let l=tt(o,e),u=l*(1+.45*Math.sin(Math.min(1,l)*Math.PI))*s;b(n,c,j(t,i,.03*Math.sin(e.seconds*1.3+o)),i,Math.max(1e-4,a*u),r)}),n.instanceMatrix.needsUpdate=!0}}}}(n,r),oe=function(e,t){let n=new C,r=ar(ld),i={value:0},a={value:[0,0,0,0]},o={...tf,uniforms:{uBones:r.uniform,uBend:i,uAwake:a}},s=dn(dd(e,`mech`),sd(t,o),{casts:!0,receives:!0,shape:cd(t,o)}),c=K(e.get(`feather`)),l=af(c,en),{material:u,shadow:d}=of(t,l.uTrunk),p=dn(l.geometry,u,{casts:!0,receives:!0,shape:d});s.frustumCulled=p.frustumCulled=!1;let h=dd(e,`ghost`,[`string`,`link`,`inner`,`outer`,`middle`,`hip`]),g=Array.from({length:4},()=>function(e,t){let n=ar(ld),r=af(t,en),i=ei(),a={value:0},o=e=>e.replace(`varying vec3 vLocal, vTurn; varying float vKind;`,``).replace(`varying vec2 vOn;`,``),s=new H(e,new I({...nn,uniforms:{uBones:n.uniform,uBend:a,...i},fragmentShader:ii,vertexShader:si(o(`${sr(ld)}${ef}`),`hung(bent(position), 1.0); looks = hung(normal, 0.0)`)})),c=new H(r.geometry,new I({...nn,side:2,uniforms:{uTrunk:r.uTrunk,...i},fragmentShader:ii,vertexShader:si(o(nf),`featherAt(position); looks = featherLooks(normal)`)}));for(let e of[s,c])e.frustumCulled=!1,e.renderOrder=14,e.visible=!1;return{meshes:[s,c],show(e){if(s.visible=c.visible=e!==void 0&&e.strength>.01,!e||!s.visible)return;let t=f(e.body);m.forEach((e,r)=>n.set(r,t[e])),r.set(_(e.body.pose.open,0).filter(e=>e.layer===sf),t.trunk),a.value=se(e.body.pose.apart),i.uHue.value.set(...e.hue),i.uStrength.value=e.strength,i.uDeep.value=1}}}(h,c));return n.add(s,p,...g.flatMap(e=>e.meshes)),{group:n,ghosts:g.flatMap(e=>e.meshes),update(e,n,o,s,{heart:c,song:u,blade:d}){let p=f(e);return m.forEach((e,t)=>r.set(t,p[e])),l.set(_(e.pose.open,n),p.trunk),i.value=se(e.pose.apart),a.value=[e.pose.eyes,c,u,d],Q(t.uRim,s),g.forEach((e,t)=>e.show(o[t])),p}}}(n,r),E=function(e,t){let n=ar(tc.length),r={value:0},i={value:0},a={...sm,uniforms:{uBones:n.uniform,uLean:r,uSound:i}},o=dn(cr(e,tc.map((e,t)=>[cm[e],t])),sd(t,a),{casts:!0,receives:!0,shape:cd(t,a)});return o.frustumCulled=!1,{mesh:o,update(e){let t=function(e){let t=il(e),n=.17+.07*Math.sin(e.seconds*.6),r=tl(function(e,t,n){let r=j(j(lc,sc,.128),cc,.04+.045*t);return{rest:lc,along:sc,face:cc,left:j(j(lc,sc,.295),cc,-.012),leftPole:[.35,-1,.1],right:j(r,dc,-(.215-.15*e)),rightPole:[-.8,-.6,-.15],stick:dc,hair:cc,head:[n,.3,-.14]}}(oc(e),D(e)*(e.finaleMs>0?0:1)+k(0,300,e.finaleMs),n),el,es(e.finaleMs)),i=e=>j(e,[1,0,0],al(t,e[1])),a=(e,t,n=1)=>({at:R(nl,i(e)),way:di(t,nl.way),scale:nl.scale*n}),o=(e,t,n)=>{let r=[nc[0]*e,nc[1],nc[2]],{middle:i,end:o}=ri(r,t,rc,ic,n);return[a(r,u(M(r,i),[e,0,.4])),a(i,u(M(i,o),[e,0,.4]))]},[s,c]=o(1,r.left,r.leftPole),[l,d]=o(-1,r.right,r.rightPole),[f,p,m]=r.head;return{coat:nl,face:a(ac,L(-f,p,m)),violin:a(r.rest,u(r.along,r.face)),bow:a(r.right,u(r.stick,r.hair)),upper_left:s,fore_left:c,upper_right:l,fore_right:d}}(e);tc.forEach((e,r)=>n.set(r,t[e])),r.value=il(e),i.value=ol(e)}}}(n,r),ce=function(e,t){let n=new C,r=aa(24,`halo`),i=aa(cf,`spark`),a=ra(40),o=af(K(e.get(`feather`)),lf),{material:s}=of(t,o.uTrunk),c=dn(o.geometry,s);c.frustumCulled=!1,n.add(r.mesh,i.mesh,a.mesh,c);function l({seconds:e,finaleMs:t},n,r){i.begin();for(let a=0;a<cf;a++){let o=e=>A(31+e,a),s=(o(1)+e*(.006+.01*o(2)))%1,c=o(3)*2*Math.PI+e*.02,l=1.5+6*o(4),u=.55+.45*Math.sin(e*(.7+o(5))+a*2.1);i.add(O[0]+Math.sin(c)*l,.2+11*s,O[2]+2+Math.cos(c)*l*.9,.02+.03*o(6),W(n.glow,t>0?df:ep,.5),.75*u*k(0,.1,s)*k(0,.1,1-s)*r)}i.end()}return{group:n,update(e,t,n){r.begin(),r.add(...n.heart,2.2,uf,.32*n.heartPower*n.quiet),r.add(...n.heart,.75,df,.55*n.heartPower*n.quiet),r.add(...n.violin,.6,uf,.42*n.violinPower),n.linePower>0&&r.add(O[0],n.line,O[2],3,df,.24*n.linePower);for(let{at:e,lit:t}of n.jewels)t>0&&r.add(...e,.62,n.jewel,.55*t*n.quiet);r.end(),l(e,t,n.quiet),a.begin();for(let{from:e,to:t,power:r}of de(n.open))for(let i of[1,-1]){let o=R(n.chest,[e[0]*i,e[1],e[2]]),s=R(n.chest,[t[0]*i,t[1],t[2]]);a.add(o,.012,s,.007,df,.85*r)}a.end();let i=function(e){let t=(e.finaleMs-ts)/1e3;return t<=0?[]:Array.from({length:lf},(e,n)=>{let r=e=>A(61+e,n),i=r(1)*1.2,a=Math.max(0,t-i),o=9+7*r(2),s=a%o/o,c=a<o,l=c?1-Math.exp(-a*1.8):1,u=r(3)*2*Math.PI,d=1.2+4.6*r(4)*l,f=.55*Math.sin(a*(.7+.5*r(5))+n),p=[O[0]+Math.sin(u)*d*1.05+f,.05+(6+5*r(6))*(1-s),O[2]+1.5+Math.cos(u)*d*.8+.3*f],m=L(.5*Math.sin(a*.9+n)+1.1,a*.35*(r(7)-.5)*3+n,.9*Math.cos(a*.8+n)),h=(.55+.5*r(8))*k(0,.25,a)*k(0,.05,1-s)*k(0,.02,c?1:s);return{root:p,way:m[1],face:m[2],long:Math.max(.001,h),wide:Math.max(.001,h*.15),bow:.22,layer:0}})}(e);c.visible=i.length>0,o.set(i,tp)}}}(n,r),N=function(e){let t=new C,n=it(60),r=aa(110,`puff`),i=function(e){let t=er(function(){let e=new re(.5),t=e.getAttribute(`position`).count,n=new Uint8Array(t*4);for(let e=0;e<t;e++){let t=70+Math.round(185*A(19,Math.floor(e/3)));n.set([t,t,t,i_],e*4)}return e.setAttribute(`color`,new c(n,4,!0)),e.deleteAttribute(`uv`),e}(),sd(e,{name:`splinter`,color:`diffuseColor.rgb = mix(vec3(0.06, 0.20, 0.52), vec3(0.55, 0.80, 1.0), vColor.g * vColor.g); gloss = 0.66; glow = 0.0; own += diffuseColor.rgb * 0.16 + rimmed() * 1.2;`}),r_);t.instanceMatrix.setUsage(S);let n=new v,r=new B,i=new B,a=new B,o=0;function s(e,s,c,l){o>=r_||c<.004||(n.makeBasis(r.set(...s[0]).multiplyScalar(l),i.set(...s[1]).multiplyScalar(c),a.set(...s[2]).multiplyScalar(l)).setPosition(...e),t.setMatrixAt(o++,n))}return{mesh:t,fly:function(e,t,n,r,i,a,o,c){if(a<0||a>1600)return;let l=a/1e3;for(let u=0;u<n;u++){let n=e=>A(o,u*7+e),d=G(j([n(0)*2-1,n(1)*2-1,n(2)*2-1],t,.8)),f=j(j(e,d,r*(.35+n(3))*(1-Math.exp(-2.6*l))),[0,1,0],r*.6*n(4)*l-7*l*l),p=i*(.4+n(5))*(1-k(.65,1,a/n_)),m=k(3.5,8,F(M(f,c)));f[1]>-.1&&s(f,L(n(6)*6+l*7*(n(0)-.5),n(2)*6+l*5*(n(1)-.5),n(4)*6),p*m,p*m*(.22+.16*n(1)))}},begin(){o=0},end(){t.count=o,t.visible=o>0,t.instanceMatrix.needsUpdate=o>0}}}(e),a=function(){let e=ra(420);return{mesh:e.mesh,fly:function(t,n,r,i,a,o){for(let s=0;s<r;s++){let r=e=>A(o,s*6+e),c=G(j([r(0)*2-1,r(1)*2-1,r(2)*2-1],n,.45)),l=a/(.45+.55*r(3));if(l>=1||a<.015)continue;let u=e=>j(j(t,c,i*(.15+.85*r(4))*(1-(1-e)**2.6)),[0,-1,0],i*.4*e*e),d=i*(.0025+.004*r(5)),f=W(dg,r(5)>.5?e_:t_,k(0,.5,l)),p=u(l-Math.min(l,.16)*.25);e.add(u(Math.max(0,l-.16)),d*.15,p,d,f,(1-l)**.7),e.add(p,d,u(l),d*.2,f,(1-l)**.7)}},begin:e.begin,end:e.end}}();t.add(n.mesh,a.mesh,r.mesh,i.mesh);function o(e,{ms:t,eye:r,from:o,rush:s}){let c=t-e.ms,l=e.ms%97,u=c/c_,d=e.ms===T;c<0||c>1600||e.spikes.forEach((t,f)=>{let p=sp(x[t]),m=F(M(p,o)),h=G([p[0]-O[0],.3,p[2]-O[2]]),g=Math.min(2.3*e.force,i1*m)*(1-.32*s);if(i.fly(p,h,d?40:26,4.6*e.force**.5,.36,c,l+f*13,o),u>=1)return;let _=(1-a1*s)*(1-u)**1.8/(1+.35*(e.spikes.length-1)),[v,ee]=$(r,.6*t,g*(.7+.8*(1-(1-u)**3))),[y,b]=$(r,0,g*1.4);n.add({ink:`star`,at:p,x:v,y:ee,color:s_,power:_*.9,age:u,seed:(l+t)%17,pull:.08}),n.add({ink:`halo`,at:p,x:y,y:b,color:a_,power:_*.3,age:u,pull:.1});let[te,S]=$(r,n1[e.hand]+(f%2?.5:0),d?11:4.2*e.force),ne=(1-.6*a1*s)*(1-k(.35,1,c/l_))*r1(d?11:4.2,m);c<l_&&n.add({ink:`slash`,at:p,x:te,y:U(S,d?.05:.07),color:d?o_:a_,power:ne,age:c/l_,pull:.12}),a.fly(p,r[2],Math.round(26*(1-.75*s)),g*2.6,u,l+t*5)})}function s([e,t,a],{ms:o,snow:s,from:c}){let l=o-e,u=l/e1;if(i.fly(j(t,[0,1,0],.2),[0,1.3,0],Math.round(a*7),a*1.5,.075*a,l,Math.round(e),c),u<0||u>1)return;let d=a*(.3+1.1*(1-(1-u)**3)),f=j(t,[0,1,0],.06);n.add({ink:`ring`,at:f,x:[d,0,0],y:[0,0,-d],color:s_,power:.8*(1-u)**2,age:u,seed:4});for(let n=0;n<26;n++){let i=n*.93+e,o=A(Math.round(e),n),c=d*(.6+.45*o);r.add(t[0]+Math.sin(i)*c,.15+(.5+o)*u*a*.22,t[2]+Math.cos(i)*c,a*(.1+.18*u)*(.7+.6*o),s,.32*(1-u)**1.3)}}function l({ms:e,snow:t,from:n}){x.forEach((a,o)=>{let s=cp(a,e),c=1-s;if(i.fly(j(a.at,[0,1,0],.1),[0,1.6,0],5,2.4,.2,e-a.risesMs,300+o,n),!(s<=0))for(let e=0;e<4;e++){let n=e*1.7+o,i=a.wide*(.5+1.4*c);r.add(a.at[0]+Math.sin(n)*i,.1+.9*c,a.at[2]+Math.cos(n)*i,.35+.75*c,t,.3*s)}})}return{group:t,hidden:[r.mesh],update(e){if(n.begin(),a.begin(),r.begin(),i.begin(),e.ms>0){for(let t of nt)o(t,e);for(let t of t1)s(t,e);l(e),o1(n,e),s1(n,e)}n.end(),a.end(),r.end(),i.end()}}}(r),ct=or(),z={left:ui(r0),right:ui(r0)},V=[...ct.meshes,...N.hidden,...oe.ghosts],an=function(e,t){let n=rt(()=>[l,...t()]),r=new o,i=(e=0)=>({value:e}),a=()=>({value:new B});r.setAttribute(`position`,new c(new Float32Array([-420,0,am,im,0,am,im,0,om,-420,0,om]),3)),r.setIndex([0,1,2,0,2,3]);let s={...n.uniforms,uTiles:e.uTiles,uDim:e.uDim,uCracks:{value:li()},uDeep:a(),uTone:a(),uSnowLit:a(),uDial:a(),uMist:a(),uSongAt:{value:new B(...O)},uSnow:i(),uNotes:i(),uDialPower:i(),uLamps:{value:e.uLampAt.value.slice(0,2)},uLampColors:{value:e.uLampColor.value.slice(0,2)}},l=new H(r,new I({vertexShader:nm,fragmentShader:rm,uniforms:s}));return l.frustumCulled=!1,l.renderOrder=5,l.onBeforeRender=(e,t,r)=>n.draw(e,t,r),r.addEventListener(`dispose`,n.dispose),{mesh:l,update(e,t){let{ambient:n,key:r}=t,i=e=>n[e]*t.ambientStrength*.55+r[e]*t.keyStrength*.13;Q(s.uDeep,t.deep),Q(s.uTone,t.mirror),Q(s.uSnowLit,[.8*i(0),.89*i(1),i(2)]),Q(s.uDial,t.glow),Q(s.uMist,t.sky0,.55);let a=rn(e.progress);s.uSnow.value=t.snow,s.uNotes.value=e.finaleMs>0?30:Math.max(0,a-1)+(a>0?tt(a-1,e):0),s.uDialPower.value=.85}}}(r,()=>V);return i.add(l.mesh,b.group,...te.meshes,...ne.meshes,ae.group,oe.group,E.mesh,ce.group,N.group,an.mesh,z.left.mesh,z.right.mesh,...ct.meshes),{scene:i,views:ru,sun:a.key,sway:0,clip:eu,look(e,t,n){let r=ro(e.finaleMs,e.calm),i=ed(t,n,r,cu(e));return e.calm?i:function(e,t,n){if(!du(t))return e;let[r,i]=ni({hits:nt},t);return{...e,azimuth:e.azimuth+s0*r+c0*Math.sin(n*.9),elevation:e.elevation+s0*i+c0*Math.sin(n*1.02+2),roll:(e.roll??0)+r*.9}}(i,r,e.ambientMs/1e3)},update(e,{shape:n,camera:i}){let o=as({...e,started:e.phase!==`ready`}),{finaleMs:c,progress:u,seconds:d,calm:f}=o,p=t(u,c),m=ao(o),g=ue(m),_=Math.max(0,c);i.updateMatrixWorld();let v=ci(i),x=[i.position.x,i.position.y,i.position.z],S=f?0:et(s,_,160);a.update({...p,keyStrength:p.keyStrength*u1,rimStrength:p.rimStrength*d1}),r.uTime.value=o.seconds,r.uGold.value=.6,Q(r.uSkyTop,p.sky3),Q(r.uSkyLow,p.sky0),r.uDim.value=o.calm?0:is(o.finaleMs),r.uNight.value=o.calm?0:rs(o.finaleMs);let{line:re}=te.update(o,p),ie=y(o),C=_>0?0:1,w=k(.36,.44,u),T=_>0?1:.28+.42*w+.6*ie;r.uBreak.value=re;let D=C*k(0,.01,u)*(1-.6*k(.7,.95,u)),se=W(p.glow,p.key,.5);l.update(o,p),an.update(o,p),b.update(o,p),ae.update(o,x),E.update(o),E.mesh.visible=!du(_),ne.update(_,p);let le=oe.update(m,d,function(e,t){return e.calm||e.finaleMs<=0?[]:Array.from({length:a0},(e,t)=>t+1).flatMap(n=>{let r=e.finaleMs-n*i0,i=et(on,r,90)*(1-(n-.5)/a0);if(i<=0)return[];let a=ao({...e,finaleMs:Math.max(1,r)});return[{body:a,hue:n0,strength:i*k(.5,2,F(M(a.at,t.at)))*.9}]})}(o,m),se,{heart:T,song:.85+.35*ie,blade:_>0?1:k(.5,.56,u)*.9});l0(r,o,{heart:g,heartPower:T,line:re,linePower:D,eye:v});let O=1-.85*r.uDim.value;ce.update(o,p,{heart:g,heartPower:T,violin:X,violinPower:ol(o),line:re,linePower:D,jewels:Array.from({length:at},(e,t)=>b.jewel(t)),jewel:b.shine(p),open:m.pose.open[2],chest:le.trunk,quiet:O}),N.update({ms:_,eye:v,from:x,snow:W(p.mirror,e0,.5),rush:S});for(let e of[`left`,`right`])z[e].update(t=>ee(ao({...o,finaleMs:Math.max(1,_-t)}),e),t=>f||_-t<=0?0:et(lt[e],_-t,40)*h(_-t),t0,S);ct.update(o0,p.glow,_<6600?S*.5:0,0,d,n)}}}export{u0 as createAngel};