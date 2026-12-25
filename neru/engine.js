// 飛び出す絵本の描画エンジン(WebGL2)。
// 原作のドット絵から切り起こした「立っている絵」を、寝かせた地面の絵の上に立て、光・影・映りこみ・ぼけを本当の立体として計算する。
// 位置はすべて原作と同じドットの単位(x = 右、y = 手前)。U で立体の長さに直す。
"use strict";
const U = 1 / 24, ZS = 1.3, YS = 1.16;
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
const HD = `#version 300 es
precision highp float;precision highp int;
`;
const NOISE = `
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
`;
const SKY = `
uniform vec3 cTop,cHor,cBot,sunC,sunD;uniform vec4 skyP;/*星,月,雲,太陽の大きさ*/uniform float time;
vec3 sky(vec3 d){
  float y=d.y;vec3 c=y>0.?mix(cHor,cTop,pow(clamp(y*1.7,0.,1.),.7)):mix(cHor,cBot,clamp(-y*3.,0.,1.));
  if(skyP.z>0.&&y>0.){vec2 q=d.xz/(y+.2);float n=ns(q*1.4+time*.012)*.55+ns(q*vec2(3.,5.)-time*.01)*.3+ns(q*vec2(7.,11.))*.15;c=mix(c,mix(cHor,vec3(1.),.45),smoothstep(.46,.72,n)*skyP.z*smoothstep(0.,.12,y));}
  if(skyP.x>0.&&y>-.02){vec3 q=d*80.;vec3 i=floor(q);float r=fract(sin(dot(i,vec3(12.9,78.2,37.7)))*43758.5);c+=skyP.x*step(.968,r)*smoothstep(.4,.0,length(fract(q)-.5))*(.6+.4*sin(time*(1.+r*3.)+r*99.));}
  float sd=dot(d,sunD);if(skyP.w>0.)c+=sunC*(smoothstep(1.-skyP.w,1.-skyP.w*.8,sd)*.9+pow(max(sd,0.),24.)*.3);
  if(skyP.y>0.){vec3 m=normalize(vec3(.34,.40,-.84));vec3 u=normalize(cross(m,vec3(0,1,0))),w=cross(u,m);vec2 p=vec2(dot(d,u),dot(d,w))/skyP.y;float f=step(0.,dot(d,m));
    float r=length(p),bl=length(p-vec2(-.72,.62));float disc=smoothstep(1.,.97,r)*smoothstep(.58,.62,bl);
    vec3 mc=vec3(.95,.93,.88)*(.8+.2*ns(p*4.+4.))*(1.-.12*step(.6,ns(p*7.)));mc=mix(mc,vec3(1.,.55,.22),smoothstep(.80,.62,bl)*.85);c=mix(c,mc,disc*f);
    vec2 e=vec2(p.x*.94-p.y*.34,(p.y*.94+p.x*.34)*4.4);float re=length(e);float rg=smoothstep(.18,.0,abs(re-1.75))*step(.45,h1(floor(vec2(atan(e.y,e.x)*26.,re*9.))));c=mix(c,vec3(.92,.86,.75),rg*f*.8*(1.-disc*step(0.,e.y)));}
  return c;}
`;
const LIT = `
uniform sampler2D sh;uniform vec3 amb,eye;uniform vec4 pl[10];uniform vec3 pc[10];uniform vec2 fog;uniform float shK;
float shd(vec3 s){if(s.x<.01||s.y<.01||s.x>.99||s.y>.99||s.z>1.)return 1.;float a=0.;vec2 t=vec2(1./2048.);
  for(int i=0;i<12;i++){float k=float(i)*2.4;vec2 o=vec2(cos(k),sin(k))*sqrt(float(i)+.5)*.85;a+=step(s.z-.0012,texture(sh,s.xy+o*t).r);}
  vec2 e=smoothstep(vec2(.5),vec2(.42),abs(s.xy-.5));return mix(1.,a/12.,e.x*e.y);}
vec3 pts(vec3 w,float wrap){vec3 r=vec3(0.);for(int i=0;i<10;i++){if(pl[i].w<=0.)continue;vec3 d=pl[i].xyz-w;float l=length(d);float k=clamp(1.-l/pl[i].w,0.,1.);r+=pc[i]*k*k*mix(clamp(d.y/max(l,.01)+.35,0.,1.),1.,wrap);}return r;}
float bay(vec2 p){ivec2 i=ivec2(p)&3;int m[16]=int[16](0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5);return (float(m[i.y*4+i.x])+.5)/16.;}
vec3 fogc(vec3 r,vec3 w,float dst,float k){float g=smoothstep(fog.x,fog.y,dst)*k;vec3 dv=normalize(w-eye);return mix(r,sky(normalize(vec3(dv.x,.02,dv.z))),g);}
`;
// 立っている絵。kind 0 = カメラを向く / 1 = 寝かせる / 2 = 向きを変えない板 / 3 = 厚みのある箱
const SPR_VS = HD + `
uniform mat4 vp,svp;uniform vec3 cen,sunD;uniform vec2 texS;uniform float time,curve,yaw,wl,mir;uniform int shad;
in vec4 g;in vec4 iA,iB,iC,iD,iE;out vec2 uv,q;out vec3 wp,sp;out vec4 ti;out float al,em,dst,side;flat out vec4 rc;
void main(){
  float kind=iA.w;vec3 p;vec2 c=g.xy;side=0.;
  float fx=iD.x;vec2 t=vec2(fx<0.?1.-c.x:c.x,1.-c.y);rc=iC;uv=(iC.xy+t*iC.zw);q=t;
  float a=kind<.5?yaw:0.;if(shad==1&&kind<.5)a=atan(sunD.x,sunD.z);
  if(kind>.5&&kind<1.5){float ro=iD.w,cs=cos(ro),sn=sin(ro);vec2 k=(c-.5)*iB.xy;k=vec2(k.x*cs-k.y*sn,k.x*sn+k.y*cs);p=vec3(k.x,0.,-k.y*${(ZS).toFixed(2)});}
  else{
    float x=(c.x-.5)*iB.x,y=c.y*iB.y;float ro=iD.w;if(ro!=0.){float cs=cos(ro),sn=sin(ro);vec2 k=vec2(x,y-iB.y*.5);k=vec2(k.x*cs-k.y*sn,k.x*sn+k.y*cs);x=k.x;y=k.y+iB.y*.5;}
    x+=sin(time*1.3+iA.x*.6+iA.z*.4)*iB.w*c.y*c.y*iB.y;
    float z=-g.z*iB.z;side=g.w;p=vec3(x*cos(a)+z*sin(a),y,-x*sin(a)+z*cos(a));}
  wp=iA.xyz+p;ti=iE;al=iD.z;em=iD.y;vec4 s=svp*vec4(wp,1.);sp=s.xyz*.5+.5;
  if(shad==1){gl_Position=s;return;}
  vec3 w=wp;if(mir>.5)w.y=2.*wl-w.y;vec2 r=w.xz-cen.xz;dst=length(r);w.y-=dot(r,r)*curve;gl_Position=vp*vec4(w,1.);}`;
