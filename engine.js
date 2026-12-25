// 小さな 3D エンジン(WebGL2)。世界は端がつながった布(トーラス)で、置いた物は頂点シェーダーの中で、きーのまわりへ折り返して描く。
"use strict";
const TAU = Math.PI * 2;
const hex = (h) => [(h >> 16 & 255) / 255, (h >> 8 & 255) / 255, (h & 255) / 255];

// ---- 形を組む ----
class Geo {
  constructor() { this.v = []; this.m = [[0, 0, 0, 0, 0, 0, 1]]; }
  at(x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, s = 1) { this.t = [x, y, z, rx, ry, rz, s]; return this; }
  put(p, n, c, e) {
    const t = this.t || [0, 0, 0, 0, 0, 0, 1];
    const rot = (v) => {
      let [x, y, z] = v, a, b;
      a = Math.cos(t[3]); b = Math.sin(t[3]); [y, z] = [y * a - z * b, y * b + z * a];
      a = Math.cos(t[5]); b = Math.sin(t[5]); [x, y] = [x * a - y * b, x * b + y * a];
      a = Math.cos(t[4]); b = Math.sin(t[4]); [x, z] = [x * a + z * b, -x * b + z * a];
      return [x, y, z];
    };
    const q = rot([p[0] * t[6], p[1] * t[6], p[2] * t[6]]), k = rot(n);
    this.v.push(q[0] + t[0], q[1] + t[1], q[2] + t[2], k[0], k[1], k[2], c[0], c[1], c[2], e);
  }
  quad(a, b, c, d, n, col, e) { for (const p of [a, b, c, a, c, d]) this.put(p, n, col, e); }
  box(w, h, d, col, e = 0) {
    const c = hex(col), x = w / 2, y = h / 2, z = d / 2;
    this.quad([-x, -y, z], [x, -y, z], [x, y, z], [-x, y, z], [0, 0, 1], c, e);
    this.quad([x, -y, -z], [-x, -y, -z], [-x, y, -z], [x, y, -z], [0, 0, -1], c, e);
    this.quad([x, -y, z], [x, -y, -z], [x, y, -z], [x, y, z], [1, 0, 0], c, e);
    this.quad([-x, -y, -z], [-x, -y, z], [-x, y, z], [-x, y, -z], [-1, 0, 0], c, e);
    this.quad([-x, y, z], [x, y, z], [x, y, -z], [-x, y, -z], [0, 1, 0], c, e);
    this.quad([-x, -y, -z], [x, -y, -z], [x, -y, z], [-x, -y, z], [0, -1, 0], c, e);
    return this;
  }
  // 回転体: 断面 [[半径, 高さ], …] を y 軸でまわす
  lathe(pts, col, seg = 14, e = 0, sx = 1, sz = 1, flat = false) {
    const c = hex(col);
    for (let j = 0; j < pts.length - 1; j++) {
      const [r0, y0] = pts[j], [r1, y1] = pts[j + 1];
      const nr = (k) => {
        const a = pts[Math.max(0, k - 1)], b = pts[Math.min(pts.length - 1, k + 1)];
        const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
        return [(b[1] - a[1]) / l, (a[0] - b[0]) / l];
      };
      const l = Math.hypot(r1 - r0, y1 - y0) || 1, fl = [(y1 - y0) / l, (r0 - r1) / l];
      const n0 = flat ? fl : nr(j), n1 = flat ? fl : nr(j + 1);
      for (let i = 0; i < seg; i++) {
        const a = (i / seg) * TAU, b = ((i + 1) / seg) * TAU;
        const P = (r, y, t) => [Math.cos(t) * r * sx, y, Math.sin(t) * r * sz], N = (n, t) => {
          const v = [Math.cos(t) * n[0] / sx, n[1], Math.sin(t) * n[0] / sz], q = Math.hypot(...v) || 1;
          return v.map((x) => x / q);
        };
        const A = P(r0, y0, a), B = P(r0, y0, b), C = P(r1, y1, b), D = P(r1, y1, a);
        if (r0 > 1e-4) { this.put(A, N(n0, a), c, e); this.put(C, N(n1, b), c, e); this.put(B, N(n0, b), c, e); }
        if (r1 > 1e-4) { this.put(A, N(n0, a), c, e); this.put(D, N(n1, a), c, e); this.put(C, N(n1, b), c, e); }
      }
    }
    return this;
  }
  ball(rx, ry, rz, col, seg = 16, e = 0) {
    const p = [], k = Math.max(5, seg >> 1);
    for (let i = 0; i <= k; i++) p.push([Math.sin((i / k) * Math.PI), -Math.cos((i / k) * Math.PI) * ry]);
    return this.lathe(p, col, seg, e, rx, rz);
  }
  cyl(rt, rb, h, col, seg = 12, e = 0) { return this.lathe([[0, -h / 2], [rb, -h / 2], [rt, h / 2], [0, h / 2]], col, seg, e, 1, 1, true); }
  tor(R, r, col, seg = 20, e = 0) {
    const c = hex(col), k = 7;
    for (let i = 0; i < seg; i++) for (let j = 0; j < k; j++) {
      const P = (a, b) => { a = a / seg * TAU; b = b / k * TAU; const q = R + r * Math.cos(b); return [[Math.cos(a) * q, Math.sin(a) * q, r * Math.sin(b)], [Math.cos(a) * Math.cos(b), Math.sin(a) * Math.cos(b), Math.sin(b)]]; };
      const A = P(i, j), B = P(i + 1, j), C = P(i + 1, j + 1), D = P(i, j + 1);
      for (const q of [A, B, C, A, C, D]) this.put(q[0], q[1], c, e);
    }
    return this;
  }
}

