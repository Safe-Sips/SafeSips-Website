// The SAFE SIPS lettering in glass. Every letter is one flat piece the size of its box. A small texture, made once, says for every point how far it is from the letter's
// centre lines and which way is out; from that a pixel knows where on the round glass it lies. One shape per letter, so nothing overlaps and there are no joints to see.
import { Geometry, Texture } from 'ogl';
import { WORDS, RADIUS, bake } from '../logo.mjs';
import { head, material, JUICE, SHADOW } from './glass.js';

const U = (value) => ({ value }), clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const ALL = WORDS.flatMap((w, wi) => w.letters.map((strokes) => ({ strokes, wi }))), LAST = ALL.length - 1, END = ALL[LAST].strokes[0];
const STEP = 2, RUN = RADIUS * 2; // size of a texel; how far the last S is drawn on past its end, so its walls run straight through the cut

// Where the last letter ends and the long tube takes over: the end point p, a point q just before it (gives the direction; so close that the curve on to the tube leaves p exactly that way) and the radius there. Page pixels.
export function tail(L) {
  const w = WORDS[1], b = L.words[1], k = b.w / w.box[2], at = ([x, y]) => [b.x + (x - w.box[0]) * k, b.y + (y - w.box[1]) * k];
  return { p: at(END.at(-1)), q: at(END.at(-1).map((v, i) => v + (END.at(-2)[i] - v) * 0.3)), rad: RADIUS * k };
}

const CUT = (RADIUS * 0.1).toFixed(1); // the last S reaches this far over the start of the tube, whose first ring already turns a little

const vertex = `${head}
in vec4 at;in float id;uniform mat4 viewMatrix,projectionMatrix;uniform vec3 uWord[2];uniform vec2 uShift;uniform float uTop;
out vec3 vP;out vec2 vA,vF;flat out int vI;flat out float vK;
void main(){
  vI=int(id);vec3 w=uWord[vI/4];vK=w.z;vA=at.xy;vF=at.zw;
  vP=vec3(w.xy+at.xy*w.z,0.);vP.y=uTop-vP.y;vP.xy+=uShift;
  mat4 m=projectionMatrix*viewMatrix;gl_Position=m*vec4(vP,1.);
  vec4 f=m*vec4(vP.xy,${(RADIUS * 1.2).toFixed(1)}*w.z,1.);gl_Position.z=f.z/f.w*gl_Position.w; // as deep as the front of the glass: where a letter is, the tube behind it is not drawn a second time
}`;

// What a pixel is on: x = 0 on the centre line, 1 on the edge; a = the way out to that edge; px = how much x changes per pixel; s = px to go to the end of the stroke; c = how much of the pixel is glass.
const shape = `
in vec3 vP;in vec2 vA,vF;flat in int vI;flat in float vK;out vec4 o;
uniform highp sampler2D tF;uniform vec3 cameraPosition;uniform vec2 uSize;uniform vec4 uTurn[8]; // per letter: foot, lean, height of the drink
vec2 a,u,q;float x,px,s,c,g,w;vec3 V,Vp;vec4 f;
// the first look: far from the glass there is nothing more to work out
void near(){
  vec2 r=vA-uTurn[vI].xy;w=uTurn[vI].z*(vI==${LAST}?sst(0.,${(RADIUS * 6).toFixed(1)},length(r)):1.);
  q=(vF+vec2(r.y,-r.x)*w/${STEP.toFixed(1)}+.5)*uSize;f=texture(tF,q);s=f.w*vK;
  if(f.z>1.25||(vI==${LAST}&&s<-${CUT}*vK))discard;
}
void edge(){px=max(length(vec2(dFdx(x),dFdy(x))),1e-4);c=clamp((1.-x)/px+.5,0.,1.);if(c<=0.)discard;}
void look(){
  near();vec2 m=texture(tF,q+vec2(0.,.5)).xy;m.y=-m.y;u=vec2(f.x+f.y*w,-f.y+f.x*w);g=length(u);
  V=normalize(cameraPosition-vP);Vp=normalize(vec3((V.xy+vec2(dot(m,V.xy),dot(vec2(m.y,-m.x),V.xy)))*.5,V.z)); // the part of V along the tube taken out
  // close to the centre line \`u\` is too short to give a direction, so there it comes from m; and the distance has a kink there, u has not
  vec2 n=normalize(m.x>0.?vec2(1.+m.x,m.y):vec2(m.y,1.-m.x));float t=dot(u,n),k=sst(.35,.12,g)*sst(.8,.97,length(m));
  a=normalize(mix(u/max(g,1e-4),t<0.?-n:n,k)+1e-6);x=mix(mix(g,abs(t),k),f.z,sst(.15,.5,f.z))*Vp.z;edge();
}`;

