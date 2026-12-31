import{Bn as F,Ca as ot,Da as I,Ea as L,Ei as i,Fi as a,Gi as o,Hi as s,Ki as c,Pi as l,Rn as u,Ta as d,Ti as f,Vi as p,_ as m,_i as h,a as g,ai as _,ba as v,bi as y,c as b,d as x,f as S,g as C,h as w,i as T,ka as E,l as D,m as ee,n as te,o as ne,oi as O,p as k,pi as re,r as ie,s as A,si,t as oe,u as se,v as ce,va as j,wa as le,xi as ue,y as de,ya as et,zn as M}from"./index-DnnXmLpc.js";import{a as tt,i as N,n as P,r as nt}from"./models-Cysphycl.js";import{i as rt,r as it,t as e}from"./shine-LaWp3AS0.js";import{n as at,r as t,t as st}from"./daylight-CXhPfYRy.js";import{r as n,t as ct}from"./glow-DqO_cHqD.js";import{n as lt,t as r}from"./tiles-Cpt_knr_.js";var ut=12e3,dt=(e,t)=>t&&e>0?ut:e,en=e=>1-le(150,2300,e);function tn(e){let t=Math.min(1,Math.max(0,(e-900)/10600));return I(0,.22,t)*(1-(1-t)**2.4)}var nn=e=>I(1300,3600,e),rn=e=>I(1600,5200,e),an=e=>I(2300,5300,e),on=e=>I(1700,3100,e)*I(7200,4600,e),R=e=>I(3800,8200,e),sn=e=>I(500,7500,e),cn=e=>({...e,finaleMs:dt(e.finaleMs,e.calm),seconds:e.calm?0:e.ambientMs/1e3}),ln=t([.02,.3,-1]);function z(e){let[t,n,r,i]=e.sky.map(e=>M(e[1])),[a,o,s,c,l]=e.star.map(e=>M(e[1])),[u,d,f]=e.face,[p,m,h,g,_]=e.crown;return{sky0:t,sky1:n,sky2:r,sky3:i,skyA:e.sky[1][0],skyB:e.sky[2][0],nebula:M(e.nebula),mist:e.mist,river:M(e.river),star0:a,star1:o,star2:s,star3:c,star4:l,starA:e.star[1][0],starB:e.star[2][0],starC:e.star[3][0],face:u,rough:d,cells:f,crownIn:M(p),crownOut:M(m),long:h,rays:g,flames:_,cloud:M(e.cloud),deep:M(e.deep),haze:M(e.haze),spire:M(e.spire),key:M(e.key[1]),keyStrength:e.key[0],keyFrom:ln,ambient:M(e.ambient[1]),ambientStrength:e.ambient[0],rim:M(e.fill[1]),rimStrength:e.fill[0]}}var un=z({sky:[[0,`#5a7fd6`],[.12,`#2c4a9e`],[.42,`#111f5c`],[1,`#050a2a`]],nebula:`#1a4f9a`,mist:.55,river:`#8fb4ff`,star:[[0,`#4f9dff`],[.35,`#9fd2ff`],[.65,`#e4f5ff`],[.85,`#f4fbff`],[1,`#ffffff`]],face:[.74,.8,3.2],crown:[`#cfe8ff`,`#2f6cff`,.1,.8,0],key:[2.6,`#cfe4ff`],ambient:[.5,`#4a6cd0`],fill:[.85,`#a9c2ff`],cloud:`#c3d4ff`,deep:`#26387e`,haze:`#6f95e6`,spire:`#33488f`}),dn=z({sky:[[0,`#b9c2f2`],[.11,`#7a86d8`],[.4,`#2c348a`],[1,`#090f3c`]],nebula:`#4a4fae`,mist:.55,river:`#c4d2ff`,star:[[0,`#b8d4ff`],[.35,`#dcebff`],[.65,`#f8fbff`],[.85,`#fffef8`],[1,`#ffffff`]],face:[.71,.86,3.6],crown:[`#f0f4ff`,`#8fa0ff`,.125,.78,0],key:[2.9,`#ecf0ff`],ambient:[.52,`#6470d8`],fill:[.85,`#b8c0ff`],cloud:`#dfe0fb`,deep:`#3e4090`,haze:`#aab2ee`,spire:`#525aa6`}),er=z({sky:[[0,`#ffd3b0`],[.1,`#d08bb8`],[.36,`#443a96`],[1,`#0d1246`]],nebula:`#7a3a9a`,mist:.5,river:`#ffe0c8`,star:[[0,`#ffb545`],[.35,`#ffd77a`],[.65,`#fff1bc`],[.85,`#fff9e4`],[1,`#ffffff`]],face:[.68,.95,4],crown:[`#fff0c0`,`#ff9a5a`,.15,.7,0],key:[3.2,`#ffeac4`],ambient:[.55,`#7a72d8`],fill:[.85,`#c9b8ff`],cloud:`#ffe3da`,deep:`#5a4490`,haze:`#f0b0b4`,spire:`#7c5a9c`}),tr=z({sky:[[0,`#ffc47a`],[.1,`#ec8a72`],[.35,`#5c3486`],[1,`#141142`]],nebula:`#943c78`,mist:.52,river:`#ffd8b4`,star:[[0,`#e87a1e`],[.33,`#ffb23a`],[.64,`#ffdc78`],[.85,`#fff0b8`],[1,`#fffbe6`]],face:[.59,1.1,4.2],crown:[`#ffe09a`,`#ff8038`,.16,.3,3],key:[3.2,`#ffd8a0`],ambient:[.53,`#846ac8`],fill:[.82,`#d2b0f0`],cloud:`#ffd9b8`,deep:`#643a7a`,haze:`#f4a882`,spire:`#824c80`}),nr=z({sky:[[0,`#ffb25a`],[.1,`#e8705a`],[.34,`#6a2a6e`],[1,`#170f3e`]],nebula:`#9a3a5a`,mist:.55,river:`#ffcfa6`,star:[[0,`#c23a16`],[.3,`#f0701e`],[.62,`#ffb03c`],[.84,`#ffd684`],[1,`#fff0b4`]],face:[.5,1.25,4.4],crown:[`#ffc873`,`#f0502a`,.17,0,7],key:[3.2,`#ffc27a`],ambient:[.5,`#8a62b8`],fill:[.8,`#d8a8e0`],cloud:`#ffcf9e`,deep:`#6e2f62`,haze:`#f59a62`,spire:`#84405e`}),rr=z({sky:[[0,`#f0644e`],[.09,`#a83058`],[.3,`#3c1a5c`],[1,`#0a0a30`]],nebula:`#6a2470`,mist:.6,river:`#d8c4ff`,star:[[0,`#4a0a26`],[.28,`#a81c26`],[.58,`#ee5424`],[.84,`#ffa04a`],[1,`#ffe0a0`]],face:[.37,1.35,4.6],crown:[`#ff9a5a`,`#c01e3e`,.16,0,13],key:[3,`#ff8a5c`],ambient:[.55,`#6a64c8`],fill:[.95,`#a9b8ff`],cloud:`#f0a08e`,deep:`#40225e`,haze:`#c84a52`,spire:`#5a2a56`}),ir=z({sky:[[0,`#7fd8e0`],[.12,`#3a78b8`],[.4,`#231e6a`],[1,`#080a30`]],nebula:`#5a2a8a`,mist:.6,river:`#e4dcff`,star:[[0,`#4a0a26`],[.28,`#a81c26`],[.58,`#ee5424`],[.84,`#ffa04a`],[1,`#ffe0a0`]],face:[.6,1.1,4.6],crown:[`#dff0ff`,`#4f8cff`,.12,0,0],key:[3,`#dff2ff`],ambient:[.62,`#6f7fe6`],fill:[.95,`#ffd8ec`],cloud:`#d8f0f6`,deep:`#3a3a90`,haze:`#6fc4dc`,spire:`#3f5a9e`}),ar=[[0,un],[.09,un],[.21,dn],[.36,er],[.53,tr],[.67,nr],[.94,rr],[1,rr]];function or(e,t){let n=at(ar,e);return t>0?st(n,ir,sn(t)):n}var sr=[[0,.4,.2,3],[.09,.42,.22,3],[.36,.7,.58,5],[.62,.84,.84,6],[.94,.86,.9,6],[1,.86,.9,6]];function cr({progress:e}){let t=Math.min(sr.length-2,Math.max(0,sr.findLastIndex(([t])=>t<=e))),n=sr[t],r=sr[t+1],i=ot((e-n[0])/(r[0]-n[0]));return{size:d(n[1],r[1],i),thick:d(n[2],r[2],i),depth:d(n[3],r[3],i)}}var B=3600,lr={from:.6,to:.875},ur={from:.4,to:.5},dr=({progress:e,finaleMs:t})=>t>0?R(t):I(.275,.345,e),ei=({progress:e,finaleMs:t})=>t>0?0:I(.42,.53,e),ti=({progress:e,finaleMs:t})=>t>0?0:1-I(.27,.34,e),ni=({progress:e})=>I(.55,.7,e),ri=({progress:e,finaleMs:t})=>t>0?1-rn(t):I(.845,.935,e),ii=`
varying vec2 vAt;
void main() { vAt = position.xy; gl_Position = vec4(position.xy, 0.9999, 1.0); }
`,ai=`
uniform float uTime, uShape, uHorizon;
uniform vec3 uRing;                    // its middle in halves of the height of the picture, and its inner radius
uniform vec3 uSky[4], uNebula, uRiver; uniform vec2 uSkyAt; uniform float uMist, uGiven, uTall;
uniform vec3 uStar[5], uStarAt, uFace; // mean heat, how uneven, how fine
uniform float uSize, uBeat, uWhite;    // radius as a part of the ring, the beat of the last seconds, how white it burns when it sinks
uniform vec3 uCrownIn, uCrownOut; uniform float uLong, uRays, uCrown;
uniform float uOpen, uNew;             // how far the burst has opened, and the new star
varying vec2 vAt;
${n}${r}
/** Bright by its coldest places, white by its hottest. */
vec3 heat(float t) {
  vec3 c = mix(uStar[0], uStar[1], clamp(t / uStarAt.x, 0.0, 1.0));
  c = mix(c, uStar[2], clamp((t - uStarAt.x) / (uStarAt.y - uStarAt.x), 0.0, 1.0)); c = mix(c, uStar[3], clamp((t - uStarAt.y) / (uStarAt.z - uStarAt.y), 0.0, 1.0));
  return mix(c, uStar[4], clamp((t - uStarAt.z) / (1.0 - uStarAt.z), 0.0, 1.0));
}
/** Four long and four short needles of light. */
float needles(vec2 p, float thin, float long_, float short_, float falls) {
  float all = 0.0;
  for (int k = 0; k < 4; k++) {
    float a = float(k) * 0.7853982, reach = k == 0 || k == 2 ? long_ : short_;
    vec2 d = vec2(cos(a), sin(a));
    all += exp(-abs(p.x * d.y - p.y * d.x) / thin) * pow(clamp(1.0 - abs(dot(p, d)) / reach, 0.0, 1.0), falls);
  }
  return all;
}

vec3 heaven(vec2 way) {
  float up = clamp((vAt.y - uHorizon) / (1.0 - uHorizon), 0.0, 1.0);
  vec3 c = up < uSkyAt.x ? mix(uSky[0], uSky[1], up / uSkyAt.x) : up < uSkyAt.y ? mix(uSky[1], uSky[2], (up - uSkyAt.x) / (uSkyAt.y - uSkyAt.x)) : mix(uSky[2], uSky[3], (up - uSkyAt.y) / (1.0 - uSkyAt.y));
  vec2 p = way * 2.3 + vec2(uTime * 0.010, 0.0);
  vec2 veil = vec2(tile(p * 0.75 + 5.0).b, tile(p.yx * 0.80 + 31.0).b);
  float drift = tile(p + veil * 1.5 + 3.0).b;
  c += uNebula * 0.9 * smoothstep(0.42, 0.72, drift) * uMist;
  float sx = vAt.x, sy = vAt.y, middle = uTall > 0.5 ? 0.50 * sin(sy * 2.1 + 0.3) - 0.10 : 0.42 * sin(sy * 1.7 - 0.5) + 0.04, half_ = uTall > 0.5 ? 0.46 + 0.10 * sin(sy * 5.0) : 0.27 + 0.06 * sin(sy * 5.0);
  float side = (sx - middle) / half_, bed = exp(-side * side);                                    // the river of stars, as in star/heaven.ts
  float band = bed * (0.25 + 1.05 * tile(p * 1.6 + veil + 17.0).b), lanes = smoothstep(0.48, 0.66, tile(p * 1.25 - veil * 1.4 + 9.0).b) * 0.75;
  return c + uRiver * band * (1.0 - lanes) * 0.42 * uGiven;
}

/** Boiling cells, bright threads, dark spots and a glowing rim. Two pictures take turns in being pushed along, so the surface flows and never tears. */
vec3 face(vec2 q) {
  float r = min(length(q), 1.0), z = sqrt(1.0 - r * r), rim = pow(1.0 - z, 2.6);
  vec2 u = q * (r > 0.001 ? asin(r) / r : 1.0), turn = vec2(uTime * 0.020, uTime * 0.007);
  vec2 warp = vec2(tile(u * 2.4 + 3.0 + turn).b, tile(u * 2.4 + vec2(11.0, 5.0) - turn).b) - 0.5, at = u * uFace.z + warp * 2.2 + turn;
  vec2 push = (vec2(tile(at * 0.45 + 2.0).b, tile(at * 0.45 + 7.3).b) - 0.5) * 2.6;
  float a = fract(uTime / 11.0), b = fract(uTime / 11.0 + 0.5), swap = abs(1.0 - 2.0 * a);
  vec2 one = at + push * (a - 0.5), two = at + push * (b - 0.5) + vec2(3.7, 1.9);
  float big = mix(tile(one).r, tile(two).r, swap), fine = mix(tile(one * 2.9 + 7.0).r, tile(two * 2.9 + 7.0).r, swap);
  float flow = pow(max(0.0, 1.0 - abs(2.0 * tile(u * 3.1 + warp * 3.6 + turn * 1.6).b - 1.0) * 1.35), 2.2), broad = tile(u * 1.5 + 21.0 + turn * 0.5).b;
  float hot = 0.46 * big + 0.34 * fine + 0.42 * flow;
  float t = clamp(uFace.x + uWhite + 0.06 * uBeat + (hot - 0.62) * uFace.y + (broad - 0.48) * uFace.y * 1.7 + rim * 0.42, 0.0, 1.0);
  return heat(t) * (1.0 + 0.25 * rim);
}
vec3 crown(vec2 p, float r) {
  float over = max(0.0, r - uSize);
  vec2 d = p / max(r, 0.0001);
  float ray = 0.40 + 1.0 * pow(tile(d * 5.0 + 9.0 + uTime * 0.05).b, 1.6) + 1.1 * pow(tile(d * 19.0 + 40.0 - uTime * 0.07).b, 3.0);
  float light = exp(-over / (uLong * ray)) * 0.62 + exp(-over / (uLong * 3.2)) * 0.30 + exp(-over / 0.035) * 0.55;
  light *= smoothstep(2.5, 1.4, r) * uCrown * (1.0 + 0.22 * uBeat);
  vec3 c = light * mix(uCrownIn, uCrownOut, smoothstep(0.0, uLong * 2.6, over));
  if (uRays > 0.01) c += needles(p, 0.012 + 0.010 * uSize, uRays * (1.0 + 0.04 * sin(uTime * 0.9)), uRays * 0.45, 2.2) * 0.9 * uCrownIn * uCrown;
  return c;
}

/** Shells of coloured light around a small new star. They open outwards, so everything in them is drawn in their own measure. */
vec3 burst(vec2 p, float r) {
  float open = max(uOpen, 0.02) * 1.22, rq = r / open;
  vec2 q = p / open, drift = vec2(uTime * 0.006, 0.0);
  float bend = tile(q * 1.3 + 4.0 + drift).b - 0.5, turn = tile(q * 1.6 + vec2(14.0, 2.0) - drift).b - 0.5, d = rq * (1.0 + 0.55 * bend);
  vec2 u = q + 0.9 * vec2(turn, bend), way = p / max(r, 0.0001);
  float threads = pow(tile(u * 2.6 + 20.0).g * 1.12, 1.5), cloud = tile(u * 2.0 + 8.0 - drift).b, streaks = pow(tile(way * 26.0 + 60.0).b, 2.0) * 1.0 + pow(tile(way * 60.0 + 90.0).b, 3.0) * 1.1, body = 0.22 * cloud + 1.05 * threads + 0.55 * streaks * cloud;
  vec3 c = vec3(0.0);
#define SHELL(at, wide, color, power) { float e = (d - at) / wide; c += exp(-e * e) * power * body * color; }
  SHELL(0.34, 0.20, vec3(0.078, 0.745, 1.0), 0.50) SHELL(0.62, 0.22, vec3(0.039, 0.584, 0.479), 0.62) SHELL(0.92, 0.22, vec3(1.0, 0.565, 0.102), 0.85)
  SHELL(1.22, 0.26, vec3(1.0, 0.144, 0.209), 0.85) SHELL(1.62, 0.34, vec3(0.434, 0.069, 0.745), 0.60) SHELL(2.05, 0.40, vec3(0.069, 0.069, 0.745), 0.42)
  float a = (d - 1.02) / 0.035, b = (d - 1.46) / 0.03;
  c += (exp(-a * a) * (0.25 + 0.9 * cloud) + exp(-b * b) * (0.1 + 0.6 * cloud)) * 0.75 * vec3(1.0, 0.815, 0.527);
  c *= smoothstep(2.5, 1.55, rq) * smoothstep(-1.55, -0.95, p.y) * smoothstep(0.0, 0.12, uOpen) * mix(1.5, 1.0, uOpen);      // it stays above the clouds
  vec3 heart = (exp(-r / 0.11) * 1.1 + exp(-r / 0.36) * 0.34) * uNew * vec3(0.521, 0.776, 1.0);
  heart += needles(p, 0.012, 0.95, 0.42 + 0.03 * sin(uTime * 1.1), 2.0) * uNew * vec3(0.737, 0.871, 1.0);
  c += heart;
  return mix(c, vec3(1.18, 1.27, 1.3), clamp((0.055 * uNew - r) / fwidth(r) + 0.5, 0.0, 1.0));
}

void main() {
  vec2 way = vec2(vAt.x * uShape, vAt.y), p = (way - uRing.xy) / uRing.z;
  float r = length(p), inside = uSize > 0.002 ? clamp((uSize - r) / fwidth(r) + 0.5, 0.0, 1.0) : 0.0;
  vec3 c = vec3(0.0);
  if (inside < 1.0) {
    c = heaven(way);
    if (uCrown > 0.002) c += crown(p, r);
    if (uOpen > 0.001) c += burst(p, r);
  }
  if (inside > 0.0) c = mix(c, face(p / uSize), inside);
  gl_FragColor = vec4(c, 1.0);
  #include <colorspace_fragment>
  gl_FragColor.rgb += (chance(gl_FragCoord.xy) - 0.5) / 255.0;
}
`,oi={star:0,held:1},ae=2,ci=()=>({uRingSight:{value:new c},uRingShape:{value:1},uStarSize:{value:0}}),li=`
uniform vec3 uRingSight; uniform float uRingShape, uStarSize;
/** Place in the picture, measured from the middle of the ring in inner radii. */
vec2 fromRing(vec4 seen) { return (seen.xy / seen.w * vec2(uRingShape, 1.0) - uRingSight.xy) / uRingSight.z; }
`,V=(e,t)=>{e.value.set(t[0],t[1],t[2])},ui=e({world:`star`,lamps:ae,vertexTop:`varying vec3 vWorld, vFacing;
`,light:`vWorld = at; vFacing = facing;`,fragmentTop:`varying vec3 vWorld, vFacing; uniform float uSnow; uniform vec3 uGlowing;
const vec3 SNOW = vec3(0.80, 0.87, 1.0);
${r}`}),H=(e,t,n)=>ui.material(e,t,n),di=(e,t)=>ui.shadow(e,t),U=()=>({value:new c}),ea=e=>({value:Array.from({length:e},()=>new c)}),W=(e=0)=>({value:e}),G=e=>e.finaleMs>0?en(e.finaleMs):x(e.progress),ta=`
uniform vec2 uShift; uniform vec3 uRing; uniform float uShape, uSize, uPixels, uTime;
vec2 sky(vec2 at) { at += uShift; at.x = mod(at.x + 1.02, 2.04) - 1.02; return at; }
/** 0 in front of the great star, 1 beside it. */
float beside(vec2 at) { float r = length(vec2(at.x * uShape, at.y) - uRing.xy) / uRing.z; return smoothstep(uSize * 1.02, uSize * 1.02 + 0.12, r); }
/** On an upright screen it is quieter behind the name of the chapter. */
float quiet(vec2 at) { return uShape > 1.0 ? 1.0 : 1.0 - 0.68 * smoothstep(0.62, 0.36, abs(at.x)) * smoothstep(0.54, 0.61, at.y) * smoothstep(0.80, 0.72, at.y); }
`,na=`
attribute vec2 aHow;                        // brightness, and a number of its own
uniform float uLit, uPace;                  // how many are out, and how many come out every second
varying vec3 vTint;
${ta}
void main() {
  float age = uLit - float(gl_VertexID), born = clamp(age, 0.0, 1.0), flare = exp(-age / uPace * 0.9);
  vec2 at = sky(position.xy);
  gl_Position = born > 0.0 ? vec4(at, 0.9998, 1.0) : vec4(2.0, 2.0, 2.0, 1.0);
  float size = (0.0017 + 0.0034 * aHow.x) * (1.0 + 1.3 * flare) * uPixels;
  gl_PointSize = max(size, 1.7);
  vec3 tint = aHow.y < 0.4 ? vec3(1.0) : aHow.y < 0.65 ? vec3(0.62, 0.76, 1.0) : aHow.y < 0.85 ? vec3(1.0, 0.81, 0.53) : vec3(1.0, 0.63, 0.58);
  vTint = tint * (0.10 + 1.05 * aHow.x + 1.0 * flare) * (0.78 + 0.22 * sin(uTime * (0.7 + aHow.y * 1.6) + aHow.y * 90.0)) * min(1.0, size / 1.7) * born * beside(at) * quiet(at);
}
`,ra=`
varying vec3 vTint;
void main() { gl_FragColor = vec4(sRGBTransferOETF(vec4(vTint, 1.0)).rgb * smoothstep(1.0, 0.25, length(gl_PointCoord * 2.0 - 1.0)), 0.0); }
`,ia=`
attribute vec2 aHow;                        // size, strength
uniform float uPixels; varying vec3 vTint; uniform vec3 uTint;
void main() { gl_Position = vec4(position.xy, 0.9997, 1.0); gl_PointSize = max(1.5, aHow.x * uPixels); vTint = mix(uTint, vec3(1.0), 0.45) * aHow.y; }
`,aa=`
attribute vec4 aSpot;                       // place, size, number
uniform float uNewest, uOpening; uniform vec3 uTint;
varying vec2 vAt; varying vec3 vTint;
${ta}
void main() {
  float open = aSpot.w < uNewest ? 1.0 : aSpot.w > uNewest ? 0.0 : uOpening, blaze = aSpot.w == uNewest ? sin(min(1.0, uOpening) * 3.14159) : 0.0;
  vec2 at = sky(aSpot.xy); vAt = position.xy * 9.0; vTint = mix(vec3(1.0), uTint, 0.3) * open * (0.82 + 0.18 * sin(uTime * 1.3 + aSpot.w * 2.4)) * beside(at) * (1.0 + blaze);
  float size = 0.0066 * aSpot.z * (0.4 + 0.6 * open + 0.9 * blaze);
  gl_Position = open > 0.0 ? vec4(at + position.xy * 9.0 * size * vec2(1.0 / uShape, 1.0) * 0.5, 0.9997, 1.0) : vec4(2.0, 2.0, 2.0, 1.0);
}
`,oa=`
varying vec2 vAt; varying vec3 vTint;
void main() {
  vec2 a = abs(vAt); float r2 = dot(vAt, vAt), light = exp(-r2) * 1.3 + exp(-a.x * 0.55 - a.y * 6.0) + exp(-a.y * 0.55 - a.x * 6.0) + 0.22 * exp(-r2 / 18.0);
  gl_FragColor = vec4(sRGBTransferOETF(vec4(vTint * light * smoothstep(9.0, 4.0, length(vAt)), 1.0)).rgb, 0.0);
}
`,K={transparent:!0,depthWrite:!1,blending:2,premultipliedAlpha:!0},sa=[0,90,200,330,480,650,840],ca=3,la=260;function ua(e,t){let{at:n,how:r}=g(e),i=new O;i.setAttribute(`position`,new _(Float32Array.from({length:te*3},(e,t)=>t%3==2?0:n[Math.floor(t/3)*2+t%3]),3)),i.setAttribute(`aHow`,new _(r,2));let a=new l(i,new s({...K,vertexShader:na,fragmentShader:ra,uniforms:t}));return a.frustumCulled=!1,a.renderOrder=11,a}var da=new Float32Array([-1,-1,0,1,-1,0,1,1,0,-1,1,0]);function eo(){let e=new ue;return e.setAttribute(`position`,new _(da,3)),e.setIndex([0,1,2,0,2,3]),e.instanceCount=1,e}var to=10.8,no=1.075,ro=5*Math.PI/180,io=[`#3f8cff`,`#7cc4ff`,`#d4f0ff`,`#fff2b8`,`#ffd84a`,`#ffb02e`,`#ff8a24`,`#ff5e26`,`#f0352c`,`#c81e4a`].map(M),ao=[{tilt:1.12,spin:.35,pace:1},{tilt:1.22,spin:-.75,pace:-.8}],oo={name:`ring`,vertexTop:`uniform float uGems[${A}], uMarks; uniform vec3 uGemColors[${A}]; varying vec4 vLit; varying float vGem;`,shape:`
    vLit = vec4(0.0); vGem = step(0.5, uv.y);
    if (uv.y > 0.5) { int gem = int(uv.y - 0.5); vLit = vec4(uGemColors[gem], uGems[gem]); }
    else if (uv.x > 0.5) vLit = vec4(1.0, 0.62, 0.20, clamp(uMarks - (uv.x - 1.0), 0.0, 1.0));`,fragmentTop:`varying vec4 vLit; varying float vGem;`,color:`if (vGem > 0.5) diffuseColor.rgb = mix(vec3(0.030, 0.034, 0.112), vLit.rgb, vLit.a) * vColor.r; else diffuseColor.rgb = mix(diffuseColor.rgb, vLit.rgb, vLit.a); glow = max(glow, vLit.a * 1.2);`},so={name:`hoop`,vertexTop:`uniform vec3 uRingAt; varying vec4 vSeen;${li}`,shape:`vSeen = vec4(0.0, 0.0, (modelMatrix * vec4(transformed, 1.0)).z - uRingAt.z, 1.0); { vec4 seen = projectionMatrix * viewMatrix * modelMatrix * vec4(transformed, 1.0); vSeen.xyw = vec3(fromRing(seen) * seen.w, seen.w); }`,fragmentTop:`uniform float uStarSize; varying vec4 vSeen;`,color:`if (vSeen.z < 0.0 && length(vSeen.xy / vSeen.w) < uStarSize) discard;`},co=520,lo=230,uo=1300,es=`const vec3 LOW = vec3(-1.0, 0.02, -7.0), WIDE = vec3(2.0, 6.2, 11.6); uniform float uTime, uHalf;
vec3 inBox(vec3 own, vec3 drift) { vec3 p = LOW + fract(own + drift) * WIDE; p.x *= uHalf * (9.8 - p.z) + 0.6; return p; }
`,ts=`
uniform float uPixels, uMany; varying float vShown;
${es}
void main() {
  float own = float(gl_VertexID) / ${co}.0;
  vec3 p = inBox(position, vec3(-uTime * 0.018 * (0.6 + own), -uTime * (0.075 + 0.055 * fract(own * 17.0)), 0.0)); p.x += 0.12 * sin(uTime * 0.9 + own * 60.0);
  gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
  vShown = step(own, uMany) * smoothstep(2.6, 5.0, gl_Position.w) * smoothstep(0.02, 0.4, p.y);
  gl_PointSize = clamp((0.013 + 0.020 * fract(own * 31.0)) * uPixels * projectionMatrix[1][1] / gl_Position.w, 2.0, 40.0);
}
`,ns=`
varying float vShown;
void main() { gl_FragColor = vec4(0.93, 0.96, 1.0, vShown * 0.92 * smoothstep(1.0, 0.45, length(gl_PointCoord * 2.0 - 1.0))); if (gl_FragColor.a < 0.01) discard; }
`,rs=`
attribute vec4 aOwn; uniform float uMany; varying vec3 vTint; varying vec2 vOn;
${es}
void main() {
  vec3 at = inBox(aOwn.xyz, vec3(-uTime * 0.026 * (0.6 + aOwn.w), -uTime * (0.040 + 0.030 * aOwn.w), 0.0)); at += vec3(0.20 * sin(uTime * 1.1 + aOwn.w * 60.0), 0.0, 0.14 * cos(uTime * 0.9 + aOwn.w * 40.0));
  float a = uTime * (0.8 + aOwn.w) + aOwn.w * 50.0, b = uTime * 1.3 + aOwn.x * 50.0;
  vec3 side = vec3(cos(a), sin(a) * sin(b), sin(a) * cos(b)), up = normalize(cross(side, vec3(sin(b), 0.4, cos(b))));
  vOn = position.xy; float size = (0.040 + 0.030 * aOwn.w) * step(aOwn.y, uMany) * smoothstep(0.02, 0.5, at.y);
  vTint = (aOwn.w < 0.35 ? vec3(1.0) : aOwn.w < 0.7 ? vec3(1.0, 0.69, 0.84) : vec3(0.76, 0.90, 1.0)) * (0.72 + 0.28 * abs(side.y));
  gl_Position = projectionMatrix * viewMatrix * vec4(at + (side * position.x * 0.62 + up * position.y * (1.0 - 0.25 * abs(position.x))) * size, 1.0);
}
`,is=`varying vec3 vTint; varying vec2 vOn;
void main() { float up = vOn.y * 0.5 + 0.5, x = abs(vOn.x); if (x > 0.95 * pow(sin(3.0 * pow(up, 1.5) + 0.14), 0.8) || up > 0.90 + 0.5 * x) discard; gl_FragColor = vec4(vTint * (0.80 + 0.20 * up), 1.0);
#include <colorspace_fragment>
}`,as=`
attribute vec3 aTint; uniform float uOpen, uPixels, uTime, uRadius; uniform vec3 uFrom; varying vec3 vTint;
void main() {
  float own = position.z, open = uOpen * (0.75 + 0.5 * own);
  gl_Position = projectionMatrix * viewMatrix * vec4(uFrom + vec3(position.xy * open * uRadius, 0.0), 1.0); gl_Position.z = gl_Position.w * 0.9996;
  gl_PointSize = max(1.6, (own > 0.88 ? 0.0085 : 0.0040) * uPixels);
  vTint = aTint * (0.75 + 0.35 * sin(uTime * (0.8 + own * 2.0) + own * 80.0)) * smoothstep(0.0, 0.10, uOpen) * mix(0.16, 1.0, smoothstep(0.45, 0.95, uOpen)) * smoothstep(-1.5, -0.9, position.y * open);
}
`,os=`varying vec3 vTint;
void main() { gl_FragColor = vec4(sRGBTransferOETF(vec4(vTint, 1.0)).rgb * smoothstep(1.0, 0.2, length(gl_PointCoord * 2.0 - 1.0)), 0.0); }`,ss=`
uniform vec4 uSpot; uniform vec3 uTint; varying vec2 vAt; varying vec3 vTint;
void main() { vAt = position.xy * 9.0; vTint = uTint; vec4 at = viewMatrix * vec4(uSpot.xyz, 1.0); at.xy += position.xy * uSpot.w; at.z += 0.12; gl_Position = projectionMatrix * at; }
`,cs=`
varying vec2 vAt; varying vec3 vTint;
float ray(vec2 p, float long_, float thin) { p = abs(p); return exp(-p.x / long_ - p.y * thin) + exp(-p.y / long_ - p.x * thin); }
void main() {
  float r = length(vAt), light = 1.6 * exp(-r * r * 1.4) + 1.1 * ray(vAt, 1.9, 4.5) + 0.55 * ray(vec2(vAt.x + vAt.y, vAt.y - vAt.x) * 0.7071, 0.9, 5.0) + 0.10 * exp(-r * r / 7.0);
  gl_FragColor = vec4(sRGBTransferOETF(vec4(vTint * light * smoothstep(9.0, 4.0, r), 1.0)).rgb, 0.0);
}
`,ls=(e,t,n)=>Float32Array.from({length:e*t},(e,t)=>E(n,t)),q=(e,t,n,r)=>({low:M(e),high:M(t),flower:M(n),flowers:r}),us=q(`#4f9a6a`,`#9fd08a`,`#bfe4ff`,.4),ds=q(`#4a9a5a`,`#a8d878`,`#ffd0e6`,.7),ec=q(`#4f9c46`,`#b4d868`,`#ffe28a`,1),tc=q(`#a88a3a`,`#d8b050`,`#ffb85a`,.2),nc=q(`#8f8fb8`,`#d5dcf5`,`#ffffff`,0),rc=[[.12,us],[.32,ds],[.52,ec],[.68,tc],[.8,{...tc,flowers:0}],[.92,nc]],ic=q(`#3f9a7a`,`#b0f0b8`,`#e0f4ff`,1),ac=(e,t,n)=>({low:F(e.low,t.low,n),high:F(e.high,t.high,n),flower:F(e.flower,t.flower,n),flowers:d(e.flowers,t.flowers,n)});function oc({progress:e,finaleMs:t}){if(t>0)return{...ac(nc,ic,rn(t)),flower:ic.flower,flowers:R(t)};let n=Math.min(rc.length-2,Math.max(0,rc.findLastIndex(([t])=>t<=e))),[r,i]=rc[n],[a,o]=rc[n+1];return ac(i,o,L(r,a,e))}var J=[-.3,0,.25],sc=[0,.4,.9,1.5,2.2,3,3.9,4.9,6,6.99],Y=72,cc=`float lies = smoothstep(0.30, 0.72, vFacing.y + 0.5 * (tile(vWorld.xz * 2.0).b - 0.5)) * uSnow; diffuseColor.rgb = mix(diffuseColor.rgb, SNOW, lies); gloss *= 1.0 - lies; own += SNOW * lies * 0.08;`,lc={name:`paving`,uniforms:{},fragmentTop:`
    uniform vec3 uStarWay; float bare = 1.0;
    float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
    /** 1 inside a line of half width w at a distance d, soft over one pixel, and fainter where it is thinner than one. */
    float line(float d, float w, float px) { return clamp((w - d) / px + 0.5, 0.0, 1.0) * min(1.0, 2.0 * w / px + 0.15); }
  `,color:`
    {
      vec2 p = vWorld.xz - vec2(${J[0].toFixed(2)}, ${J[2].toFixed(2)});
      float r = length(p), a = atan(p.x, p.y), px = max(length(fwidth(p)) * 0.7, 0.0005);
      float marks[9] = float[9](0.0, 0.55, 1.25, 2.05, 2.95, 3.9, 4.86, 5.9, 7.2);
      int k = 0; for (int i = 1; i < 8; i++) if (r > marks[i]) k = i;
      float n = k == 0 ? 1.0 : float(6 * k + 6), at = fract((a - 0.11 * float(k)) / 6.2831853) * n, slab = floor(at), across = fract(at);
      float seam = min(min(r - marks[k], marks[k + 1] - r) + (k == 0 ? r : 0.0), k == 0 ? 9.0 : min(across, 1.0 - across) / n * 6.2831853 * r);
      vec4 grain = tile(p * 0.9 + float(k) * 3.1 + slab * 1.7);
      vec3 stone = mix(vec3(0.275, 0.238, 0.392), vec3(0.694, 0.623, 0.716), mix(0.45, 1.0, hash(vec2(slab, float(k) + 0.5)))) * mix(0.86, 1.06, hash(vec2(slab + 9.0, float(k))));
      stone *= 0.86 + 0.28 * grain.b; stone = mix(stone, stone * 0.62, smoothstep(0.62, 0.86, grain.g) * 0.55);
      stone *= 1.0 - 0.72 * line(seam, 0.011, px);
      float step_ = 0.31415927, i = floor(a / step_ + 0.5), away = a - i * step_, along = r * cos(away), side = abs(r * sin(away));
      bool big = mod(i + 40.0, 2.0) < 0.5; float long_ = big ? 2.92 : 1.90, wide = big ? 0.15 : 0.09;
      float brass = line(side, wide * (along < 1.05 ? (along - 0.55) / 0.5 : (long_ - along) / (long_ - 1.05)), px) * step(0.55, along) * step(along, long_);
      brass = max(brass, max(max(line(abs(r - 0.525), 0.025, px), line(abs(r - 2.997), 0.018, px)), max(line(abs(r - 3.109), 0.009, px), max(line(abs(r - 4.895), 0.015, px), line(abs(r - 5.935), 0.015, px)))));
      float drift = tile(p * 0.55 + 14.0).b, lies = smoothstep(-0.10, 0.12, uSnow * 0.74 - drift + 0.02) * (0.62 + 0.38 * smoothstep(0.0, 0.03, seam)) * (0.80 + 0.35 * (grain.b - 0.3));
      diffuseColor.rgb = mix(stone * 0.62, big ? vec3(0.76, 0.392, 0.069) : vec3(0.60, 0.30, 0.055), brass); gloss = mix(0.42, 0.93, brass);
      diffuseColor.rgb = mix(diffuseColor.rgb, SNOW, lies); gloss *= 1.0 - lies; bare = 1.0 - lies; own += SNOW * lies * 0.05;
    }`,last:`
    { vec3 toEye = normalize(cameraPosition - vWorld), n = normalize(vec3((tile(vWorld.xz * 1.1).b - 0.48) * 0.10, 1.0, (tile(vWorld.zx * 1.1 + 4.0).b - 0.48) * 0.10));
      float k = max(0.0, dot(reflect(-toEye, n), uStarWay)); totalEmissiveRadiance += uGlowing * (pow(k, 22.0) * 0.10 + pow(k, 120.0) * 0.16) * bare; }`},uc=1.3,dc=2400,el=170,tl=601,nl={name:`grass`,vertexTop:`attribute float aOwn; uniform float uSnow; varying float vOwn;`,shape:`{ vOwn = aOwn; float h = position.y; transformed *= mix(1.0, aOwn > 0.24 ? 0.0 : 0.85, uSnow); vec2 root = (instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xz; transformed.xz += h * h * (0.10 * sin(uTime * 1.3 + root.x * 2.2 + root.y * 1.4) + 0.05 * sin(uTime * 2.9 + aOwn * 40.0)); }`,fragmentTop:`uniform vec3 uLow, uHigh; varying float vOwn;`,color:`diffuseColor.rgb = mix(uLow * 0.50, uHigh * 1.25, vColor.r) * (0.76 + 0.50 * fract(vOwn * 7.0)); own += diffuseColor.rgb * (0.14 + uGlowing * 0.52) * vColor.r;`},rl={name:`flower`,vertexTop:`attribute float aOwn; uniform float uOpen;`,shape:`transformed *= smoothstep(aOwn, aOwn + 0.08, uOpen * 1.08); transformed.x += 0.35 * sin(uTime * 1.3 + aOwn * 30.0) * position.y;`,fragmentTop:`uniform vec3 uPetal;`,color:`diffuseColor.rgb = vColor.r > 0.3 ? uPetal * (0.55 + 0.45 * vColor.r) : vColor.g > 0.5 ? vec3(1.0, 0.75, 0.25) : vec3(0.10, 0.28, 0.10); glow = vColor.r * 0.42 + vColor.g * 0.3;`};function il(e,t,n,r,i){let o=new f,s=new c,l=new a,u=new a,p=new c(0,1,0),m=new c,h=new c,g=new Float32Array(t);for(let a=0;a<t;a++){let t=e=>E(n+e,a),c=t(0)*Math.PI*2,f=Math.sqrt(t(1))*1.12;s.set(Math.sin(c)*uc*f,.01+r+.22*Math.max(0,1-f*f),Math.cos(c)*uc*f),u.setFromUnitVectors(p,m.set((t(2)-.5)*.8,1,(t(3)-.5)*.8).normalize()),l.setFromAxisAngle(p,t(4)*Math.PI*2),e.setMatrixAt(a,o.compose(s,u.multiply(l),h.setScalar(d(i[0],i[1],t(5))))),g[a]=t(6)}return e.geometry.setAttribute(`aOwn`,new y(g,1)),e}var X=5,al=9,ol=.233,sl=.08;function cl({position:e,uv:t}){let n=e.length/3/X,r=new Map,i=(t,n=0)=>[0,1,2].map(r=>Math.round((e[t*3+r]+(r===1?n:0))*1e3)).join(` `);for(let e=0;e<n;e++)r.set(i(e*X+X-1),t[(e*X+X-1)*2]);return Array.from({length:n},(a,o)=>{let s=o*X,l=o<n-al?ol:0;return{line:Array.from({length:X},(t,n)=>new c().fromArray(e,(s+n)*3).add(new c(0,l,0))),from:t[s*2],to:t[(s+X-1)*2],depth:Math.round(t[s*2+1]),foot:r.get(i(s))??r.get(i(s,sl))??0}})}var ll=`
uniform float uSize, uDepth;
vec3 sway(vec3 at) { float h = max(0.0, at.y - 0.9); return h * vec3(sin(uTime * 0.9 + at.y * 0.6) * 0.011 + sin(uTime * 1.9 + at.x * 2.1 + at.z) * 0.006, sin(uTime * 1.6 + at.x * 1.7) * 0.004, cos(uTime * 0.8 + at.z * 0.8) * 0.007); }
/** How far a branch has grown: it starts when the one that carries it is complete. */
float grown(float depth) { return clamp(uDepth - depth + 1.0, 0.0, 1.0); }
`,ul=120,Z=96,dl=(-50).toFixed(1),eu=`
uniform vec3 uKey, uAmbient, uWay;
/** The star stands behind everything: it lights the heads of the clouds, and the edges of the rocks. */
vec3 light(vec3 n, float wrap) { return uAmbient * (0.72 + 0.28 * n.y) + uKey * max(0.0, (dot(n, uWay) + wrap) / (1.0 + wrap)); }
`,tu=`
uniform float uTime, uWide;
varying vec3 vAt; varying vec3 vFacing; varying float vFar; varying vec3 vSeen;
${r}${li}
float heap(vec2 p) { return mix(textureLod(uTiles, (p * 0.085 + vec2(uTime * 0.012, 0.0)) / 8.0, 1.0).a, textureLod(uTiles, (p * 0.060 + vec2(31.0 - uTime * 0.007, uTime * 0.004)) / 8.0, 1.0).a, 0.38); }
void main() {
  float d = ${14 .toFixed(1)} * pow(${(330/14).toFixed(4)}, position.y), step_ = 0.4 + d * 0.012, high = 6.0 * clamp(d / 40.0, 0.55, 2.6);
  vec2 p = vec2(position.x * (8.0 + d * uWide), ${9.6.toFixed(1)} - d);
  float h = heap(p);
  vFacing = normalize(vec3((h - heap(p + vec2(step_, 0.0))) * high, step_, (h - heap(p + vec2(0.0, step_))) * high));
  vAt = vec3(p.x, ${(-7.5).toFixed(1)} + (h - 0.45) * high, p.y); vFar = pow(clamp((d - 46.0) / 230.0, 0.0, 1.0), 0.9);
  gl_Position = projectionMatrix * viewMatrix * vec4(vAt, 1.0); vSeen = vec3(fromRing(gl_Position) * gl_Position.w, gl_Position.w);
}
`,nu=`
uniform float uTime; uniform vec3 uPale, uDeep, uHaze;
varying vec3 vAt; varying vec3 vFacing; varying float vFar; varying vec3 vSeen; uniform float uStarSize;
${r}${eu}
void main() {
  if (vAt.z < ${dl} && length(vSeen.xy / vSeen.z) < uStarSize) discard;
  float heap = mix(tile(vAt.xz * 0.085 + vec2(uTime * 0.012, 0.0)).a, tile(vAt.xz * 0.060 + vec2(31.0 - uTime * 0.007, uTime * 0.004)).a, 0.38), d = max(4.0, ${9.6.toFixed(1)} - vAt.z);
  // seen this flat, puffs would become streaks: their depth is measured as the eye sees it
  vec2 puff = vec2(vAt.x * 0.21 + uTime * 0.02, -log(d) * 3.4 + vAt.y * 0.10); float fluff = tile(puff).a, soft = tile(puff * 0.5 + 3.0).b;
  vec2 slope = fluff - vec2(tile(puff + vec2(0.09, 0.0)).a, tile(puff + vec2(0.0, 0.09)).a);
  vec3 n = normalize(vFacing + vec3(slope.x * 1.6, 0.30 + slope.y * 2.2, -slope.y * 1.2) * (1.0 - vFar));
  vec3 c = mix(uDeep, uPale, smoothstep(0.0, 1.0, (heap - 0.10) * 1.55 + (fluff - 0.35) * 0.80 + (soft - 0.5) * 0.5)) * light(n, 0.45) * (1.0 + slope.y * 1.1);
  c += uPale * uKey * 0.20 * smoothstep(0.42, 0.85, heap + (fluff - 0.4) * 0.35);                  // light shines through the round heads
  gl_FragColor = vec4(mix(c, uHaze, vFar), 1.0);
  #include <colorspace_fragment>
}
`,ru=`
attribute vec4 color;
varying vec4 vColor; varying vec3 vAt, vFacing; varying vec3 vSeen; varying vec2 vKind;     // how far it is lost in the haze, and whether it keeps its own colour
${li}
void main() { vColor = color; vKind = uv; vAt = (modelMatrix * vec4(position, 1.0)).xyz; vFacing = mat3(modelMatrix) * normal; gl_Position = projectionMatrix * viewMatrix * vec4(vAt, 1.0); vSeen = vec3(fromRing(gl_Position) * gl_Position.w, gl_Position.w); }
`,iu=`
uniform vec3 uSpire, uHaze; uniform float uTime;
varying vec4 vColor; varying vec3 vAt, vFacing, vSeen; varying vec2 vKind; uniform float uStarSize;
${eu}
void main() {
  if (vAt.z < ${dl} && length(vSeen.xy / vSeen.z) < uStarSize) discard;
  vec3 own = vKind.y > 0.5 ? vColor.rgb : uSpire * vColor.r, c = own * light(normalize(vFacing), 0.30) * (vKind.y > 0.5 ? 1.0 : 1.25);
  if (vColor.a > 0.5) c = vColor.rgb * (1.25 + 0.10 * sin(uTime * 1.7 + vAt.x));
  float lost = max(vKind.x * (vColor.a > 0.5 ? 0.35 : 1.0), 0.75 * smoothstep(-2.5, -9.0, vAt.y));
  gl_FragColor = vec4(mix(c, uHaze, lost), 1.0);
  #include <colorspace_fragment>
}
`,au=13,ou=30,su=`
uniform float uTime, uShape, uSize, uMany; uniform vec3 uRing;
varying float vAcross, vStrong, vAlong;
float hash(float n) { return fract(sin(n * 91.7 + 4.1) * 47453.5453); }
vec2 on(float x, float middle, float wide, float high, float lean) {
  float turn = x * 3.14159265, a = middle - wide * cos(turn) + lean * sin(turn), r = uSize * (0.985 + high * sin(turn));
  return uRing.xy + uRing.z * r * vec2(sin(a), cos(a));
}
void main() {
  float k = position.z, clock = uTime / (11.0 + 6.0 * hash(k)) + hash(k + 50.0), round_ = floor(clock), life = fract(clock), own = k * 13.0 + round_ * 7.0;
  float up = smoothstep(0.0, 0.35, life) * smoothstep(1.0, 0.70, life), middle = (k + hash(own) * 0.8) * 6.2831853 / ${au}.0 * 5.0, wide = mix(0.09, 0.26, hash(own + 1.0)), high = mix(0.07, 0.20, hash(own + 2.0)) * (0.35 + 0.65 * up), lean = 0.10 * (hash(own + 3.0) - 0.5);
  vec2 here = on(position.x, middle, wide, high, lean), way = normalize(on(position.x + 0.02, middle, wide, high, lean) - on(position.x - 0.02, middle, wide, high, lean));
  float thick = 0.034 * uRing.z * (1.45 - 0.85 * sin(position.x * 3.14159265)) * (0.5 + uSize);
  here += vec2(-way.y, way.x) * position.y * thick;
  vAcross = position.y; vAlong = position.x * wide * 40.0 + own; vStrong = up * clamp(uMany - k, 0.0, 1.0);
  gl_Position = vStrong > 0.0 ? vec4(here.x / uShape, here.y, 0.9998, 1.0) : vec4(2.0, 2.0, 2.0, 1.0);
}
`,cu=`
uniform vec3 uIn, uOut; uniform float uTime;
varying float vAcross, vStrong, vAlong;
void main() {
  float edge = 1.0 - vAcross * vAcross, core = exp(-vAcross * vAcross * 22.0), flow = 0.72 + 0.28 * sin(vAlong * 1.7 - uTime * 1.1);
  vec3 light = (mix(uIn, vec3(1.0, 0.92, 0.74), 0.35) * core * 1.1 + uOut * exp(-vAcross * vAcross * 4.0) * 0.55) * edge * vStrong * flow;
  gl_FragColor = vec4(sRGBTransferOETF(vec4(light, 1.0)).rgb, 0.0);
}
`,Q=[{at:.09,high:1.28,yaw:2.75,cape:.4},{at:.36,high:2.14,yaw:2.62,cape:.6},{at:.67,high:2.16,yaw:2.62,cape:1.02},{at:.94,high:2.04,yaw:2.3,cape:1.12},{at:1,high:1.28,yaw:2.8,cape:1.66}],lu=3;function uu({progress:e,finaleMs:t}){if(t>0)return lu+an(t);let n=Math.min(2,Math.max(0,Q.findLastIndex(t=>t.at<=e)));return n+ot((e-Q[n].at)/(Q[n+1].at-Q[n].at))}var du=(e,t)=>{let n=Math.min(Q.length-2,Math.floor(e));return d(t(Q[n]),t(Q[n+1]),e-n)},ed=2600,td=e=>e.finaleMs>0?1-I(0,.6,an(e.finaleMs)):j(e,v(e,b),ed),nd=e=>{let t=uu(e);return t<1?td(e):t},rd=e=>e.finaleMs>0?(e=>I(4600,6200,e))(e.finaleMs):1-I(.55,1,td(e)),$=A,id=1600,ad=(e,t)=>j(t,v(t,e/$),id),od=`attribute vec3 aNext, aNextNormal; attribute vec4 aNextColor; uniform float uBlend; float hairSways = 0.0;
`,sd=`objectNormal = normalize(mix(objectNormal, aNextNormal, uBlend)); vColor = mix(vColor, aNextColor, uBlend);`,cd={name:`keeper`,vertexTop:od,normal:`${sd} if (abs(vColor.a - 46.0 / 255.0) < 0.002) hairSways = 1.0;`,shape:`{ transformed = mix(position, aNext, uBlend); float hang = clamp((0.92 - transformed.y) * 2.2, 0.0, 1.0); transformed.x += hairSways * hang * hang * (0.020 * sin(uTime * 1.3 + transformed.y * 5.0) + 0.006 * sin(uTime * 3.1 + transformed.y * 11.0)); transformed.z -= hairSways * hang * 0.004; }`,color:`own += diffuseColor.rgb * uGlowing * (gloss > 0.30 && gloss < 0.42 ? 0.42 : 0.05);`},ld={name:`cape`,vertexTop:`${od}varying vec2 vOn;`,normal:`${sd} vOn = uv;`,shape:`{ transformed = mix(position, aNext, uBlend); float free = uv.y * uv.y * smoothstep(0.02, 0.30, transformed.y); transformed.x += free * (0.030 * sin(uTime * 1.25 - uv.y * 4.0 + uv.x * 1.6) + 0.010 * sin(uTime * 2.9 - uv.y * 8.0)); transformed.z -= free * (0.014 + 0.014 * sin(uTime * 1.05 - uv.y * 3.0 + uv.x * 3.0)); }`,fragmentTop:`uniform float uLongCape, uSewn[${$}]; varying vec2 vOn;
    /** A small embroidered star with eight points. */
    float sewn(vec2 p) { float a = atan(p.x, p.y), reach = max(0.34 / (abs(sin(a * 2.0)) + 0.34), 0.186 / (abs(cos(a * 2.0)) + 0.30)); return clamp((reach - length(p)) * 9.0, 0.0, 1.0); }`,color:`{
    float u = abs(vOn.x), t = vOn.y, l = uLongCape, phi = vOn.x * (1.95 - 0.55 * t), across = phi * 0.20 * (1.0 + t), down = t * l, pu = fwidth(vOn.x) + 0.0001, pt = fwidth(t) + 0.0001;
    float gold = max(smoothstep(0.945 - pu, 0.945 + pu, u), smoothstep(1.0 - 0.034 / l - pt, 1.0 - 0.034 / l + pt, t));
    gold = max(gold, max(smoothstep(0.895 - pu, 0.895 + pu, u) * smoothstep(0.914 + pu, 0.914 - pu, u), smoothstep(1.0 - 0.064 / l - pt, 1.0 - 0.064 / l + pt, t) * smoothstep(1.0 - 0.050 / l + pt, 1.0 - 0.050 / l - pt, t)));
    float glows = 0.0, high = min(1.25, max(0.62, l));
    for (int i = 0; i < ${$}; i++) {
      int k = i - 1; float row = i == 0 ? 0.30 : 0.44 + 0.16 * float(k / 3), col = i == 0 ? 0.0 : (float(k - (k / 3) * 3) - 1.0) * 0.115 * (1.0 + row * 0.6);
      float s = sewn((vec2(across, down) - vec2(col, row * high)) / ((col == 0.0 ? 0.062 : 0.045) * (0.6 + 0.4 * uSewn[i]))) * uSewn[i];
      gold = max(gold, s); glows = max(glows, s);
    }
    vec2 cell = vec2(phi * 13.0, down * 46.0); float dust = step(0.945, fract(sin(dot(floor(cell), vec2(127.1, 311.7))) * 43758.5453)) * smoothstep(0.30, 0.12, length(fract(cell) - 0.5));
    vec3 cloth = gl_FrontFacing ? mix(vec3(0.0070, 0.0116, 0.0931), vec3(0.033, 0.061, 0.392), vColor.r) : mix(vec3(0.045, 0.008, 0.040), vec3(0.235, 0.046, 0.150), vColor.r);
    diffuseColor.rgb = mix(mix(cloth, vec3(1.0, 0.90, 0.68), dust * 0.8), vec3(0.871, 0.479, 0.080), gold); gloss = mix(0.30, 0.93, gold);
    own += vec3(1.0, 0.66, 0.24) * glows * 0.35 + dust * 0.10; }`},ud=[0,1.215,.175],dd=.243,ef=1.14,tf=[.2,.2,.228,.273,.2],nf=8101,rf=.062,af=[[.07,2,3],[.2,4,4],[.5,5,5],[1,6,6]],of=`
attribute vec3 aAt, aRoot, aLand; attribute vec4 aOwn; attribute vec2 aBorn;
uniform vec4 uClock;             // seconds: now, the lead of a pause, when it was paused, the whole timer
uniform vec2 uFall; uniform float uFalls, uGrown, uLies, uBig; uniform vec3 uTreeAt;
mat3 leafTurn; vec3 leafAt; float leafSize, leafGone;
void leaf() {
  float e = grown(aBorn.x), lets = mix(uFall.x, uFall.y, aBorn.y) * uClock.w, since = uClock.x - lets + (lets <= uClock.z ? uClock.y : 0.0);
  vec3 on = mix(aRoot, aAt, e) * uSize; on += sway(on);
  float away = distance(aLand.xy + uTreeAt.xz, vec2(${J[0].toFixed(2)}, ${J[2].toFixed(2)})), near = length(aLand.xy);
  bool past = away > ${6.84.toFixed(2)};                                                    // over the kerb and down into the clouds
  float t = uFalls * clamp(since / ((3.6 + 2.8 * aOwn.z) * (past ? 1.8 : 1.0)), 0.0, 1.0);
  vec3 ground = vec3(aLand.x, past ? -8.0 : near < ${uc.toFixed(2)} ? 0.24 - 0.12 * near : 0.012 + 0.02 * aOwn.z, aLand.y);
  float air = sin(3.14159 * min(1.0, t * 1.02)), w = aOwn.x * 40.0;
  leafAt = mix(on, ground, vec3(t, pow(t, 1.25), t)) + air * vec3(0.26 * sin(t * 13.0 + w), 0.07 * sin(t * 26.0 + w), 0.20 * cos(t * 11.0 + w));
  float a = aOwn.x * 6.2831853, f = aLand.z + air * 5.0 * (aOwn.y - 0.5) * t * 4.0;
  vec3 up = normalize(vec3(cos(a) * 0.95, 0.30 + aOwn.y, 0.55 + sin(a) * 0.95)), flat_ = vec3(0.22 * sin(w), 1.0, 0.22 * cos(w)), tumbles = vec3(sin(t * 17.0 + w), cos(t * 14.0 + w * 1.3), sin(t * 12.0 + w * 0.7));
  up = normalize(mix(mix(up, tumbles, smoothstep(0.0, 0.12, t)), flat_, smoothstep(0.86, 1.0, t)) + vec3(0.0, 0.0, 0.05 * sin(uTime * 2.2 + w) * (1.0 - t)));
  vec3 side = normalize(cross(vec3(sin(f), -0.4 * (1.0 - t), cos(f)), up)); leafTurn = mat3(side, up, cross(side, up));
  leafSize = uBig * (0.68 + 0.58 * aOwn.w) * smoothstep(aOwn.w * 0.45, aOwn.w * 0.45 + 0.55, uGrown) * smoothstep(0.55, 1.0, e) * (t >= 1.0 ? uLies : 1.0); leafGone = t;
}
`,sf={normal:`leaf(); objectNormal = leafTurn * objectNormal; vTint = vec3(aOwn.y, aOwn.z, fract(aOwn.x * 7.0)); vGone = leafGone;`,shape:`leaf(); transformed = leafAt + leafTurn * position * leafSize;`},cf={...sf,name:`leaf`,vertexTop:`varying vec3 vTint; varying float vGone;${ll}${of}`,fragmentTop:`uniform float uGreen, uTurned, uWither; varying vec3 vTint; varying float vGone;`,color:`{
    vec3 young = mix(vec3(0.275, 0.745, 0.352), vec3(0.578, 0.914, 0.434), vTint.x), green = mix(vec3(0.075, 0.300, 0.070), vec3(0.360, 0.590, 0.105), vTint.x);
    float pick = vTint.y * 5.0;
    vec3 fall = pick < 1.0 ? vec3(0.807, 0.089, 0.013) : pick < 2.0 ? vec3(1.0, 0.407, 0.037) : pick < 3.0 ? vec3(0.539, 0.028, 0.023) : pick < 4.0 ? vec3(1.0, 0.645, 0.112) : vec3(0.888, 0.195, 0.021);
    vec3 c = mix(mix(young, green, uGreen), fall, smoothstep(vTint.z * 0.62, vTint.z * 0.62 + 0.38, uTurned));
    c = mix(c, vec3(0.196, 0.050, 0.040), uWither * vGone * 0.8);
    diffuseColor.rgb = c * vColor.r; own += diffuseColor.rgb * (0.06 + uGlowing * 0.85) * (1.0 - 0.6 * vGone); }`},lf={...sf,name:`blossom`,vertexTop:`varying vec3 vTint; varying float vGone;${ll}${of}`,fragmentTop:`uniform float uAgain; varying vec3 vTint; varying float vGone;`,color:`{
    float pick = vTint.y * 4.0;
    vec3 c = pick < 1.0 ? vec3(1.0, 0.552, 0.730) : pick < 2.0 ? vec3(1.0, 0.807, 0.888) : pick < 3.0 ? vec3(0.931, 0.287, 0.509) : vec3(1.0, 0.672, 0.791);
    vec3 pale = pick < 1.0 ? vec3(1.0) : pick < 2.0 ? vec3(1.0, 0.694, 0.838) : pick < 3.0 ? vec3(1.0, 0.445, 0.672) : vec3(0.760, 0.896, 1.0);
    diffuseColor.rgb = mix(c, pale, uAgain) * mix(vec3(0.86, 0.45, 0.60), vec3(1.0), smoothstep(0.62, 1.0, vColor.r)); own += diffuseColor.rgb * (0.08 + uGlowing * 0.42) * (1.0 - 0.6 * vGone); }`},uf=[`aAt`,`aRoot`,`aLand`,`aOwn`,`aBorn`],df=[[13,14],[11,11],[9,9],[8,7],[6,5],[5,4],[5,3]],ep=[[.55,.8],[.9,0]],tp={name:`wood`,vertexTop:`attribute vec3 aRoot; attribute vec3 aWood; uniform float uThick, uSnow; varying vec3 vBark;${ll}`,normal:`vBark = vec3(uv, aWood.y);`,shape:`{
    float e = grown(aWood.y), r = max(aWood.x * uThick * (aWood.y < 3.5 ? 1.0 : max(0.75, uThick)), 0.0065) * smoothstep(0.0, 0.25, e);
    vec3 line = mix(aRoot, position, e) * uSize;
    transformed = line + objectNormal * r + sway(line); transformed.y += uSnow * max(0.0, objectNormal.y) * min(0.030, 0.012 + r * 0.35);
  }`,fragmentTop:`varying vec3 vBark;`,color:`{
    vec4 furrow = tile(vec2(vBark.x * 2.0 + 0.6 * tile(vBark.xy * 0.5).b, vBark.y * 0.55));
    diffuseColor.rgb = mix(vec3(0.150, 0.082, 0.115), vec3(0.330, 0.190, 0.205), 0.12 + 0.12 * vBark.z) * (0.34 + 1.75 * furrow.r * (0.45 + furrow.b));
    float lies = smoothstep(0.10, 0.50, vFacing.y + 0.5 * (furrow.b - 0.5)) * uSnow; diffuseColor.rgb = mix(diffuseColor.rgb, SNOW, lies); own += SNOW * lies * 0.16; }`},np=8.5,rp=[.55,.5,.62],ip=[-.75,.75,.85],ap=.78;function op(e,{daylight:t=or}={}){let n=tt(e),r={...it(ae),uTiles:{value:lt()},uSnow:{value:0},uGlowing:{value:new c}},a=new p,f=rt(a,{reach:np,middle:[0,.6,0],bounce:rp,rimFrom:ip}),g=function(e){let t=new O;t.setAttribute(`position`,new _(new Float32Array([-1,-1,0,3,-1,0,-1,3,0]),3));let n={uTime:e.uTime,uTiles:e.uTiles,uShape:W(1),uHorizon:W(),uRing:U(),uSky:ea(4),uNebula:U(),uRiver:U(),uSkyAt:{value:new o},uMist:W(),uGiven:W(),uTall:W(),uStar:ea(5),uStarAt:U(),uFace:U(),uSize:W(),uBeat:W(),uWhite:W(),uCrownIn:U(),uCrownOut:U(),uLong:W(.1),uRays:W(),uCrown:W(1),uOpen:W(),uNew:W()},r=new i(t,new s({vertexShader:ii,fragmentShader:ai,uniforms:n,depthWrite:!1}));r.frustumCulled=!1,r.renderOrder=10;let a=(e,t)=>t.forEach((t,n)=>e.value[n].set(...t));return{mesh:r,update(e,t,r,i){let o=e.finaleMs>0,s=o?en(e.finaleMs):1;n.uShape.value=i,n.uHorizon.value=r.horizon,n.uRing.value.set(r.x,r.y,r.r),n.uTall.value=+!!e.tall,a(n.uSky,[t.sky0,t.sky1,t.sky2,t.sky3]),n.uSkyAt.value.set(t.skyA,t.skyB),V(n.uNebula,t.nebula),V(n.uRiver,t.river),n.uMist.value=t.mist,n.uGiven.value=e.progress**.9,a(n.uStar,[t.star0,t.star1,t.star2,t.star3,t.star4]),n.uStarAt.value.set(t.starA,t.starB,t.starC),n.uFace.value.set(t.face,t.rough,t.cells),n.uSize.value=G(e),n.uBeat.value=et(e),n.uWhite.value=(1-s)*.55,V(n.uCrownIn,t.crownIn),V(n.uCrownOut,t.crownOut),n.uLong.value=t.long,n.uRays.value=t.rays,n.uCrown.value=s,n.uOpen.value=o?tn(e.finaleMs):0,n.uNew.value=o?nn(e.finaleMs):0}}}(r),v=function(e){let t={uTime:e.uTime,uShape:{value:1},uSize:{value:0},uMany:{value:0},uRing:{value:new c},uIn:{value:new c},uOut:{value:new c}},n=new i(function(){let e=new Float32Array(2418),t=[];for(let n=0;n<au;n++)for(let r=0;r<=ou;r++)for(let i=0;i<2;i++){let a=(n*31+r)*2+i;e.set([r/ou,i*2-1,n],a*3),r<ou&&i&&t.push(a-1,a+1,a,a,a+1,a+2)}let n=new O;return n.setAttribute(`position`,new _(e,3)),n.setIndex(t),n}(),new s({...K,vertexShader:su,fragmentShader:cu,uniforms:t}));return n.frustumCulled=!1,n.renderOrder=11,{mesh:n,update(e,r,i,a){t.uMany.value=r.flames,n.visible=r.flames>.01,t.uShape.value=a,t.uSize.value=G(e),t.uRing.value.set(i.x,i.y,i.r),V(t.uIn,r.crownIn),V(t.uOut,r.crownOut)}}}(r),b=function(e){let t=(e=0)=>({value:e}),n={uTime:e.uTime,uShift:{value:[0,0]},uRing:{value:new c},uShape:t(1),uSize:t(),uPixels:t(1e3),uLit:t(),uPace:t(1),uTint:{value:new c},uNewest:t(-1),uOpening:t()},r=new h,a=ua(!0,n),o=ua(!1,n),u=function(e){let t=new _(new Float32Array(la*3),3).setUsage(re),n=new _(new Float32Array(la*2),2).setUsage(re),r=new O;r.setAttribute(`position`,t),r.setAttribute(`aHow`,n);let i=new l(r,new s({...K,vertexShader:ia,fragmentShader:ra,uniforms:e}));i.frustumCulled=!1,i.renderOrder=13;let a=(e,t,n)=>n&&Math.abs(e)<.55?1-.75*I(.58,.63,t)*I(.78,.73,t):1;return{points:i,update(e,o,s){let c=0;sa.forEach((r,i)=>{for(let l of ne({...e,elapsedMs:e.elapsedMs-r},o,s))for(let r=0;r<(i?ca:1)&&c<la;r++){let o=l.second*31+i*ca+r,u=i?(.006+.03*l.t)*(.4+i*.18):0,d=I(0,.05,l.t)*(1-.55*l.t)*(1-i/sa.length)*(i?I(1,.8,l.t):1);t.setXYZ(c,l.x+(E(77,o)-.5)*u*2/s,l.y+(E(78,o)-.5)*u*2,0),n.setXY(c++,i?.0024+.0026*E(79,o):.0105,(i?.8:1.8)*d*a(l.x,l.y,e.tall))}}),r.setDrawRange(0,c),i.visible=c>0,t.needsUpdate=n.needsUpdate=c>0}}}(n),d=new i(eo(),new s({...K,vertexShader:aa,fragmentShader:oa,uniforms:n}));d.frustumCulled=!1,d.renderOrder=12,a.onBeforeRender=o.onBeforeRender=e=>{n.uPixels.value=e.domElement.height},r.add(a,o,d,u.points);let f=``,p=e=>{let t=`${e.durationMs} ${e.tall}`;if(t===f)return;f=t;let n=T(e.durationMs,e.tall),r=eo();r.setAttribute(`aSpot`,new y(Float32Array.from(n.flatMap((e,t)=>[e.x,e.y,e.size,t])),4)),r.instanceCount=n.length,d.geometry.dispose(),d.geometry=r};return{group:r,update(e,t,r,i){p(e);let s=de(i),c=e.started?Math.floor(e.elapsedMs/oe):-1,l=e.finaleMs>0;a.visible=e.tall,o.visible=!e.tall,n.uShift.value=[r.x/i-s.x,r.y-s.y],n.uRing.value.set(r.x,r.y,r.r),n.uShape.value=i,n.uSize.value=G(e),n.uLit.value=110+e.progress*(te-110),n.uPace.value=(te-110)/(e.durationMs/1e3),V(n.uTint,t.river),n.uNewest.value=l?1e6:c,n.uOpening.value=c>=0&&!l?ie(c,e):0,u.update(e,s,i)}}}(r),x=ci(),j=function(e,t,n){let r=new h,i={uGems:{value:new Float32Array(A)},uGemColors:{value:io.map(e=>new c(...e))},uMarks:{value:0}},a={...n,uRingAt:{value:new c}},o=H(t,{...so,uniforms:a}),s=ao.map((t,n)=>{let r=P(N(e.get(`band-${n}`)),o);return r.rotation.order=`ZXY`,r}),l=(n,r)=>P(N(e.get(n)),H(t,r));return r.add(l(`ring`,{...oo,uniforms:i}),l(`stand`,{name:`plain`}),...s),{group:r,gem(e,t){let n=e/A*Math.PI*2,r=t.radius*no,a=Math.cos(n)*r;return{at:[t.at[0]+Math.sin(n)*r,t.at[1]+a*Math.cos(ro),t.at[2]+a*Math.sin(ro)+t.radius*.12],lit:i.uGems.value[e],size:t.radius}},update(e,t){r.position.set(...t.at),r.scale.setScalar(t.radius/to),r.rotation.x=ro;let n=Math.min(99,Math.floor(e.progress*100));for(let t=0;t<A;t++)i.uGems.value[t]=e.finaleMs>0?1:D(t,e);i.uMarks.value=e.finaleMs>0?100:n+se(n,e),a.uRingAt.value.set(...t.at),ao.forEach(({tilt:t,spin:n,pace:r},i)=>s[i].rotation.set(t+.16*Math.sin(e.seconds*.06*r),0,n+e.seconds*.018*r))}}}(n,r,x),le=function(e,t,n){let r=()=>({value:new c}),a=new h,o={...n,uTime:t.uTime,uTiles:t.uTiles,uKey:r(),uAmbient:r(),uWay:r(),uPale:r(),uDeep:r(),uHaze:r(),uSpire:r(),uWide:{value:1}},l=new s({vertexShader:ru,fragmentShader:iu,uniforms:o}),u=new i(function(){let e=new Float32Array(34560),t=[];for(let n=0;n<ul;n++)for(let r=0;r<Z;r++)if(e.set([r/95*2-1,n/119,0],(n*Z+r)*3),n<119&&r<95){let e=n*Z+r;t.push(e,e+1,e+Z+1,e,e+Z+1,e+Z)}let n=new O;return n.setAttribute(`position`,new _(e,3)),n.setIndex(t),n}(),new s({vertexShader:tu,fragmentShader:nu,uniforms:o})),d=t=>new i(N(e.get(t)),l),f=d(`needles`),p=d(`needles-wide`);return u.frustumCulled=!1,a.add(u,f,p),{group:a,update(e,t,n){f.visible=t,p.visible=!t;let r=e.keyStrength*.27,i=e.ambientStrength*1.05;o.uKey.value.set(...e.key).multiplyScalar(r),o.uAmbient.value.set(...e.ambient).multiplyScalar(i),o.uWay.value.set(...e.keyFrom),V(o.uPale,e.cloud),V(o.uDeep,e.deep),V(o.uHaze,e.haze),V(o.uSpire,e.spire),o.uWide.value=n*1.3+.08}}}(n,r,x),M=function(e,t){let n=new h,r={value:new c(0,0,-1)};return n.add(P(function(){let e=[],t=[];sc.forEach((n,r)=>{for(let i=0;i<Y;i++){let a=i/Y*Math.PI*2,o=(i+1)%Y;e.push(J[0]+Math.sin(a)*n,0,J[2]+Math.cos(a)*n),r>0&&t.push((r-1)*Y+i,r*Y+i,r*Y+o,(r-1)*Y+i,r*Y+o,(r-1)*Y+o)}});let n=new O,r=e.length/3;return n.setAttribute(`position`,new _(Float32Array.from(e),3)),n.setAttribute(`normal`,new _(Float32Array.from({length:r*3},(e,t)=>+(t%3==1)),3)),n.setAttribute(`color`,new _(new Float32Array(r*4).fill(0),4)),n.setIndex(t),n}(),H(t,{...lc,uniforms:{uStarWay:r}}),{receives:!0}),P(N(e.get(`kerb`)),H(t,{name:`snowy`,color:cc}),{casts:!0,receives:!0})),{group:n,update(e){r.value.set(...e).normalize()}}}(n,r),at=function(e,t){let n=new h,r=(r,i,a={})=>{let o={value:0},s={...i,uniforms:{...i.uniforms,uBlend:o}},c=H(t,s,a),l=di(t,s),u=function(e,t){let n=Q.map((n,r)=>N(e.get(`${t}-${r}`)));return n.slice(0,-1).map((e,t)=>{let r=n[t+1],i=e.clone();for(let t of[`position`,`normal`,`color`])i.setAttribute(t,e.getAttribute(t));return i.setAttribute(`aNext`,r.getAttribute(`position`)),i.setAttribute(`aNextNormal`,r.getAttribute(`normal`)),i.setAttribute(`aNextColor`,r.getAttribute(`color`)),i})}(e,r).map(e=>{let t=P(e,c,{casts:!0,receives:!0,shape:l});return t.frustumCulled=!1,t});return n.add(...u),e=>{let t=Math.min(u.length-1,Math.floor(e));u.forEach((e,n)=>{e.visible=n===t}),o.value=e-t}},i={uLongCape:{value:1},uSewn:{value:new Float32Array($)}},a=r(`body`,cd),o=r(`arms`,cd),s=r(`cape`,{...ld,uniforms:i},{side:2}),c=P(N(e.get(`staff`)),H(t,{name:`plain`}),{casts:!0});return n.add(c),{group:n,update(e){var t=uu(e);let r={body:t,arms:nd(e),staff:td(e),high:du(t,e=>e.high),yaw:du(t,e=>e.yaw),cape:du(t,e=>e.cape)},l=Math.min(tf.length-2,Math.floor(r.body)),u=tf[l]+(tf[l+1]-tf[l])*(r.body-l),{high:d,yaw:f,staff:p}=r;a(r.body),o(r.arms),s(r.body),i.uLongCape.value=r.cape;for(let t=0;t<$;t++)i.uSewn.value[t]=e.finaleMs>0?1:ad(t,e);n.position.set(...k),n.scale.setScalar(d),n.rotation.y=f,c.visible=p>.01,c.position.set(dd,0,u),c.scale.set(Math.min(1,p*1.6),Math.max(.01,p),Math.min(1,p*1.6));let m=dd*p,h=ud[1]+(ef-ud[1])*p,g=ud[2]+(u-ud[2])*p,_=Math.cos(f),v=Math.sin(f);return{at:[k[0]+(_*m+v*g)*d,k[1]+h*d,k[2]+(_*g-v*m)*d],shine:Math.max(rd(e),p),high:d,inStaff:p}}}}(n,r),ot=function(e){let t=new h,n=(e=0)=>({value:e}),r=e.uTime,a=n(1e3),o=n(.3),f={uTime:r,uPixels:a,uHalf:o,uMany:n()},p={uTime:r,uHalf:o,uMany:n()},m={uTime:r,uPixels:a,uOpen:n(),uRadius:n(1),uFrom:{value:new c}},g={uSpot:{value:[0,0,0,1]},uTint:{value:new c}},v=(e,t,n)=>{let r=new l(e,t);return r.frustumCulled=!1,r.renderOrder=n,r.onBeforeRender=e=>{a.value=e.domElement.height},r},b=v(new O().setAttribute(`position`,new _(ls(co,3,881),3)),new s({vertexShader:ts,fragmentShader:ns,uniforms:f,transparent:!0,depthWrite:!1}),22),x=v(function(){let e=new Float32Array(uo*3),t=new Float32Array(uo*3),n=[u,[1,.77,.38],[.52,.8,1],[1,.53,.63]],r=new O;for(let r=0;r<uo;r++){let i=e=>E(910+e,r),a=i(0)*Math.PI*2,o=.12+2.3*i(1)**1.3;e.set([Math.cos(a)*o,Math.sin(a)*o,i(2)],r*3),t.set(n[Math.floor(i(3)*4)],r*3)}return r.setAttribute(`position`,new _(e,3)),r.setAttribute(`aTint`,new _(t,3)),r}(),new s({...K,vertexShader:as,fragmentShader:os,uniforms:m}),13),S=eo();S.setAttribute(`aOwn`,new y(ls(lo,4,883),4).setUsage(re)),S.instanceCount=lo;let C=new i(S,new s({vertexShader:rs,fragmentShader:is,uniforms:p,side:2})),w=new i(eo(),new s({...K,vertexShader:ss,fragmentShader:cs,uniforms:g})),T=ct(A+6,`halo`),D=ct(90,`spark`);C.frustumCulled=w.frustumCulled=!1,w.renderOrder=21,t.add(b,x,C,w,T.mesh,D.mesh);let ee=(e,t)=>{let n=on(e.finaleMs);if(D.begin(),n>0)for(let r=0;r<84;r++){let i=E(661,r),a=(E(662,r)+e.seconds*(.22+.16*i))%1,o=i*40+a*7,s=.62*(1.05-.6*a)+.12*i;D.add(k[0]+Math.cos(o)*s,.05+a*2.5,k[2]+Math.sin(o)*s,.022+.034*i,F(t,u,i),n*Math.sin(a*Math.PI)**.6)}D.end()};return{group:t,update(e,t,n,r,i,a){let s=e.finaleMs>0,c=G(e),l=F(t.crownIn,u,.3),{at:h,shine:_,inStaff:v,high:y}=r,S=1+.05*Math.sin(e.seconds*2.3),E=on(e.finaleMs);o.value=i,f.uMany.value=s?I(2600,600,e.finaleMs):I(.8,.93,e.progress),b.visible=f.uMany.value>0,p.uMany.value=s?I(4200,9500,e.finaleMs):0,C.visible=p.uMany.value>0,m.uOpen.value=s?tn(e.finaleMs):0,m.uRadius.value=n.radius,m.uFrom.value.set(...n.at),x.visible=m.uOpen.value>0,g.uSpot.value=[...h,y*d(.4,.23,v)*(.55+.45*_)*S],g.uTint.value.set(...F(l,u,.4)).multiplyScalar(_*1.15),w.visible=_>.01,T.begin(),T.add(n.at[0],n.at[1],n.at[2]+n.radius*.2,n.radius*(s?.9:c*1.55+.35),t.crownIn,s?.3*I(1300,3600,e.finaleMs):.2),T.add(h[0],h[1],h[2],y*d(.36,.17,v)*S,l,d(.42,.34,v)*_),E>0&&T.add(k[0],1,k[2],2,l,.55*E);for(let e=0;e<A;e++){let t=a(e);T.add(...t.at,t.size*.24,io[e],.62*t.lit)}T.end(),ee(e,l)}}}(r),st=cl(n.get(`branches`)),L={uSize:{value:1},uDepth:{value:6}},ut=function(e,t,n){let r={value:1},i={...tp,uniforms:{...n,uThick:r}},a=P(function(e){let t=[],n=[],r=[],i=[],a=[],o=[],s=new c,l=new c,u=new c,d=new c;for(let{line:c,from:f,to:p,depth:m,foot:h}of e){let[e,g]=df[m],_=new si([...c],!1,`catmullrom`,.5),v=c[0],y=t.length/3,b=_.getLength();s.set(1,0,0);for(let c=0;c<e+ep.length;c++){let x=Math.min(1,c/(e-1)),S=_.getPoint(x),[C,w]=ep[c-e]??[0,1];_.getTangent(x,u),S.addScaledVector(u,C*p),Math.abs(s.dot(u))>.95&&s.set(0,0,1),s.addScaledVector(u,-s.dot(u)).normalize(),l.crossVectors(u,s);for(let e=0;e<=g;e++){let u=e/g*Math.PI*2;if(d.copy(s).multiplyScalar(Math.cos(u)).addScaledVector(l,Math.sin(u)),t.push(S.x,S.y,S.z),n.push(d.x,d.y,d.z),i.push(v.x,v.y,v.z),a.push((f+(p-f)*x+Math.max(0,h*.94-f)*Math.exp(-((x*b/(h*1.7+.001))**2)))*w,m,x),r.push(e/g*4,b*x*3+m),c>0&&e>0){let t=y+c*(g+1)+e;o.push(t-1,t-g-2,t-g-1,t-1,t-g-1,t)}}}}let f=new O,p=(e,t,n)=>f.setAttribute(e,new _(Float32Array.from(t),n));return p(`position`,t,3),p(`normal`,n,3),p(`uv`,r,2),p(`aRoot`,i,3),p(`aWood`,a,3),f.setAttribute(`color`,new _(new Float32Array(t.length/3*4),4)),f.setIndex(o),f}(e),H(t,i),{casts:!0,receives:!0,shape:di(t,i)});return a.frustumCulled=!1,{mesh:a,update({thick:e}){r.value=e}}}(st,r,L),rn=function(e,t,n,r){let i=function(e){let t=new Float32Array(B*3),n=new Float32Array(B*3),r=new Float32Array(B*3),i=new Float32Array(B*4),a=new Float32Array(B*2),o=new c,s=af.map(([,t,n])=>e.filter(e=>e.depth>=t&&e.depth<=n));for(let e=0;e<B;e++){let c=t=>E(nf+t,e),l=s[af.findIndex(([e])=>c(0)<e)],{line:u,depth:d}=l[Math.floor(c(1)*l.length)],f=(.15+.85*c(2))*(u.length-1),p=Math.min(u.length-2,Math.floor(f));o.lerpVectors(u[p],u[p+1],f-p),t.set([o.x+(c(3)+c(4)-1)*rf*1.6,o.y+(c(5)+c(6)-1)*rf*1.6,o.z+(c(7)+c(8)-1)*rf*1.6],e*3),n.set(u[0].toArray(),e*3);let m=c(9)*Math.PI*2,h=Math.abs(Math.sqrt(-2*Math.log(1-c(10)*.999))*Math.cos(c(11)*6.2832))*2.1+.15;r.set([Math.sin(m)*h-.7-.5*h*c(12),Math.cos(m)*h*.85+.75,c(13)*6.2832],e*3),i.set([c(14),c(15),c(16),c(17)],e*4),a.set([d,(e+.5)/B],e*2)}return[new y(t,3),new y(n,3),new y(r,3),new y(i,4),new y(a,2)]}(t),a={...r,uClock:{value:[0,0,0,1]},uTreeAt:{value:new c}},s=(t,r,{from:s,to:c},l)=>{let u={uGrown:{value:0},uFalls:{value:1},uLies:{value:1},uFall:{value:new o(s,c)},uBig:{value:l},uGreen:{value:0},uTurned:{value:0},uWither:{value:0},uAgain:{value:0}},d={...r,uniforms:{...a,...u}},f=N(e.get(t)),p=new ue;p.instanceCount=B,p.setIndex(f.index);for(let[e,t]of Object.entries(f.attributes))p.setAttribute(e,t);uf.forEach((e,t)=>p.setAttribute(e,i[t]));let m=P(p,H(n,d,{side:2}),{casts:!0,receives:!0,shape:di(n,d)});return m.frustumCulled=!1,{mesh:m,u}},l=s(`leaf`,cf,lr,.098),u=s(`blossom`,lf,ur,.088);return{meshes:[l.mesh,u.mesh],update(e,t){let n=e.finaleMs>0,{progress:r}=e,i=ei(e),o=ti(e);a.uClock.value=[e.elapsedMs,e.settleMs,e.stoodAtMs,e.durationMs].map(e=>e/1e3),a.uTreeAt.value.set(...t);let s=l.u,c=u.u;s.uGrown.value=Math.max(i,o),s.uGreen.value=i,s.uTurned.value=ni(e),s.uWither.value=I(.8,.92,r),s.uLies.value=n?0:1-I(.88,.95,r),c.uGrown.value=dr(e),c.uFalls.value=+!n,c.uAgain.value=+!!n,c.uLies.value=1-I(.5,.6,r),l.mesh.visible=!n&&s.uGrown.value>0&&r<.95,u.mesh.visible=c.uGrown.value>0&&(n||r<.6)}}}(n,st,r,L),an=function(e,t){let n=()=>({value:new c}),r=new h,i={uLow:n(),uHigh:n()},a={uPetal:n(),uOpen:{value:0}},o=t=>N(e.get(t)),s=il(nt(o(`flower`),H(t,{...rl,uniforms:a},{side:2}),el),el,611,.17,[.034,.058]);return r.add(P(o(`earth`),H(t,{name:`snowy`,color:cc}),{receives:!0}),il(nt(o(`blade`),H(t,{...nl,uniforms:i},{side:2}),dc,{receives:!0}),dc,tl,0,[.14,.34]),s),{group:r,update(e){let{low:t,high:n,flower:r,flowers:o}=oc(e);V(i.uLow,t),V(i.uHigh,n),V(a.uPetal,r),a.uOpen.value=o,s.visible=o>.001}}}(n,r),R=new h;return R.add(an.group,ut.mesh,...rn.meshes),a.add(g.mesh,v.mesh,b.group,j.group,le.group,M.group,R,at.group,ot.group),{scene:a,views:ee,sun:f.key,sway:.35,clip:S,look:(e,t,n)=>ce(t,n,dt(e.finaleMs,e.calm),C(e)),update(e,{shape:n,view:i,camera:a}){let o=cn({...e,started:e.phase!==`ready`,tall:m(n)}),s=t(o.progress,o.finaleMs),l=de(n),u=function(e,t,n){e.updateMatrixWorld();let r=t=>new c(...t).project(e),i=r(t.at),a=r([t.at[0],t.at[1]+t.radius,t.at[2]]),o=e.getWorldDirection(new c);return{x:i.x*n,y:i.y,r:Math.hypot((a.x-i.x)*n,a.y-i.y),horizon:new c(e.position.x+o.x*1e4,e.position.y,e.position.z+o.z*1e4).project(e).y}}(a,l,n),d=Math.tan(i.fov*Math.PI/360)*n,p=w(n),h=cr(o);f.update({...s,keyStrength:s.keyStrength*ap}),g.update(o,s,u,n),v.update(o,s,u,n),b.update(o,s,u,n),x.uRingSight.value.set(u.x,u.y,u.r),x.uRingShape.value=n,x.uStarSize.value=G(o),j.update(o,l),le.update(s,o.tall,d),M.update(l.at),L.uSize.value=h.size,L.uDepth.value=h.depth,R.position.set(...p),ut.update(h),rn.update(o,p),an.update(o);let _=at.update(o);(function(e,t,n,r,i){e.uTime.value=t.seconds,e.uSnow.value=ri(t),e.uGold.value=.4,V(e.uSkyTop,n.sky2),V(e.uSkyLow,n.sky0),e.uGlowing.value.set(...n.key).multiplyScalar(n.keyStrength*.34);let a=(t,n,r,i)=>{e.uLampAt.value[t].set(...n,r),e.uLampColor.value[t].set(...i)};a(oi.star,r.at,r.radius**2*(.35+.55*G(t)),n.crownIn),a(oi.held,[i.at[0],i.at[1]+.05,i.at[2]+.1],.55*i.shine,n.crownIn)})(r,o,s,l,_),ot.update(o,s,l,_,d,e=>j.gem(e,l))}}}export{op as createStar};