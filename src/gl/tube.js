// A round tube along a line: a flat ribbon that always faces the camera, placed by the vertex shader from a texture, so it can move without rebuilding anything.
// The roundness is worked out per pixel from the position across the ribbon, which stays exact in every bend and gives clean edges.
import { Texture, Geometry } from 'ogl';
import { head, material, JUICE, SHADOW } from './glass.js';

export const SPAN = 2048; // samples the GPU can show at once
const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), U = (value) => ({ value });

// tP, first row: x, y, z, radius. Second row: length so far, the sample that passes over this one (-1 = none) and, unrelated to the column, which piece to draw as number so-and-so.
const vertex = `${head}
in vec3 ij;uniform highp sampler2D tP;uniform mat4 viewMatrix,projectionMatrix;uniform vec3 cameraPosition;uniform vec2 uShift;uniform float uGrow,uPad,uLast;
out vec3 vA,vT,vP;out float vX,vS,vR,vU;
vec4 at(int i,int row){return texelFetch(tP,ivec2(clamp(i,0,${SPAN - 1}),row),0);}
void main(){
  int i=int(at(int(ij.x),1).z);float t=ij.y;
  vec4 a=at(i-1,0),b=at(i,0),c=at(i+1,0),e=at(i+2,0);vec2 q0=at(i,1).xy,q1=at(i+1,1).xy;
  if(i==0||a.w<0.)a=b;
  if(float(i)>=uLast){c=b+vec4(normalize(b.xyz-a.xyz)*(b.w+uPad),0.);q1=vec2(q0.x+b.w+uPad,-1.);} // room for the round end
  if(float(i)>=uLast-1.||e.w<0.)e=c;
  // a smooth curve between samples
  float l=length(c.xyz-b.xyz),t2=t*t,t3=t2*t;vec3 A=normalize(c.xyz-a.xyz)*l,B=normalize(e.xyz-b.xyz)*l;
  vec3 p=b.xyz*(2.*t3-3.*t2+1.)+A*(t3-2.*t2+t)+c.xyz*(3.*t2-2.*t3)+B*(t3-t2);
  vT=normalize((b.xyz-c.xyz)*(6.*t2-6.*t)+A*(3.*t2-4.*t+1.)+B*(3.*t2-2.*t));
  vec3 V=normalize(cameraPosition-p);vA=normalize(cross(vT,V));
  vR=max(mix(b.w,c.w,t),.01);vS=mix(q0.x,q1.x,t);
  vU=q0.y<0.?q1.y:q1.y<0.||abs(q1.y-q0.y)>30.?q0.y:mix(q0.y,q1.y,t);
  float o=vR*uGrow+uPad;vX=ij.z*o/vR;vP=p+vA*ij.z*o+vec3(uShift,0.);
  gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);
  vec4 n=projectionMatrix*viewMatrix*vec4(p+V*vR,1.);gl_Position.z=n.z/n.w*gl_Position.w; // as near as the front of a real tube, for whatever else is on the canvas
}`;

// Keeps the flat shadow from showing through the glass itself: marks where the tube is, without drawing anything.
const maskF = `${head}
uniform float uEnd;in float vX,vS,vR;out vec4 o;void main(){if(length(vec2(vX,max(vS-uEnd,0.)/vR))>.98)discard;gl_FragDepth=.9998;o=vec4(0.);}`;

const shadowF = `${head}
uniform vec4 uCol;uniform float uEnd;in float vX,vS,vR;out vec4 o;void main(){if(length(vec2(vX,max(vS-uEnd,0.)/vR))>1.05)discard;gl_FragDepth=.9999;o=uCol;}`;

