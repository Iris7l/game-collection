// dev viewer: ?room=..&x=&y=&z=&yaw=&pitch=&on=E,hub&fl=1
import {THREE,S,Q,V3} from './core.js';import {Renderer} from './render.js';import {World,U} from './world.js';
window.go=async(list)=>{ // list of {room,x,y,z,yaw,pitch,on:[],fl}
};
const cv=document.querySelector('canvas');S.R=new Renderer(cv,'high');S.cam=new THREE.PerspectiveCamera(68,innerWidth/innerHeight,.04,90);S.W=new World();
const sp=new THREE.SpotLight(0xffeccf,60,26,.42,.55,1.6);sp.castShadow=true;sp.shadow.mapSize.set(1024,1024);sp.shadow.bias=-.0006;sp.shadow.camera.near=.1;
S.W.load().then(()=>{S.W.scene.add(sp,sp.target);
 window.shot=(o)=>{const W=S.W;for(const k in W.zones){const z=W.zones[k];z.on=o.on.includes(k)?1:0;z.pw=z.on;z.fk=1;z.temp=z.on?22:-14;z.ft=9;}W.update(.001);for(const l of W.J.doors)l.open=1;
  const r=W.rooms[o.room];const c=S.cam;c.position.set(o.x,(o.y??1.6)+W.floor(o.x,o.z,o.room),o.z);c.rotation.set((o.pitch||0)*Math.PI/180,o.yaw*Math.PI/180,0,'YXZ');c.fov=o.fov||68;c.updateProjectionMatrix();c.updateMatrixWorld();W.visible(o.room);
  const d=new V3(0,0,-1).applyQuaternion(c.quaternion);sp.position.copy(c.position).add(new V3(.18,-.15,0).applyQuaternion(c.quaternion));sp.target.position.copy(sp.position).addScaledVector(d,5);sp.target.updateMatrixWorld();sp.intensity=o.fl?60:0;
  S.R.frame(W.scene,c,{pos:sp.position,dir:d,on:o.fl?1:0,amb:new THREE.Color(.02,.025,.035)});return S.R.r.info.render};window.ready=1});
