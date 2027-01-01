// Renderer: toon shading + ink outlines + bloom + grading, all in WebGL2 through three.js
import * as THREE from '../lib/three.module.min.js';
export { THREE };

export const U = {                      // uniforms shared by every material
  uTime: { value: 0 }, uShade: { value: new THREE.Color(0.42, 0.34, 0.62) }, uSunC: { value: new THREE.Color(1, 0.86, 0.66) },
  uRimC: { value: new THREE.Color(1, 0.7, 0.45) }, uHatch: { value: 1 }, uFogC: { value: new THREE.Color(0xff9060) }, uFog: { value: new THREE.Vector2(40, 190) },
};

let matId = 1;
const OUT = 'layout(location = 1) out highp vec4 gInfo;\n';

// Patches a three.js material so it draws in our toon style and writes outline data.
// opts: rim, flash (per-instance uniform objects), emissive, ink (0 disables outlines), wind, scroll
export function toon(m, opts = {}) {
  const id = (matId++ * 0.6180339) % 1;
  const own = m.userData.u = {
    uId: { value: id }, uRim: { value: opts.rim ?? 0.15 }, uFlash: { value: new THREE.Vector4(1, 1, 1, 0) },
    uGlow: { value: opts.glow ?? 0 }, uInk: { value: opts.ink ?? 1 }, uFade: { value: 0 }, uTint: { value: new THREE.Vector4(1, 1, 1, 0) },
  };
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, own, U);
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vWP; varying float vIID; uniform float uTime;')
      .replace('#include <project_vertex>', `#include <project_vertex>
        vec4 wp_ = vec4(transformed, 1.0);
        #ifdef USE_INSTANCING
          wp_ = instanceMatrix * wp_; vIID = float(gl_InstanceID);
        #else
          vIID = 0.0;
        #endif
        wp_ = modelMatrix * wp_;
        ${opts.wind ? `float w_ = max(position.y,0.0)*${opts.wind.toFixed(3)}; wp_.x += sin(uTime*1.7+wp_.x*.3+wp_.z*.4)*w_; wp_.z += cos(uTime*1.3+wp_.x*.4)*w_*.6; gl_Position = projectionMatrix*viewMatrix*wp_;` : ''}
        vWP = wp_.xyz;`);
    s.fragmentShader = OUT + s.fragmentShader
      .replace('#include <common>', `#include <common>
        varying vec3 vWP; varying float vIID; uniform float uId,uRim,uGlow,uInk,uFade,uHatch,uTime; uniform vec4 uFlash,uTint; uniform vec3 uShade,uSunC,uRimC,uFogC; uniform vec2 uFog;
        vec2 oct(vec3 n){ n/=abs(n.x)+abs(n.y)+abs(n.z); return n.z>=0.?n.xy:(1.-abs(n.yx))*vec2(n.x>=0.?1.:-1.,n.y>=0.?1.:-1.); }
        float bay(vec2 p){ p=mod(floor(p),4.); float a=mod(p.x+p.y*2.,4.); return fract((p.x*3.+p.y*5.+p.x*p.y*7.+.5)/16.); }`)
      .replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>
        if(uFade>0.0 && bay(gl_FragCoord.xy) < uFade) discard;`)
      .replace('#include <opaque_fragment>', `
        vec3 alb = diffuseColor.rgb; alb = mix(alb, uTint.rgb*(0.35+dot(alb,vec3(.4))), uTint.a);
        vec3 L_ = reflectedLight.directDiffuse / max(diffuseColor.rgb * RECIPROCAL_PI, vec3(2e-3));
        float l_ = max(L_.r, max(L_.g, L_.b));
        vec3 ch_ = L_ / max(l_, 1e-3);
        float band = smoothstep(.55, .75, l_)*.72 + smoothstep(1.7, 1.95, l_)*.28;
        float up = normalize((vec4(normal,0.)*viewMatrix).xyz).y;
        vec3 amb = uShade * (0.86 + 0.22*up);
        vec3 col = alb * mix(amb, ch_ * 1.12, band);
        col += alb * ch_ * max(l_ - 3.4, 0.) * .22;
        #if ${opts.hatch === 0 ? 0 : 1}
          float hd = abs(fract((vWP.x + vWP.y*1.4 + vWP.z) * 2.6) - .5); float fw = fwidth(vWP.x + vWP.y*1.4 + vWP.z)*2.6;
          float hl = (1.-smoothstep(.06, .06+fw*1.6, hd)) * (1.-smoothstep(.12,.4,fw)) * (1.-smoothstep(.1,.5,band));
          col *= 1. - .26*hl*uHatch;
        #endif
        float rim = pow(1. - max(dot(normalize(vViewPosition), normal), 0.), 3.5);
        col += uRimC * rim * uRim * (0.4 + 0.6*max(up,0.));
        col += totalEmissiveRadiance + alb*uGlow;
        col = mix(col, uFlash.rgb, uFlash.a);
        float dist = length(vViewPosition);
        float fg = smoothstep(uFog.x, uFog.y, dist); fg*=fg*.2+.8;
        col = mix(col, uFogC, fg*.92);
        vec3 outgoingLight_ = col;
        gl_FragColor = vec4(col, diffuseColor.a);
        gInfo = vec4(oct(normal), fract(uId + vIID*0.37)*uInk*(${opts.transparent ? '0.' : '1.'}) , ${opts.transparent ? '0.' : 'vViewPosition.z'});
      `)
      .replace('#include <tonemapping_fragment>', '').replace('#include <colorspace_fragment>', '').replace('#include <fog_fragment>', '');
  };
  const k = JSON.stringify(opts, (a, v) => (a === 'rim' || a === 'glow' ? undefined : v));
  m.customProgramCacheKey = () => 'toon' + k;
  return m;
}
export const tmat = (p, o) => toon(new THREE.MeshLambertMaterial(p), o);

// Unlit materials for FX. `soft` = keeps outline buffer untouched.
export function fxMat(p) {
  const m = new THREE.ShaderMaterial(Object.assign({
    transparent: true, depthWrite: false,
    vertexShader: 'varying vec2 vUv; varying vec4 vC; attribute vec4 color4; void main(){ vUv=uv; vC=vec4(1.); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
  }, p));
  return m;
}
export const OUTFX = OUT;


const quadV = 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }';
function pass(frag, uniforms) {
  return new THREE.ShaderMaterial({ vertexShader: quadV, fragmentShader: 'varying vec2 vUv;\n' + frag, uniforms, depthTest: false, depthWrite: false });
}

export class Gfx {
  constructor(canvas) {
    const r = this.r = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance', stencil: false });
    r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap; r.autoClear = false; r.info.autoReset = false;
    r.outputColorSpace = THREE.LinearSRGBColorSpace;
    this.scale = 1; this.maxPR = 1.5; this.ms = 16;
    const rt = (n, type) => new THREE.WebGLRenderTarget(4, 4, { count: n, type, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: n === 2 });
    this.main = rt(2, THREE.HalfFloatType); this.main.textures[1].minFilter = this.main.textures[1].magFilter = THREE.NearestFilter;
    this.ink = rt(1, THREE.HalfFloatType); this.b = [0, 1, 2, 3].map(() => [rt(1, THREE.HalfFloatType), rt(1, THREE.HalfFloatType)]);
    this.ldr = rt(1, THREE.UnsignedByteType);
    this.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); this.qs = new THREE.Scene(); this.qs.add(this.quad); this.quad.frustumCulled = false;
    this.qc = new THREE.Camera();
    this.pInk = pass(`uniform sampler2D tC,tI; uniform vec2 px; uniform float uInkW;
      vec3 dec(vec2 e){ vec3 n=vec3(e,1.-abs(e.x)-abs(e.y)); if(n.z<0.) n.xy=(1.-abs(n.yx))*vec2(n.x>=0.?1.:-1.,n.y>=0.?1.:-1.); return normalize(n); }
      void main(){
        vec4 c=texture2D(tC,vUv), i=texture2D(tI,vUv); float d=i.w<=0.?900.:i.w;
        float w=uInkW*mix(1.35,.75,smoothstep(6.,60.,d)); vec2 o=px*w;
        vec4 a1=texture2D(tI,vUv+vec2(o.x,0.)),a2=texture2D(tI,vUv-vec2(o.x,0.)),a3=texture2D(tI,vUv+vec2(0.,o.y)),a4=texture2D(tI,vUv-vec2(0.,o.y));
        float d1=a1.w<=0.?900.:a1.w,d2=a2.w<=0.?900.:a2.w,d3=a3.w<=0.?900.:a3.w,d4=a4.w<=0.?900.:a4.w;
        float lap=max(abs(d1+d2-2.*d),abs(d3+d4-2.*d))/min(d,min(min(d1,d2),min(d3,d4)));
        float e=smoothstep(.02,.055,lap);
        vec3 n=dec(i.xy); float nd=4.-dot(n,dec(a1.xy))-dot(n,dec(a2.xy))-dot(n,dec(a3.xy))-dot(n,dec(a4.xy));
        float near=1.-smoothstep(14.,48.,d);
        if(d<800.) e=max(e,smoothstep(.45,1.,nd)*(.25+.65*near));
        float idd=max(max(abs(i.z-a1.z),abs(i.z-a2.z)),max(abs(i.z-a3.z),abs(i.z-a4.z)));
        if(d<800.) e=max(e,step(.004,idd)*(.2+.8*near));
        float md=min(min(d,min(d1,d2)),min(d3,d4));
        e*=(1.-smoothstep(45.,150.,md)*.85); if(max(i.z,max(max(a1.z,a2.z),max(a3.z,a4.z)))<=0.0) e*=.0;
        gl_FragColor=vec4(mix(c.rgb,c.rgb*vec3(.10,.06,.12)+vec3(.012,.006,.018),e*.94),1.);
      }`, { tC: { value: null }, tI: { value: null }, px: { value: new THREE.Vector2() }, uInkW: { value: 1.3 } });
    this.pDown = pass(`uniform sampler2D t; uniform vec2 px; uniform float th; void main(){ vec3 c=(texture2D(t,vUv+px*vec2(.5)).rgb+texture2D(t,vUv+px*vec2(-.5,.5)).rgb+texture2D(t,vUv+px*vec2(.5,-.5)).rgb+texture2D(t,vUv-px*.5).rgb)*.25; c=min(c,vec3(12.)); float l=max(c.r,max(c.g,c.b)); gl_FragColor=vec4(th>0.?c*smoothstep(th,th+.9,l):c,1.); }`, { t: { value: null }, px: { value: new THREE.Vector2() }, th: { value: 0 } });
    this.pBlur = pass(`uniform sampler2D t; uniform vec2 d; void main(){ vec3 c=texture2D(t,vUv).rgb*.227; c+=(texture2D(t,vUv+d*1.385).rgb+texture2D(t,vUv-d*1.385).rgb)*.316; c+=(texture2D(t,vUv+d*3.23).rgb+texture2D(t,vUv-d*3.23).rgb)*.07; gl_FragColor=vec4(c,1.); }`, { t: { value: null }, d: { value: new THREE.Vector2() } });
    this.pFin = pass(`uniform sampler2D tC,b0,b1,b2,b3; uniform float uHurt,uLow,uAb,uTime,uSpeed,uFlash,uSlow,uSat; uniform vec3 uGrade,uHurtC;
      float h(vec2 p){ return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5); }
      void main(){ vec2 q=vUv-.5; float r2=dot(q,q); vec2 ab=q*r2*uAb;
        vec3 c=vec3(texture2D(tC,vUv+ab).r,texture2D(tC,vUv).g,texture2D(tC,vUv-ab).b);
        vec3 b=texture2D(b0,vUv).rgb*.5+texture2D(b1,vUv).rgb*.4+texture2D(b2,vUv).rgb*.35+texture2D(b3,vUv).rgb*.3; c+=b*.62;
        c*=uGrade; c=max(c,0.); float m=max(c.r,max(c.g,c.b)); c=mix(c,c/(1.+max(m-.8,0.)*.75),1.); 
        float g=dot(c,vec3(.3,.55,.15)); c=mix(vec3(g),c,1.12*uSat); 
        c=pow(max(c,0.),vec3(1./2.2)); c=mix(c,c*c*(3.-2.*c),.32);
        float ang=atan(q.y,q.x); float sp=step(.86,h(vec2(floor(ang*46.),floor(uTime*16.))))*smoothstep(.16,.42,r2)*uSpeed; c=mix(c,vec3(1.),sp*.55);
        float v=smoothstep(.75,.2,r2*1.15); c*=mix(.62,1.,v);
        float hv=smoothstep(.1,.5,r2+h(vec2(floor(ang*30.),3.))*.06); c=mix(c,uHurtC,hv*clamp(uHurt+uLow*(.35+.2*sin(uTime*7.)),0.,.85));
        c=mix(c,vec3(.55,.85,1.)*dot(c,vec3(.4)),uSlow*.25*smoothstep(.02,.4,r2)); c=mix(c,vec3(1.,.97,.9),uFlash);
        gl_FragColor=vec4(c+(h(vUv*917.+uTime)-.5)*.012,dot(c,vec3(.3,.59,.11))); }`,
      { tC: { value: null }, b0: { value: null }, b1: { value: null }, b2: { value: null }, b3: { value: null }, uHurt: { value: 0 }, uLow: { value: 0 }, uAb: { value: 0.01 }, uTime: U.uTime, uSpeed: { value: 0 }, uFlash: { value: 0 }, uSlow: { value: 0 }, uSat: { value: 1 }, uGrade: { value: new THREE.Color(1, 1, 1) }, uHurtC: { value: new THREE.Color(0.85, 0.05, 0.08) } });
    this.pAA = pass(`uniform sampler2D t; uniform vec2 px; void main(){ vec4 m=texture2D(t,vUv); float a=texture2D(t,vUv+vec2(-1.,-1.)*px).a,b=texture2D(t,vUv+vec2(1.,-1.)*px).a,c=texture2D(t,vUv+vec2(-1.,1.)*px).a,d=texture2D(t,vUv+px).a;
      float mn=min(m.a,min(min(a,b),min(c,d))),mx=max(m.a,max(max(a,b),max(c,d))); if(mx-mn<max(.03,mx*.08)){ gl_FragColor=vec4(m.rgb,1.); return; }
      vec2 dir=vec2(-((a+b)-(c+d)),((a+c)-(b+d))); float rd=max((a+b+c+d)*.03,.008); float rc=1./(min(abs(dir.x),abs(dir.y))+rd); dir=clamp(dir*rc,-6.,6.)*px;
      vec4 A=.5*(texture2D(t,vUv+dir*(1./3.-.5))+texture2D(t,vUv+dir*(2./3.-.5))); vec4 B=A*.5+.25*(texture2D(t,vUv-dir*.5)+texture2D(t,vUv+dir*.5)); gl_FragColor=vec4((B.a<mn||B.a>mx)?A.rgb:B.rgb,1.); }`, { t: { value: null }, px: { value: new THREE.Vector2() } });
    this.resize();
    addEventListener('resize', () => this.resize());
  }
  resize() {
    const w = innerWidth || 1280, h = innerHeight || 720, pr = Math.min(devicePixelRatio || 1, this.maxPR) * this.scale;
    const W = Math.max(320, Math.round(w * pr)), H = Math.max(180, Math.round(h * pr));
    this.r.setPixelRatio(1); this.r.setSize(W, H, false); this.W = W; this.H = H;
    this.main.setSize(W, H); this.ink.setSize(W, H); this.ldr.setSize(W, H);
    this.b.forEach((p, i) => p.forEach(t => t.setSize(Math.max(2, W >> (i + 1)), Math.max(2, H >> (i + 1)))));
    this.aspect = w / h;
  }
  blit(mat, to) { this.quad.material = mat; this.r.setRenderTarget(to); this.r.render(this.qs, this.qc); }
  // Keeps the frame rate up by trading resolution on slow GPUs.
  adapt(dt) {
    this.ms += (dt * 1000 - this.ms) * 0.03; this.at = (this.at || 0) + dt;
    if (this.at < 2.5 || this.lockScale) return; this.at = 0;
    if (this.ms > 21 && this.scale > 0.55) { this.scale *= 0.87; this.resize(); this.good = 0; }
    else if (this.ms < 13 && this.scale < 1) { if ((this.good = (this.good || 0) + 1) > 3) { this.scale = Math.min(1, this.scale * 1.1); this.resize(); this.good = 0; } }
  }
  render(scene, cam, vmScene, vmCam) {
    const r = this.r; r.info.reset();
    r.setRenderTarget(this.main); r.setClearColor(0x000000, 0); r.clear();
    r.render(scene, cam);
    if (vmScene) { r.clearDepth(); const s = r.shadowMap.enabled; r.shadowMap.autoUpdate = false; r.render(vmScene, vmCam); r.shadowMap.autoUpdate = true; }
    const [c, i] = this.main.textures;
    this.pInk.uniforms.tC.value = c; this.pInk.uniforms.tI.value = i; this.pInk.uniforms.px.value.set(1 / this.W, 1 / this.H); this.pInk.uniforms.uInkW.value = Math.max(1, this.H / 820);
    this.blit(this.pInk, this.ink);
    let src = this.ink.texture;
    this.b.forEach((p, k) => {
      const D = this.pDown.uniforms, B = this.pBlur.uniforms;
      D.t.value = src; D.px.value.set(1 / (this.W >> k), 1 / (this.H >> k)); D.th.value = k ? 0 : 0.95; this.blit(this.pDown, p[0]);
      B.t.value = p[0].texture; B.d.value.set(1 / p[0].width, 0); this.blit(this.pBlur, p[1]);
      B.t.value = p[1].texture; B.d.value.set(0, 1 / p[0].height); this.blit(this.pBlur, p[0]); src = p[0].texture;
    });
    const F = this.pFin.uniforms; F.tC.value = this.ink.texture; this.b.forEach((p, k) => F['b' + k].value = p[0].texture);
    this.blit(this.pFin, this.ldr);
    this.pAA.uniforms.t.value = this.ldr.texture; this.pAA.uniforms.px.value.set(1 / this.W, 1 / this.H); this.blit(this.pAA, null);
  }
}

// Sky: a painted panorama, mirrored once so the seam never shows
export function makeSky(tex, bottom) {
  tex.wrapS = THREE.MirroredRepeatWrapping; tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  const m = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, uniforms: { t: { value: tex }, uTime: U.uTime, bot: { value: bottom } },
    vertexShader: 'varying vec3 d; void main(){ d=position; vec4 p=projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position,1.); gl_Position=p.xyww; }',
    fragmentShader: OUT + `varying vec3 d; uniform sampler2D t; uniform float uTime; uniform vec3 bot; void main(){ vec3 n=normalize(d); float u=.5+atan(n.x,-n.z)/3.14159265; float el=asin(n.y)/1.5708;
      float v=.13+el*1.18; vec3 c=texture2D(t,vec2(u,clamp(v,.004,.985))).rgb; c=mix(c,bot,smoothstep(-.02,-.14,el)); gl_FragColor=vec4(c*1.04,1.); gInfo=vec4(0.,0.,0.,-1.); }`,
  });
  const s = new THREE.Mesh(new THREE.SphereGeometry(100, 48, 24), m); s.renderOrder = -10; s.frustumCulled = false; return s;
}
