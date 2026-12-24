import {T,G,clamp,lerp,ss,damp,patch,hyp,rnd,emit} from './core.js';
import {w,mistAt,biome,height} from './world.js';
export const env={t:.06,day:1,rain:0,rainT:0,nextRain:420,snow:0,wind:1,night:0,mist:0,surge:0,flash:0};
export const DAY=510,NIGHT=210,TOT=DAY+NIGHT;
const c=(...a)=>new T.Color(...a),K=[ // sun elevation keys: zenith, horizon, sun light, ambient sky, ambient ground, mist, sun intensity, ambient intensity
 [-.30,c(.012,.022,.055),c(.03,.05,.095),c(.35,.48,.80),c(.16,.25,.45),c(.05,.07,.10),c(.045,.07,.105),.55,.62],
 [-.06,c(.05,.075,.18),c(.36,.25,.27),c(.55,.45,.55),c(.24,.27,.42),c(.11,.10,.12),c(.17,.18,.24),.25,.8],
 [.05,c(.17,.27,.50),c(1.0,.55,.28),c(1.0,.56,.28),c(.42,.42,.56),c(.24,.18,.14),c(.55,.44,.40),2.0,1.0],
 [.22,c(.15,.34,.66),c(.72,.73,.70),c(1.0,.80,.54),c(.46,.56,.70),c(.29,.26,.18),c(.58,.62,.64),3.2,1.15],
 [.7,c(.10,.29,.64),c(.55,.70,.84),c(1.0,.93,.80),c(.50,.63,.80),c(.32,.31,.22),c(.60,.68,.72),3.7,1.25]];
