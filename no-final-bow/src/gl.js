// WebGL2 batch renderer: scene -> light -> bloom -> composite
export const VW=1280,VH=720;
let gl,prog,vb,vao,data,f32,u32,n=0,cur=null,blend=0,proj=[0,0,1,1];
const MAX=12000,ST=6;
const VS=`#version 300 es
layout(location=0) in vec2 p;layout(location=1) in vec2 t;layout(location=2) in vec4 c;layout(location=3) in vec4 e;
uniform vec4 v;out vec2 uv;out vec4 col;out vec4 ex;
void main(){uv=t;col=c;ex=e;vec2 q=(p-v.xy)*v.zw;gl_Position=vec4(q.x*2.-1.,1.-q.y*2.,0,1);}`;
const FS=`#version 300 es
precision mediump float;in vec2 uv;in vec4 col;in vec4 ex;uniform sampler2D s;out vec4 o;
void main(){vec4 a=texture(s,uv,ex.y*6.);a.rgb=mix(a.rgb,vec3(a.a),ex.x);a.rgb=mix(a.rgb,vec3(dot(a.rgb,vec3(.33))),ex.z);o=vec4(a.rgb*col.rgb*col.a,a.a*col.a*(1.-ex.w));}`;
const QV=`#version 300 es
out vec2 uv;void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);uv=p;gl_Position=vec4(p*2.-1.,0,1);}`;
const BL=`#version 300 es
precision mediump float;in vec2 uv;uniform sampler2D s;uniform vec2 d;uniform float th;out vec4 o;
void main(){vec3 c=vec3(0);float w[5]=float[](.227,.194,.121,.054,.016);
for(int i=-4;i<=4;i++){vec3 x=texture(s,uv+d*float(i)*1.4).rgb;if(th>0.){float l=max(x.r,max(x.g,x.b));x*=smoothstep(th,th+.35,l);}c+=x*w[abs(i)];}o=vec4(c,1);}`;
const CO=`#version 300 es
precision mediump float;in vec2 uv;uniform sampler2D s,l,b,f;uniform float t,hurt,ab,fade,desat;uniform vec3 g0,g1;uniform vec4 iris;out vec4 o;
float h(vec2 p){return fract(sin(dot(p,vec2(12.98,78.23)))*43758.5);}
void main(){vec2 c=uv-.5;float r2=dot(c,c);vec2 off=c*(ab*.012+r2*.004);
vec3 sc=vec3(texture(s,uv-off).r,texture(s,uv).g,texture(s,uv+off).b);
vec3 li=texture(l,uv).rgb;sc*=li;
vec4 fg=texture(f,uv);sc=sc*(1.-fg.a)+fg.rgb;
sc+=texture(b,uv).rgb*.75;
float lum=dot(sc,vec3(.3,.59,.11));sc=mix(vec3(lum),sc,1.08-desat);
sc=sc+g0*(1.-lum)*.12+g1*lum*.12;
sc=sc*1.06;sc=mix(sc,sc*sc*(3.-2.*sc),.35);
sc*=1.-smoothstep(.16,.7,r2)*.6;
sc=mix(sc,vec3(.55,.02,.04)*(.4+lum),hurt*smoothstep(.05,.45,r2));
sc+=(h(uv*900.+t)-.5)*.022;
if(iris.w>0.){vec2 q=(uv-iris.xy)*vec2(16./9.,1.);sc*=smoothstep(iris.z,iris.z-.03,length(q));}
o=vec4(sc*fade,1);}`;
const sh=(t,s)=>{const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(x));return x};
const mk=(v,f)=>{const p=gl.createProgram();gl.attachShader(p,sh(gl.VERTEX_SHADER,v));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,f));gl.linkProgram(p);const u={};const c=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);for(let i=0;i<c;i++){const a=gl.getActiveUniform(p,i).name;u[a]=gl.getUniformLocation(p,a)}return{p,u}};
const fbo=(w,h)=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
 for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);
 const f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);return{f,t,w,h}};
let bl,co,S,L,F,B1,B2,canvas;export let white,glow;
export const post={hurt:0,ab:0,fade:1,desat:0,g0:[0,0,0],g1:[0,0,0],iris:[.5,.5,2,0],amb:[1,1,1]};
export function init(c){canvas=c;gl=c.getContext('webgl2',{alpha:false,antialias:false,powerPreference:'high-performance'});if(!gl)throw Error('需要支持 WebGL2 的浏览器');
 prog=mk(VS,FS);bl=mk(QV,BL);co=mk(QV,CO);data=new ArrayBuffer(MAX*ST*4);f32=new Float32Array(data);u32=new Uint32Array(data);
 vao=gl.createVertexArray();gl.bindVertexArray(vao);vb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.bufferData(gl.ARRAY_BUFFER,data.byteLength,gl.DYNAMIC_DRAW);
 gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,24,0);gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,2,gl.FLOAT,false,24,8);
 gl.enableVertexAttribArray(2);gl.vertexAttribPointer(2,4,gl.UNSIGNED_BYTE,true,24,16);gl.enableVertexAttribArray(3);gl.vertexAttribPointer(3,4,gl.UNSIGNED_BYTE,true,24,20);
 resize();
 const w=new Uint8Array([255,255,255,255]);white=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,white);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,w);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);
 const g=document.createElement('canvas');g.width=g.height=128;const x=g.getContext('2d'),q=x.createRadialGradient(64,64,0,64,64,64);for(let i=0;i<=10;i++){const k=i/10;q.addColorStop(k,`rgba(255,255,255,${Math.pow(1-k,2.1)})`)}x.fillStyle=q;x.fillRect(0,0,128,128);glow=tex(g);
 gl.enable(gl.BLEND)}