const SPR_FS = HD + `in vec2 uv,q;in vec3 wp,sp;in vec4 ti;in float al,em,dst,side;flat in vec4 rc;out vec4 o;uniform sampler2D tex;uniform vec2 texS;uniform int shad;uniform float mir,wl,fogK,yaw,glow,occ;uniform vec3 cen;
` + NOISE + SKY + LIT + `
vec4 px(vec2 u){u=clamp(u,rc.xy+.5,rc.xy+rc.zw-.5);vec2 f=fwidth(uv)*.75+1e-4;vec2 b=floor(u)+.5;vec2 d=u-floor(u);vec2 k=clamp((d-.5)/f+.0,-.5,.5);
  vec2 s=floor(u-.5)+.5;vec2 r=u-s;r=clamp((r-.5)/max(f,vec2(.02))+.5,0.,1.);return texture(tex,(s+r)/texS);}
void main(){
  vec4 c=px(uv);
  if(glow>.5){o=vec4(c.rgb*ti.rgb*c.a*al,0.);return;}
  if(c.a<.03||c.a*al<=bay(gl_FragCoord.xy)*.92+.04)discard;
  if(shad==1){if(al<.35)discard;o=vec4(1.);return;}
  if(mir>.5&&wp.y<wl-.02)discard;
  if(mir<.5&&fogK>.5){vec3 ax=cen+vec3(0.,.5,0.)-eye;float t=dot(wp-eye,ax)/dot(ax,ax);float d=length(wp-eye-ax*t);if(t<occ&&em<1.5&&bay(gl_FragCoord.xy)>.16+smoothstep(.5,2.1,d)+smoothstep(.86,.96,t))discard;}
  vec3 b=c.rgb;b=mix(b,ti.rgb,ti.a);
  float k=shd(sp+vec3(0.,0.,-.0016));
  // 太陽の側のふちが光る
  vec2 sd=normalize(vec2(-sunD.x*cos(yaw)+sunD.z*sin(yaw),-.8));float a2=px(uv-sd*vec2(1.6,-1.6)*-1.).a;float rim=clamp(c.a-a2,0.,1.);
  vec3 l=amb+sunC*mix(1.-shK,1.,k);l+=pts(wp+vec3(0.,0.,.4),.75);
  vec3 r=b*l*(side>.5?.42:1.)+b*sunC*rim*k*1.1+pts(wp,1.)*rim*.35*b;
  r*=mix(.80,1.,smoothstep(0.,.45,wp.y-max(wl,0.)+.15)); // 足もとの陰り
  r=mix(r,b*(1.+max(em-1.,0.)),clamp(em,0.,1.));
  r=fogc(r,wp,dst,fogK);o=vec4(r,1.);}`;