const VS_COMMON = `#version 300 es
precision highp float;
uniform vec3 cen;uniform float L,time,curve,wl,mir;
uniform vec4 wv[4];uniform vec4 fl[6];uniform int nfl;
vec2 wrap(vec2 d){return L>0.?d-L*floor(d/L+.5):d;}
float hgt(vec2 p){float h=0.;for(int i=0;i<4;i++)h+=wv[i].x*sin(6.28318*(wv[i].y*p.x+wv[i].z*p.y)/max(L,1.)+wv[i].w);
  for(int i=0;i<nfl;i++){float d=length(wrap(p-fl[i].xy));h=mix(fl[i].w,h,smoothstep(fl[i].z,fl[i].z*1.7+2.,d));}return h;}
`;
const SKY = `
uniform vec3 cTop,cHor,cBot,sunC,sunD;uniform vec4 skyP;/*星, 月, 山, 帯*/uniform float sunS,time;
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
vec3 sky(vec3 d){
  float y=d.y;vec3 c=y>0.?mix(cHor,cTop,pow(clamp(y*1.5,0.,1.),.62)):mix(cHor,cBot,clamp(-y*3.,0.,1.));
  float a=atan(d.x,-d.z);
  if(skyP.w>0.&&y>0.){vec2 q=d.xz/(y+.22);float n=ns(q*1.5+time*.012)*.6+ns(q*vec2(3.,6.)-time*.01)*.4;c=mix(c,mix(cHor,vec3(1.),.35),smoothstep(.45,.75,n)*skyP.w*smoothstep(0.,.15,y));}
  if(skyP.x>0.&&y>-.02){vec3 q=d*70.;vec3 i=floor(q);float r=fract(sin(dot(i,vec3(12.9,78.2,37.7)))*43758.5);float s=smoothstep(.42,.0,length(fract(q)-.5));c+=skyP.x*step(.965,r)*s*(.6+.4*sin(time*(1.+r*3.)+r*99.));}
  float sd=dot(d,sunD);c+=sunC*(smoothstep(1.-sunS,1.-sunS*.86,sd)*.9+pow(max(sd,0.),18.)*.22);
  if(skyP.y>0.){vec3 m=normalize(vec3(-.42,.52,-.74));vec3 u=normalize(cross(m,vec3(0,1,0))),w=cross(u,m);vec2 p=vec2(dot(d,u),dot(d,w))/skyP.y;float f=step(0.,dot(d,m));
    float r=length(p);float bite=smoothstep(.62,.58,length(p-vec2(.72,.62)));float disc=smoothstep(1.,.97,r)*(1.-bite);
    vec3 mc=vec3(.93,.92,.87)*(.82+.18*ns(p*3.+4.));mc=mix(mc,vec3(1.,.55,.22),smoothstep(.80,.62,length(p-vec2(.72,.62)))*.8);c=mix(c,mc,disc*f);
    vec2 e=vec2(p.x*.94+p.y*.34,(p.y*.94-p.x*.34)*4.2);float re=length(e);float rg=smoothstep(.16,.0,abs(re-1.75))*step(.45,h1(floor(vec2(atan(e.y,e.x)*26.,re*9.))));c=mix(c,vec3(.9,.85,.74),rg*f*.75*(1.-disc*step(0.,e.y)));}
  if(skyP.z>0.){float b=abs(a-.35);float k=.40*skyP.z*(1.-pow(clamp(b/.95,0.,1.),.62));k=min(k,.33*skyP.z+.008*sin(a*70.));if(y<k&&y>-.05){float sn=smoothstep(.55,.62,(y+.03*ns(vec2(a*40.,1.)))/(.33*skyP.z));c=mix(mix(cHor,cTop,.45)*.8,vec3(.95,.96,1.),sn*.85)*mix(1.,.9,step(0.,a-.35));c=mix(c,cHor,smoothstep(.13,.0,y)*.9);}}
  return c;}
`;
const OBJ_VS = VS_COMMON + `
uniform mat4 vp,svp;in vec3 p,n;in vec4 c;in vec4 iA,iB,iC;
out vec3 wp,nr,sp;out vec4 vc;out float al,dst;uniform int shad;
void main(){
  vec3 q=p*iB.xyz,m=n/iB.xyz;float a=cos(iC.x),b=sin(iC.x);
  q.yz=vec2(q.y*a-q.z*b,q.y*b+q.z*a);m.yz=vec2(m.y*a-m.z*b,m.y*b+m.z*a);
  a=cos(iC.y);b=sin(iC.y);q.xy=vec2(q.x*a-q.y*b,q.x*b+q.y*a);m.xy=vec2(m.x*a-m.y*b,m.x*b+m.y*a);
  a=cos(iA.w);b=sin(iA.w);q.xz=vec2(q.x*a+q.z*b,-q.x*b+q.z*a);m.xz=vec2(m.x*a+m.z*b,-m.x*b+m.z*a);
  float sw=iB.w*q.y*q.y;q.x+=sin(time*1.1+iA.x*.4+iA.z*.3)*sw;q.z+=cos(time*.9+iA.x*.3)*sw*.6;
  vec2 d=wrap(iA.xz-cen.xz);wp=vec3(cen.x+d.x,iA.y,cen.z+d.y)+q;
  nr=normalize(m);vc=c;vc.a=max(c.a,iC.z);al=iC.w;
  vec4 s=svp*vec4(wp,1.);sp=s.xyz*.5+.5;
  if(shad==1){gl_Position=s;return;}
  vec3 w=wp;if(mir>.5){w.y=2.*wl-w.y;}
  vec2 r=w.xz-cen.xz;w.y-=dot(r,r)*curve;dst=length(r);
  gl_Position=vp*vec4(w,1.);
}`;
const LIT = `
uniform sampler2D sh;uniform vec3 amb,eye;uniform vec4 pl[8];uniform vec3 pc[8];uniform vec2 fog;uniform float shK;
float shd(vec3 s){if(s.x<.01||s.y<.01||s.x>.99||s.y>.99||s.z>1.)return 1.;float a=0.;vec2 t=vec2(1./1024.);
  for(int i=0;i<9;i++){vec2 o=vec2(float(i%3)-1.,float(i/3)-1.)*1.3;a+=step(s.z-.0016,texture(sh,s.xy+o*t).r);}
  vec2 e=smoothstep(vec2(.5),vec2(.4),abs(s.xy-.5));return mix(1.,a/9.,e.x*e.y);}
vec3 pts(vec3 w,vec3 n){vec3 r=vec3(0.);for(int i=0;i<8;i++){if(pl[i].w<=0.)continue;vec3 d=pl[i].xyz-w;float l=length(d);float k=clamp(1.-l/pl[i].w,0.,1.);r+=pc[i]*k*k*(.35+.65*max(dot(n,d/max(l,.01)),0.));}return r;}
vec3 light(vec3 c,vec3 n,vec3 w,vec3 s){float nl=max(dot(n,sunD),0.);float k=shd(s);
  vec3 a=amb*mix(mix(cBot,cHor,.5),mix(cTop,cHor,.55)+.12,n.y*.5+.5);
  return c*(a+amb*vec3(.15,.16,.19)+sunC*nl*mix(1.-shK,1.,k)+pts(w,n));}
float bay(vec2 p){ivec2 i=ivec2(p)&3;int m[16]=int[16](0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5);return (float(m[i.y*4+i.x])+.5)/16.;}
`;
const OBJ_FS = `#version 300 es
precision highp float;precision highp int;in vec3 wp,nr,sp;in vec4 vc;in float al,dst;out vec4 o;uniform int shad,mat;uniform vec4 tint;uniform float mir,wl,nf;uniform vec3 cen;
` + SKY + LIT + `
void main(){
  if(al<.995&&bay(gl_FragCoord.xy)>al)discard;
  if(shad==1){o=vec4(1.);return;}
  if(mir<.5&&nf<.5){vec3 ax=cen+vec3(0.,.6,0.)-eye;float t=dot(wp-eye,ax)/dot(ax,ax);if(t<.88&&bay(gl_FragCoord.xy)>.12+smoothstep(.6,1.7,length(wp-eye-ax*t)))discard;} // きーを隠す物は透かす
  if(mir<.5&&nf<.5&&bay(gl_FragCoord.xy)>smoothstep(1.6,5.2,length(eye-wp)))discard;
  if(mir>.5&&wp.y<wl-.05)discard;
  vec3 n=normalize(nr);vec3 v=normalize(eye-wp);if(dot(n,v)<0.)n=-n;
  vec3 c=mix(vc.rgb,tint.rgb,tint.a);vec3 r=light(c,n,wp,sp);r=mix(r,c*1.25,vc.a);
  float f=pow(1.-max(dot(n,v),0.),3.);
  if(mat==1){vec3 k=sky(reflect(-v,n));r=mix(r,k*1.1+c*.12,.45+.5*f)+pow(max(dot(reflect(-v,n),sunD),0.),40.)*sunC*1.5;}
  else r+=mix(cHor,cTop,.3)*f*.22;
  float g=smoothstep(fog.x,fog.y,dst);vec3 dv=normalize(wp-eye);r=mix(r,sky(normalize(vec3(dv.x,.015,dv.z))),g);
  o=vec4(r,1.);}`;
