// V0.8.4: perceptual finish gate; ignore subvisual speckles, not visible patches.
// Alpha-weighted coverage is checked in overlapping 16px neighborhoods.
export const VISIBLE_ALPHA=16;
export const RESIDUAL_LIMIT=160, PATCH_LIMIT=36;
export function inspectResidual(contexts,x,y,w,h){
 const tile=16,cols=Math.ceil((w+8)/tile),rows=Math.ceil((h+8)/tile);
 const a=new Float32Array(cols*rows),b=new Float32Array(cols*rows);
 let count=0,mass=0,peak=0,maxPatch=0;
 for(const ctx of contexts){const data=ctx.getImageData(x,y,w,h).data;
 for(let i=3;i<data.length;i+=4){const alpha=data[i];if(alpha<=VISIBLE_ALPHA)continue;const pixel=(i-3)/4,px=pixel%w,py=Math.floor(pixel/w),weight=alpha/255;count++;mass+=weight;peak=Math.max(peak,alpha);const t=Math.floor(py/tile)*cols+Math.floor(px/tile),u=Math.floor((py+8)/tile)*cols+Math.floor((px+8)/tile);a[t]+=weight;b[u]+=weight;}}
 for(let i=0;i<a.length;i++)maxPatch=Math.max(maxPatch,a[i],b[i]);
 return {done:mass<=RESIDUAL_LIMIT&&maxPatch<=PATCH_LIMIT,count,mass,maxPatch,peak};
}
export function progressLabel(p){return Math.min(99,Math.floor(Math.max(0,p)*100));}
export function baseCleaningRadius(tool){if(tool==='station')return 55;if(tool==='cloth')return 36;if(tool==='sponge')return 38;if(tool==='brush')return 37;if(tool?.startsWith('pinJet'))return 41;if(tool?.startsWith('fanJet'))return 44;if(tool?.startsWith('rotary'))return 43;if(tool?.startsWith('foam'))return 43;if(tool==='assist')return 42;return 37;}