const GND_VS = HD + `uniform mat4 vp,svp;uniform vec3 cen;uniform float curve;in vec2 g;out vec3 wp,sp;out float dst;
void main(){vec2 s=sign(g)*g*g;vec2 p=cen.xz+s*120.;wp=vec3(p.x,0.,p.y);vec4 q=svp*vec4(wp,1.);sp=q.xyz*.5+.5;vec3 w=wp;vec2 r=w.xz-cen.xz;w.y-=dot(r,r)*curve;dst=length(r);gl_Position=vp*vec4(w,1.);}`;
const GND_FS = HD + `in vec3 wp,sp;in float dst;out vec4 o;uniform sampler2D tB,t0,t1,t2,ref;uniform vec4 r0,r1,r2,w0,w1,w2;uniform vec3 pf;uniform vec2 LL,res;uniform float gloss,sea,road,seed,ice,bk;uniform vec3 wc;
` + NOISE + SKY + LIT + `
vec2 wrp(vec2 d){return LL.x>0.?d-LL*floor(d/LL+.5):d;}
vec4 pt(sampler2D t,vec2 p,vec2 s){vec2 f=fwidth(p)*.75+1e-4;vec2 b=floor(p-.5)+.5;vec2 r=clamp((p-b-.5)/max(f,vec2(.02))+.5,0.,1.);return texture(t,(b+r)/s);}
vec4 plc(sampler2D t,vec4 r,vec2 p,vec4 wr,float fe,inout float wa){if(r.z<=0.)return vec4(0.);vec2 d=wrp(p-(r.xy+r.zw*.5));vec2 q=d+r.zw*.5;if(q.x<0.||q.y<0.||q.x>r.z||q.y>r.w)return vec4(0.);
  vec4 c=pt(t,q,r.zw);float a=c.a;if(fe>0.){vec2 e=min(q,r.zw-q);float m=min(e.x,e.y)+(ns(p*.09)-.5)*fe*1.1+(h1(floor(p))-.5)*4.;a*=step(fe*.55,m);}
  if(wr.z>0.&&q.x>wr.x&&q.x<wr.z&&q.y>wr.y&&q.y<wr.w)wa=a*smoothstep(.02,.12,c.b-c.r);else wa*=1.-a;return vec4(c.rgb,a);}
void main(){
  vec2 p=wp.xz*vec2(24.,24./${(ZS).toFixed(2)});float wa=sea;vec3 c;
  c=pt(tB,mod(p,512.),vec2(512.)).rgb*bk;{vec2 q=p*.0021+seed;float n=ns(q)*.6+ns(q*2.7)*.4;c*=.86+.28*n;}
  if(road>0.){float x=p.x;float r=step(abs(x),road);vec3 k=vec3(.30,.285,.29)*(.9+.16*h1(floor(p/2.))+.10*ns(p*vec2(.12,.012)));k*=1.-.3*smoothstep(.55,.8,ns(vec2(x*.16,p.y*.003)))*step(abs(abs(x)-road*.45),road*.3);
    k=mix(k,vec3(.93,.90,.80),step(abs(x),1.5)*step(.5,fract(p.y/64.)));k=mix(k,vec3(.92),step(abs(abs(x)-road+5.),1.3));c=mix(c,k,r);}
  if(sea>.5)c=wc;
  vec4 q;float a=0.;
  q=plc(t0,r0,p,w0,pf.x,wa);c=mix(c,q.rgb,q.a);a=max(a,q.a);q=plc(t1,r1,p,w1,pf.y,wa);c=mix(c,q.rgb,q.a);q=plc(t2,r2,p,w2,pf.z,wa);c=mix(c,q.rgb,q.a);
  float k=shd(sp);vec3 l=amb+sunC*mix(1.-shK,1.,k);vec3 P=pts(wp,0.);vec3 r=c*(l+P);
  vec3 v=normalize(eye-wp);vec2 uv=gl_FragCoord.xy/res;
  if(wa>.01){ // 水: 絵の色を底に残し、空と物を映す
    vec2 w=vec2(ns(p*.06+vec2(time*.5,time*.3))-ns(p*.05-vec2(time*.4,time*.2)),ns(p*.07+vec2(-time*.3,time*.45)+9.)-.5);
    vec3 n=normalize(vec3(w.x*.16,1.,w.y*.16));float f=.10+.90*pow(1.-max(dot(n,v),0.),3.2);
    vec4 m=texture(ref,uv+w*.022);vec3 e=mix(sky(normalize(reflect(-v,n)*vec3(1.,1.,1.)+vec3(0.,.02,0.))),m.rgb,m.a);
    vec3 u=mix(r,wc*(amb+sunC*.5+P*1.6),sea>.5?1.:.35)+P*wc*.6;
    vec3 z=mix(u,e,clamp(f*1.3+m.a*.22,0.,.9));z+=sunC*pow(max(dot(normalize(reflect(-v,n)),sunD),0.),70.)*1.6;
    float gl=ns(p*vec2(.05,.16)+time*.6)*ns(p*vec2(.09,.2)-time*.5);z+=(sunC*.8+P)*smoothstep(.52,.72,gl)*.5;
    r=mix(r,z,min(wa,1.));}
  else if(gloss>0.){vec4 m=texture(ref,uv+(ns(p*.2)-.5)*.004);float f=gloss*(.35+.65*pow(1.-max(v.y,0.),2.));r=mix(r,mix(sky(reflect(-v,vec3(0,1,0))),m.rgb,m.a),f*mix(ice>.5?smoothstep(.02,.10,c.b-c.r):1.,1.,m.a*(ice>.5?0.:.6)));}
  r=fogc(r,wp,dst,1.);o=vec4(r,1.);}`;