const GND_VS = VS_COMMON + `
uniform mat4 vp,svp;in vec2 g;out vec3 wp,nr,sp;out float hh,dst;out vec2 scr;
void main(){vec2 s=sign(g)*g*g;vec2 p=cen.xz+s*92.;float h=hgt(p);hh=h;float y=max(h,wl);wp=vec3(p.x,y,p.y);
  float e=.4;nr=h>wl?normalize(vec3(hgt(p-vec2(e,0))-hgt(p+vec2(e,0)),2.*e,hgt(p-vec2(0,e))-hgt(p+vec2(0,e)))):vec3(0,1,0);
  vec4 q=svp*vec4(wp,1.);sp=q.xyz*.5+.5;vec3 w=wp;vec2 r=w.xz-cen.xz;w.y-=dot(r,r)*curve;dst=length(r);gl_Position=vp*vec4(w,1.);}`;
const GND_FS = `#version 300 es
precision highp float;precision highp int;in vec3 wp,nr,sp;in float hh,dst;out vec4 o;uniform float L,wl,gloss,wDark;uniform int typ;uniform vec3 g1,g2,g3,wc;uniform sampler2D ref;uniform vec2 res;
` + SKY + LIT + `
float ph(vec2 i,float n){return h1(mod(i,n)+.5);}
float pn(vec2 p,float s){float n=floor(L*s+.5);p*=n/L;vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(ph(i,n),ph(i+vec2(1,0),n),f.x),mix(ph(i+vec2(0,1),n),ph(i+vec2(1,1),n),f.x),f.y);}
float ln(float x,float w){float k=fwidth(x);return smoothstep(w+k,w-k,abs(x));}
void main(){
  vec2 p=wp.xz;vec3 n=normalize(nr);vec3 v=normalize(eye-wp);float a=pn(p,.25),b=pn(p,1.),d=pn(p,.08);
  vec3 c=mix(g1,g2,a*.6+b*.25+d*.15);float gl=gloss;
  if(typ==1){float z=p.y/.9;float i=floor(z);float x=p.x/4.+fract(i*.37);c=mix(g1,g2,h1(vec2(floor(x),i)));c*=1.-.45*max(ln(fract(z)-.5>.0?1.-fract(z):fract(z),.03),ln(fract(x)>.5?1.-fract(x):fract(x),.006));c*=.93+.14*pn(p*vec2(1.,1.),2.);}
  else if(typ==2){vec2 q=floor(p/2.);c=mix(g1,g2,mod(q.x+q.y,2.));}
  else if(typ==3){float x=p.x-L*floor(p.x/L+.5);float r=smoothstep(5.2,5.,abs(x));vec3 k=g3*(.9+.2*b);k=mix(k,vec3(.95,.9,.75),ln(x,.12)*step(.5,fract(p.y/6.)));k=mix(k,vec3(.9),ln(abs(x)-4.6,.09));c=mix(c,k,r);}
  else if(typ==4){float z=p.y-L*floor(p.y/L+.5);float r=smoothstep(9.2,9.,abs(z));vec3 k=g3*(.92+.16*b);k*=1.-.2*ln(mod(p.x,8.)-4.,.05);k=mix(k,vec3(.9,.92,.88),ln(z,.25)*step(.4,fract(p.x/10.)));c=mix(c,k,r);}
  else if(typ==5){float k=1.;vec2 q=p/4.;vec2 i=floor(q);float m1=9.,m2=9.;for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 j=i+vec2(x,y);vec2 w=j+.5+.8*(vec2(ph(j,L/4.),ph(j+7.,L/4.))-.5);float e=length(w-q);if(e<m1){m2=m1;m1=e;}else if(e<m2)m2=e;}c=mix(c*.35,c,smoothstep(.02,.09,m2-m1));}
  else if(typ==6){vec2 q=fract(p/3.)-.5;float s=mod(floor(p.x/3.)+floor(p.y/3.),2.);float e=max(abs(q.x),abs(q.y));float w=s>.5?q.x:q.y;c=mix(g1,g2,.5+.5*sin(w*120.)*smoothstep(.02,.0,fwidth(w)));c=mix(c,g3,smoothstep(.46,.475,e));}
  else if(typ==7){c=g1;vec2 q=abs(fract(p/6.)-.5);c=mix(c,g2,smoothstep(.49,.4985,max(q.x,q.y))*.6);}
  else if(typ==8){float r=length(fract(p/12.)-.5);c=mix(g1,g2,smoothstep(.02,.0,abs(r-.36)-.015)+step(r,.06));}
  vec3 r=light(c,n,wp,sp);
  vec3 rd=reflect(-v,n);rd.y=abs(rd.y);vec2 uv=gl_FragCoord.xy/res;
  if(hh<=wl){ // 水
    float dp=smoothstep(0.,1.4,wl-hh);vec2 w=vec2(pn(p+vec2(time*.5,time*.3),1.)-pn(p-vec2(time*.4,time*.2),1.3),pn(p+vec2(-time*.3,time*.45)+9.,1.)-.5);
    n=normalize(vec3(w.x*.10,1.,w.y*.10));float f=.12+.88*pow(1.-max(dot(n,v),0.),4.);
    vec4 q=texture(ref,uv+w*.018);vec3 k=mix(sky(normalize(reflect(-v,n)*vec3(1,1,1)+vec3(0,.02,0))),q.rgb,q.a);
    vec3 u=mix(r,wc,.45+.5*dp);u*=mix(1.,shd(sp),.35);u+=pts(wp,vec3(0,1,0))*wc*1.5;r=mix(u,k,clamp(f*1.25,0.,.92)*wDark);
    r+=sunC*pow(max(dot(normalize(reflect(-v,n)),sunD),0.),60.)*1.2;r=mix(r,vec3(1.),smoothstep(.10,.02,wl-hh)*.35*step(.45,b));}
  else if(gl>0.){vec4 q=texture(ref,uv);r=mix(r,mix(sky(rd),q.rgb,q.a),gl*(.25+.75*pow(1.-max(dot(n,v),0.),2.)));}
  float g=smoothstep(fog.x,fog.y,dst);vec3 dv=normalize(wp-eye);r=mix(r,sky(normalize(vec3(dv.x,.015,dv.z))),g);
  o=vec4(r,1.);}`;
