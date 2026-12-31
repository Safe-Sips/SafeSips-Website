const head = `#version 300 es
precision highp float;precision highp int;
// like smoothstep, but also defined when a > b
float sst(float a,float b,float v){float t=clamp((v-a)/(b-a),0.,1.);return t*t*(3.-2.*t);}`;

// A small photo studio: soft boxes around the object. Everything glossy reflects this.
const env = `
float bx(float v,float a,float b,float s){return sst(a-s,a+s,v)*(1.-sst(b-s,b+s,v));}
vec3 env(vec3 d,float r){
  float a=atan(d.x,d.z),e=d.y,s=mix(.018,.42,r),k=mix(1.,.42,r);
  vec3 c=mix(vec3(.30,.10,.42),vec3(.80,.72,1.),sst(-1.,1.,e))*.30;
  c+=vec3(1.)*bx(a,-1.35,-.82,s)*bx(e,-.62,.80,s)*2.1*k;
  c+=vec3(1.,.86,.95)*bx(a,.98,1.22,s)*bx(e,-.7,.55,s)*1.3*k;
  c+=vec3(1.)*bx(e,.60,.83,s)*bx(a,-1.1,1.1,s*2.)*1.5*k;
  return c;
}
float h11(float p){p=fract(p*.1031);p*=p+33.33;p*=p+p;return fract(p);}`;

export const tubeV = `${head}
in vec2 ij;uniform highp sampler2D tP;uniform mat4 viewMatrix,projectionMatrix;uniform vec2 uShift;uniform float uGrow;
out vec3 vN,vT,vP;out float vS,vR,vG;
void main(){
  int i=int(ij.x);
  vec4 b=texelFetch(tP,ivec2(i,0),0),a=texelFetch(tP,ivec2(max(i-1,0),0),0),c=texelFetch(tP,ivec2(min(i+1,2047),0),0);
  vG=b.w<0.?1.:0.;if(a.w<0.)a=b;if(c.w<0.)c=b;
  vec3 d=c.xyz-a.xyz;float l=max(length(d),1e-3);vec3 T=d/l;
  vec3 B=normalize(cross(T,vec3(0,0,1))+vec3(1e-5,0,0)),N=cross(B,T),q=B*cos(ij.y)+N*sin(ij.y);
  float r=max(b.w,0.);
  vN=normalize(q-T*clamp((max(c.w,0.)-max(a.w,0.))/l,-3.,3.));vT=T;vR=r;vS=texelFetch(tP,ivec2(i,1),0).x;
  vP=b.xyz+q*r*uGrow+vec3(uShift,0.);
  gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);
}`;

export const shadowF = `${head}
uniform vec4 uCol;in float vG;out vec4 o;void main(){if(vG>0.)discard;gl_FragDepth=.9999;o=uCol;}`;