// Marks where the letters are without drawing anything, so their flat shadow does not show through the glass.
const maskF = `${head}${shape}
void main(){near();if(f.z>.98)discard;gl_FragDepth=.9998;o=vec4(0.);}`;

const shadowF = `${head}${shape}
uniform vec4 uCol;void main(){near();x=f.z/1.04;edge();gl_FragDepth=.9999;o=uCol*c;}`;

const glassF = `${head}${material}${shape}
uniform float uFront;
void main(){
  look();
  float R=${RADIUS.toFixed(1)}*vK,wet=uTurn[vI].w-vP.y;
  if(vI==${LAST})wet=min(wet,uFront+s); // the drink leaves through the end of the last letter
  x=min(x,1.);vec3 b=vec3(a,0.);b=normalize(b-Vp*dot(b,Vp));
  // where strokes meet, the way out turns fast from one pixel to the next: that counts as change too, or thin highlights break up into dots
  float turn=length(vec2(determinant(mat2(dFdx(u),u)),determinant(mat2(dFdy(u),u))))/max(g*g,1e-3);
  o=glass(normalize(b*min(g,x)+Vp*sqrt(max(1.-x*x,0.))),V,Vp,b,x,px+min(turn*.8,.2)*sst(.7,.3,x),R,wet,px*R,vec2(-s,dot(u,vec2(1.))*R),0.)*c;
}`;

export const programs = [[vertex, maskF], [vertex, shadowF], [vertex, glassF]];

