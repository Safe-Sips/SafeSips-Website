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
uniform vec3 cameraPosition;uniform float uCell,uFront,uSwap,uTime,uFizzA,uFizzB,uSoft,uFade;
uniform vec3 uA[3],uB[3];uniform vec4 uEdge;uniform vec4 uDark;
${env}
void main(){
  if(vG>0.)discard;
  vec3 V=normalize(cameraPosition-vP),T=normalize(vT),N=normalize(vN);
  vec3 Vp=normalize(V-T*dot(V,T)),side=cross(T,Vp),Np=normalize(N-T*dot(N,T)+1e-5);
  float b=dot(Np,side),x=abs(b),fw=fwidth(b)*1.1+1e-4,ri=.80,q=clamp(x/ri,0.,1.),z=sqrt(1.-q*q);
  // which drink is in this stretch of tube
  float sw=clamp((uSwap+uSoft-vS)/(2.*uSoft),0.,1.);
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
  float dk=vP.y<uEdge.w?uDark.w:vP.y<uEdge.z?uDark.z:vP.y<uEdge.y?uDark.y:uDark.x;
  vec3 rim=mix(vec3(.12,.05,.30),vec3(.86,.80,1.),dk),tint=mix(vec3(1.),vec3(.70,.60,1.),dk);
  float wall=sst(.70,1.,x),line=sst(.055,0.,abs(x-ri-.02));
  float ga=mix(.20,.12,dk)+wall*.30+line*.18+sst(.93,1.,x)*.36;
  vec3 gc=mix(tint,rim,clamp(wall*.62+line*.3+sst(.9,1.,x)*.4,0.,1.));
  float al=mix(ga,1.,m);vec3 c=mix(gc*ga,L,m);
  float lum=dot(s,vec3(.33));float sp=sst(.45,1.5,lum)*mix(.80,.62,m);
  c=c*(1.-sp)+s/max(lum,1.)*sp*1.02;al=al+(1.-al)*sp;
  c+=rim*F*.10*al;
  o=vec4(c,al)*uFade;
}`;

export const meshV = `${head}
in vec3 position,normal;in float u;uniform mat4 modelMatrix,viewMatrix,projectionMatrix;
out vec3 vN,vP,vL;out float vU;
void main(){vL=position;vU=u;vec4 p=modelMatrix*vec4(position,1.);vP=p.xyz;vN=mat3(modelMatrix)*normal;gl_Position=projectionMatrix*viewMatrix*p;}`;

// The pen: matte black, light ring, translucent tip. uX turns the shell to glass.
export const penF = `${head}
in vec3 vN,vP,vL;in float vU;out vec4 o;uniform vec3 cameraPosition,uRing;uniform float uX,uGlow,uTime;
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
  float a=1.;
  if(uX>.001){
    float w=sst(.55,1.,1.-nv);vec3 gl=vec3(.10,.05,.20)*w+g*.42+F*vec3(1.,.8,.95)*.35;float ga=clamp(.07+w*.62+dot(g,vec3(.33))*.30,0.,1.);
    vec4 X=mix(vec4(gl*1.,ga),vec4(rc,1.)*.92,ring);X=mix(X,vec4(c,1.)*.45,tip*.3);
    o=mix(vec4(c,1.),X,uX);return;}
  o=vec4(c,a);
}`;

// The parts inside the pen: chip and electrodes.
export const partF = `${head}
in vec3 vN,vP,vL;in float vU;out vec4 o;uniform vec3 cameraPosition,uCol;uniform float uFade,uLit;
${env}
void main(){vec3 N=normalize(vN),V=normalize(cameraPosition-vP);vec3 g=env(reflect(-V,N),.18);float d=.55+.45*max(dot(N,normalize(vec3(-.3,.7,.8))),0.);
  o=vec4(uCol*d+g*.32+uCol*uLit,1.)*uFade;}`;

// Tumbler: uKind 0 glass wall, 1 liquid
export const glassF = `${head}
in vec3 vN,vP,vL;in float vU;out vec4 o;uniform vec3 cameraPosition,uC[3];uniform float uKind,uLevel,uTime,uFizz,uBack,uH,uFade;uniform vec2 uSlosh;uniform vec3 uMid;
${env}
void main(){
  vec3 N=normalize(vN),V=normalize(cameraPosition-vP);float nv=dot(N,V);if(nv<0.){N=-N;nv=-nv;}vec3 g=env(reflect(-V,N),.02);
  if(uKind>.5){
    vec2 p=(vP.xz-uMid.xz)/uH;float lv=uLevel+dot(p,uSlosh)*uH+sin(p.x*17.+uTime*2.1)*uH*.0022;
    float d=lv-vP.y;if(d<0.)discard;
    if(uBack>.5){vec3 c=mix(uC[2],uC[1],sst(0.,uH*.5,d)*.8);o=vec4(c,1.)*uFade;return;}
    float x=1.-nv,k=sst(0.,uH*.62,d);vec3 c=mix(mix(uC[2],uC[1],.62),mix(uC[1],uC[0],.45),k);
    c=mix(c,uC[0],sst(.45,1.,x)*.55);
    float bub=0.;{vec2 q=vec2(vL.x*24.,vL.y*15.-uTime*(.35+uFizz*.8));vec2 id=floor(q);float h=h11(id.x*13.+id.y*71.);if(h<uFizz*.5){float r=length((fract(q)-.5-vec2(h11(h*91.)-.5,h11(h*37.)-.5)*.6)*vec2(1.,1.6));bub=sst(.13,.06,r);}}
    c=mix(c,uC[2]*1.08,bub*.7);c=mix(c,uC[2]*1.1,sst(uH*.012,0.,d)*.85);
    float a=.80;o=vec4(c*a,a)*uFade;return;}
  float x=1.-nv,base=sst(.075,.055,vL.y),lip=sst(.978,.99,vL.y);
  float e=sst(.52,1.,x);float a=.05+e*.50+base*.20+lip*.25;vec3 c=mix(vec3(.93,.90,1.),vec3(.15,.06,.33),clamp(e*1.15+base*.35,0.,1.))*a;
  float l=dot(g,vec3(.33)),s=sst(.45,1.4,l)*(uBack>.5?.22:.78)*(1.-.4*base);
  // tall window highlight, as in the product shots
  float az=atan(vL.x,vL.z);if(uBack<.5){float w=bx(az,-.86,-.70,.012)*bx(vL.y,.30,.90,.01)+bx(az,-.62,-.575,.01)*bx(vL.y,.44,.90,.01)+bx(az,.74,.83,.012)*bx(vL.y,.12,.70,.01)*.8;s=max(s*.35,w*.88);}
  c=c*(1.-s)+vec3(1.)*s;a=a+(1.-a)*s;o=vec4(c,a)*uFade;
}`;

export const iceF = `${head}
in vec3 vN,vP,vL;in float vU;out vec4 o;uniform vec3 cameraPosition,uC[3];uniform float uFade;
${env}
void main(){vec3 N=normalize(vN),V=normalize(cameraPosition-vP);float nv=max(dot(N,V),0.);vec3 g=env(reflect(-V,N),.12);
  vec3 c=mix(uC[2],vec3(1.),.55)*(.84+.20*N.y+.08*N.x);c=mix(c,vec3(1.),pow(1.-nv,2.)*.35);c+=g*.16;o=vec4(c,1.)*uFade;}`;

export const blobF = `${head}
in vec3 vN,vP,vL;in float vU;out vec4 o;uniform vec4 uCol;void main(){float d=length(vL.xy);float w=fwidth(d);o=uCol*sst(1.,1.-w*1.5,d);}`;