export const tubeF = `${head}
in vec3 vN,vT,vP;in float vS,vR,vG;out vec4 o;
uniform vec3 cameraPosition;uniform float uCell,uFront,uSwap,uTime,uFizzA,uFizzB;
uniform vec3 uA[3],uB[3];
${env}
void main(){
  if(vG>0.)discard;
  vec3 V=normalize(cameraPosition-vP),T=normalize(vT),N=normalize(vN);
  vec3 Vp=normalize(V-T*dot(V,T)),side=cross(T,Vp),Np=normalize(N-T*dot(N,T)+1e-5);
  float b=dot(Np,side),x=abs(b),fw=fwidth(b)*1.1+1e-4,ri=.80,q=clamp(x/ri,0.,1.),z=sqrt(1.-q*q);
  // which drink is in this stretch of tube
  float sw=clamp((uSwap+1.5-vS)/3.,0.,1.);
  vec3 deep=mix(uB[0],uA[0],sw),body=mix(uB[1],uA[1],sw),lite=mix(uB[2],uA[2],sw);float fizz=mix(uFizzB,uFizzA,sw);
  // liquid, seen as a lens inside the glass wall
  float f=uFront+vR*.55*(z-1.)+sin(uTime*2.4)*vR*.05,fs=fwidth(vS)+.4;
  float m=sst(ri+fw,ri-fw,x)*sst(f+fs,f-fs,vS);
  float up=dot(side*b/ri+Vp*z,vec3(.25,.85,.45));
  vec3 L=mix(deep,body,sst(0.,.62,z));
  L=mix(L,lite,sst(.12,1.,up)*.62*z+.10);
  L=mix(L,deep,sst(.72,1.,q)*.55);
  L=mix(L,lite,sst(vR*.34,0.,f-vS)*.75);
  for(int k=0;k<2;k++){
    float cl=uCell*(k==0?1.35:.72),t=vS+uTime*(k==0?-34.:-21.),id=floor(t/cl),h=h11(id+float(k)*71.);
    if(h<fizz){vec2 p=vec2((fract(t/cl)-.5)*cl,(b/ri-(h11(id*1.7+3.)-.5)*1.15)*vR*ri);
      float r=uCell*(k==0?.17:.10)*(.55+h11(id+9.)),d=length(p),g=fwidth(d)+.01;
      L=mix(L,lite*1.08,(sst(r+g,r-g,d)*.42+sst(g+.6,0.,abs(d-r))*.5)*z);}}
  // glass
  vec3 R=reflect(-V,N);float nv=max(dot(N,V),0.),F=.05+.95*pow(1.-nv,4.);vec3 s=env(R,0.);
  vec3 rim=vec3(.12,.05,.30),tint=vec3(1.);
  float wall=sst(.70,1.,x),line=sst(.055,0.,abs(x-ri-.02));
  float ga=.20+wall*.30+line*.18+sst(.93,1.,x)*.36;
  vec3 gc=mix(tint,rim,clamp(wall*.62+line*.3+sst(.9,1.,x)*.4,0.,1.));
  float al=mix(ga,1.,m);vec3 c=mix(gc*ga,L,m);
  float lum=dot(s,vec3(.33));float sp=sst(.45,1.5,lum)*mix(.80,.62,m);
  c=c*(1.-sp)+s/max(lum,1.)*sp*1.02;al=al+(1.-al)*sp;
  c+=rim*F*.10*al;
  o=vec4(c,al);
}`;

export const meshV = `${head}
in vec3 position,normal;in float u;uniform mat4 modelMatrix,viewMatrix,projectionMatrix;
out vec3 vN,vP,vL;out float vU;
void main(){vL=position;vU=u;vec4 p=modelMatrix*vec4(position,1.);vP=p.xyz;vN=mat3(modelMatrix)*normal;gl_Position=projectionMatrix*viewMatrix*p;}`;

// The pen: matte black, light ring, translucent tip.
export const penF = `${head}
in vec3 vN,vP,vL;in float vU;out vec4 o;uniform vec3 cameraPosition,uRing;uniform float uGlow;
${env}
void main(){
  vec3 N=normalize(vN),V=normalize(cameraPosition-vP),R=reflect(-V,N);float nv=max(dot(N,V),0.),F=pow(1.-nv,3.5);
  float fw=fwidth(vU)+1e-5;
  float ring=vU<2.?sst(.396-fw,.396+fw,vU)*sst(.4185+fw,.4185-fw,vU):0.;
  float tip=sst(.105+fw,.105-fw,vU),line=sst(.0022+fw,.0022,abs(vU-.905)),clip=step(2.,vU);
  vec3 m=env(R,.62),g=env(R,mix(.03,.7,step(2.,vU)));
  float gr=h11(dot(floor(vL.xy*2600.),vec2(1.,57.)))*.012;
  vec3 c=vec3(.040,.034,.062)+gr+m*.105+F*vec3(.34,.24,.62)*.55;
  c=mix(c,vec3(.055,.045,.085)+g*.12+F*.06,clip);
  c=mix(c,vec3(.47,.40,.60)*(.55+.5*nv)+g*.34+F*.3,tip);
  c=mix(c,vec3(.5)+g*.6,line);
  vec3 rc=uRing*(1.02+.12*nv);c=mix(c,rc,ring);
  float hal=exp(-abs(vU-.407)*46.)*(1.-ring)*step(vU,2.);c+=uRing*hal*uGlow*(.30+.5*F);
  o=vec4(c,1.);
}`;