export function createLetters(gl, add) {
  // one tile per letter, side by side: the shape in the upper half, `m` below it
  const tiles = ALL.map(({ strokes }, i) => bake(strokes, STEP, i === LAST ? RUN : 0)), W = tiles.reduce((a, t) => a + t.w, 0), H = Math.max(...tiles.map((t) => t.h));
  const data = new Float32Array(W * H * 8), at = [], ids = [], index = []; let x = 0;
  tiles.forEach((t, i) => {
    for (let j = 0; j < H; j++) for (let k = 0; k < t.w; k++) { const q = Math.min(j, t.h - 1) * t.w + k, a = (j * W + x + k) * 4, b = a + W * H * 4; data[a] = t.u[q * 2]; data[a + 1] = t.u[q * 2 + 1]; data[a + 2] = t.d[q]; data[a + 3] = t.len - t.along[q]; data[b] = t.m[q * 2]; data[b + 1] = t.m[q * 2 + 1]; }
    const [bx, by] = WORDS[ALL[i].wi].box, n = i * 4; index.push(n, n + 2, n + 1, n + 1, n + 2, n + 3);
    for (const j of [0, t.h - 1]) for (const k of [0, t.w - 1]) { at.push(t.x0 - bx + k * STEP, t.y0 - by + j * STEP, x + k, j); ids.push(i); }
    t.x = t.x0 - bx; t.y = t.y0 - by; x += t.w;
  });
  const tex = new Texture(gl, { image: data, width: W, height: H * 2, internalFormat: gl.RGBA16F, format: gl.RGBA, type: gl.FLOAT, minFilter: gl.LINEAR, magFilter: gl.LINEAR, generateMipmaps: false, flipY: false, wrapS: gl.CLAMP_TO_EDGE, wrapT: gl.CLAMP_TO_EDGE });
  const quads = new Geometry(gl, { at: { size: 4, data: new Float32Array(at) }, id: { size: 1, data: new Float32Array(ids) }, index: { data: new Uint16Array(index) } });
  // the point each letter leans around: its foot, or for the last S the joint with the tube. In px of the artwork, from the corner of its word
  const pad = RADIUS * 0.6, foot = tiles.map((t, i) => (i === LAST ? [END.at(-1)[0] - WORDS[1].box[0], END.at(-1)[1] - WORDS[1].box[1]] : [t.x + (t.w * STEP) / 2, t.y + t.h * STEP - pad]));
  const turn = foot.map((f) => [...f, 0, 0]), speed = new Float32Array(8), word = [[0, 0, 1], [0, 0, 1]];
  const both = { tF: U(tex), uSize: U([1 / W, 0.5 / H]), uWord: U(word), uTop: U(0), uTurn: U(turn) }, su = { ...both, uShift: U([0, 0]), uCol: U(SHADOW.color) }, gu = { ...both, uShift: U([0, 0]), uC: U(JUICE), uTime: U(0), uFront: U(0) };
  let glass, mask, shadow, bottom = 0;
  return {
    addShadow: () => { mask = add(quads, maskF, vertex, { ...both, uShift: U([0, 0]) }); shadow = add(quads, shadowF, vertex, su); }, addGlass: () => { glass = add(quads, glassF, vertex, gu); }, // two steps, so all shadows are drawn before any glass
    set(L) { L.words.forEach((b, i) => { word[i] = [b.x, b.y, b.w / WORDS[i].box[2]]; }); su.uShift.value = [L.r * SHADOW.x, L.r * SHADOW.y]; bottom = Math.max(...L.words.map((b) => b.b)) + 80; },
    // the mouse passes (qx, qy) and pushes a letter by (dx, dy)
    nudge(qx, qy, dx, dy) {
      tiles.forEach((t, i) => {
        const [bx, by, k] = word[ALL[i].wi], ax = (qx - bx) / k, ay = (qy - by) / k, u = Math.round((ax - t.x) / STEP), v = Math.round((ay - t.y) / STEP); if (u < 0 || v < 0 || u >= t.w || v >= t.h || t.d[v * t.w + u] > 1.2) return;
        const rx = ax - foot[i][0], ry = ay - foot[i][1]; speed[i] += clamp(((rx * dy - ry * dx) / k) * 1.1e-5, -0.25, 0.25);
      });
    },
    sway(dt) { for (let q = Math.min(6, Math.max(1, Math.round(dt * 120))); q--; ) for (let i = 0; i < 8; i++) { speed[i] += (-turn[i][2] * 330 - speed[i] * 4.5) / 120; turn[i][2] = clamp(turn[i][2] + speed[i] / 120, -0.03, 0.03); } },
    // level: 0 = empty, 1 = full, for all letters or as a list of 8, one per letter in reading order. front: how far the drink is into the tube, in px (below 0: not there yet).
    // time: seconds, for anything that moves.
    frame({ top, time, level, front = 1e4 }) {
      glass.visible = mask.visible = shadow.visible = top < bottom; if (!glass.visible) return;
      both.uTop.value = top; gu.uTime.value = time; gu.uFront.value = front;
      tiles.forEach((t, i) => { const [, by, k] = word[ALL[i].wi], l = level[i] ?? level, lo = top - by - (t.y + t.h * STEP - pad) * k, hi = top - by - (t.y + pad) * k; turn[i][3] = l <= 0 ? -1e5 : l >= 1 ? 1e5 : lo - RADIUS * k * 0.2 + (hi - lo + RADIUS * k) * l; });
    },
  };
}