let scale=1;
export function resize(q){if(q)scale=q;const r=canvas.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,2)*scale;let w=Math.round(Math.min(r.width*d,1920)),h=Math.round(w*9/16);w=Math.max(w,320);h=Math.max(h,180);if(canvas.width===w&&S)return;canvas.width=w;canvas.height=h;
 for(const o of[S,L,F,B1,B2])if(o){gl.deleteTexture(o.t);gl.deleteFramebuffer(o.f)}
 S=fbo(w,h);F=fbo(w>>1,h>>1);L=fbo(w>>2,h>>2);B1=fbo(w>>2,h>>2);B2=fbo(w>>2,h>>2)}
export function tex(img){const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);gl.generateMipmap(gl.TEXTURE_2D);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);t.w=img.width;t.h=img.height;return t}
export const freeTex=t=>gl.deleteTexture(t);
export function flush(){if(!n)return;gl.useProgram(prog.p);gl.uniform4f(prog.u.v,...proj);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,cur);gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.bufferSubData(gl.ARRAY_BUFFER,0,f32,0,n*ST);gl.drawArrays(gl.TRIANGLES,0,n);n=0}
export function view(x,y,w=VW,h=VH){flush();proj=[x,y,1/w,1/h]}
export function mode(m){if(m!==blend){flush();blend=m}if(m===0)gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);else gl.blendFunc(gl.ONE,gl.ONE)}
export function target(k){flush();const o={s:S,l:L,f:F}[k];gl.bindFramebuffer(gl.FRAMEBUFFER,o.f);gl.viewport(0,0,o.w,o.h);if(k==='l')gl.clearColor(...post.amb,1);else gl.clearColor(0,0,0,k==='f'?0:1);gl.clear(gl.COLOR_BUFFER_BIT);mode(k==='l'?1:0)}
export const rgba=(r,g,b,a=1)=>((Math.min(255,a*255)|0)<<24|(Math.min(255,b*255)|0)<<16|(Math.min(255,g*255)|0)<<8|(Math.min(255,r*255)|0))>>>0;
export const ext=(flash=0,blur=0,gray=0,add=0)=>((add*255|0)<<24|(gray*255|0)<<16|(blur*255|0)<<8|(flash*255|0))>>>0;
export const WHITE=0xffffffff;
export function vtx(x,y,u,v,c,e){let i=n*ST;f32[i]=x;f32[i+1]=y;f32[i+2]=u;f32[i+3]=v;u32[i+4]=c;u32[i+5]=e;n++}
export function use(t,k=6){if(t!==cur||n+k>MAX){flush();cur=t}}
export function quad(t,ax,ay,bx,by,cx,cy,dx,dy,u0,v0,u1,v1,c=WHITE,e=0){use(t);vtx(ax,ay,u0,v0,c,e);vtx(bx,by,u1,v0,c,e);vtx(cx,cy,u1,v1,c,e);vtx(ax,ay,u0,v0,c,e);vtx(cx,cy,u1,v1,c,e);vtx(dx,dy,u0,v1,c,e)}
export const rect=(x,y,w,h,c=WHITE,t=white,e=0)=>quad(t,x,y,x+w,y,x+w,y+h,x,y+h,0,0,1,1,c,e);
export const blob=(x,y,r,c,ry=r,e=0)=>quad(glow,x-r,y-ry,x+r,y-ry,x+r,y+ry,x-r,y+ry,0,0,1,1,c,e);
export function line(x0,y0,x1,y1,w,c,w2=w,t=white,e=0){const dx=x1-x0,dy=y1-y0,l=Math.hypot(dx,dy)||1,nx=-dy/l,ny=dx/l;quad(t,x0+nx*w,y0+ny*w,x1+nx*w2,y1+ny*w2,x1-nx*w2,y1-ny*w2,x0-nx*w,y0-ny*w,0,0,1,1,c,e)}
export function tri(ax,ay,bx,by,cx,cy,c,c2=c,c3=c,e=0){use(white,3);vtx(ax,ay,0,0,c,e);vtx(bx,by,0,0,c2,e);vtx(cx,cy,0,0,c3,e)}
export function present(t){flush();gl.disable(gl.BLEND);const pass=(o,src,dx,dy,th)=>{gl.bindFramebuffer(gl.FRAMEBUFFER,o.f);gl.viewport(0,0,o.w,o.h);gl.useProgram(bl.p);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,src);gl.uniform2f(bl.u.d,dx,dy);gl.uniform1f(bl.u.th,th);gl.drawArrays(gl.TRIANGLES,0,3)};
 pass(B1,S.t,1/B1.w,0,.62);pass(B2,B1.t,0,1/B1.h,0);pass(B1,B2.t,2.6/B1.w,0,0);pass(B2,B1.t,0,2.6/B1.h,0);
 gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,canvas.width,canvas.height);gl.useProgram(co.p);[S,L,B2,F].forEach((o,i)=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,o.t)});
 const u=co.u;gl.uniform1i(u.s,0);gl.uniform1i(u.l,1);gl.uniform1i(u.b,2);gl.uniform1i(u.f,3);gl.uniform1f(u.t,t%97);for(const k of['hurt','ab','fade','desat'])gl.uniform1f(u[k],post[k]);gl.uniform3f(u.g0,...post.g0);gl.uniform3f(u.g1,...post.g1);gl.uniform4f(u.iris,...post.iris);
 gl.drawArrays(gl.TRIANGLES,0,3);gl.enable(gl.BLEND);gl.activeTexture(gl.TEXTURE0)}