let sun,hemi,dome,water;export const V={z:c(),h:c(),s:c(),a:c(),g:c(),m:c(),si:1,ai:1};
const N3=`float h21(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}float fb(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*vn(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}`;
const SKYF=`uniform vec3 uZ,uHr,uS,uSunD;uniform float uCloud,uNight;vec3 skyc(vec3 d){float y=max(d.y,0.);vec3 k=mix(uHr,uZ,1.-exp(-y*4.2));float s=max(dot(d,uSunD),0.);k+=uS*(pow(s,6.)*.16+pow(s,40.)*.28)*(1.-uNight*.8);return k;}`;
export function build(scene,r){const U=G.U;Object.assign(U,{uZ:{value:V.z},uHr:{value:V.h},uS:{value:V.s},uSunD:{value:new T.Vector3()},uCloud:{value:.42},uNight:{value:0},uFlash:{value:0}});
 sun=new T.DirectionalLight(0xffffff,3);sun.castShadow=true;const sz=[1024,2048,2048][G.q];sun.shadow.mapSize.set(sz,sz);const R=[38,52,62][G.q];Object.assign(sun.shadow.camera,{left:-R,right:R,top:R,bottom:-R,near:10,far:330});sun.shadow.bias=-.0004;sun.shadow.normalBias=.06;sun.shadow.intensity=.92;scene.add(sun,sun.target);hemi=new T.HemisphereLight(0xffffff,0x888888,1);scene.add(hemi);env.sun=sun;
 dome=new T.Mesh(new T.SphereGeometry(700,40,20),new T.ShaderMaterial({side:1,depthWrite:false,depthTest:true,uniforms:U,vertexShader:'varying vec3 vD;void main(){vD=position;vec4 p=projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position,1.);gl_Position=p.xyww;}',
 fragmentShader:`varying vec3 vD;uniform float uTime,uFlash;uniform sampler2D uMist;uniform float uMistD,uMistY;uniform vec3 uMistCol,uMistSun,uSun;${N3}${SKYF}
 void main(){vec3 d=normalize(vD);vec3 k=skyc(d);float s=dot(d,uSunD);
 vec3 mo=normalize(vec3(-uSunD.x,-uSunD.y*.8+.12,-uSunD.z));
 if(uNight>.01&&d.y>0.){vec2 p=d.xz/(d.y+.35)*34.;vec2 i=floor(p);float h=h21(i);vec2 o=fract(p)-.5-(vec2(h21(i+7.),h21(i+3.))-.5)*.7;float st=smoothstep(.09,.0,length(o))*step(.86,h)*(.6+.4*sin(uTime*2.+h*90.));k+=vec3(.75,.85,1.)*st*uNight*1.3*smoothstep(.02,.3,d.y);float mw=fb(d.xz/(d.y+.4)*2.2+3.)*smoothstep(.5,.0,abs(dot(d,normalize(vec3(.6,.25,-.5)))));k+=vec3(.10,.13,.22)*mw*mw*uNight;
  float md=dot(d,mo);float disc=smoothstep(.99925,.99945,md);k+=vec3(.95,.97,1.)*disc*uNight*(1.25-.5*fb(d.xy*90.));k+=vec3(.35,.45,.7)*pow(max(md,0.),180.)*uNight*.5;}
 k+=uS*smoothstep(.99955,.9998,s)*18.*step(0.,d.y+.02);
 if(d.y>.0){vec2 p=d.xz/(d.y+.11)*1.15+uTime*vec2(.006,.0025);float a=fb(p+fb(p*1.7)*.5),b=smoothstep(1.-uCloud*1.05-.08,1.12-uCloud*.7,a+.18);float e=fb(p*1.02+normalize(uSunD.xz+.001)*.14+.02);float li=clamp((a-e)*2.6+.55,0.,1.);
  vec3 cc=mix(uZ*.55+uHr*.38,uS*(1.-uNight*.75)*.62+uHr*.5,li);cc+=uS*pow(max(s,0.),10.)*(1.-b)*.8;k=mix(k,cc,b*smoothstep(.0,.16,d.y)*.94);}
 k+=vec3(.7,.75,1.)*uFlash*.7;
 // the mist bank as seen against the sky
 float m=0.;for(int i=1;i<=6;i++){float t=float(i)*float(i)*9.;vec3 q=cameraPosition+d*t;m+=texture2D(uMist,clamp(q.xz/912.+.5,.0,1.)).r*exp(-max(q.y-uMistY,0.)*.04)*float(2*i-1)*9.;}
 k=mix(k,mix(uMistCol,uMistSun,pow(max(dot(d,uSun),0.),8.)*.55),1.-exp(-pow(m*uMistD,1.25)));gl_FragColor=vec4(k,1.);}`}));dome.frustumCulled=false;dome.renderOrder=-5;scene.add(dome);
 // sea
 const wg=new T.PlaneGeometry(1500,1500,150,150);wg.rotateX(-Math.PI/2);{const p=wg.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),k=v=>Math.sign(v)*Math.pow(Math.abs(v)/750,1.9)*750;p.setX(i,k(x));p.setZ(i,k(z))}}
 const nT=(()=>{const n=256,d=new Uint8Array(n*n*4),h=new Float32Array(n*n);const wv=[];for(let i=0;i<46;i++){const a=Math.random()*6.28,k=2+Math.random()**2*26;wv.push([Math.round(Math.cos(a)*k),Math.round(Math.sin(a)*k),Math.random()*6.28,1/Math.pow(k,1.25)])}for(let y=0;y<n;y++)for(let x=0;x<n;x++){let s=0;for(const q of wv){const v=Math.sin((q[0]*x+q[1]*y)/n*6.2832+q[2]);s+=(1-Math.abs(v)*1.6)*q[3]}h[y*n+x]=s}for(let y=0;y<n;y++)for(let x=0;x<n;x++){const dx=h[y*n+(x+1)%n]-h[y*n+(x+n-1)%n],dy=h[((y+1)%n)*n+x]-h[((y+n-1)%n)*n+x];const k=(y*n+x)*4;d[k]=128+clamp(dx*190,-127,127);d[k+1]=128+clamp(dy*190,-127,127);d[k+2]=clamp(128+h[y*n+x]*90,0,255);d[k+3]=255}const t=new T.DataTexture(d,n,n);t.wrapS=t.wrapT=T.RepeatWrapping;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.generateMipmaps=true;t.anisotropy=8;t.needsUpdate=true;return t})();G.U.uNT={value:nT};
 water=new T.Mesh(wg,new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:U,vertexShader:`varying vec3 vW;uniform float uTime;uniform sampler2D uH;void main(){vec4 p=modelMatrix*vec4(position,1.);float t=uTime;ivec2 q=clamp(ivec2((p.xz+456.)/2.),ivec2(0),ivec2(456));float dp=clamp(-texelFetch(uH,q,0).r*.25,.12,1.);p.y+=dp*(sin(p.x*.11+t*.9)*.13+sin(p.z*.14-t*1.1+p.x*.05)*.11+sin((p.x+p.z)*.31+t*1.7)*.05);vW=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}`,
 fragmentShader:`precision highp float;${'varying vec3 vW;'}uniform sampler2D uH,uNT;uniform vec3 uAmb,uSunCol;uniform sampler2D uMist;uniform float uMistD,uMistY,uHaze,uTime;uniform vec3 uHazeCol,uHazeSun,uMistCol,uMistSun,uSun;${N3}${SKYF}
 ${/* fog */''}FOGFN
 float hAt(vec2 p){vec2 u=clamp((p+456.)/2.,0.,455.);vec2 i=floor(u),f=u-i;ivec2 q=ivec2(i);return mix(mix(texelFetch(uH,q,0).r,texelFetch(uH,q+ivec2(1,0),0).r,f.x),mix(texelFetch(uH,q+ivec2(0,1),0).r,texelFetch(uH,q+ivec2(1,1),0).r,f.x),f.y);}
 void main(){vec3 V=normalize(cameraPosition-vW);float D=length(cameraPosition-vW);float in_=step(max(abs(vW.x),abs(vW.z)),455.);float dep=mix(14.,max(vW.y-hAt(vW.xz),0.),in_);
 vec2 p=vW.xz;vec4 a=texture2D(uNT,p*.052+uTime*vec2(.012,.008)),b=texture2D(uNT,p*.021-uTime*vec2(.007,-.009)),e=texture2D(uNT,p*.0063+uTime*vec2(.002,.003));vec2 n2=(a.xy-.5)*.55+(b.xy-.5)*.7+(e.xy-.5)*.6;float fl=clamp(1.-D/420.,.15,1.)*mix(.45,1.,smoothstep(.2,3.,dep));vec3 n=normalize(vec3(-n2.x*fl*.55,1.,-n2.y*fl*.55));
 float F=.02+.98*pow(1.-max(dot(n,V),0.),5.);vec3 R=reflect(-V,n);R.y=abs(R.y);vec3 rc=skyc(R);
 vec3 lit=uAmb*.55+uSunCol*.10*max(uSun.y,0.);vec3 deep=vec3(.016,.066,.092),mid=vec3(.042,.19,.215),sh=vec3(.21,.42,.37);vec3 body=mix(sh,mid,1.-exp(-dep*.8));body=mix(body,deep,1.-exp(-dep*.16));body*=lit*1.8;body+=uSunCol*vec3(.05,.17,.14)*max(b.z-.52,0.)*.6*pow(max(dot(-V,uSun)*.5+.5,0.),3.);
 vec3 H=normalize(V+uSun);float sp=pow(max(dot(n,H),0.),340.)*9.+pow(max(dot(n,H),0.),60.)*.25;vec3 col=mix(body,rc,F)+uSunCol*sp*smoothstep(-.02,.08,uSun.y+.3);
 float w1=sin(dep*3.6-uTime*1.25+vn(p*.22)*4.);float band=smoothstep(.55,.98,w1)*smoothstep(1.7,.15,dep);float edge=smoothstep(.26,.0,dep);float tex=smoothstep(.42,.78,vn(p*2.1+uTime*.25)*.5+vn(p*5.3-uTime*.3)*.3+a.z*.3);float foam=clamp(edge*.95+band*tex*1.25,0.,1.);float crest=smoothstep(.70,.86,b.z*.6+e.z*.45)*smoothstep(.35,.7,a.z)*smoothstep(3.,8.,dep)*.55;foam=max(foam*in_,crest);col=mix(col,lit*1.55+.03,foam*.88);
 float al=clamp(1.-exp(-dep*1.35)+F*.7+foam,0.,1.)*smoothstep(-.02,.05,dep+foam*.05);col=mistFog(col,vW);gl_FragColor=vec4(col,al);}`.replace('FOGFN',`vec3 mistFog(vec3 c,vec3 w){vec3 d=w-cameraPosition;float L=length(d);vec3 n=d/max(L,.001);float s=pow(max(dot(n,uSun),0.),8.);float m=0.,pt=0.;for(int i=0;i<5;i++){float t=(float(i)+1.)/5.;t*=t;float q=(t+pt)*.5;vec3 p=cameraPosition+d*q;m+=texture2D(uMist,clamp(p.xz/912.+.5,0.,1.)).r*(t-pt)*exp(-max(p.y-uMistY,0.)*.04);pt=t;}float h=1.-exp(-L*uHaze);c=mix(c,mix(uHazeCol,uHazeSun,s),h);return mix(c,mix(uMistCol,uMistSun,s*.55),1.-exp(-pow(m*L*uMistD,1.25)));}`)}));water.renderOrder=1;water.frustumCulled=false;scene.add(water);env.water=water}
