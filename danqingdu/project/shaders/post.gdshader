shader_type spatial;
render_mode unshaded, fog_disabled, depth_draw_never, depth_test_disabled, cull_disabled, shadows_disabled;
uniform sampler2D scr : hint_screen_texture, repeat_disable, filter_linear;
uniform sampler2D dep : hint_depth_texture, repeat_disable, filter_nearest;
global uniform vec4 g_paper : source_color;
global uniform vec4 g_ink : source_color;
global uniform float g_color;
global uniform vec4 g_tint : source_color;
uniform float fog_start = 26.0;
uniform float fog_end = 95.0;
uniform float sea = -5.0;
uniform float line = 1.0;
uniform float mist = 0.35;
uniform float hurt = 0.0;
uniform float focus = 0.0;
varying mat4 inv_view;
float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*vn(p);p=p*2.03+17.;a*=.5;}return s;}
void vertex(){POSITION=vec4(VERTEX.xy,1.,1.);inv_view=INV_VIEW_MATRIX;}
vec3 vp(vec2 uv,mat4 ip){float d=texture(dep,uv).r;vec4 v=ip*vec4(vec3(uv,d)*2.-1.,1.);return v.xyz/v.w;}
void fragment(){
 vec2 px=1./VIEWPORT_SIZE;float k=VIEWPORT_SIZE.y/900.;
 vec2 uv=SCREEN_UV;
 vec2 wob=(vec2(vn(uv*VIEWPORT_SIZE/k*.06),vn(uv*VIEWPORT_SIZE/k*.06+40.))-.5)*2.4*k*px;
 vec2 u=uv+wob;
 vec3 p0=vp(u,INV_PROJECTION_MATRIX);
 float w=(1.+1.1*vn(uv*VIEWPORT_SIZE/k*.021))*k;
 float z=-p0.z;
 float a=-vp(u+vec2(px.x*w,0.),INV_PROJECTION_MATRIX).z,b=-vp(u-vec2(px.x*w,0.),INV_PROJECTION_MATRIX).z;
 float c=-vp(u+vec2(0.,px.y*w),INV_PROJECTION_MATRIX).z,d=-vp(u-vec2(0.,px.y*w),INV_PROJECTION_MATRIX).z;
 float e=(abs(a+b-2.*z)+abs(c+d-2.*z))/max(z,.5);
 e=smoothstep(.022,.07,e)*line*(1.-smoothstep(24.,62.,z));
 vec3 col=texture(scr,uv+wob*.6).rgb;
 float lum=dot(col,vec3(.3,.59,.11));e*=mix(.45,1.,smoothstep(.10,.34,lum));
 vec3 pp=vp(uv,INV_PROJECTION_MATRIX);
 vec3 wp=(inv_view*vec4(pp,1.)).xyz;float dist=length(pp);
 col=mix(col,g_ink.rgb,e*.85);
 // mist
 float m=fbm(wp.xz*.045+vec2(TIME*.012,TIME*.007));
 float f1=smoothstep(fog_start,fog_end,dist);
 float f2=smoothstep(sea+3.+m*3.,sea-5.,wp.y);
 float f3=mist*smoothstep(.42,.75,m)*smoothstep(3.5,-.5,wp.y)*smoothstep(12.,34.,dist);
 vec3 pc=mix(g_paper.rgb,g_paper.rgb*mix(vec3(1.),g_tint.rgb*1.7,.16*g_color),.8);
 pc*=mix(.95,1.02,m);
 float sky=step(250.,dist);
 col=mix(col,pc,max(max(f1,f2),f3)*(1.-sky));
 // paper grain & vignette
 vec2 q=uv*VIEWPORT_SIZE/k;
 float g=vn(q*.9)*.5+vn(q*vec2(.12,.9))*.3+vn(q*vec2(.9,.1))*.2;
 col*=mix(.955,1.03,g);
 vec2 v=uv-.5;float vg=smoothstep(.42,.95,length(v*vec2(1.05,1.15))+.12*(fbm(uv*6.)-.5));
 col=mix(col,g_ink.rgb*1.5,vg*.42);
 col=mix(col,vec3(.62,.10,.08),hurt*smoothstep(.25,.75,length(v)+.15*(fbm(uv*9.)-.5)));
 col=mix(col,vec3(dot(col,vec3(.3,.59,.11)))*vec3(.92,.96,1.05),focus*.75);
 ALBEDO=col;ALPHA=1.;
}
