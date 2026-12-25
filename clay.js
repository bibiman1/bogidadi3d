// 粘土のミニチュアを描くエンジン。彫った形(m/*.bin)を並べ、日の光・灯り・くぼみの影・氷の映りこみ・レンズのぼけで見せる
// 長さは「きーの幅 = 2」。原作のドット(px)からは x / 16、奥行きは 1.3 倍
"use strict";
const CN = `
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float h3(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);vec2 e=vec2(0,1);return mix(mix(mix(h3(i),h3(i+e.yxx),f.x),mix(h3(i+e.xyx),h3(i+e.yyx),f.x),f.y),mix(mix(h3(i+e.xxy),h3(i+e.yxy),f.x),mix(h3(i+e.xyy),h3(i+e.yyy),f.x),f.y),f.z);}
float bay(vec2 p){ivec2 i=ivec2(p)&3;int m[16]=int[16](0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5);return (float(m[i.y*4+i.x])+.5)/16.;}
uniform vec3 sunD,sunC,skyT,skyH,eye,hU,hD,hz;uniform vec4 skyX;uniform float time;
vec3 sky(vec3 d){float y=max(d.y,0.);vec3 c=mix(skyH,skyT,pow(clamp(y*1.55,0.,1.),.62));float s=max(dot(d,sunD),0.);c+=sunC*vec3(.45,.30,.25)*pow(s,5.)*.35*skyX.w;
 if(skyX.z>0.){vec2 q=d.xz/(y+.16);float n=ns(q*vec2(.8,2.4)+7.)*.6+ns(q*vec2(2.,6.))*.4;c=mix(c,mix(skyH*1.12+.1,skyH*.6+.5*skyT+.25,clamp(y*2.2,0.,1.)),smoothstep(.5,.85,n)*smoothstep(.02,.16,y)*skyX.z);}
 if(skyX.x>0.&&d.y>0.){vec3 q=d*70.;vec3 i=floor(q);float r=h3(i+3.);c+=skyX.x*step(.975,r)*smoothstep(.42,.0,length(fract(q)-.5))*(.7+.3*sin(time*(1.+r*3.)+r*99.));}
 if(skyX.y>0.){vec3 m=normalize(vec3(.30,.34,-.88)),u=normalize(cross(m,vec3(0,1,0))),w=cross(u,m);vec2 p=vec2(dot(d,u),dot(d,w))/skyX.y;float f=step(0.,dot(d,m)),r=length(p),bl=length(p-vec2(-.72,.62)),di=smoothstep(1.,.95,r)*smoothstep(.56,.62,bl);vec3 mc=vec3(1.5,1.42,1.25)*(.82+.18*ns(p*4.+4.));mc=mix(mc,vec3(1.6,.75,.28),smoothstep(.84,.62,bl)*.9);c=mix(c,mc,di*f);vec2 e=vec2(p.x*.94-p.y*.34,(p.y*.94+p.x*.34)*4.4);float re=length(e);c=mix(c,vec3(1.3,1.15,.9),smoothstep(.2,.0,abs(re-1.75))*(.5+.5*ns(vec2(atan(e.y,e.x)*20.,re*7.)))*f*.8*(1.-di*step(0.,e.y)));c+=vec3(.5,.55,.8)*exp(-r*1.3)*f*.28;}
 return c;}
vec3 haze(vec3 c,vec3 w){float d=length(w-eye);vec3 v=(w-eye)/d;float k=hz.z*(1.-exp(-max(d-hz.x,0.)*hz.y));return mix(c,sky(normalize(vec3(v.x,.03,v.z)))*vec3(.92,.96,1.06),k);}
`;
const CL = `
uniform highp sampler2DShadow sh;uniform mat4 svp;uniform vec4 pl[8];uniform vec3 pc[8];
float shd(vec3 w,vec3 n){vec4 s=svp*vec4(w+n*.05,1.);vec3 q=s.xyz*.5+.5;if(q.x<.01||q.y<.01||q.x>.99||q.y>.99||q.z>1.)return 1.;float a=0.,r=h1(gl_FragCoord.xy)*6.28;
 for(int i=0;i<12;i++){float k=float(i)*2.4+r;vec2 o=vec2(cos(k),sin(k))*sqrt((float(i)+.5)/12.)*2.6/2048.;a+=texture(sh,vec3(q.xy+o,q.z-.0009));}vec2 e=smoothstep(vec2(.5),vec2(.4),abs(q.xy-.5));return mix(1.,a/12.,e.x*e.y);}
vec3 lamp(vec3 w,vec3 n,float wr){vec3 r=vec3(0.);for(int i=0;i<8;i++){if(pl[i].w<=0.)continue;vec3 d=pl[i].xyz-w;float l=length(d)+.001;float k=clamp(1.-l/pl[i].w,0.,1.);r+=pc[i]*k*k/(1.+l*.22)*clamp((dot(n,d/l)+wr)/(1.+wr),0.,1.);}return r;}
vec3 hemi(vec3 n){return mix(hD,hU,n.y*.5+.5);}
`;
const COV = H + `layout(location=0)in vec4 p;layout(location=1)in vec4 n;layout(location=2)in vec4 c;layout(location=3)in vec4 x;layout(location=4)in vec4 iA;layout(location=5)in vec4 iB;layout(location=6)in vec4 iC;layout(location=7)in vec4 iD;
uniform mat4 vp;uniform vec3 lo;uniform float s,mir,mirY;out vec3 w,N,C,L;out vec4 X;flat out vec4 T,E;
void main(){vec3 q=lo+p.xyz*s;L=q;T=iC;E=iD;q.y*=iB.y;q.xz*=iB.z;vec3 m=n.xyz;m.y/=iB.y;float a=iB.w,c1=cos(a),s1=sin(a);q=vec3(q.x,q.y*c1-q.z*s1,q.z*c1+q.y*s1);m=vec3(m.x,m.y*c1-m.z*s1,m.z*c1+m.y*s1);
 a=iD.z;c1=cos(a);s1=sin(a);q=vec3(q.x*c1-q.y*s1,q.y*c1+q.x*s1,q.z);m=vec3(m.x*c1-m.y*s1,m.y*c1+m.x*s1,m.z);a=iB.x;c1=cos(a);s1=sin(a);w=vec3(q.x*c1+q.z*s1,q.y,-q.x*s1+q.z*c1)*iA.w+iA.xyz;m=normalize(m);N=vec3(m.x*c1+m.z*s1,m.y,-m.x*s1+m.z*c1);C=c.rgb*c.rgb;X=x;vec3 g=w;if(mir>.5)g.y=2.*mirY-g.y;gl_Position=vp*vec4(g,1.);}`;