const FULL_VS = HD + `in vec2 g;out vec2 v;void main(){v=g*.5+.5;gl_Position=vec4(g,.99999,1.);}`;
const SKY_FS = HD + `in vec2 v;out vec4 o;uniform vec3 fw,rt,upv;uniform vec2 fov;` + NOISE + SKY + `void main(){vec2 p=v*2.-1.;o=vec4(sky(normalize(fw+rt*p.x*fov.x+upv*p.y*fov.y)),0.);}`;
const BR_FS = HD + `in vec2 v;out vec4 o;uniform sampler2D t;uniform vec2 d;uniform float thr;
void main(){vec3 c=vec3(0.);if(thr>0.){c=texture(t,v).rgb;c*=smoothstep(thr,1.15,max(c.r,max(c.g,c.b)));}
else{c=texture(t,v).rgb*.227;c+=(texture(t,v+d*1.385).rgb+texture(t,v-d*1.385).rgb)*.316;c+=(texture(t,v+d*3.23).rgb+texture(t,v-d*3.23).rgb)*.0703;}o=vec4(c,1.);}`;
const POST_FS = HD + `in vec2 v;out vec4 o;uniform sampler2D t,b,df;uniform vec2 res;uniform float time,bloom,pix,warp,inv,fade,grain,gray,sat,con,dof,foc,rays,zoomb;uniform vec3 fc,rayc,grd;` + NOISE + `
void main(){vec2 u=v;
  if(pix>0.){u=(floor(u*vec2(pix*res.x/res.y,pix))+.5)/vec2(pix*res.x/res.y,pix);}
  if(warp>0.){vec2 c=u-.5;float r=length(c);float a=warp*3.*exp(-r*2.2);c=mat2(cos(a),sin(a),-sin(a),cos(a))*c;u=c*(1.-warp*.35)+.5+warp*.02*vec2(sin(u.y*24.+time*5.),cos(u.x*20.+time*4.));}
  vec3 c=texture(t,u).rgb;
  if(zoomb>0.){vec3 s=c;for(int i=1;i<8;i++)s+=texture(t,mix(u,vec2(.5,.52),float(i)*.012*zoomb)).rgb;c=s/8.;}
  float k=clamp((abs(v.y-foc)-.17)*2.6,0.,1.)*dof;c=mix(c,texture(df,u).rgb,k*k*(3.-2.*k));
  c+=texture(b,u).rgb*bloom;
  if(rays>0.){float x=(v.x*1.5+(1.-v.y)*.55)*3.;float n=ns(vec2(x*2.2+time*.03,time*.05))*ns(vec2(x*5.-time*.05,3.));c+=rayc*rays*smoothstep(.12,.62,n)*(.25+.75*v.y)*(1.-c*.5);}
  float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,sat);c=(c-.5)*con+.5;c=max(c,0.);c=mix(c,c*grd*1.6,.35);c=mix(c,vec3(l)*vec3(.9,.95,1.05),gray);
  c=mix(c,1.-c,inv);if(pix>0.)c=floor(c*6.+.5)/6.;
  vec2 q=v-.5;c*=1.-dot(q,q)*.62;c=mix(c,1.-exp(-(c-.8)*3.)*.2,step(.8,c));c+=(h1(v*res+fract(time)*77.)-.5)*grain;
  o=vec4(mix(c,fc,fade),1.);}`;