const sd=new T.Vector3();
export function sunDir(t,o){ // t 0 sunrise .. DAY/TOT sunset .. 1
 const f=DAY/TOT,a=t<f?t/f*Math.PI:Math.PI+(t-f)/(1-f)*Math.PI;return o.set(Math.cos(a),Math.sin(a)*.86,.42+.12*Math.cos(a)).normalize()}
export function update(dt,cam,P){const e=env;e.t+=dt/TOT*(e.fast||1);if(e.t>=1){e.t-=1;e.day++;emit('day',e.day)}
 sunDir(e.t,sd);const y=sd.y,I=G.U;I.uSunD.value.copy(sd);let i=0;while(i<K.length-2&&y>K[i+1][0])i++;const t=ss(0,1,(y-K[i][0])/(K[i+1][0]-K[i][0])),A=K[i],B=K[i+1];
 for(const[k,n]of[['z',1],['h',2],['s',3],['a',4],['g',5],['m',6]])V[k].lerpColors(A[n],B[n],t);V.si=lerp(A[7],B[7],t);V.ai=lerp(A[8],B[8],t);
 const nt=e.night=1-ss(-.12,.06,y);I.uNight.value=nt;
 // weather
 e.nextRain-=dt;if(e.nextRain<0){if(e.rainT){e.rainT=0;e.nextRain=rnd(380,900)}else{e.rainT=rnd(.55,1);e.nextRain=rnd(110,220);emit('rain')}}e.rain=damp(e.rain,e.rainT,.12,dt);const r=e.rain;
 e.wind=damp(e.wind,.75+.35*Math.sin(G.time*.05)+r*1.1,.4,dt);I.uWind.value=e.wind;I.uWet.value=damp(I.uWet.value,r,r>I.uWet.value?.15:.02,dt);I.uCloud.value=lerp(.36+.12*Math.sin(G.time*.004+1),.86,r);
 const gr=V.h.r*.3+V.h.g*.5+V.h.b*.2,gc=.55*r;V.z.lerp(_c.setRGB(gr*.55,gr*.62,gr*.72),gc*1.3);V.h.lerp(_c.setRGB(gr*.8,gr*.87,gr*.95),gc*1.3);V.si*=1-.72*r;V.s.lerp(_c.setRGB(.8,.86,.95),r*.5);
 if(e.flash>0)e.flash=Math.max(0,e.flash-dt*3.2);if(r>.5&&Math.random()<dt*.045){e.flash=1;emit('thunder')}I.uFlash.value=e.flash;
 // mist where the player stands changes the light
 e.mist=damp(e.mist,mistAt(P.x,P.z)*Math.exp(-Math.max(P.y-8,0)*.03),.8,dt);const m=e.mist,su=e.surge;V.m.multiplyScalar(1-r*.18);if(su>0)V.m.lerp(_c.setRGB(.20,.12,.26).multiplyScalar(1-nt*.55),su*.75);
 I.uMistCol.value.copy(V.m);I.uMistSun.value.copy(V.s).multiplyScalar(.75*(1-nt*.8)*(1-r*.7)).add(_c.copy(V.m).multiplyScalar(.45));I.uMistD.value=(.042+nt*.006)*(1+su*.4);I.uMistY.value=7+3*Math.sin(G.time*.03);
 I.uHaze.value=.00095+r*.0028+nt*.0006+su*.006;I.uHazeCol.value.copy(V.h).multiplyScalar(.82).lerp(V.m,su*.8);I.uHazeSun.value.copy(V.s).multiplyScalar(.62*(1-nt)*(1-r)).add(_c.copy(V.h).multiplyScalar(.6));
 const L=I.uSun.value.copy(sd);if(y<-.02)L.set(-sd.x,Math.max(-sd.y*.8+.12,.18),-sd.z).normalize();else if(L.y<.10){L.y=.10;L.normalize()}
 const k=sun.shadow.camera.right*2/sun.shadow.mapSize.x;const f=_v.set(P.x,P.y,P.z).addScaledVector(_f.set(Math.sin(cam.yaw??0),0,Math.cos(cam.yaw??0)),-sun.shadow.camera.right*.42);
 // snap to shadow texels so edges do not crawl
 sun.position.copy(L).multiplyScalar(160);sun.target.position.set(0,0,0);sun.updateMatrixWorld();_m.lookAt(sun.position,sun.target.position,_u.set(0,1,0));_q.setFromRotationMatrix(_m);f.applyQuaternion(_qi.copy(_q).invert());f.x=Math.round(f.x/k)*k;f.y=Math.round(f.y/k)*k;f.applyQuaternion(_q);sun.target.position.copy(f);sun.position.add(f);sun.target.updateMatrixWorld();
 const mk=1-m*.55;sun.color.copy(V.s);sun.intensity=V.si*mk*(1+e.flash*2);I.uSunCol.value.copy(V.s).multiplyScalar(V.si*mk);hemi.color.copy(V.a);hemi.groundColor.copy(V.g);hemi.intensity=V.ai*(1+m*.25)*1.55+e.flash*1.5;I.uAmb.value.copy(V.a).multiplyScalar(V.ai*1.2);
 water.position.set(Math.round(cam.position.x/4)*4,0,Math.round(cam.position.z/4)*4);dome.position.copy(cam.position);I.uCam.value.copy(cam.position)}