const COSH = H + `in vec3 w,L;flat in vec4 E;float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}void main(){if(E.y<.5&&h1(floor(gl_FragCoord.xy))>E.y)discard;}`;
const COF = H + CN + CL + `in vec3 w,N,C,L;in vec4 X;flat in vec4 T,E;out vec4 o;uniform float mir,mirY,occ,gls;uniform vec3 cen;
void main(){if(mir>.5&&w.y<mirY+.02)discard;if(E.y<.99&&bay(gl_FragCoord.xy)>E.y)discard;
 if(mir<.5&&occ>0.&&E.w<.5){vec3 ax=cen-eye;float t=dot(w-eye,ax)/dot(ax,ax),d=length(w-eye-ax*t);if(t<occ&&bay(gl_FragCoord.xy)>.14*smoothstep(.45,.8,t)+smoothstep(mix(3.,.8,clamp(t*1.2,0.,1.)),mix(9.,3.2,clamp(t*1.2,0.,1.)),d)*step(.001,t+1.)+smoothstep(occ-.07,occ+.03,t))discard;}
 float ao=X.x,ro=X.y,em=max(X.z,E.x);int m=int(X.w*8.+.5);vec3 n=normalize(N),v=normalize(eye-w);if(dot(n,v)<0.&&m==0&&X.z>2.)n=-n;
 float f=m==1?3.2:m==4?7.:m==6?6.:m==2?2.6:5.,a=m==1?.05:m==4?.16:m==6?.22:m==3||m==7||m==8?.0:m==2?.035:.14;vec3 q=L*f*(m==6?vec3(2.4,.7,2.4):vec3(1.));float e=.08;
 if(a>0.){float b0=n3(q)+.5*n3(q*3.1);vec3 g=vec3(n3(q+vec3(e,0,0))+.5*n3((q+vec3(e,0,0))*3.1),n3(q+vec3(0,e,0))+.5*n3((q+vec3(0,e,0))*3.1),n3(q+vec3(0,0,e))+.5*n3((q+vec3(0,0,e))*3.1))-b0;n=normalize(n-g/e*a*.5);}
 float wr=m==1?.42:m==4?.38:.08,nl=clamp((dot(n,sunD)+wr)/(1.+wr),0.,1.);float k=shd(w,normalize(N));vec3 c=mix(C,T.rgb*(.55+.6*dot(C,vec3(.3,.5,.2))),m==7?0.:T.a*(1.-smoothstep(.55,.72,C.r-C.b)*float(m==1)));
 vec3 l=sunC*nl*k+hemi(n)*ao*.95+hD*vec3(1.6,1.2,.8)*clamp(-n.y,0.,1.)*ao*.4+lamp(w,n,m==4||m==1?.4:.12)*(.35+.65*ao);
 if(m==4)c=mix(c,vec3(.80,.90,1.08),(1.-ao)*.8);
 vec3 r=c*l;float fr=pow(1.-max(dot(n,v),0.),5.);vec3 h=normalize(sunD+v);float sp=pow(max(dot(n,h),0.),mix(260.,8.,ro));float gs=mix(1.6,.06,ro);
 r+=sunC*sp*gs*k*nl;float rf=m==7?.0:(m==3?.10+.9*fr:m==8?.12+.7*fr:m==2?.035+.4*fr:(1.-ro)*(.02+.22*fr));r+=(sky(reflect(-v,n))+hU*.25)*rf*ao;
 if(m==8){r+=C*(.30+.55*pow(1.-abs(dot(n,v)),2.))*(sunC*.35+hU*.7+lamp(w,-n,1.));r+=vec3(1.)*pow(n3(L*9.),6.)*.25*(hU+sunC*k*.4);}
 if(m!=7)r+=(m==1?.22:m==4?.20:.10)*fr*(sky(reflect(-v,n))*.6+hU*.3)*ao;if(m==4){float z=h3(floor(w*38.));r+=step(.9965,z)*pow(max(dot(n,h),0.),6.)*k*2.2*smoothstep(32.,14.,length(eye-w));}
 if(gls>.5){if(dot(n,v)<0.)n=-n;float g=pow(1.-max(dot(n,v),0.),2.2);vec3 q2=(sky(reflect(-v,n))*.8+hU*.5)*(.25+g)+vec3(.55,.85,1.)*g*(hU*.9+.25)+sunC*pow(max(dot(n,h),0.),120.)*1.6+lamp(w,n,.6)*.15;float a2=clamp(.07+g*.75,0.,.9);o=vec4(q2*(.35+.65*a2),a2);return;}
 r=min(r,vec3(3.5));r=mix(r,mix(C,T.rgb,T.a*(1.-smoothstep(.55,.72,C.r-C.b)*float(m==1)))*(1.15+2.2*em),em);o=vec4(haze(r,w),1.);}`;