class Engine {
  constructor(cv) {
    this.cv = cv;
    const gl = (this.gl = cv.getContext("webgl2", { antialias: false, alpha: false, powerPreference: "high-performance" }));
    if (!gl) throw new Error("webgl2");
    this.scale = 1; this.P = {}; this.tx = {};
    for (const [k, v, f, at] of [["spr", SPR_VS, SPR_FS, ["g", "iA", "iB", "iC", "iD", "iE"]], ["gnd", GND_VS, GND_FS, ["g"]], ["sky", FULL_VS, SKY_FS, ["g"]], ["br", FULL_VS, BR_FS, ["g"]], ["post", FULL_VS, POST_FS, ["g"]]]) this.P[k] = this.prog(k, v, f, at);
    this.full = this.vbo(new Float32Array([-1, -1, 3, -1, -1, 3]));
    const g = [], N = 60; for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) { const a = (i / N) * 2 - 1, b = (j / N) * 2 - 1, k = 2 / N; g.push(a, b, a + k, b, a + k, b + k, a, b, a + k, b + k, a, b + k); }
    this.gnd = this.vbo(new Float32Array(g)); this.gn = g.length / 2;
    const f = (a) => a.flatMap((i) => [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]][i]);
    const Q = (p) => [p[0], p[1], p[2], p[0], p[2], p[3]].flat();
    const front = Q([[0, 0, 0, 0], [1, 0, 0, 0], [1, 1, 0, 0], [0, 1, 0, 0]]);
    this.quadV = this.vao(front);
    // 箱: 正面のほかに、左右と上の面(ふちの色をのばす)
    this.boxV = this.vao([...front, ...Q([[1, 0, 0, 1], [1, 0, 1, 1], [1, 1, 1, 1], [1, 1, 0, 1]]), ...Q([[0, 0, 1, 1], [0, 0, 0, 1], [0, 1, 0, 1], [0, 1, 1, 1]]), ...Q([[0, 1, 0, 1], [1, 1, 0, 1], [1, 1, 1, 1], [0, 1, 1, 1]])]);
    this.ib = gl.createBuffer();
    this.sm = this.rt(2048, 2048, true, true); this.bl = [this.rt(256, 160), this.rt(256, 160)]; this.dfb = [this.rt(480, 300), this.rt(480, 300)];
    this.blank = this.texFrom(new ImageData(1, 1));
    // 粒: 白い点、やわらかい光、葉、花びら、線、煙
    const c = document.createElement("canvas"); c.width = 256; c.height = 64; const x = c.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, 8, 8);
    const rg = x.createRadialGradient(96, 32, 0, 96, 32, 31); rg.addColorStop(0, "rgba(255,255,255,1)"); rg.addColorStop(0.25, "rgba(255,255,255,.5)"); rg.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = rg; x.fillRect(64, 0, 64, 64);
    x.fillStyle = "#fff"; [[2, 18, 4, 1], [1, 19, 7, 2], [0, 21, 8, 2], [2, 23, 5, 1], [4, 24, 1, 3]].forEach((r) => x.fillRect(...r)); [[17, 18, 3, 1], [16, 19, 5, 2], [17, 21, 4, 1], [18, 22, 2, 1]].forEach((r) => x.fillRect(...r)); x.fillRect(32, 0, 2, 30);
    for (let i = 0; i < 40; i++) { const a = i * 2.4, r = Math.sqrt(i) * 3.6; x.beginPath(); x.arc(160 + Math.cos(a) * r, 32 + Math.sin(a) * r, 7, 0, 7); x.fill(); }
    this.tx["#"] = { t: this.texFrom(c), w: 256, h: 64, ok: 1 };
  }
  vao(d) { const gl = this.gl, v = gl.createVertexArray(); gl.bindVertexArray(v); this.vbo(new Float32Array(d)); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 0, 0); for (let i = 1; i < 6; i++) { gl.enableVertexAttribArray(i); gl.vertexAttribDivisor(i, 1); } gl.bindVertexArray(null); return { v, n: d.length / 4 }; }
  vbo(d, u) { const gl = this.gl, b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, d, u || gl.STATIC_DRAW); return b; }
  prog(name, v, f, at) {
    const gl = this.gl, p = gl.createProgram();
    for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) throw new Error(name + " " + gl.getShaderInfoLog(h)); gl.attachShader(p, h); }
    at.forEach((a, i) => gl.bindAttribLocation(p, i, a)); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(name + " " + gl.getProgramInfoLog(p));
    const u = {}; for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const a = gl.getActiveUniform(p, i); u[a.name.replace("[0]", "")] = [gl.getUniformLocation(p, a.name), a.type]; } return { p, u };
  }
  texFrom(im) { const gl = this.gl, t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, im); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAX_LOD, 3); for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE); return t; }
  // 絵を読む。src は a/ の中の名前
  load(src, rep) {
    const e = this.tx[src]; if (e) return e.p; const o = (this.tx[src] = { ok: 0, w: 1, h: 1 });
    return (o.p = new Promise((res) => { let n = 0; const go = () => { const im = new Image(); im.onload = () => { const gl = this.gl; o.t = this.texFrom(im); if (rep) for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.REPEAT); o.w = im.width; o.h = im.height; o.ok = 1; res(o); }; im.onerror = () => (++n < 4 ? setTimeout(go, 600 * n) : res(o)); im.src = `../a/${src}.webp?v=34`; }; go(); }));
  }
  drop(keep) { for (const k in this.tx) if (k !== "#" && !keep.has(k) && this.tx[k].ok) { this.gl.deleteTexture(this.tx[k].t); delete this.tx[k]; } }
  rt(w, h, depth, shadow) {
    const gl = this.gl, r = { w, h, f: gl.createFramebuffer() };
    const T = (i, f, t, near) => { const x = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, x); gl.texImage2D(gl.TEXTURE_2D, 0, i, w, h, 0, f, t, null); for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, near ? gl.NEAREST : gl.LINEAR); for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE); return x; };
    gl.bindFramebuffer(gl.FRAMEBUFFER, r.f); if (!shadow) { r.t = T(gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, r.t, 0); }
    if (depth) { r.d = T(gl.DEPTH_COMPONENT24, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, true); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, r.d, 0); } if (shadow) gl.drawBuffers([gl.NONE]); return r;
  }
  free(r) { const gl = this.gl; gl.deleteFramebuffer(r.f); if (r.t) gl.deleteTexture(r.t); if (r.d) gl.deleteTexture(r.d); }
  size() { const d = Math.min(2, devicePixelRatio || 1) * this.scale, w = Math.max(320, Math.round(this.cv.clientWidth * d)), h = Math.max(200, Math.round(this.cv.clientHeight * d)); if (this.main && this.cv.width === w && this.cv.height === h) return; this.cv.width = w; this.cv.height = h; if (this.main) { this.free(this.main); this.free(this.ref); } this.main = this.rt(w, h, true); this.ref = this.rt(w >> 1, h >> 1, true); }
  use(k) { this.cur = this.P[k]; this.gl.useProgram(this.cur.p); }
  u(o) { const gl = this.gl; for (const k in o) { const s = this.cur.u[k]; if (!s) continue; const v = o[k], [l, t] = s; if (t === gl.FLOAT) gl.uniform1f(l, v); else if (t === gl.FLOAT_VEC2) gl.uniform2fv(l, v); else if (t === gl.FLOAT_VEC3) gl.uniform3fv(l, v); else if (t === gl.FLOAT_VEC4) gl.uniform4fv(l, v); else if (t === gl.FLOAT_MAT4) gl.uniformMatrix4fv(l, false, v); else gl.uniform1i(l, v); } }
  tex(i, t) { const gl = this.gl; gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); }
  quad(b, n) { const gl = this.gl; gl.bindVertexArray(null); gl.bindBuffer(gl.ARRAY_BUFFER, b); for (let i = 1; i < 6; i++) gl.disableVertexAttribArray(i); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.drawArrays(gl.TRIANGLES, 0, n); }
  // S: { env, q: 立っている絵の列, cam, cen, lights, post, places }
  render(S) {
    const gl = this.gl, e = S.env; this.size(); const { width: w, height: h } = this.cv, asp = w / h, fy = S.cam.fov * (asp < 0.8 ? 1.42 : 1);
    const V = M4.look(S.cam.e, S.cam.t), vp = M4.mul(M4.persp(fy, asp, 0.3, 400), V.m), sd = e.sunDir, R = e.shR || 24, sc = [S.cen[0], 0, S.cen[2] - R * 0.25], tx = (2 * R) / 2048; sc[0] = Math.round(sc[0] / tx) * tx; sc[2] = Math.round(sc[2] / tx) * tx;
    const svp = M4.mul(M4.ortho(R, 1, 160), M4.look([sc[0] + sd[0] * 80, sd[1] * 80, sc[2] + sd[2] * 80], sc).m);
    const pl = new Float32Array(40), pc = new Float32Array(30); S.lights.slice(0, 10).forEach((l, i) => { pl.set([l.x, l.y, l.z, l.r], i * 4); pc.set(l.c, i * 3); });
    const fov = [Math.tan(fy / 2) * asp, Math.tan(fy / 2)], sky = { cTop: e.top, cHor: e.hor, cBot: e.bot, sunC: e.sunC, sunD: sd, skyP: e.skyP, time: S.time };
    const base = { ...sky, cen: S.cen, curve: e.curve, wl: 0, vp, svp, amb: e.amb, eye: S.cam.e, pl, pc, fog: e.fog, shK: e.shK, sh: 0, tex: 1, res: [w, h], mir: 0, shad: 0, yaw: S.cam.yaw, occ: S.occ ?? 0.93, glow: 0, fogK: 1 };
    // 絵を、シートごとにまとめる
    const gr = new Map(), gw = new Map();
    for (const q of S.q) { const t = this.tx[q.t]; if (!t || !t.ok) continue; const m = q.glow ? gw : gr, k = q.t + (q.k === 3 ? "|b" : "") + (q.nofog ? "|n" : ""); let a = m.get(k); if (!a) m.set(k, (a = { t, d: [], box: q.k === 3, nofog: q.nofog, air: q.air })); const u = q.u || [0, 0, t.w, t.h], c = q.c || [1, 1, 1, 0]; a.d.push(q.X, q.Y, q.Z, q.k || 0, q.w, q.h, q.dep || 0, q.sway || 0, u[0], u[1], u[2], u[3], q.flip ? -1 : 1, q.em || 0, q.al ?? 1, q.ro || 0, c[0], c[1], c[2], c[3] ?? 0); }
    const draw = (m, sh) => { for (const a of m.values()) { if (sh && a.nofog) continue; const v = a.box ? this.boxV : this.quadV, d = new Float32Array(a.d); this.tex(1, a.t.t); this.u({ texS: [a.t.w, a.t.h], fogK: a.nofog ? 0 : 1 }); gl.bindVertexArray(v.v); gl.bindBuffer(gl.ARRAY_BUFFER, this.ib); gl.bufferData(gl.ARRAY_BUFFER, d, gl.DYNAMIC_DRAW); for (let i = 0; i < 5; i++) gl.vertexAttribPointer(1 + i, 4, gl.FLOAT, false, 80, i * 16); gl.drawArraysInstanced(gl.TRIANGLES, 0, v.n, d.length / 20); } };
    gl.disable(gl.BLEND); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.depthMask(true); for (let i = 0; i < 6; i++) this.tex(i, this.blank);
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.sm.f); gl.viewport(0, 0, 2048, 2048); gl.clear(gl.DEPTH_BUFFER_BIT); this.use("spr"); this.u({ ...base, shad: 1 }); if (e.shK > 0) draw(gr, true);
    const wet = e.gloss > 0 || e.wet; gl.clearColor(0, 0, 0, 0);
    if (wet) { gl.bindFramebuffer(gl.FRAMEBUFFER, this.ref.f); gl.viewport(0, 0, this.ref.w, this.ref.h); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); this.tex(0, this.sm.d); this.u({ shad: 0, mir: 1 }); draw(gr); if (gw.size) { gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.depthMask(false); this.u({ glow: 1 }); draw(gw); this.u({ glow: 0 }); gl.depthMask(true); gl.disable(gl.BLEND); } }
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.main.f); gl.viewport(0, 0, w, h); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.depthMask(false); this.use("sky"); this.u({ ...sky, fw: V.f, rt: V.r, upv: V.u, fov }); this.quad(this.full, 3); gl.depthMask(true);
    if (!e.noGround) {
      const T = (s) => (this.tx[s] && this.tx[s].ok ? this.tx[s].t : this.blank), p = S.places, r = (i) => (p[i] && this.tx[p[i].t] && this.tx[p[i].t].ok ? [p[i].x, p[i].y, p[i].w, p[i].h] : [0, 0, 0, 0]);
      this.tex(0, this.sm.d); this.tex(1, T(e.base)); this.tex(2, p[0] ? T(p[0].t) : this.blank); this.tex(3, p[1] ? T(p[1].t) : this.blank); this.tex(4, p[2] ? T(p[2].t) : this.blank); this.tex(5, this.ref.t);
      this.use("gnd"); this.u({ ...base, tB: 1, t0: 2, t1: 3, t2: 4, ref: 5, r0: r(0), r1: r(1), r2: r(2), w0: (p[0] && p[0].water) || [0, 0, 0, 0], w1: (p[1] && p[1].water) || [0, 0, 0, 0], w2: (p[2] && p[2].water) || [0, 0, 0, 0], pf: [0, 1, 2].map((i) => (p[i] ? p[i].fe : 0)), LL: e.L, gloss: e.gloss, bk: e.bk ?? 1, sea: e.sea ? 1 : 0, road: e.road || 0, seed: 3.7, wc: e.wc, ice: e.ice ? 1 : 0 }); this.quad(this.gnd, this.gn);
    }
    this.use("spr"); this.tex(0, this.sm.d); this.u({ ...base }); draw(gr);
    if (gw.size) { gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.depthMask(false); this.u({ glow: 1 }); draw(gw); gl.depthMask(true); gl.disable(gl.BLEND); }
    gl.disable(gl.DEPTH_TEST); this.use("br"); for (let i = 1; i < 6; i++) this.tex(i, null);
    const pass = (to, t, d, thr) => { gl.bindFramebuffer(gl.FRAMEBUFFER, to.f); gl.viewport(0, 0, to.w, to.h); this.tex(0, t); this.u({ t: 0, d, thr }); this.quad(this.full, 3); };
    const [a, b] = this.bl, [c, d] = this.dfb; pass(a, this.main.t, [0, 0], e.thr); for (const r of [1, 2, 3.2]) { pass(b, a.t, [r / a.w, 0], 0); pass(a, b.t, [0, r / a.h], 0); }
    if (S.post.dof > 0) { pass(d, this.main.t, [1 / d.w, 0], 0); pass(c, d.t, [0, 1 / d.h], 0); pass(d, c.t, [1.7 / d.w, 0], 0); pass(c, d.t, [0, 1.7 / d.h], 0); }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, w, h); this.tex(0, this.main.t); this.tex(1, a.t); this.tex(2, c.t); this.use("post"); this.u({ t: 0, b: 1, df: 2, res: [w, h], time: S.time % 100, bloom: e.bloom, grain: 0.028, rayc: e.sunC, rays: e.rays, con: e.con, grd: e.grade, foc: 0.44, ...S.post }); this.quad(this.full, 3);
    this.vp = vp;
  }
  // 立体の点 → 画面(CSS のピクセル)
  project(X, Y, Z, cen, curve) { const v = this.vp; if (!v) return null; const dx = X - cen[0], dz = Z - cen[2]; Y -= (dx * dx + dz * dz) * curve; const c = [0, 1, 2, 3].map((i) => v[i] * X + v[4 + i] * Y + v[8 + i] * Z + v[12 + i]); if (c[3] <= 0) return null; return [(c[0] / c[3] * 0.5 + 0.5) * this.cv.clientWidth, (0.5 - c[1] / c[3] * 0.5) * this.cv.clientHeight]; }
}