const tubeF = `${head}
in vec3 vA,vT,vP;in float vX,vS,vR,vU;out vec4 o;
uniform highp sampler2D tP;uniform vec3 cameraPosition;uniform float uFront,uEnd,uLast;uniform vec2 uDark,uOver;uniform vec3 uWave;uniform float uSize;
${material}
// The edge of the dark section is the .wave of the page, so the glass changes exactly where the background does.
float wave(float x){float u=x/uWave.x*2.,t=fract(u);return uWave.y-uWave.z*(46.+(u<1.?-78.:78.)*t*(1.-t))/80.;}
// What the strand above does to this pixel: x = 1 right behind it, y = how deep in the soft shadow next to it.
// That strand's nearest point is found by walking along it from the sample the tube passes under.
vec2 over(){
  float j=vU;vec4 b;vec2 q,s=vec2(0.);
  for(int n=0;n<3;n++){
    int k=int(clamp(floor(j),0.,uLast-1.));b=texelFetch(tP,ivec2(k,0),0);vec4 c=texelFetch(tP,ivec2(k+1,0),0);if(b.w<0.||c.w<0.)return vec2(0.);
    q=(cameraPosition+(vP-cameraPosition)*((b.z-cameraPosition.z)/(vP.z-cameraPosition.z))).xy-b.xy;vec2 T=c.xy-b.xy;
    float u=dot(q,T)/dot(T,T);j=float(k)+clamp(u,-8.,8.);q-=T*u;s=uOver-T*dot(uOver,T)/dot(T,T);
  }
  float under=sst(b.w,b.w*.94,length(q));return vec2(under,sst(b.w*1.5,b.w*.9,length(q-s))*(1.-under));
}
// A few small bubbles that drift up through the drink. s: px along the tube, y: px across it, wet: px of drink past this point, fw: px per pixel, lit: which side the light is on (-1 to 1).
// The tube is cut into stretches of one length (uSize, not R: that changes along the way and would squash them), each with one bubble or none; the second round has fewer and bigger ones. They shrink away near the front and the first letter, so none is ever cut off.
float h11(float p){p=fract(p*.1031);p*=p+33.33;p*=p+p;return fract(p);}
vec4 bubbles(float s,float y,float wet,float R,float fw,float lit){
  vec4 o=vec4(uC[2],0.);
  for(int k=0;k<2;k++){
    bool big=k==1;float n=float(k)*57.,cell=uSize*(big?9.:4.6),up=uTime*uSize*(big?.75:.5),id=floor((s+up)/cell);if(h11(id+n)>.66)continue;
    float a=h11(id*1.7+n+3.),b=h11(id*2.3+n+7.),c=h11(id*3.1+n+11.),at=(id+.25+.5*a)*cell-up; // its place, size and side
    float r=max(R*(big?mix(.21,.29,b):mix(.11,.16,b)),1.2)*sst(R*.8,R*3.,wet+s-at)*sst(R,R*3.,at);if(r<.4)continue;
    o=bubble(o,vec2(s-at,y-R*((c-.5)*.5-lit*.15+.05*sin(uTime*1.2+b*40.))),r,vec2(-.15,lit*.36),fw);
  }
  return o;
}
void main(){
  vec3 T=normalize(vT),A=normalize(vA),V=normalize(cameraPosition-vP),Vp=normalize(V-T*dot(V,T));
  vec2 p=vec2(vX,max(vS-uEnd,0.)/vR);float x=length(p),fw=length(vec2(dFdx(vX),dFdy(vX)))+1e-4,edge=clamp((1.-x)/fw+.5,0.,1.);
  if(edge<=0.)discard;
  vec3 a=x<1e-3?A:(A*p.x+T*p.y)/x;
  if(uFront-vS>0.)fizz=bubbles(vS,p.x*vR,uFront-vS,vR,fw*vR,dot(A.xy,vec2(-.6,.8)));
  o=glass(a*x+Vp*sqrt(max(1.-x*x,0.)),V,Vp,a,x,fw,vR,uFront-vS,fw*vR,vec2(vS,p.x*vR),step(vP.y,uDark.x+wave(vP.x))*step(uDark.y+wave(vP.x),vP.y))*edge;
  if(vU>=0.){vec2 u=over();o.rgb=mix(o.rgb*mix(vec3(1.),vec3(.95,.70,.58),u.y),vec3(1.,.90,.94)*o.a,u.x*.22);} // paler behind the glass above, darker beside it
}`;

export const programs = [[vertex, maskF], [vertex, shadowF], [vertex, tubeF]];