const CGV = H + `layout(location=0)in vec3 p;layout(location=1)in vec4 n;uniform mat4 vp;uniform vec2 of;uniform float fol;out vec3 w;out vec2 P;out vec4 N;void main(){w=p+vec3(of.x,0.,of.y);P=p.xz+of*fol;N=n;gl_Position=vp*vec4(w,1.);}`;
const CGF = (surf) => H + CN + CL + `in vec3 w;in vec2 P;in vec4 N;out vec4 o;uniform sampler2D ref;uniform vec2 res;uniform vec4 ft[24];uniform vec3 kp;uniform float gl2;uniform vec3 uC;
vec2 vor(vec2 p){vec2 i=floor(p);float a=9.,b=9.;for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 g=vec2(x,y),q=i+g;vec2 c=g+vec2(h1(q),h1(q+7.7))-fract(p);float d=dot(c,c);if(d<a){b=a;a=d;}else if(d<b)b=d;}return vec2(sqrt(a),sqrt(b));}
struct S{vec3 c,m,b;float wr,ro,ao,ic,sp,sn,wv;};float fine;
// 肌の見本帳: 0 雪 1 土 2 草 3 板 4 コンクリート 5 砂 6 岩 7 金属の床 8 市松 9 じゅうたん
float hf(vec2 p,int k){if(k==0)return ns(p*1.3)*.5+ns(p*4.1)*.18+ns(p*13.)*.05*fine;if(k==1)return ns(p*2.2)*.4+ns(p*9.)*.14*fine+ns(p*.6)*.5;if(k==2)return ns(p*1.6)*.5+ns(p*vec2(9.,5.))*.22*fine+ns(p*vec2(23.,13.))*.12*fine;
 if(k==3){float r=floor(p.y*.62),x=p.x*.16+h1(vec2(r,3.))*7.;return ns(vec2(p.x*.7,p.y*9.)+r*5.)*.16*fine-.5*smoothstep(.06,.0,abs(fract(p.y*.62+.5)-.5)*1.6)-.4*smoothstep(.02,.0,abs(fract(x)-.5)*6.);}
 if(k==4)return ns(p*1.1)*.18+ns(p*17.)*.05*fine-.35*smoothstep(.05,.0,abs(ns(p*.33+7.)-.5)*1.4)*step(.45,ns(p*.21));if(k==5)return ns(p*vec2(.7,1.5)+ns(p*.4)*2.)*.4+ns(p*vec2(3.,7.))*.12*fine;
 if(k==6)return ns(p*.7)*.8+ns(p*2.3)*.4+ns(p*7.)*.15*fine;if(k==7)return -.4*max(smoothstep(.03,0.,abs(fract(p.x*.3)-.5)),smoothstep(.03,0.,abs(fract(p.y*.3)-.5)))+ns(p*4.)*.05;if(k==8)return -.3*max(smoothstep(.04,0.,.5-abs(fract(p.x*.5)-.5)),smoothstep(.04,0.,.5-abs(fract(p.y*.5)-.5)))+ns(p*3.)*.08;return ns(p*11.)*.12*fine+ns(p*1.5)*.1;}
void ly(vec2 p,vec3 n,inout S s,int k,vec3 c,float w){if(w<=0.)return;vec2 e=vec2(.05,0.);float h=hf(p,k),a=k==0?1.7:k==6?1.5:1.35;vec3 m=normalize(n+vec3(h-hf(p+e.xy,k),0.,h-hf(p+e.yx,k))*a);
 if(k==3){float r=floor(p.y*.62),x=floor(p.x*.16+h1(vec2(r,3.))*7.+.5);c*=(.78+.42*h1(vec2(r,x)))*(.85+.3*ns(vec2(p.x*.7,p.y*9.)+r*5.));}else if(k==8)c*=mod(floor(p.x*.5)+floor(p.y*.5),2.)<1.?1.:.42;else if(k==2)c*=mix(vec3(.72,.82,.7),vec3(1.2,1.12,.95),clamp(h*1.2,0.,1.));else if(k==4)c*=.86+.3*ns(p*.5)+.12*(ns(p*31.)-.5)*fine;else c*=.8+.42*clamp(h,0.,1.);
 s.c=mix(s.c,c,w);s.m=normalize(mix(s.m,m,w));s.wr=mix(s.wr,k==0?.32:.1,w);s.sn=mix(s.sn,k==0?1.:0.,w);s.sp=mix(s.sp,k==3?.5:k==7||k==8?.7:0.,w);}
// 落ち葉や花びらを、ちらす
void lv(vec2 p,inout S s,float sc,vec3 a,vec3 b,float d){for(int i=0;i<2;i++){vec2 q=p*sc+float(i)*3.7,c=floor(q),f=fract(q)-.5;float r=h1(c+float(i)*11.);if(r>d)continue;vec2 o=vec2(h1(c+2.3),h1(c+5.1))-.5;f-=o*.5;float t=r*40.;f=mat2(cos(t),sin(t),-sin(t),cos(t))*f;float g=length(f*vec2(1.,1.9));float w=smoothstep(.25,.20,g);s.ao*=1.-.35*smoothstep(.34,.24,length(f*vec2(1.,1.9)+vec2(.04,.08)))*(1.-w);s.c=mix(s.c,mix(a,b,h1(c+8.8)),w);}}
void wat(vec2 p,inout S s,vec3 c,float w){s.b=mix(s.b,c,w);s.ic=max(s.ic*(1.-w),w);s.wv=max(s.wv,w);s.sn*=1.-w;}
float bx(vec2 p,vec4 r){vec2 c=(r.xy+r.zw)*.5,d=abs(p-c)-(r.zw-r.xy)*.5;return length(max(d,0.))+min(max(d.x,d.y),0.);}
${surf}
void main(){vec3 v=normalize(eye-w),n=normalize(N.xyz);fine=smoothstep(70.,14.,length(eye-w));S s;s.c=vec3(.9);s.m=n;s.b=vec3(0.);s.wr=.1;s.ro=.9;s.ao=N.w;s.ic=0.;s.sp=0.;s.sn=0.;s.wv=0.;surf(P,n,s);
 {float tk=0.;for(int i=0;i<24;i++){float r=length(w.xz-ft[i].xy);tk=max(tk,ft[i].z*smoothstep(.62,.36,r));}tk*=s.sn;s.c=mix(s.c,vec3(.62,.72,.92),tk*.55);s.ao*=1.-tk*.18;float g=length(w.xz-kp.xy);s.ao*=1.-.72*smoothstep(1.12,.55,g)*(1.-kp.z);}
 float k=shd(w,n),nl=clamp((dot(s.m,sunD)+s.wr)/(1.+s.wr),0.,1.);vec3 l=sunC*nl*k+hemi(s.m)*s.ao*.95+lamp(w,s.m,.35)*(.4+.6*s.ao),r=s.c*l,h=normalize(sunD+v);
 r+=step(.9975,h1(floor(P*46.)))*pow(max(dot(n,h),0.),5.)*k*2.4*fine*s.sn;r+=(sunC*pow(max(dot(s.m,h),0.),26.)*.28*k+sky(reflect(-v,s.m))*pow(1.-max(dot(s.m,v),0.),4.)*.22)*s.sp;
 if(gl2>0.||s.ic>0.){vec2 wb=vec2(ns(P*2.3)-.5,ns(P*2.3+9.)-.5);if(s.wv>0.){vec2 q=P*vec2(.8,1.5);wb=(vec2(ns(q+time*vec2(.5,.3))-ns(q*.9-time*vec2(.4,.2)+5.),ns(q*1.1+time*vec2(-.3,.45)+9.)-.5)*1.6+vec2(ns(q*3.1+time*.8)-.5,ns(q*3.3-time*.7)-.5)*.7)*s.wv;}vec4 rf=texture(ref,gl_FragCoord.xy/res+wb*vec2(.012,.030));vec3 sk=sky(reflect(-v,normalize(vec3(wb.x*.05,1.,wb.y*.05))));vec3 rr=mix(sk,rf.rgb,rf.a);float fr=.16+.84*pow(1.-max(v.y,0.),3.2);
  if(s.ic>0.){vec3 i=s.b*(sunC*.55*k*max(sunD.y,0.)*1.5+hemi(vec3(0,1,0))*.8+lamp(w,vec3(0,1,0),.4))*(1.-fr*.7)+rr*fr*.95;i+=sunC*pow(max(dot(normalize(vec3(wb.x*(.1+s.wv*.12),1.,wb.y*(.1+s.wv*.12))),h),0.),s.wv>0.?90.:220.)*2.*k;if(s.wv>0.)i+=(lamp(w,vec3(0.,1.,0.),1.)*.35+sunC*.25*k)*smoothstep(.30,.55,wb.y+wb.x*.5);r=mix(r,i,s.ic);}
  r=mix(r,rr,gl2*fr*(1.-s.ic));}
 o=vec4(haze(r,w),1.);}`;
