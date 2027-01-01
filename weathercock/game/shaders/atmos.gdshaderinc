global uniform vec3 g_zen; global uniform vec3 g_mid; global uniform vec3 g_hor; global uniform vec3 g_sun; global uniform vec3 g_sundir;
global uniform vec3 g_amb; global uniform vec3 g_gnd; global uniform vec4 g_fog; global uniform float g_wt; global uniform float g_ct;
global uniform vec4 g_wake; global uniform float g_base; global uniform float g_star; global uniform float g_glow; global uniform vec4 g_pl; global uniform vec4 g_wave;
global uniform sampler2D g_h : filter_nearest, repeat_disable;
global uniform sampler2D g_biome : filter_linear, repeat_disable;
global uniform sampler2D g_detail : filter_linear, repeat_disable;
global uniform sampler2D g_nrm : filter_linear, repeat_disable;
global uniform sampler2D g_noise : filter_linear_mipmap, repeat_enable;
const float MS=1600.0; const float MN=1025.0;
vec2 muv(vec2 xz){ return ((xz+MS*.5)/MS*(MN-1.0)+.5)/MN; }
float hgt(vec2 xz){ vec2 g=clamp((xz+MS*.5)/MS*(MN-1.0),vec2(0.0),vec2(MN-1.01)); ivec2 i=ivec2(floor(g)); vec2 f=g-vec2(i);
 float a=texelFetch(g_h,i,0).r,b=texelFetch(g_h,i+ivec2(1,0),0).r,c=texelFetch(g_h,i+ivec2(0,1),0).r,d=texelFetch(g_h,i+ivec2(1,1),0).r; return mix(mix(a,b,f.x),mix(c,d,f.x),f.y); }
float reg(vec2 p,vec2 c,float w){ return w<=0.001?0.0:smoothstep(w*430.0,w*430.0-90.0*w-1.0,distance(p,c)); }
float live(vec2 p){ float w=max(max(reg(p,vec2(-420.0,130.0),g_wake.x),reg(p,vec2(430.0,170.0),g_wake.y)),max(reg(p,vec2(-440.0,-320.0),g_wake.z),reg(p,vec2(430.0,-300.0),g_wake.w))); return clamp(max(w,g_base),0.0,1.0); }
float nz(vec2 p){ return texture(g_noise,p).r; }
// grey-blue sleep -> full colour
vec3 waken(vec3 c,vec2 p){ float l=live(p); float y=dot(c,vec3(.3,.55,.15)); vec3 s=mix(vec3(y),c,.62)*vec3(.88,.97,1.04); vec3 o=mix(s,c*1.06,l); float w=g_wave.z>0.0?exp(-pow((distance(p,g_wave.xy)-g_wave.z)/14.0,2.0))*g_wave.w:0.0; return o+vec3(1.0,.85,.55)*w*.4; }
vec3 sky_grad(vec3 d){ float h=d.y; float sd=max(dot(d,normalize(g_sundir)),0.0); float sh=max(dot(normalize(vec3(d.x,0.0,d.z)+1e-5),normalize(vec3(g_sundir.x,0.0,g_sundir.z))),0.0);
 vec3 c=mix(g_hor,g_mid,smoothstep(-.02,.20,h)); c=mix(c,g_zen,smoothstep(.12,.72,h)); c+=g_sun*(pow(sh,3.0)*exp(-max(h,0.0)*7.0)*.12+pow(sd,24.0)*.20)*g_glow; return c; }
vec4 fog_of(vec3 wp,vec3 cam){ vec3 v=wp-cam; float d=length(v); vec3 r=v/max(d,.001); float hf=exp(-max(wp.y,0.0)*g_fog.y); float a=1.0-exp(-d*g_fog.x*(.35+1.4*hf)); a=clamp(a,0.0,1.0)*g_fog.z+ (1.0-g_fog.z)*a*a; vec3 c=sky_grad(normalize(vec3(r.x,max(r.y*.6,.015),r.z))); return vec4(c,a); }
vec3 ambient_at(vec3 n){ return mix(g_gnd,g_amb,n.y*.5+.5)+g_hor*.10*(1.0-abs(n.y)); }
vec2 windv(vec2 p,float t){ return vec2(nz(p*.006+vec2(t*.045,t*.021)),nz(p*.0061+vec2(t*.03,-t*.04)+.37))*2.0-1.0; }
float gust(vec2 p){ return nz(p*.0042-vec2(g_wt*.055,g_wt*.018)); }
float hash1(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