const FULL_VS = `#version 300 es
in vec2 g;out vec2 v;void main(){v=g*.5+.5;gl_Position=vec4(g,.99999,1.);}`;
const SKY_FS = `#version 300 es
precision highp float;in vec2 v;out vec4 o;uniform vec3 fw,rt,upv;uniform vec2 fov;` + SKY + `
void main(){vec2 p=v*2.-1.;o=vec4(sky(normalize(fw+rt*p.x*fov.x+upv*p.y*fov.y)),0.);}`;
const BR_FS = `#version 300 es
precision highp float;in vec2 v;out vec4 o;uniform sampler2D t;uniform vec2 d;uniform float thr;
void main(){vec3 c=vec3(0.);if(thr>0.){c=texture(t,v).rgb;c*=smoothstep(thr,1.1,max(c.r,max(c.g,c.b)));}
else{c=texture(t,v).rgb*.227;c+=(texture(t,v+d*1.385).rgb+texture(t,v-d*1.385).rgb)*.316;c+=(texture(t,v+d*3.23).rgb+texture(t,v-d*3.23).rgb)*.0703;}o=vec4(c,1.);}`;
const POST_FS = `#version 300 es
precision highp float;in vec2 v;out vec4 o;uniform sampler2D t,b;uniform vec2 res;uniform float time,bloom,pix,warp,inv,fade,grain,gray,sat;uniform vec3 fc;
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
void main(){vec2 u=v;
  if(pix>0.){float n=pix;u=(floor(u*vec2(n*res.x/res.y,n))+.5)/vec2(n*res.x/res.y,n);}
  if(warp>0.){vec2 c=u-.5;float r=length(c);float a=warp*3.5*exp(-r*2.2);c=mat2(cos(a),sin(a),-sin(a),cos(a))*c;u=c*(1.-warp*.35)+.5+warp*.02*vec2(sin(u.y*24.+time*5.),cos(u.x*20.+time*4.));}
  vec3 c=texture(t,u).rgb+texture(b,u).rgb*bloom;
  float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,sat);c=mix(c,vec3(l)*vec3(.9,.95,1.05),gray);
  c=mix(c,1.-c,inv);if(pix>0.){c=floor(c*5.+.5)/5.;}
  vec2 q=v-.5;c*=1.-dot(q,q)*.42;c=c/(1.+max(c-.8,0.)*.6);c+=(h1(v*res+fract(time)*77.)-.5)*grain;
  o=vec4(mix(c,fc,fade),1.);}`;

