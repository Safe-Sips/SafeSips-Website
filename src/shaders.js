const NOISE = `float hash(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}`;
export const FULL = `varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}`;

export const SKY = `varying vec2 vUv;uniform vec3 a,b,c;uniform vec2 ptr;uniform float asp,glow;uniform vec3 gc;
void main(){float y=vUv.y;vec3 k=mix(c,mix(b,a,smoothstep(.45,1.,y)),smoothstep(0.,.55,y));
vec2 d=(vUv-ptr)*vec2(asp,1.);k+=gc*glow*exp(-dot(d,d)*5.);gl_FragColor=vec4(k,1.);}`;

export const PLANE = `varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;
// big headings: solid when settled, liquid while they come and go
export const TEXT = `varying vec2 vUv;uniform sampler2D map;uniform vec3 color;uniform float o,time,asp;
void main(){vec2 u=vUv;float k=1.-o;
u.x+=(sin(u.y*9.+time*2.)*.5+sin(u.y*23.-time*3.)*.25)*.09*k/asp;u.y+=sin(u.x*asp*7.+time*2.4)*.16*k;
float a=texture2D(map,u).a*step(0.,u.y)*step(u.y,1.);gl_FragColor=vec4(color,a*smoothstep(0.,.55,o));}`;

export const BOKEH_V = `attribute vec4 d;attribute vec3 col;varying vec2 vUv;varying vec4 vC;uniform vec2 res;uniform float time,o,beat;
void main(){vUv=uv*2.-1.;float s=d.z*res.y*(1.+beat*.12);vec2 p=d.xy*res;p.x+=sin(time*.13*d.w+d.y*30.)*res.x*.05;p.y+=cos(time*.11*d.w+d.x*20.)*res.y*.04;
vC=vec4(col,o*(.16+.2*fract(d.w*7.))*(1.+beat*.8));gl_Position=projectionMatrix*vec4(p+position.xy*s,0.,1.);}`;
export const BOKEH = `varying vec2 vUv;varying vec4 vC;void main(){float r=length(vUv);float a=smoothstep(1.,.94,r)*(.65+.35*smoothstep(.6,1.,r));gl_FragColor=vec4(vC.rgb,vC.a*a);}`;

const VN = `varying vec3 vN,vV;varying vec2 vUv;varying float vY;`;
export const SURF_V = `${VN}void main(){vUv=uv;vY=position.y;vec4 m=modelViewMatrix*vec4(position,1.);vN=normalize(normalMatrix*normal);vV=normalize(-m.xyz);gl_Position=projectionMatrix*m;}`;
const LIGHT = `float strips(vec3 n,vec3 v){vec3 r=reflect(-v,n);return smoothstep(.05,.0,abs(r.x-.62))*smoothstep(-.6,.1,r.y)*.9+smoothstep(.028,.0,abs(r.x+.74))*.7+smoothstep(.72,.98,r.y)*.35;}`;
// glass that bends whatever is already on screen behind it
export const GLASS = `${VN}uniform sampler2D scene;uniform vec2 res;uniform vec3 edge;uniform float bend,o,solid;${LIGHT}
void main(){vec3 n=normalize(vN);vec3 v=normalize(vV);float f=pow(1.-abs(dot(n,v)),2.6);vec2 s=gl_FragCoord.xy/res;
vec3 k=texture2D(scene,s-n.xy*vec2(res.y/res.x,1.)*bend*(.25+f)).rgb;k=mix(k,edge,f*.62)*(1.-f*.12);float st=strips(n,v);k+=st*vec3(1.,.97,1.)*.75;gl_FragColor=vec4(k,o*clamp(mix(.1,1.,solid)+f*1.5+st,0.,1.));}`;
export const LIQUID = `${VN}uniform sampler2D scene;uniform vec2 res,mid;uniform vec3 tint;uniform float time,o,wave;
void main(){vec3 n=normalize(vN);vec3 v=normalize(vV);float f=pow(1.-abs(dot(n,v)),1.7);vec2 s=gl_FragCoord.xy/res;
vec2 q=s;q.x=mix(s.x,mid.x-(s.x-mid.x)*.75,.0)-n.x*.16*(.3+f)*res.y/res.x*1.4;q.y-=.012+.004*sin(vY*9.+time*2.)*wave;
float ca=.0035;vec3 k=vec3(texture2D(scene,q+vec2(ca,0.)).r,texture2D(scene,q).g,texture2D(scene,q-vec2(ca,0.)).b);
k=k*mix(vec3(1.),tint,.5+.4*f)+tint*(.13+.2*smoothstep(-.5,2.6,vY));k=mix(k,tint*vec3(1.,.86,.8),.2+.12*smoothstep(-.4,2.6,vY));k*=1.-f*.35;gl_FragColor=vec4(k,o);}`;
export const SURFACE = `${VN}uniform vec3 tint;uniform float time,wave,o;uniform vec2 hit;
void main(){vec2 p=vUv*2.-1.;float d=length(p-hit);float r=length(p);
float w=sin(d*34.-time*8.)*exp(-d*2.6)*wave;float rim=smoothstep(.86,1.,r);
vec3 k=tint*(.86+.16*p.y)+w*.35+rim*.3;gl_FragColor=vec4(k,(.5+rim*.4+abs(w)*.3)*o);}`;
export const BACK = `${VN}uniform vec3 edge;uniform float o;${LIGHT}void main(){vec3 n=normalize(-vN);vec3 v=normalize(vV);float f=pow(1.-abs(dot(n,v)),3.);gl_FragColor=vec4(mix(vec3(1.),edge,.4),(f*.5+strips(n,v)*.25+.05)*o);}`;
export const ICE = `${VN}uniform float o;void main(){vec3 n=normalize(vN);vec3 v=normalize(vV);float f=pow(1.-abs(dot(n,v)),1.6);vec3 q=reflect(-v,n);float s=smoothstep(.55,1.,dot(q,normalize(vec3(-.5,.7,.5))));gl_FragColor=vec4(vec3(1.)*(.9+s*.3),(.12+f*.6+s*.55)*o);}`;
export const BUB_V = `attribute vec4 d;uniform float time,px,top;varying float vA;void main(){float y=fract(d.y+time*.09*d.w);vec3 p=vec3(d.x+sin(time*2.*d.w+d.y*40.)*.03,.42+y*(top-.46),d.z);vA=smoothstep(0.,.1,y)*smoothstep(1.,.93,y);
vec4 m=modelViewMatrix*vec4(p,1.);gl_PointSize=px*(.03+.035*d.w)/-m.z;gl_Position=projectionMatrix*m;}`;
export const BUB = `varying float vA;uniform float o;void main(){float r=length(gl_PointCoord-.5)*2.;float a=smoothstep(1.,.8,r)*(.3+.7*smoothstep(.45,.85,r));gl_FragColor=vec4(1.,1.,1.,a*vA*.8*o);}`;

// petals open along a curl that is integrated in the vertex shader
export const PETAL_V = `attribute vec4 d;uniform float bloom,W,L,P,curl,cup,open,time;varying float vv,vu,vT;varying vec3 vN,vV;
void main(){float v=position.y,u=position.x,T=d.y;vv=v;vu=u;vT=T;
float b=smoothstep(0.,1.,clamp(bloom*1.7-(1.-T)*.7,0.,1.));
float w=W*d.z*pow(max(sin(3.14159*pow(v,P)),0.),.72)*(.35+.65*b);
float a0=mix(.05+.14*T,mix(.12,open,T),b)+sin(time*.9+d.w*9.)*.02;float c=mix(-.55,curl,b*(.35+.65*T));if(abs(c)<.02)c=.02;
float len=L*d.z*(.5+.5*T)*(.22+.78*b);float a=a0+c*v;
float r=len*(cos(a0)-cos(a))/c+.03+.12*T;float y=len*(sin(a)-sin(a0))/c;
vec2 n=vec2(-cos(a),sin(a));float x=u*w;float k=cup*u*u*w+sin(u*4.+d.w*12.+v*5.)*.02*v;r+=n.x*k;y+=n.y*k;
float C=cos(d.x),S=sin(d.x);vec3 p=vec3(r*C-x*S,r*S+x*C,y);
float s=-2.*cup*u;vec3 N=normalize(vec3(n.x*C,n.x*S,n.y)+vec3(-S,C,0.)*s);
vec4 m=modelViewMatrix*vec4(p,1.);vN=normalize(normalMatrix*N);vV=normalize(-m.xyz);gl_Position=projectionMatrix*m;}`;
export const PETAL = `varying float vv,vu,vT;varying vec3 vN,vV;uniform vec3 c0,c1,c2;uniform float o,glow;
void main(){vec3 n=normalize(vN);if(!gl_FrontFacing)n=-n;vec3 v=normalize(vV);
float l=.5+.5*dot(n,normalize(vec3(-.35,.75,.6)));float f=pow(1.-abs(dot(n,v)),2.);
vec3 k=mix(c0,c1,smoothstep(.0,.65,vv));k=mix(k,c2,smoothstep(.55,1.,vv)*.5+f*.3);
k*=.42+.85*l*l;k*=1.-.1*smoothstep(.3,1.,abs(sin(vu*13.)))*(1.-vv);k*=mix(.62,1.,smoothstep(0.,.35,vv));
k+=c1*exp(-vv*5.)*glow;gl_FragColor=vec4(k,o);}`;
export const DRIFT_V = `attribute vec4 d;uniform float time,o;uniform vec2 half_;uniform float L;varying float vv,vu,vT;varying vec3 vN,vV;
vec3 ro(vec3 p,vec3 a,float t){float c=cos(t),s=sin(t);return p*c+cross(a,p)*s+a*dot(a,p)*(1.-c);}
void main(){vv=position.y;vu=position.x;vT=1.;float w=.42*pow(max(sin(3.14159*pow(vv,.85)),0.),.7);
vec3 p=vec3(vu*w,(vv-.5)*1.1,.35*vu*vu*w+.3*(vv-.5)*(vv-.5));vec3 N=normalize(vec3(-.6*vu,-.5*(vv-.5),1.));
vec3 ax=normalize(vec3(sin(d.w*50.),cos(d.w*31.),sin(d.w*17.)));float t=time*(.25+d.w*.3)+d.w*40.;p=ro(p,ax,t)*(.24+.34*fract(d.w*9.));N=ro(N,ax,t);
float y=1.25-fract(d.y+time*(.012+.014*d.w))*2.5;p+=vec3((d.x+sin(time*.3+d.w*20.)*.05)*half_.x*1.15,y*half_.y,d.z);
vec4 m=modelViewMatrix*vec4(p,1.);vN=normalize(normalMatrix*N);vV=normalize(-m.xyz);gl_Position=projectionMatrix*m;}`;

export const STEM = `${VN}uniform vec3 color;uniform float grow,time,o;${LIGHT}
void main(){vec3 n=normalize(vN);vec3 v=normalize(vV);float nd=abs(dot(n,v));float f=pow(1.-nd,2.2);
float on=smoothstep(grow+.004,grow-.004,vUv.x);vec3 c=mix(vec3(.86,.93,1.),color,smoothstep(.22,.5,vUv.x));
float flow=.75+.25*sin(vUv.x*70.-time*5.);float head=exp(-abs(vUv.x-grow)*46.)*on;
vec3 k=mix(vec3(.45,.6,.85)*(f+.12)+strips(n,v)*.6,c*(.55+.75*nd*flow)+strips(n,v)*.5+c*head*2.2,on);
gl_FragColor=vec4(k,mix(f*.5+.07+strips(n,v)*.4,.96,on)*o*smoothstep(0.,.1,vUv.x));}`;
export const RINGS = `varying vec2 vUv;uniform float time,o;uniform vec3 color;void main(){float r=length(vUv*2.-1.);float a=0.;for(int i=0;i<3;i++){float q=fract(time*.42+float(i)/3.);a+=smoothstep(.018+.02*q,0.,abs(r-q))*(1.-q)*smoothstep(0.,.12,q);}gl_FragColor=vec4(color*1.5,a*o);}`;

export const COPY = `varying vec2 vUv;uniform sampler2D map;void main(){gl_FragColor=vec4(texture2D(map,vUv).rgb,1.);}`;
export const BRIGHT = `varying vec2 vUv;uniform sampler2D map;void main(){vec3 c=texture2D(map,vUv).rgb;float m=max(c.r,max(c.g,c.b));gl_FragColor=vec4(min(c*smoothstep(1.02,1.6,m),6.),1.);}`;
export const BLUR = `varying vec2 vUv;uniform sampler2D map;uniform vec2 dir;void main(){vec3 c=texture2D(map,vUv).rgb*.1964;
c+=(texture2D(map,vUv+dir*1.411).rgb+texture2D(map,vUv-dir*1.411).rgb)*.2969;c+=(texture2D(map,vUv+dir*3.294).rgb+texture2D(map,vUv-dir*3.294).rgb)*.0945;c+=(texture2D(map,vUv+dir*5.176).rgb+texture2D(map,vUv-dir*5.176).rgb)*.0104;gl_FragColor=vec4(c,1.);}`;
export const FINAL = `varying vec2 vUv;uniform sampler2D map,bl;uniform float time,fade;uniform vec3 fc;${NOISE}
vec3 srgb(vec3 c){return mix(c*12.92,1.055*pow(max(c,vec3(.0031308)),vec3(1./2.4))-.055,step(.0031308,c));}
void main(){vec3 c=texture2D(map,vUv).rgb;c=min(c,vec3(1.));c+=texture2D(bl,vUv).rgb*.75;c=mix(c,fc,fade);c=srgb(clamp(c,0.,1.));c+=(hash(gl_FragCoord.xy+fract(time)*61.)-.5)*.022;gl_FragColor=vec4(c,1.);}`;