const _c=new T.Color(),_v=new T.Vector3(),_f=new T.Vector3(),_u=new T.Vector3(),_m=new T.Matrix4(),_q=new T.Quaternion(),_qi=new T.Quaternion();
export const clock=()=>{const f=DAY/TOT,t=env.t<f?env.t/f*13+5.5:18.5+(env.t-f)/(1-f)*11;return t%24};
// ---------- post: bloom, sun shafts, tone mapping, grade
export function post(r){const S=new T.Scene(),C=new T.OrthographicCamera(-1,1,1,-1,0,1),Q=new T.Mesh(new T.PlaneGeometry(2,2));Q.frustumCulled=false;S.add(Q);const vs='varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}';const sm=(u,f)=>new T.ShaderMaterial({uniforms:u,vertexShader:vs,fragmentShader:'varying vec2 v;'+f,depthTest:false,depthWrite:false,blending:0});
 const rt=(o={})=>new T.WebGLRenderTarget(4,4,{type:T.HalfFloatType,...o});const A=rt({samples:G.q?4:2});A.depthTexture=new T.DepthTexture(4,4);const mips=[...Array(5)].map(()=>rt()),up=[...Array(4)].map(()=>rt()),ray=[rt(),rt()];
 const down=sm({t:{value:null},p:{value:new T.Vector2()},k:{value:0}},`uniform sampler2D t;uniform vec2 p;uniform float k;void main(){vec3 c=vec3(0.);c+=texture2D(t,v).rgb*4.;c+=texture2D(t,v+p).rgb+texture2D(t,v-p).rgb+texture2D(t,v+vec2(p.x,-p.y)).rgb+texture2D(t,v-vec2(p.x,-p.y)).rgb;c/=8.;if(k>0.){c=min(c,vec3(12.));float l=max(c.r,max(c.g,c.b));c*=smoothstep(.85,2.2,l);}gl_FragColor=vec4(c,1.);}`);
 const ups=sm({t:{value:null},b:{value:null},p:{value:new T.Vector2()}},`uniform sampler2D t,b;uniform vec2 p;void main(){vec3 c=texture2D(t,v).rgb*4.;for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){float w=(i==0?2.:1.)*(j==0?2.:1.);c+=texture2D(t,v+vec2(i,j)*p).rgb*w;}gl_FragColor=vec4(c/20.+texture2D(b,v).rgb,1.);}`);
 const rays=sm({t:{value:null},d:{value:null},s:{value:new T.Vector2()},k:{value:0}},`uniform sampler2D t,d;uniform vec2 s;uniform float k;void main(){vec2 q=v,e=(s-v)/26.*.85;float a=0.,w=1.;float j=fract(sin(dot(v,vec2(12.9,78.2)))*43758.5);q+=e*j;for(int i=0;i<26;i++){float z=texture2D(d,q).r;vec3 c=texture2D(t,q).rgb;a+=step(.99999,z)*w*min(dot(c,vec3(.33)),3.);w*=.955;q+=e;}a/=26.;a*=smoothstep(1.3,.1,length((s-v)*vec2(1.6,1.)));gl_FragColor=vec4(vec3(a*k),1.);}`);
 const fin=sm({t:{value:null},b:{value:null},g:{value:null},d:{value:null},rc:{value:new T.Color()},uTime:G.U.uTime,ex:{value:1},hurt:{value:0},cold:{value:0},nig:{value:0},dead:{value:0},asp:{value:1},nf:{value:new T.Vector2(.1,1500)},ao:{value:G.q?1:0},px:{value:new T.Vector2()}},`uniform sampler2D t,b,g,d;uniform vec3 rc;uniform vec2 nf,px;uniform float uTime,ex,hurt,cold,nig,dead,asp,ao;
 vec3 aces(vec3 x){x*=.86;return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
 float lz(vec2 u){float z=texture2D(d,u).r*2.-1.;return 2.*nf.x*nf.y/(nf.y+nf.x-z*(nf.y-nf.x));}
 void main(){vec3 c=texture2D(t,v).rgb;
 if(ao>0.){float z=lz(v);if(z<70.){float o=0.;float R=.55/z;float j=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))))*6.28;for(int i=0;i<8;i++){float a=j+float(i)*2.4,r=R*(float(i)+.7)/8.;vec2 k=vec2(cos(a),sin(a)*asp)*r;float e=z-lz(v+k),f=z-lz(v-k);float m=(e+f)*.5;o+=smoothstep(.05,.3,m)*smoothstep(1.4,.5,max(e,f));}c*=1.-o/8.*.75*smoothstep(70.,30.,z);}}
 c+=texture2D(b,v).rgb*.11;c+=rc*texture2D(g,v).r;c*=ex;c=aces(c);
 float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,1.12-.22*nig-.75*dead);float gr=smoothstep(.04,.34,c.g-c.b)*smoothstep(-.12,.08,c.g-c.r);c=mix(c,vec3(l)*vec3(.98,1.04,.80),gr*.2)*(1.-gr*.17);c=mix(c,c*vec3(.93,1.,1.07)+vec3(.0,.004,.012),smoothstep(.5,.0,l)*.8);c=mix(c,c*vec3(1.045,1.01,.94),smoothstep(.4,1.,l));
 vec2 q=(v-.5)*vec2(1.,.86);float vg=smoothstep(.28,.86,length(q)*1.05);c*=1.-vg*.42;c=mix(c,vec3(.45,.03,.02)*(.4+l),vg*hurt*.85);c=mix(c,vec3(.72,.85,.95),smoothstep(.5,.95,length(q)*1.25+.13*sin(atan(q.y,q.x)*21.)*sin(atan(q.y,q.x)*8.))*cold*.6);
 c=pow(c,vec3(1./2.2));c+=(fract(sin(dot(gl_FragCoord.xy+fract(uTime)*61.,vec2(12.9898,78.233)))*43758.5)-.5)/170.;gl_FragColor=vec4(c,1.);}`);
 // last pass: smooth the edges left after tone mapping (FXAA)
 const LD=new T.WebGLRenderTarget(4,4,{type:T.UnsignedByteType,depthBuffer:false});const aa=sm({t:{value:LD.texture},px:fin.uniforms.px},`uniform sampler2D t;uniform vec2 px;float lu(vec3 c){return dot(c,vec3(.299,.587,.114));}
 void main(){vec3 m=texture2D(t,v).rgb;float M=lu(m),a=lu(texture2D(t,v+px*vec2(-1.,-1.)).rgb),b=lu(texture2D(t,v+px*vec2(1.,-1.)).rgb),c=lu(texture2D(t,v+px*vec2(-1.,1.)).rgb),d=lu(texture2D(t,v+px).rgb);float lo=min(M,min(min(a,b),min(c,d))),hi=max(M,max(max(a,b),max(c,d)));
 if(hi-lo<max(.04,hi*.125)){gl_FragColor=vec4(m,1.);return;}
 vec2 e=vec2(-((a+b)-(c+d)),(a+c)-(b+d));float k=max((a+b+c+d)*.03125,.0078125);e=clamp(e/(min(abs(e.x),abs(e.y))+k),-8.,8.)*px;
 vec3 A=.5*(texture2D(t,v+e*(1./3.-.5)).rgb+texture2D(t,v+e*(2./3.-.5)).rgb),B=A*.5+.25*(texture2D(t,v-e*.5).rgb+texture2D(t,v+e*.5).rgb);float l=lu(B);gl_FragColor=vec4(l<lo||l>hi?A:B,1.);}`);
 const pass=(m,o)=>{Q.material=m;r.setRenderTarget(o);r.render(S,C)};const sp=new T.Vector3();
 return{fin,size(x,y){A.setSize(x,y);LD.setSize(x,y);let a=x,b=y;mips.forEach((m,i)=>{a=Math.max(2,a>>1);b=Math.max(2,b>>1);m.setSize(a,b);up[i]?.setSize(a,b)});ray[0].setSize(x>>2||2,y>>2||2);fin.uniforms.asp.value=x/y;fin.uniforms.px.value.set(1/x,1/y)},
 render(scene,cam){r.setRenderTarget(A);r.render(scene,cam);let s=A;mips.forEach((m,i)=>{down.uniforms.t.value=s.texture;down.uniforms.p.value.set(1/s.width,1/s.height);down.uniforms.k.value=i?0:1;pass(down,m);s=m});for(let i=3;i>=0;i--){ups.uniforms.t.value=s.texture;ups.uniforms.b.value=mips[i].texture;ups.uniforms.p.value.set(1/s.width,1/s.height);pass(ups,up[i]);s=up[i]}
  sp.copy(G.U.uSunD.value).multiplyScalar(500).add(cam.position).project(cam);const on=G.U.uSunD.value.y>-.03&&sp.z<1&&Math.abs(sp.x)<1.6&&Math.abs(sp.y)<1.6;fin.uniforms.g.value=ray[0].texture;const k=on?(1-env.rain*.9)*(1-env.mist*.4)*.9:0;fin.uniforms.rc.value.copy(V.s).multiplyScalar(k*.55);if(k>0){rays.uniforms.t.value=A.texture;rays.uniforms.d.value=A.depthTexture;rays.uniforms.s.value.set(sp.x*.5+.5,sp.y*.5+.5);rays.uniforms.k.value=1;pass(rays,ray[0])}
  fin.uniforms.t.value=A.texture;fin.uniforms.b.value=s.texture;fin.uniforms.d.value=A.depthTexture;fin.uniforms.nf.value.set(cam.near,cam.far);fin.uniforms.nig.value=env.night;pass(fin,LD);pass(aa,null)}}}
