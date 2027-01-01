// What everything on the canvas is made of: clear glass with a drink inside. The letters and the long tube both call `glass()`, so they always match.
export const JUICE = [[1, 0.44, 0.05], [1, 0.53, 0.09], [1, 0.74, 0.27]]; // away from the light, middle, towards the light
export const INNER = 0.88; // the bore, as a share of the outer radius
export const SHADOW = { color: [0.012, 0.004, 0.03, 0.15], x: 0.4, y: -0.8 }; // one flat shadow under everything, moved by this many tube radii (L.r)

export const head = `#version 300 es
precision highp float;precision highp int;
// like smoothstep, but also defined when a > b
float sst(float a,float b,float v){float t=clamp((v-a)/(b-a),0.,1.);return t*t*(3.-2.*t);}`;

export const material = `
uniform vec3 uC[3];uniform float uTime;
vec4 fizz=vec4(0.); // bubbles in the drink, colour and strength: set it before calling glass(), so they lie under the shine and the wall
// One bubble over what is in \`o\`: a paler drop with a light rim and a spark. q: from its middle to this pixel, r: its radius, spark: where the spark sits, in radii, fw: px per pixel.
vec4 bubble(vec4 o,vec2 q,float r,vec2 spark,float fw){
  float d=length(q),rim=sst(r*.5,r*.92,d),s=sst(r*.24+fw*.6,r*.24-fw*.6,length(q-spark*r))*step(2.,r);
  return mix(o,vec4(mix(uC[2],vec3(1.,.93,.74),max(rim*.55,s)),max(mix(.48,.85,rim),s)),sst(r+fw*.7,r-fw*.7,d));
}
// One pixel of a round glass tube, premultiplied. Drawn like an illustration, from the position across the tube alone:
// real reflections jump from one side to the other in the bends, this can't.
//   N   surface normal                    V   towards the camera             Vp  V with the part along the tube removed (unit)
//   a   unit vector from the centre line out to the edge, across the tube    x   0 on the centre line, 1 at the edge       fw  how much x changes per pixel
//   R   outer radius in px                wet px of drink past this point along the tube (below 0 = still empty)           ws  how much wet changes per pixel
//   st  px along the tube and px across it (signed), for anything that moves with the drink                               dk  1 on the dark section, else 0
// \`a\` flips over the centre line, so everything here uses it as x * something(a), which is 0 there, or as x - something(a), which mirrors.
vec4 glass(vec3 N,vec3 V,vec3 Vp,vec3 a,float x,float fw,float R,float wet,float ws,vec2 st,float dk){
  // the light comes from the top left. d: how much this side faces it
  float d=dot(a.xy,vec2(-.6,.8));
  // drink: a bar with a round front, measured in px so its edge is one clean pixel wide everywhere
  float b=R*${INNER.toFixed(3)},c0=b*.85,f=length(max(vec2(x*R-b,-wet)+c0,0.))-c0,m=clamp(.5-f/(fw*R),0.,1.);
  float t=x*d;vec3 L=mix(mix(uC[0],uC[1],sst(-1.,.15,t)),uC[2],sst(-.1,1.15,t));
  L=mix(L,uC[2],.35*sst(.25,1.,sin(st.x*.012-uTime*.8))*sst(0.,240.,st.x)*(1.-x*x)); // slow light drifting along, so a still page is not dead
  L=mix(L,fizz.rgb,fizz.a);
  // glass: clear in the middle, a little lilac towards the edge, one fine outline
  float e=x*x*x,ga=mix(mix(.20,.46,e),mix(.10,.34,e),dk);
  vec3 g=mix(mix(vec3(1.),vec3(.76,.69,1.),e),vec3(.66,.56,1.),dk);
  vec4 c=mix(vec4(g*ga,ga),vec4(L,1.),m);
  float w=max(.05,fw*1.1),o=clamp((x-1.+w)/fw+.5,0.,1.)*mix(.72,.80,dk);
  c=mix(c,vec4(mix(vec3(.23,.12,.48),vec3(.80,.72,1.),dk),1.),o);
  // one crisp highlight along the side that faces the light. It thins out where the tube turns away and comes in on the other side, so it never kinks or curls. A faint one opposite.
  float lit=sst(-.12,.5,d),far=sst(-.12,.5,-d),h=max(.105,fw*.8)*mix(.35,1.,lit);
  float s=sst(h+fw*.8,h-fw*.8,abs(x-.50))*lit*mix(mix(.92,.8,dk),.88,m);
  s=max(s,sst(.03+fw,.03-fw,abs(x-.66))*far*.30*(1.-m));
  return mix(c,vec4(mix(vec3(1.),vec3(1.,.97,.88),m),1.),s);
}`;
