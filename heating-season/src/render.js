import {THREE,S,Q,clamp} from './core.js';
const FS=`varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}`;
const tri=new THREE.BufferGeometry();tri.setAttribute('position',new THREE.BufferAttribute(new Float32Array([-1,-1,0,3,-1,0,-1,3,0]),3));tri.setAttribute('uv',new THREE.BufferAttribute(new Float32Array([0,0,2,0,0,2]),2));
const cam=new THREE.OrthographicCamera(-1,1,1,-1,0,1),scn=new THREE.Scene(),mesh=new THREE.Mesh(tri);mesh.frustumCulled=false;scn.add(mesh);
const mk=(f,u)=>new THREE.ShaderMaterial({vertexShader:FS,fragmentShader:f,uniforms:u,depthTest:false,depthWrite:false});
export const QUAL={low:{pr:.7,ms:0,sh:512,vol:0},mid:{pr:1,ms:2,sh:1024,vol:1},high:{pr:1.5,ms:4,sh:1024,vol:1},ultra:{pr:2,ms:4,sh:2048,vol:1}};
export class Renderer{
  constructor(canvas,q){
    const r=this.r=new THREE.WebGLRenderer({canvas,antialias:false,powerPreference:'high-performance',stencil:false,preserveDrawingBuffer:!!Q.get('shot')});
    r.outputColorSpace=THREE.LinearSRGBColorSpace;r.toneMapping=THREE.NoToneMapping;r.shadowMap.enabled=true;r.shadowMap.type=THREE.PCFSoftShadowMap;r.shadowMap.autoUpdate=true;r.info.autoReset=false;
    this.u={t:{value:0},exp:{value:2.3},frost:{value:0},heat:{value:0},hurt:{value:0},vig:{value:1},fade:{value:0},sat:{value:1},gam:{value:1},glitch:{value:0},gray:{value:0}};
    this.setQ(q);
  }
  setQ(q){this.q=QUAL[q]||QUAL.high;this.qn=q;this.size()}
  size(){
    const w=innerWidth,h=innerHeight,q=this.q,pr=Math.min((devicePixelRatio||1),q.pr)*(Q.get('pr')?+Q.get('pr'):1)*(this.sc||1);
    this.r.setPixelRatio(1);const W=this.W=Math.max(2,w*pr|0),H=this.H=Math.max(2,h*pr|0);this.r.setSize(W,H,false);
    for(const k of['hdr','vol','vol2'])this[k]?.dispose();this.b?.forEach(t=>t.dispose());
    const o={type:THREE.HalfFloatType,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter};
    this.hdr=new THREE.WebGLRenderTarget(W,H,{...o,samples:q.ms});this.hdr.depthTexture=new THREE.DepthTexture(W,H,THREE.UnsignedIntType);
    this.vol=new THREE.WebGLRenderTarget(W>>1,H>>1,{...o,depthBuffer:false});this.vol2=this.vol.clone();
    this.b=[];let a=W>>1,b=H>>1;for(let i=0;i<6&&a>8&&b>8;i++){this.b.push(new THREE.WebGLRenderTarget(a,b,{...o,depthBuffer:false}));a>>=1;b>>=1}
    if(this.m)this.link();else this.mats();
    if(S.cam){S.cam.aspect=w/h;S.cam.updateProjectionMatrix()}
  }
  mats(){
    const T=()=>({value:null});
    this.m={
    down:mk(`varying vec2 vUv;uniform sampler2D a;uniform vec2 px;uniform float first;vec3 s(vec2 o){vec3 c=texture2D(a,vUv+o*px).rgb;if(!(c.r+c.g+c.b<1e5))return vec3(0.);c=clamp(c,0.,40.);if(first>.5){float l=max(c.r,max(c.g,c.b));c*=smoothstep(.55,1.6,l);}return c;}void main(){vec3 c=s(vec2(0.))*4.+s(vec2(1.,1.))+s(vec2(-1.,1.))+s(vec2(1.,-1.))+s(vec2(-1.,-1.));gl_FragColor=vec4(c/8.,1.);}`,{a:T(),px:{value:new THREE.Vector2()},first:{value:0}}),
    up:mk(`varying vec2 vUv;uniform sampler2D a,b;uniform vec2 px;uniform float k;void main(){vec3 c=vec3(0.);for(int i=-1;i<2;i++)for(int j=-1;j<2;j++){float w=(i==0?2.:1.)*(j==0?2.:1.);c+=texture2D(a,vUv+vec2(i,j)*px).rgb*w;}gl_FragColor=vec4(texture2D(b,vUv).rgb+c/16.*k,1.);}`,{a:T(),b:T(),px:{value:new THREE.Vector2()},k:{value:.85}}),
    vol:mk(`varying vec2 vUv;uniform sampler2D d,nz;uniform mat4 ip,iv;uniform vec3 lp,ld,cp;uniform float on,t,fog;uniform vec3 amb;
      float n3(vec3 p){vec2 a=p.xz*.11+p.y*.071;return texture2D(nz,a+vec2(t*.006,-t*.004)).r;}
      void main(){float z=texture2D(d,vUv).r;vec4 q=ip*vec4(vUv*2.-1.,z*2.-1.,1.);vec3 v=q.xyz/q.w;float D=min(length(v),14.);vec3 rd=normalize((iv*vec4(normalize(v),0.)).xyz);
      float j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))+t*7.31);float st=D/14.;vec3 c=vec3(0.);
      for(int i=0;i<14;i++){float s=(float(i)+j)*st;vec3 p=cp+rd*s;vec3 l=p-lp;float r=length(l)+.001;float a=dot(l/r,ld);float cone=smoothstep(.80,.97,a);float den=.35+1.3*n3(p*1.6);c+=vec3(1.,.93,.80)*cone*den/(1.+r*r*.32)*st*on*smoothstep(.25,1.2,r);c+=amb*den*st*.5;}
      gl_FragColor=vec4(c*fog,1.);}`,{d:T(),nz:T(),ip:{value:new THREE.Matrix4()},iv:{value:new THREE.Matrix4()},lp:{value:new THREE.Vector3()},ld:{value:new THREE.Vector3()},cp:{value:new THREE.Vector3()},on:{value:1},t:this.u.t,fog:{value:.034},amb:{value:new THREE.Color(0)}}),
    blur:mk(`varying vec2 vUv;uniform sampler2D a;uniform vec2 px;void main(){vec3 c=vec3(0.);for(int i=-2;i<3;i++)for(int j=-2;j<3;j++)c+=texture2D(a,vUv+vec2(i,j)*px).rgb;gl_FragColor=vec4(c/25.,1.);}`,{a:T(),px:{value:new THREE.Vector2()}}),
    fin:mk(`varying vec2 vUv;uniform sampler2D a,bl,vo,nz;uniform float t,exp_,frost,heat,hurt,vig,fade,sat,gam,glitch,gray,asp;
      vec3 agx(vec3 v){const mat3 A=mat3(.842479062253094,.0423282422610123,.0423756549057051,.0784335999999992,.878468636469772,.0784336,.0792237451477643,.0791661274605434,.879142973793104);
        v=A*v;v=clamp(log2(max(v,1e-10)),-12.47393,4.026069);v=(v+12.47393)/16.5;vec3 x2=v*v,x4=x2*x2;v=15.5*x4*x2-40.14*x4*v+31.96*x4-6.868*x2*v+.4298*x2+.1191*v-.00232;
        float l=dot(v,vec3(.2126,.7152,.0722));v=pow(max(v,0.),vec3(1.22));v=l+1.22*(v-l);
        const mat3 B=mat3(1.19687900512017,-.0528968517574562,-.0529716355144438,-.0980208811401368,1.15190312990417,-.0980434501171241,-.0990297440797205,-.0989611768448433,1.15107367264116);return pow(max(B*v,0.),vec3(2.2));}
      void main(){vec2 u=vUv,c=u-.5;float n=texture2D(nz,u*3.+vec2(0.,-t*.12)).r;u+=vec2((n-.5)*.006*heat,0.);
        float e=dot(c*vec2(asp,1.)*.9,c*vec2(asp,1.)*.9);
        float f0=texture2D(nz,vUv*vec2(asp,1.)*1.6).r*.6+texture2D(nz,vUv*vec2(asp,1.)*5.3).g*.4;float edge=smoothstep(.72-frost*.5,1.02,sqrt(e)*1.35+f0*.42);float fr=edge*min(1.,frost*1.6);u+=(vec2(f0)-.5)*.03*fr;
        if(glitch>.01){u.x+=(fract(sin(floor(u.y*90.)+floor(t*24.))*43758.5)-.5)*.03*glitch;}
        float ca=.0007+.004*hurt+.002*glitch;vec2 cd=c*e*ca*6.;vec3 h=vec3(texture2D(a,u+cd).r,texture2D(a,u).g,texture2D(a,u-cd).b);
        if(!(h.r+h.g+h.b<1e6))h=vec3(0.);h+=texture2D(bl,u).rgb*.055+texture2D(vo,u).rgb;h=mix(h,vec3(.34,.42,.52)*(.25+f0*.5),fr*.55);
        h*=exp_*mix(1.,1.-smoothstep(.15,.95,e*1.25)*.82,vig);h=mix(h,h*vec3(1.5,.22,.16),clamp(hurt*smoothstep(.02,.5,e),0.,.9));
        vec3 o=agx(h);float l=dot(o,vec3(.2126,.7152,.0722));o=mix(vec3(l),o,sat*(1.-gray));o=mix(o,o*mix(vec3(.93,1.,1.06),vec3(1.05,1.01,.95),smoothstep(0.,.5,l)),.6);
        o=pow(max(o,0.),vec3(1./2.2));o=pow(o,vec3(1./gam));float g=fract(sin(dot(gl_FragCoord.xy+fract(t)*61.7,vec2(12.9898,78.233)))*43758.5453)-.5;o+=g*mix(.034,.012,l)*(1.+glitch*4.);o*=1.-fade;gl_FragColor=vec4(o,1.);}`,
      {a:T(),bl:T(),vo:T(),nz:T(),t:this.u.t,exp_:this.u.exp,frost:this.u.frost,heat:this.u.heat,hurt:this.u.hurt,vig:this.u.vig,fade:this.u.fade,sat:this.u.sat,gam:this.u.gam,glitch:this.u.glitch,gray:this.u.gray,asp:{value:1.7}})};
    this.link();
  }
  link(){const m=this.m;m.vol.uniforms.d.value=this.hdr.depthTexture;m.fin.uniforms.a.value=this.hdr.texture;m.fin.uniforms.bl.value=this.b[0].texture;m.fin.uniforms.vo.value=this.vol.texture;m.fin.uniforms.asp.value=this.W/this.H}
  pass(m,t){mesh.material=m;this.r.setRenderTarget(t);this.r.render(scn,cam)}
  frame(scene,camera,light){
    const r=this.r,m=this.m;r.info.reset();r.setRenderTarget(this.hdr);r.clear();r.render(scene,camera);
    if(S.vm){r.autoClear=false;r.clearDepth();S.vm.render(r);r.autoClear=true}
    let src=this.hdr;m.down.uniforms.first.value=1;
    for(const t of this.b){m.down.uniforms.a.value=src.texture;m.down.uniforms.px.value.set(1/src.width,1/src.height);this.pass(m.down,t);src=t;m.down.uniforms.first.value=0}
    // upsample accumulates into copies
    for(let i=this.b.length-2;i>=0;i--){const t=this.b[i];this.up||(this.up=[]);let k=this.up[i];if(!k||k.width!==t.width||k.height!==t.height){k?.dispose();k=this.up[i]=t.clone()}
      m.up.uniforms.a.value=src.texture;m.up.uniforms.b.value=t.texture;m.up.uniforms.px.value.set(1/src.width,1/src.height);this.pass(m.up,k);src=k}
    m.fin.uniforms.bl.value=src.texture;
    if(this.q.vol&&light){const u=m.vol.uniforms;u.ip.value.copy(camera.projectionMatrixInverse);u.iv.value.copy(camera.matrixWorld);camera.getWorldPosition(u.cp.value);u.lp.value.copy(light.pos);u.ld.value.copy(light.dir);u.on.value=light.on;u.amb.value.copy(light.amb);
      this.pass(m.vol,this.vol2);m.blur.uniforms.a.value=this.vol2.texture;m.blur.uniforms.px.value.set(1/this.vol.width,1/this.vol.height);this.pass(m.blur,this.vol)}
    else if(!this.volc){r.setRenderTarget(this.vol);r.setClearColor(0,1);r.clear();}
    this.pass(m.fin,null)
  }
}
