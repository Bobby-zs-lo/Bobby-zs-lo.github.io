import{Ei as e,Hi as t,Ki as n,ai as a,oi as i}from"./index-DnnXmLpc.js";import{r}from"./glow-DqO_cHqD.js";var o=`
varying vec2 vAt;
void main() { vAt = position.xy; gl_Position = vec4(position.xy, 0.9999, 1.0); }
`,s=`
uniform vec3 uTop, uMid, uLow;
uniform float uStars, uTime, uShape;
varying vec2 vAt;
${r}/** With fine above 1: a second, denser set of smaller ones. */
vec3 stars(float h, float fine) {
  vec2 grid = vec2(vAt.x * uShape, vAt.y) * 15.0 * fine, cell = floor(grid);
  float pick = chance(cell), size = 0.025 + 0.07 * pow(chance(cell + 1.3), 5.0);
  vec2 spot = vec2(chance(cell + 3.1), chance(cell + 7.7)) * 0.7 + 0.15;
  float star = smoothstep(size, size * 0.3, length(fract(grid) - spot)) * step(0.62, pick);
  return vec3(0.82, 0.88, 1.0) * star * uStars * (0.7 + 0.3 * sin(uTime * (0.7 + pick) + pick * 40.0)) * smoothstep(0.28, 0.65, h);
}
vec3 stars(float h) { return stars(h, 1.0); }
`;function c(r,{top:c=``,cover:l=`0.0`,paint:u}){let d=new i;d.setAttribute(`position`,new a(new Float32Array([-1,-1,0,3,-1,0,-1,3,0]),3));let f={uTop:{value:new n},uMid:{value:new n},uLow:{value:new n},uStars:{value:0},uTime:{value:0},uShape:{value:1},...r},p=`${s}${c}
    void main() {
      float h = vAt.y * 0.5 + 0.5;
      vec3 c = h < 0.48 ? mix(uLow, uMid, smoothstep(0.02, 0.48, h)) : mix(uMid, uTop, (h - 0.48) / 0.52);
      vec2 way = vec2(vAt.x * uShape, vAt.y);
      if (uStars > 0.01) c += stars(h) * (1.0 - ${l});
      ${u}
      gl_FragColor = vec4(c, 1.0);
      #include <colorspace_fragment>
      gl_FragColor.rgb += (chance(gl_FragCoord.xy) - 0.5) / 255.0;
    }`,m=new e(d,new t({vertexShader:o,fragmentShader:p,uniforms:f,depthWrite:!1}));return m.frustumCulled=!1,m.renderOrder=10,{mesh:m,uniforms:r,update({skyTop:e,skyMid:t,skyLow:n,stars:a},i,r){f.uTop.value.set(...e),f.uMid.value.set(...t),f.uLow.value.set(...n),f.uStars.value=a,f.uTime.value=i,f.uShape.value=r}}}export{c as t};