const M4 = {
  mul(a, b) { const o = new Float32Array(16); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { let s = 0; for (let k = 0; k < 4; k++) s += a[k * 4 + j] * b[i * 4 + k]; o[i * 4 + j] = s; } return o; },
  persp(f, a, n, z) { const t = 1 / Math.tan(f / 2); return new Float32Array([t / a, 0, 0, 0, 0, t, 0, 0, 0, 0, (z + n) / (n - z), -1, 0, 0, (2 * z * n) / (n - z), 0]); },
  ortho(r, n, f) { return new Float32Array([1 / r, 0, 0, 0, 0, 1 / r, 0, 0, 0, 0, -2 / (f - n), 0, 0, 0, -(f + n) / (f - n), 1]); },
  look(e, t, up = [0, 1, 0]) {
    const s = (a, b) => a.map((x, i) => x - b[i]), nm = (a) => { const l = Math.hypot(...a) || 1; return a.map((x) => x / l); }, cr = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], dt = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
    const f = nm(s(t, e)), r = nm(cr(f, up)), u = cr(r, f);
    return { m: new Float32Array([r[0], u[0], -f[0], 0, r[1], u[1], -f[1], 0, r[2], u[2], -f[2], 0, -dt(r, e), -dt(u, e), dt(f, e), 1]), f, r, u };
  },
};