const CFV = H + `layout(location=0)in vec3 p;layout(location=1)in vec4 n;uniform mat4 vp;uniform vec3 off;uniform float mir,mirY;out vec3 w;out vec4 N;void main(){w=p+off;N=n;vec3 g=w;if(mir>.5)g.y=2.*mirY-g.y;gl_Position=vp*vec4(g,1.);}`;
const CFF = H + CN + `in vec3 w;in vec4 N;out vec4 o;uniform float mir,mirY;uniform vec3 fA,fB;void main(){if(mir>.5&&w.y<mirY)discard;vec3 n=normalize(N.xyz);float nl=clamp(dot(n,sunD)*1.1+.12,0.,1.);vec3 c=mix(fA,fB,N.w);o=vec4(haze(c*(sunC*nl*1.05+mix(hD*.85,hU*.92,n.y*.5+.5)*.95),w),1.);}`;
const CKF = H + CN + `in vec2 v;out vec4 o;uniform vec3 fw,rt,uv;uniform vec2 fo;uniform float mir;void main(){vec2 p=v*2.-1.;o=vec4(sky(normalize(fw+rt*p.x*fo.x+uv*p.y*fo.y)),1.);}`;
// 光の粒、煙、雪、湯気。kind: 0 やわらかい光 1 まるい粒 2 煙 3 葉・花びら 4 雨 5 原作の絵(まだ彫っていないもの)
const CBV = H + `layout(location=0)in vec2 g;layout(location=4)in vec4 iA;layout(location=5)in vec4 iB;layout(location=6)in vec4 iC;layout(location=7)in vec4 iD;uniform mat4 vp;uniform vec3 rt,uv;uniform vec2 ts;out vec2 q,u;flat out vec4 C;flat out vec4 K;void main(){q=g;float a=iB.z,c=cos(a),s=sin(a);vec2 k=vec2(g.x*iB.x*c-g.y*iB.y*s,g.x*iB.x*s+g.y*iB.y*c);C=iC;K=vec4(iA.w,iB.w,0.,0.);u=(iD.xy+vec2(g.x*.5+.5,.5-g.y*.5)*iD.zw)/ts;vec3 r=rt,t=uv;if(iA.w>3.5)t=vec3(0.,1.,0.);if(iA.w>5.5)r=vec3(1.,0.,0.);gl_Position=vp*vec4(iA.xyz+r*k.x+t*k.y,1.);}`;
const CBF = H + `in vec2 q,u;flat in vec4 C,K;out vec4 o;uniform sampler2D t;uniform vec3 lt;float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
void main(){float r=length(q);if(K.x<.5){float g=pow(max(0.,1.-r),2.2);o=vec4(C.rgb*g*C.a,0.);}else if(K.x<1.5){float a=smoothstep(1.,.45,r)*C.a;o=vec4(C.rgb*lt*a,a);}else if(K.x<2.5){float a=smoothstep(1.,.15,r+(ns(q*2.6+K.y*9.)-.5)*.7)*C.a*.55;vec3 c=C.rgb*lt*(.8+.35*q.y);o=vec4(c*a,a);}else if(K.x<3.5){float a=step(length(vec2(q.x*(1.5+.5*q.y),q.y)),.95)*C.a;o=vec4(C.rgb*lt*(.8+.3*q.x)*a,a);}else if(K.x<4.5){float a=smoothstep(1.,.2,abs(q.x))*smoothstep(1.,.6,abs(q.y))*C.a*.5;o=vec4(C.rgb*lt*a,a);}else{vec4 c=texture(t,u);if(c.a<.4)discard;o=vec4(c.rgb*c.rgb*C.rgb*mix(lt,vec3(1.5),C.a),1.);}}`;
const CPF = PO_F.replace("uniform vec2 px;", "uniform vec4 fd;uniform vec4 fz;uniform float zm;").replace("vec3 c=texture(t,v).rgb;c+=", "vec2 vv=v;if(fz.x>0.){vec2 c0=v-.5;float r=length(c0),a=fz.x*3.*exp(-r*2.2);c0=mat2(cos(a),sin(a),-sin(a),cos(a))*c0;vv=c0*(1.-fz.x*.35)+.5;}vec3 c=texture(t,vv).rgb;if(zm>0.){for(int i=1;i<8;i++)c+=texture(t,mix(vv,vec2(.5,.52),float(i)*.012*zm)).rgb;c/=8.;}c+=").replace("o=vec4(c,1.);", "l=dot(c,vec3(.3,.59,.11));c=mix(c,vec3(l)*vec3(.9,.95,1.05),fz.y);c=mix(c,1.-c,fz.z);o=vec4(mix(c,fd.rgb,fd.a),1.);");
const GLASS = new Set(["tube", "canopy"]);
const flat1 = (o) => { const a = []; for (const v of o) for (const w of v) a.push(w); return new Float32Array(a); };
class Clay extends R {
  constructor(E0) {
    super(E0.cv, E0.gl); this.o = E0; this.gr = {}; this.G = {};
    this.mk("obj", COV, COF); this.mk("osh", COV, COSH); this.mk("far", CFV, CFF); this.mk("sky", FV, CKF); this.mk("bb", CBV, CBF); this.mk("br", FV, BR_F); this.mk("dof", FV, DOF_F); this.mk("po", FV, CPF);
    const gl = this.gl; this.bva = gl.createVertexArray(); gl.bindVertexArray(this.bva); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); this.bb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, this.bb); for (let i = 0; i < 4; i++) { gl.enableVertexAttribArray(4 + i); gl.vertexAttribPointer(4 + i, 4, gl.FLOAT, false, 64, i * 16); gl.vertexAttribDivisor(4 + i, 1); } gl.bindVertexArray(null);
  }
  // 彫った形を読む。グループごとに 1 回だけ
  group(g) { return (this.gr[g] ||= Promise.all([fetch(`m/${g}.json?v=${VER}`).then((r) => r.json()), fetch(`m/${g}.bin?v=${VER}`).then((r) => r.arrayBuffer())]).then(([m, b]) => { for (const n in m) this.model(n, b, m[n]); }).catch(() => { delete this.gr[g]; })); }
  model(n, buf, M) { const gl = this.gl, a = gl.createVertexArray(); gl.bindVertexArray(a); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Uint8Array(buf, M.v, M.nv * 20), gl.STATIC_DRAW); const big = M.nv > 65535; gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint8Array(buf, M.i, M.ni * (big ? 4 : 2)), gl.STATIC_DRAW); [[gl.UNSIGNED_SHORT, 0], [gl.BYTE, 8], [gl.UNSIGNED_BYTE, 12], [gl.UNSIGNED_BYTE, 16]].forEach(([t, o], i) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 4, t, true, 20, o); }); const ib = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, ib); for (let i = 0; i < 4; i++) { gl.enableVertexAttribArray(4 + i); gl.vertexAttribPointer(4 + i, 4, gl.FLOAT, false, 64, i * 16); gl.vertexAttribDivisor(4 + i, 1); } gl.bindVertexArray(null); this.m[n] = { a, ib, n: M.ni, t: big ? gl.UNSIGNED_INT : gl.UNSIGNED_SHORT, lo: M.lo, hi: M.hi, s: M.s, c: 0 }; }
  objs(p, extra, skip) { const gl = this.gl; this.use(p); this.u(extra); for (const n in this.m) { const m = this.m[n]; if (!m.c || (skip && skip.has(n))) continue; this.u({ lo: m.lo, s: m.s }); gl.bindVertexArray(m.a); gl.drawElementsInstanced(gl.TRIANGLES, m.n, m.t, 0, m.c); } }
  // 地面。h は高さの式、surf は肌(GLSL)
  land(id, g) {
    if (this.G[id]) return this.G[id]; this.mk("g_" + id, CGV, CGF(g.surf)); const n = g.n || 2, V = new Float32Array(n * n * 3), N = new Float32Array(n * n * 4), I = [], ax = (i, L) => { const t = (i / (n - 1)) * 2 - 1; return n > 2 ? Math.sign(t) * (Math.abs(t) * 0.5 + Math.abs(t) ** 4 * 0.5) * L / 2 : (t * L) / 2; };
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const k = j * n + i, x = ax(i, g.L[0]) + (g.at ? g.at[0] : 0), z = ax(j, g.L[1]) + (g.at ? g.at[1] : 0); V[k * 3] = x; V[k * 3 + 1] = g.h(x, z); V[k * 3 + 2] = z; const e = 0.09, a = g.h(x - e, z) - g.h(x + e, z), b = g.h(x, z - e) - g.h(x, z + e), l = Math.hypot(a, 2 * e, b); N[k * 4] = a / l; N[k * 4 + 1] = (2 * e) / l; N[k * 4 + 2] = b / l; N[k * 4 + 3] = g.ao ? g.ao(x, z) : 1; if (i < n - 1 && j < n - 1) I.push(k, k + 1, k + n, k + 1, k + n + 1, k + n); }
    this.grid("land_" + id, V, N, new Uint32Array(I)); return (this.G[id] = this["land_" + id]);
  }
  size() { if (this.cv.width !== this.w || this.cv.height !== this.h) this.w = 0; super.size(); }
  render(S) {
    this.scale = this.o.scale * 0.9; this.size(); const gl = this.gl, w = this.w, h = this.h, asp = w / h, fy = S.fy, V = M4.look(S.e, S.t), Pj = M4.persp(fy, asp, 0.4, 420), vp = M4.mul(Pj, V.m), c = S.focus, r = S.shR || 20, sd = S.sun, sv = M4.look([c[0] + sd[0] * 45, sd[1] * 45, c[2] + sd[2] * 45], [c[0], 0, c[2]]), svp = M4.mul(M4.ortho(r, 1, 100), sv.m), fo = [Math.tan(fy / 2) * asp, Math.tan(fy / 2)];
    this.o.vp = M4.mul(vp, new Float32Array([1.5, 0, 0, 0, 0, 1.5, 0, 0, 0, 0, 1.5, 0, 0, 0, 0, 1]));
    for (const n in this.m) this.m[n].c = 0; for (const n in S.inst) { const m = this.m[n], L = S.inst[n]; if (!m || !L.length) continue; m.c = L.length; gl.bindBuffer(gl.ARRAY_BUFFER, m.ib); gl.bufferData(gl.ARRAY_BUFFER, flat1(L), gl.DYNAMIC_DRAW); }
    const B = { sunD: sd, sunC: S.sunC, skyT: S.skyT, skyH: S.skyH, skyX: S.skyX, hU: S.hU, hD: S.hD, hz: S.hz, eye: S.e, time: S.time, svp, sh: 0, pl: S.pl, pc: S.pc, mir: 0, mirY: S.mirY || 0, ref: 1, res: [w, h], ft: S.ft, kp: S.kp, gl2: S.gloss || 0, uC: S.uC || [0, 0, 0], occ: S.occ, cen: S.cen, fw: V.f, rt: V.r, uv: V.u, fo, fA: S.fA || [0, 0, 0], fB: S.fB || [1, 1, 1], off: [S.e[0] * 0.97, 0, S.t[2]] };
    const FA = S.far && this[S.far], far = (x) => { if (!FA) return; this.use("far"); this.u({ ...B, vp, ...x }); gl.bindVertexArray(FA.a); gl.drawElements(gl.TRIANGLES, FA.n, gl.UNSIGNED_INT, 0); }, noS = new Set(["tube", "pinefar", "ginkgofar", "palmfar", "treefar", ...(S.noShadow || [])]);
    gl.disable(gl.BLEND); gl.disable(gl.CULL_FACE); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.depthMask(true); gl.clearColor(0, 0, 0, 0); for (let i = 0; i < 6; i++) this.tex(i, null);
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.sm); gl.viewport(0, 0, 2048, 2048); gl.clear(gl.DEPTH_BUFFER_BIT); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1.5, 2); this.objs("osh", { vp: svp, mir: 0 }, noS); gl.disable(gl.POLYGON_OFFSET_FILL); this.tex(0, this.smt);
    if (S.mirY !== undefined) { gl.bindFramebuffer(gl.FRAMEBUFFER, this.ref.f); gl.viewport(0, 0, this.ref.w, this.ref.h); this.tex(1, null); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); far({ mir: 1 }); this.objs("obj", { ...B, vp, mir: 1 }); this.tex(1, this.ref.t); }
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.ms.f); gl.viewport(0, 0, w, h); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); this.objs("obj", { ...B, vp, gls: 0 }, GLASS); far({});
    const g = this.G[S.id]; if (g) { this.use("g_" + S.id); this.u({ ...B, vp, fol: S.follow ? 1 : 0 }); gl.bindVertexArray(g.a); for (const of of S.tiles) { this.u({ of }); gl.drawElements(gl.TRIANGLES, g.n, gl.UNSIGNED_INT, 0); } } this.use("sky"); this.u(B); this.full();
    if (S.inst.tube || S.inst.canopy) { gl.enable(gl.BLEND); gl.blendFuncSeparate(gl.ONE, gl.ONE_MINUS_SRC_ALPHA, gl.ZERO, gl.ONE); gl.depthMask(false); const o = new Set(Object.keys(this.m).filter((n) => !GLASS.has(n))); this.objs("obj", { ...B, vp, gls: 1, occ: 0 }, o); gl.depthMask(true); gl.disable(gl.BLEND); }
    if (S.bb.length) { // 透けるもの。原作の絵は、絵ごとに分けて描く
      const by = new Map(); for (const b of S.bb) { const k = b.t || ""; let a = by.get(k); if (!a) by.set(k, (a = [])); a.push(b.d); } gl.enable(gl.BLEND); gl.blendFuncSeparate(gl.ONE, gl.ONE_MINUS_SRC_ALPHA, gl.ZERO, gl.ONE); this.use("bb"); this.u({ vp, rt: V.r, uv: V.u, lt: S.lt || [1, 1, 1], t: 2, ts: [1, 1] }); gl.bindVertexArray(this.bva); for (const [k, L] of by) { if (k) { const t = this.o.tx[k]; if (!t || !t.ok) continue; this.tex(2, t.t); this.u({ ts: [t.w, t.h] }); } gl.depthMask(!!k); gl.bindBuffer(gl.ARRAY_BUFFER, this.bb); gl.bufferData(gl.ARRAY_BUFFER, flat1(L), gl.DYNAMIC_DRAW); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, L.length); } this.tex(2, null); gl.depthMask(true); gl.disable(gl.BLEND);
    }
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, this.ms.f); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, this.main.f); gl.blitFramebuffer(0, 0, w, h, 0, 0, w, h, gl.COLOR_BUFFER_BIT, gl.NEAREST); gl.blitFramebuffer(0, 0, w, h, 0, 0, w, h, gl.DEPTH_BUFFER_BIT, gl.NEAREST);
    gl.disable(gl.DEPTH_TEST); this.tex(1, null); let src = this.main; this.bl.forEach(([a, b], i) => { for (const [to, fr_, d, md] of [[a, src, [1 / src.w, 1 / src.h], i ? 0 : 2], [b, a, [1.2 / a.w, 0], 0], [a, b, [0, 1.2 / a.h], 0]]) { gl.bindFramebuffer(gl.FRAMEBUFFER, to.f); gl.viewport(0, 0, to.w, to.h); this.tex(0, fr_.t); this.use("br"); this.u({ t: 0, d, md }); this.full(); } src = a; });
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.df.f); gl.viewport(0, 0, w, h); this.tex(0, this.main.t); this.tex(1, this.main.d); this.use("dof"); const ap = 0.0135 * Math.max(0.6, Math.min(1.4, 14 / S.fz)) * (S.ap ?? 1); this.u({ t: 0, dp: 1, res: [(ap / asp) * Math.min(1, asp * 1.2), ap * Math.min(1, asp * 1.2)], fz: S.fz, ap: 1.5 }); this.full();
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, w, h); this.tex(0, this.df.t); this.tex(1, this.bl[1][0].t); this.tex(2, this.bl[2][0].t); this.tex(3, this.bl[3][0].t); this.use("po"); const q = S.post; this.u({ t: 0, b1: 1, b2: 2, b3: 3, time: S.time, fd: [...q.fc, q.fade], fz: [q.warp || 0, q.gray || 0, q.inv || 0, 0], zm: q.zoomb || 0 }); this.full(); for (let i = 0; i < 6; i++) this.tex(i, null); gl.enable(gl.DEPTH_TEST);
  }
}
