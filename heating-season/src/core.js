import * as THREE from 'three';
export {THREE};
export const V3=THREE.Vector3, clamp=(x,a=0,b=1)=>x<a?a:x>b?b:x, lerp=(a,b,t)=>a+(b-a)*t, smooth=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)}, damp=(a,b,k,dt)=>lerp(a,b,1-Math.exp(-k*dt)), rnd=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a), pick=a=>a[Math.random()*a.length|0];
export const angDiff=(a,b)=>{let d=(b-a)%(Math.PI*2);if(d>Math.PI)d-=Math.PI*2;if(d<-Math.PI)d+=Math.PI*2;return d};
export const S={}; // shared singletons
export const Q=new URLSearchParams((typeof location!=='undefined'?location.search:''));