class Engine {
  constructor(cv) {
    this.cv = cv;
    const gl = (this.gl = cv.getContext("webgl2", { antialias: false, alpha: false, powerPreference: "high-performance", preserveDrawingBuffer: false }));
    if (!gl) throw new Error("webgl2");
    this.scale = 1;
    this.P = {};
    for (const [k, v, f] of [["obj", OBJ_VS, OBJ_FS], ["gnd", GND_VS, GND_FS], ["sky", FULL_VS, SKY_FS], ["br", FULL_VS, BR_FS], ["post", FULL_VS, POST_FS]]) this.P[k] = this.prog(k, v, f);
    this.mesh = {};
    this.full = this.vbo(new Float32Array([-1, -1, 3, -1, -1, 3]));
    const N = 110, g = [];
    for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) { const a = i / N * 2 - 1, b = j / N * 2 - 1, k = 2 / N; g.push(a, b, a + k, b, a + k, b + k, a, b, a + k, b + k, a, b + k); }
    this.gnd = this.vbo(new Float32Array(g)); this.gn = g.length / 2;
    this.one = this.vbo(new Float32Array(12), gl.DYNAMIC_DRAW);
    this.sm = this.rt(1024, 1024, true, true);
    this.bl = [this.rt(256, 160), this.rt(256, 160)];
  }
  vbo(d, u) { const gl = this.gl, b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, d, u || gl.STATIC_DRAW); return b; }
  prog(name, v, f) {
    const gl = this.gl, p = gl.createProgram();
    for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) {
      const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h);
      if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) throw new Error(name + " " + gl.getShaderInfoLog(h));
      gl.attachShader(p, h);
    }
    ["p", "n", "c", "iA", "iB", "iC"].forEach((a, i) => gl.bindAttribLocation(p, i, a));
    if (name !== "obj") gl.bindAttribLocation(p, 0, "g");
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(name + " " + gl.getProgramInfoLog(p));
    const u = {};
    for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const a = gl.getActiveUniform(p, i); u[a.name.replace("[0]", "")] = [gl.getUniformLocation(p, a.name), a.type, a.size]; }
    return { p, u };
  }
  rt(w, h, depth, shadow) {
    const gl = this.gl, r = { w, h, f: gl.createFramebuffer() };
    const T = (i, f, t, near) => { const x = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, x); gl.texImage2D(gl.TEXTURE_2D, 0, i, w, h, 0, f, t, null); for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, near ? gl.NEAREST : gl.LINEAR); for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE); return x; };
    gl.bindFramebuffer(gl.FRAMEBUFFER, r.f);
    if (!shadow) { r.t = T(gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, r.t, 0); }
    if (depth) { r.d = T(gl.DEPTH_COMPONENT24, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, true); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, r.d, 0); }
    if (shadow) gl.drawBuffers([gl.NONE]);
    return r;
  }
  free(r) { const gl = this.gl; gl.deleteFramebuffer(r.f); if (r.t) gl.deleteTexture(r.t); if (r.d) gl.deleteTexture(r.d); }
  size() {
    const w = Math.max(320, Math.round(this.cv.clientWidth * Math.min(2, devicePixelRatio || 1) * this.scale)), h = Math.max(200, Math.round(this.cv.clientHeight * Math.min(2, devicePixelRatio || 1) * this.scale));
    if (this.main && this.cv.width === w && this.cv.height === h) return;
    this.cv.width = w; this.cv.height = h;
    if (this.main) { this.free(this.main); this.free(this.ref); }
    this.main = this.rt(w, h, true); this.ref = this.rt(w >> 1, h >> 1, true);
  }
  add(name, geo) {
    const gl = this.gl, d = new Float32Array(geo.v), vao = gl.createVertexArray();
    gl.bindVertexArray(vao); this.vbo(d);
    for (const [i, n, o] of [[0, 3, 0], [1, 3, 12], [2, 4, 24]]) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, 40, o); }
    for (let i = 3; i < 6; i++) { gl.enableVertexAttribArray(i); gl.vertexAttribDivisor(i, 1); }
    gl.bindVertexArray(null);
    let top = 0; for (let i = 1; i < d.length; i += 10) top = Math.max(top, d[i]);
    this.mesh[name] = { vao, n: d.length / 10, top };
  }
  use(k) { this.cur = this.P[k]; this.gl.useProgram(this.cur.p); }
  u(o) {
    const gl = this.gl;
    for (const k in o) {
      const s = this.cur.u[k]; if (!s) continue; const v = o[k], [l, t] = s;
      if (t === gl.FLOAT) gl.uniform1f(l, v); else if (t === gl.FLOAT_VEC2) gl.uniform2fv(l, v); else if (t === gl.FLOAT_VEC3) gl.uniform3fv(l, v); else if (t === gl.FLOAT_VEC4) gl.uniform4fv(l, v);
      else if (t === gl.FLOAT_MAT4) gl.uniformMatrix4fv(l, false, v); else gl.uniform1i(l, v);
    }
  }
  tex(i, t) { const gl = this.gl; gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); }
  inst(name, buf, n, u) {
    const gl = this.gl, m = this.mesh[name]; if (!m || !n) return;
    if (u) this.u(u);
    gl.bindVertexArray(m.vao); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    for (let i = 0; i < 3; i++) gl.vertexAttribPointer(3 + i, 4, gl.FLOAT, false, 48, i * 16);
    gl.drawArraysInstanced(gl.TRIANGLES, 0, m.n, n);
  }
  quad(b, n) { const gl = this.gl; gl.bindVertexArray(null); gl.bindBuffer(gl.ARRAY_BUFFER, b); for (let i = 1; i < 6; i++) gl.disableVertexAttribArray(i); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.drawArrays(gl.TRIANGLES, 0, n); }
  // S: 場面 { env, stat: [{ m, buf, n }], dyn: [{ m, d: 12 個, tint, mat }], cam, cen, lights, post }
  render(S) {
    const gl = this.gl, e = S.env; this.size();
    const { width: w, height: h } = this.cv, asp = w / h;
    const V = M4.look(S.cam.e, S.cam.t), fy = asp < 0.8 ? 1.02 : 0.8, vp = M4.mul(M4.persp(fy, asp, 0.15, 260), V.m);
    const sd = e.sunDir, sc = [S.cen[0], S.cen[1], S.cen[2]], R = 26;
    const tx = (2 * R) / 1024; sc[0] = Math.round(sc[0] / tx) * tx; sc[2] = Math.round(sc[2] / tx) * tx;
    const svp = M4.mul(M4.ortho(R, 1, 140), M4.look([sc[0] + sd[0] * 70, sc[1] + sd[1] * 70, sc[2] + sd[2] * 70], sc, Math.abs(sd[1]) > 0.98 ? [0, 0, 1] : [0, 1, 0]).m);
    const pl = new Float32Array(32), pc = new Float32Array(24);
    S.lights.slice(0, 8).forEach((l, i) => { pl.set([l.x, l.y, l.z, l.r], i * 4); pc.set(l.c, i * 3); });
    const fov = [Math.tan(fy / 2) * asp, Math.tan(fy / 2)];
    const sky = { cTop: e.top, cHor: e.hor, cBot: e.bot, sunC: e.sunC, sunD: sd, sunS: e.sunS, skyP: e.skyP, time: S.time };
    const base = { ...sky, cen: S.cen, L: e.L, curve: e.curve, wl: e.wl, wv: e.wv, fl: e.fl, nfl: e.nfl, vp, svp, amb: e.amb, eye: S.cam.e, pl, pc, fog: S.fog, shK: e.shK, sh: 0, ref: 1, res: [w, h], mir: 0, shad: 0, mat: 0, tint: [0, 0, 0, 0] };
    gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL);
    const objs = (sh) => {
      for (const s of S.stat) if (!sh || !s.air) this.inst(s.m, s.buf, s.n, { mat: s.mat || 0, tint: s.tint || [0, 0, 0, 0] });
      for (const d of S.dyn) { gl.bindBuffer(gl.ARRAY_BUFFER, this.one); gl.bufferData(gl.ARRAY_BUFFER, d.d, gl.DYNAMIC_DRAW); this.inst(d.m, this.one, 1, { mat: d.mat || 0, nf: d.nf || 0, tint: d.tint || [0, 0, 0, 0] }); }
      this.u({ nf: 0 });
    };
    this.tex(0, null); this.tex(1, null);
    // 影
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.sm.f); gl.viewport(0, 0, 1024, 1024); gl.clear(gl.DEPTH_BUFFER_BIT);
    this.use("obj"); this.u({ ...base, shad: 1 }); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1.5, 2); objs(true); gl.disable(gl.POLYGON_OFFSET_FILL);
    // 映りこみ
    const wet = e.gloss > 0 || e.water;
    gl.clearColor(0, 0, 0, 0);
    if (wet) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, this.ref.f); gl.viewport(0, 0, this.ref.w, this.ref.h); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      this.tex(0, this.sm.d); this.u({ shad: 0, mir: 1 }); objs();
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.main.f); gl.viewport(0, 0, w, h); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.depthMask(false); this.use("sky"); this.u({ ...sky, fw: V.f, rt: V.r, upv: V.u, fov }); this.quad(this.full, 3); gl.depthMask(true);
    this.tex(0, this.sm.d); this.tex(1, this.ref.t);
    this.use("gnd"); this.u({ ...base, typ: e.typ, g1: e.g1, g2: e.g2, g3: e.g3, wc: e.wc, gloss: e.gloss, wDark: 1 }); this.quad(this.gnd, this.gn);
    this.use("obj"); this.u({ ...base, shad: 0, mir: 0 }); objs();
    // 光のにじみ
    gl.disable(gl.DEPTH_TEST);
    const [a, b] = this.bl; this.use("br");
    const pass = (to, t, d, thr) => { gl.bindFramebuffer(gl.FRAMEBUFFER, to.f); gl.viewport(0, 0, to.w, to.h); this.tex(0, t); this.u({ t: 0, d, thr }); this.quad(this.full, 3); };
    this.tex(1, null); pass(a, this.main.t, [0, 0], e.thr);
    for (const r of [1, 2, 3.2]) { pass(b, a.t, [r / a.w, 0], 0); pass(a, b.t, [0, r / a.h], 0); }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, w, h); this.tex(0, this.main.t); this.tex(1, a.t);
    this.use("post"); this.u({ t: 0, b: 1, res: [w, h], time: S.time % 100, bloom: e.bloom, grain: 0.035, ...S.post }); this.quad(this.full, 3);
  }
}