// `line` is { n, x, y, z, r, s }: page pixels, y down; r = -1 marks a gap.
export function createTube(gl, add) {
  const data = new Float32Array(SPAN * 8), tex = new Texture(gl, { image: data, width: SPAN, height: 2, internalFormat: gl.RGBA32F, format: gl.RGBA, type: gl.FLOAT, minFilter: gl.NEAREST, magFilter: gl.NEAREST, generateMipmaps: false, flipY: false, wrapS: gl.CLAMP_TO_EDGE, wrapT: gl.CLAMP_TO_EDGE, unpackAlignment: 4 });
  // cuts every piece into `n` steps. The glass needs more of them, or its highlight goes jagged where it changes sides in a tight bend.
  const strip = (n) => {
    const ij = new Float32Array(SPAN * (n + 1) * 6), ix = new Uint16Array(SPAN * n * 6);
    for (let i = 0, a = 0, b = 0; i < SPAN; i++) for (let j = 0; j <= n; j++) { for (const side of [-1, 1]) { ij[a++] = i; ij[a++] = j / n; ij[a++] = side; } if (j < n) { const k = (i * (n + 1) + j) * 2; for (const v of [k, k + 1, k + 2, k + 2, k + 1, k + 3]) ix[b++] = v; } }
    return new Geometry(gl, { ij: { size: 3, data: ij }, index: { data: ix } });
  };
  const flat = strip(2), fine = strip(6);
  const last = U(0), end = U(0), su = { tP: U(tex), uShift: U([0, 0]), uGrow: U(1.04), uPad: U(0), uLast: last, uEnd: end, uCol: U(SHADOW.color) };
  const tu = { tP: U(tex), uShift: U([0, 0]), uGrow: U(1), uPad: U(1.5), uLast: last, uEnd: end, uFront: U(0), uTime: U(0), uC: U(JUICE), uDark: U([0, 0]), uWave: U([1, 0, 0]), uOver: U([0, 0]), uSize: U(1) };
  let P, ox, oy, vx, vy, up, ord, i0 = 0, i1 = 0, shadow, tube, mask;
  return {
    addShadow: () => { mask = add(flat, maskF, vertex, tu); shadow = add(flat, shadowF, vertex, su); }, addGlass: () => { tube = add(fine, tubeF, vertex, tu); }, // two steps, so all shadows are drawn before any glass
    get seen() { return i1 - i0; },
    set(line, r) {
      P = line; const n = P.n, w = document.documentElement.clientWidth, h = clamp(w * 0.06, 34, 84); ox = new Float32Array(n); oy = new Float32Array(n); vx = new Float32Array(n); vy = new Float32Array(n);
      su.uShift.value = [r * SHADOW.x, r * SHADOW.y]; tu.uSize.value = r; tu.uOver.value = [r * SHADOW.x * 0.4, r * SHADOW.y * 0.4]; tu.uWave.value = [w, h - 2, h]; end.value = P.total; // the wave's size comes from .wave in style.css
      // far pieces first, so what is behind shows through the glass in front
      ord = Array.from({ length: n }, (_, i) => i).filter((i) => P.r[i] >= 0 && !(P.r[i + 1] < 0)).sort((a, b) => P.z[a] - P.z[b] || a - b);
      // where the tube passes under itself: the nearest sample of the strand above
      up = new Int32Array(n).fill(-1);
      for (let i = 0; i < n; i++) for (let j = 0, best = 1e9; j < n; j += 3) {
        const d = (P.x[i] - P.x[j]) ** 2 + (P.y[i] - P.y[j]) ** 2; if (d < best && d < (P.r[i] + P.r[j] + r * 1.2) ** 2 && P.z[j] > P.z[i] + r * 0.5 && Math.abs(P.s[i] - P.s[j]) > r * 5) { best = d; up[i] = j; }
      }
    },
    // the mouse passes (qx, qy) and pulls the tube along by (dx, dy)
    nudge(qx, qy, dx, dy) { for (let i = i0; i < i1; i++) { const d = Math.hypot(P.x[i] + ox[i] - qx, P.y[i] + oy[i] - qy); if (d < 62) { const f = (1 - d / 62) ** 2 * 13; vx[i] += dx * f; vy[i] += dy * f; } } },
    // springs back. The first sample never moves: it is joined to the last letter.
    sway(dt) {
      for (let q = Math.min(4, Math.max(1, Math.round(dt * 120))), h = 1 / 120; q--; ) { // velocities first, then positions: updating both in one pass blows up
        for (let i = Math.max(i0, 1); i < Math.min(i1, P.n - 1); i++) { vx[i] += ((ox[i - 1] + ox[i + 1] - 2 * ox[i]) * 7600 - ox[i] * 90 - vx[i] * 7) * h; vy[i] += ((oy[i - 1] + oy[i + 1] - 2 * oy[i]) * 7600 - oy[i] * 90 - vy[i] * 7) * h; }
        for (let i = Math.max(i0, 1); i < Math.min(i1, P.n - 1); i++) { ox[i] = clamp(ox[i] + vx[i] * h, -70, 70); oy[i] = clamp(oy[i] + vy[i] * h, -70, 70); }
      }
    },
    // which samples are on a canvas that starts at `top` and is V px high
    window(top, V) { i0 = P.n; i1 = 0; for (let i = 0; i < P.n; i++) if (P.y[i] > top - 120 && P.y[i] < top + V + 120) { if (i < i0) i0 = i; i1 = i + 1; } i1 = Math.min(i1, i0 + SPAN); },
    frame({ top, time, front, dark }) {
      for (let i = i0, o = 0; i < i1; i++, o += 4) { data[o] = P.x[i] + ox[i]; data[o + 1] = top - P.y[i] - oy[i]; data[o + 2] = P.z[i]; data[o + 3] = P.r[i]; data[SPAN * 4 + o] = P.s[i]; data[SPAN * 4 + o + 1] = up[i] >= i0 && up[i] < i1 ? up[i] - i0 : -1; }
      let k = 0; const whole = i1 === P.n; for (const i of ord) if (i >= i0 && (i < i1 - 1 || (whole && i === i1 - 1))) data[(SPAN + k++) * 4 + 2] = i - i0;
      last.value = whole ? i1 - i0 - 1 : 1e6; // only the real end is rounded off
      tex.needsUpdate = true; flat.setDrawRange(0, k * 12); fine.setDrawRange(0, k * 36); tube.visible = shadow.visible = mask.visible = k > 0;
      tu.uFront.value = front; tu.uTime.value = time; tu.uDark.value = dark;
    },
  };
}
