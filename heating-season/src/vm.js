import {THREE,S,V3,clamp,lerp,damp,rnd,smooth} from './core.js';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';import {patch,tex} from './world.js';
const FL=new THREE.Quaternion(0,1,0,0),ID=new THREE.Quaternion,EU=new THREE.Euler;const q=new THREE.Quaternion,v1=new V3,v2=new V3,v3=new V3,v4=new V3;
// how each weapon sits in the hands: gun offset/rotation relative to the pistol-body bone, left hand offset in root space
const CFG={pistol:{m:'tt33b',p:[0,-.085,.012],r:[0,0,0],hip:[.085,-.135,-.37],ads:[0,-.060,-.33],w:.8},
 shotgun:{m:'shotgun_b',p:[0,-.105,.21],r:[0,0,0],lh:[0,-.02,.24],hip:[.10,-.13,-.34],ads:[0,-.108,-.30],w:.92},
 wrench:{m:'pipe_wrench',p:[.004,-.045,-.03],r:[.04,0,0],hip:[.17,-.10,-.42],one:1,w:.7},none:{hip:[.1,-.6,-.4],w:0}};
export {CFG};
export class ViewModel{
  constructor(){this.scene=new THREE.Scene();this.cam=new THREE.PerspectiveCamera(52,1,.01,10);this.k=0;this.w='none';this.next=null;this.raise=0;this.bob=0;this.kick=new V3();this.kv=new V3();this.sw=new THREE.Vector2();this.swing=0;this.ads=0;this.pt=new THREE.PointLight(0xffc27a,0,3,2);this.pt.position.set(.02,.06,-.7);this.key=new THREE.DirectionalLight(0xffeed2,0);this.key.position.set(-.25,.5,.7);this.scene.add(this.pt,this.key,this.key.target);this.key.target.position.set(.05,-.1,-.6)}
  async load(W){const g=await new GLTFLoader().loadAsync('a/arms.glb');const r=this.rig=new THREE.Group(),flip=new THREE.Group();flip.rotation.y=Math.PI;const sc=g.scene;flip.add(sc);r.add(flip);this.scene.add(r);this.sc=sc;
    const sk=[];this.b={};sc.traverse(o=>{const m=o.name.match(/^(Root|UpArm_L|UpArm_R|Forearm_L|Forearm_R|IK_Hand_Cntrl_L|IK_Hand_Cntrl_R|Hand_L|Hand_R|PBody|Pmag|Arm_L|Arm_R|Head_Cam)_\d+$/);if(m)this.b[m[1]]=o;if(o.isSkinnedMesh)sk.push(o)});sk.sort((a,b)=>b.geometry.attributes.position.count-a.geometry.attributes.position.count);this.arm=sk.find(o=>/arms/i.test(o.name+o.parent?.name))||sk[0];for(const o of sk){o.frustumCulled=false;o.visible=o===this.arm}
    const t=(c,s)=>{const x=tex(`t/arms_${c}.webp`,s);return x};const dz=this.dz={warm:{value:1},frost:{value:0},wet:{value:0},ry:0};
    const m=new THREE.MeshStandardMaterial({map:t('d',1),normalMap:t('n'),roughnessMap:t('r'),roughness:1,metalness:0,color:new THREE.Color(1.5,1.45,1.4)});this.mats=[patch(m,'amb',dz,{key:'sk'})];this.arm.material=m;
    this.mx=new THREE.AnimationMixer(sc);this.a={};for(const c of g.animations)this.a[c.name.split('|').pop().replace('FPS_Pistol_','')]=this.mx.clipAction(c);
    for(const k of['Fire','Reload_easy','Reload_full']){this.a[k].setLoop(THREE.LoopOnce);this.a[k].clampWhenFinished=false}this.a.Idle.play();this.mx.update(0);
    this.G=new THREE.Object3D();this.G.position.set(0,.131,.023);this.G.rotation.x=-.287;this.b.PBody.add(this.G);this.g={};for(const k in CFG)if(CFG[k].m){const o=W.dyn(CFG[k].m,{cast:false});const h=new THREE.Group();h.add(o);h.position.set(...CFG[k].p);h.rotation.set(...CFG[k].r);h.visible=false;this.G.add(h);this.g[k]=h;this.mats.push(...o.userData.mats)}
    // muzzle flash
    const fm=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:2,uniforms:{k:{value:0},s:{value:0}},vertexShader:'varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform float k,s;varying vec2 u;void main(){float a=atan(u.y,u.x),r=length(u);float st=.35+.65*pow(abs(cos(a*2.5+s*6.)),6.)+.25*pow(abs(cos(a*3.5+s*17.)),9.);float f=(1.-smoothstep(0.,st*.95,r))+(1.-smoothstep(0.,.3,r))*2.;gl_FragColor=vec4(vec3(1.,.72,.36)*f*k*9.,1.);}'});
    this.fl=new THREE.Mesh(new THREE.PlaneGeometry(.34,.34),fm);this.scene.add(this.fl);this.armScaleL=1}
  equip(w){if(this.w===w&&!this.next)return;this.next=w}
  busy(){return this.next||this.raise<.92||this.re>0}
  fire(big){const a=this.a.Fire;if(this.w=='pistol'){a.reset();a.play()}this.kv.x+=big?3.6:1.5;this.kv.z+=big?2.6:1.05;this.kv.y+=rnd(-.4,.4)*(big?2:1);this.fl.material.uniforms.k.value=1;this.fl.material.uniforms.s.value=Math.random()*9;this.fl.scale.setScalar(big?1.7:1);this.pt.intensity=big?9:5}
  swingNow(alt){this.swing=.0001;this.alt=alt}
  reload(full,t){this.re=t;this.rt=t;if(this.w=='pistol'){const a=this.a[full?'Reload_full':'Reload_easy'];a.reset();a.timeScale=a.getClip().duration/t;a.fadeIn(.08);a.play()}}
  tick(dt,p){ // p:{spd,ads,run,crouch,cold,dx,dy,amb,fl,hide}
    if(this.sv){for(const[b,q0]of this.sv)b.quaternion.copy(q0);this.b.UpArm_L.position.copy(this.svp);this.sv=null}
    this.cam.aspect=S.cam.aspect;this.cam.fov=52*(S.cam.fov/68);this.cam.updateProjectionMatrix();
    if(this.next){this.raise-=dt*4.5;if(this.raise<=0){this.raise=0;this.w=this.next;this.next=null;this.re=0;for(const k in this.g)this.g[k].visible=k==this.w}}else this.raise=Math.min(1,this.raise+dt*(p.hide?-6:3.4)),this.raise=Math.max(0,this.raise);
    const c=CFG[this.w]||CFG.none;if(this.re>0)this.re-=dt;
    this.mx.update(dt);const b=this.b;
    if(c.lh){const L=b.IK_Hand_Cntrl_L;L.position.x+=c.lh[0];L.position.y+=c.lh[1];L.position.z+=c.lh[2];if(this.re>0){const t=1-this.re/this.rt,s=Math.sin(clamp(t*2%1)*Math.PI);L.position.z-=.17*s;L.position.y-=.10*s*(1-.4*s);L.position.x+=.03*s}}
    b.Arm_L.scale.setScalar(c.one?1e-4:1);b.IK_Hand_Cntrl_L.scale.setScalar(c.one?1e-4:1);
    this.rig.updateMatrixWorld(true);if(c.lh){this.sv=['UpArm_L','Forearm_L','Hand_L'].map(k=>[this.b[k],this.b[k].quaternion.clone()]);{const U=b.UpArm_L;this.svp=U.position.clone();if(this.w=='shotgun'){U.getWorldPosition(v1);v1.x=-.20;v1.y=-.40;v1.z=Math.min(v1.z,-.02);U.parent.worldToLocal(v1);U.position.copy(v1);U.updateMatrixWorld(true)}}this.ik('L')}
    this.b.UpArm_L?.scale.setScalar(this.w=='shotgun'&&this.ads>.35&&!(this.re>0)?.001:1);
    const ads=this.ads=damp(this.ads,p.ads&&!this.next&&!(this.re>0)&&c.ads?1:0,14,dt);
    this.bob+=dt*(p.spd>.3?p.spd*2.35:0);const bw=clamp(p.spd/3)*(1-ads*.85),B=this.bob;
    this.sw.x=damp(this.sw.x,clamp(p.dx*1.6,-.07,.07),9,dt);this.sw.y=damp(this.sw.y,clamp(p.dy*1.6,-.07,.07),9,dt);
    // recoil spring
    const kk=this.kick,kv=this.kv;for(const a of'xyz'){kv[a]+=(-kk[a]*210-kv[a]*19)*dt;kk[a]+=kv[a]*dt}
    const r=1-smooth(0,1,this.raise),run=this.run=damp(this.run||0,p.run?1:0,8,dt)*(1-ads);const T=U_t();const sh=p.cold*.006;
    const R=this.rig;const H=c.hip,X=c.ads||H;const P=v1.set(lerp(H[0],X[0],ads)+Math.cos(B)*.008*bw+this.sw.x*.35*(1-ads*.6)+Math.sin(T*23)*sh*.5,lerp(H[1],X[1],ads)-Math.abs(Math.sin(B))*.011*bw+Math.sin(T*1.7)*.0022*(1-ads*.6)-r*.30-run*.045-this.sw.y*.3+Math.sin(T*29)*sh*.5,lerp(H[2],X[2],ads)+kk.z*.05+run*.03);
    let rx=kk.x*.11-r*.7-run*.32+Math.sin(T*1.7+1)*.003,ry=kk.y*.05+this.sw.x*.8+run*.42,rz=-this.sw.x*.9+Math.cos(B)*.010*bw,W=lerp(c.w,1,ads);
    if(this.w=='shotgun'&&this.re>0){const t=1-this.re/this.rt,k=smooth(0,.16,t)*(1-smooth(.84,1,t));rx-=.34*k;rz-=.34*k;P.y-=.04*k}
    if(this.w=='pistol'&&this.re>0){const t=1-this.re/this.rt;W=lerp(W,.35,smooth(0,.2,t)*(1-smooth(.8,1,t)))}
    if(this.w=='wrench'){ // wind-up, slam, recover
      rz+=-.16;rx+=.10;if(this.swing>0){this.swing+=dt/.72;const t=this.swing;if(t>=1)this.swing=0;const w=smooth(0,.30,t)*(1-smooth(.30,.44,t)),h=smooth(.30,.44,t)*(1-smooth(.56,1,t)),s=this.alt?-1:1;rx+=w*.75-h*1.05;rz+=(w*-.55+h*.75)*s;ry+=(w*-.45+h*.60)*s;P.y+=w*.07-h*.03;P.z+=w*.05-h*.20;P.x+=(w*.05-h*.13)*s}}
    // place the weapon itself: undo the recorded grip rotation by weight W, then put its origin at P
    R.position.set(0,0,0);R.quaternion.identity();R.updateMatrixWorld(true);const gq=this.G.getWorldQuaternion(new THREE.Quaternion).multiply(FL).invert();this.G.getWorldPosition(v2);
    gq.slerp(ID,1-W);R.quaternion.setFromEuler(EU.set(rx,ry,rz)).multiply(gq);R.position.copy(P).sub(v2.applyQuaternion(R.quaternion));
    this.fl.material.uniforms.k.value*=Math.exp(-dt*38);this.pt.intensity*=Math.exp(-dt*30);this.fl.visible=this.fl.material.uniforms.k.value>.03;
    if(this.g[this.w]){R.updateMatrixWorld(true);this.muzzle(v3);this.fl.position.copy(v3);this.fl.rotation.z=this.fl.material.uniforms.s.value}
    this.key.intensity=damp(this.key.intensity,p.fl?.85:0,14,dt);
    for(const m of this.mats){const u=m.userData.u.uAmb.value;for(let i=0;i<6;i++)u[i].copy(p.amb[i]).applyAxisAngle?.(v4.set(0,1,0),0)}
    // rotate probe axes into view space (yaw only)
    const cy=Math.cos(p.yaw),sy=Math.sin(p.yaw);for(const m of this.mats){const u=m.userData.u.uAmb.value,a=p.amb;const mix=(o,x,z)=>{o.set(0,0,0).addScaledVector(x>0?a[0]:a[1],x*x).addScaledVector(z>0?a[4]:a[5],z*z)};mix(u[0],cy,-sy);mix(u[1],-cy,sy);u[2].copy(a[2]);u[3].copy(a[3]);mix(u[4],sy,cy);mix(u[5],-sy,-cy)}
    this.dz.frost.value=p.frost||0}
  muzzle(o){return this.g[this.w].localToWorld(o.set(0,this.w=='shotgun'?.165:.115,this.w=='shotgun'?.56:.13))}
  ik(s){const b=this.b,U=b['UpArm_'+s],F=b['Forearm_'+s],H=b['Hand_'+s];const S0=U.getWorldPosition(new V3),E=F.getWorldPosition(new V3),P=H.getWorldPosition(new V3);const a=E.distanceTo(S0),l=this['l'+s]||(this['l'+s]=a*1.04);
    const d=P.clone().sub(S0);let D=Math.min(d.length(),(a+l)*.999);d.normalize();const pole=s=='L'&&this.w=='shotgun'?new V3(-.30,-1,.10).applyQuaternion(this.rig.parent?this.rig.parent.getWorldQuaternion(new THREE.Quaternion):q.identity()):E.clone().sub(S0);pole.addScaledVector(d,-pole.dot(d)).normalize();const x=(a*a-l*l+D*D)/(2*D),h=Math.sqrt(Math.max(0,a*a-x*x));const N=S0.clone().addScaledVector(d,x).addScaledVector(pole,h);
    const turn=(o,from,to)=>{q.setFromUnitVectors(from.normalize(),to.normalize());const w=o.getWorldQuaternion(new THREE.Quaternion).premultiply(q),p=o.parent.getWorldQuaternion(new THREE.Quaternion).invert();o.quaternion.copy(p.multiply(w));o.updateMatrixWorld(true)};
    turn(U,E.clone().sub(S0),N.clone().sub(S0));const E2=F.getWorldPosition(new V3);const cur=new V3(0,1,0).applyQuaternion(F.getWorldQuaternion(new THREE.Quaternion));turn(F,cur,P.clone().sub(E2))}
  render(r){if(this.w=='none'&&!this.next||this.raise<=0)return;r.render(this.scene,this.cam)}
}
const U_t=()=>performance.now()/1000;
