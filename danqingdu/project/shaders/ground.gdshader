shader_type spatial;
render_mode specular_disabled;
global uniform float g_color;
global uniform vec4 g_tint : source_color;
global uniform vec4 g_paper : source_color;
global uniform vec4 g_ink : source_color;
uniform vec4 base : source_color = vec4(.80,.78,.71,1.);
uniform vec4 base2 : source_color = vec4(.62,.66,.55,1.);
uniform float path_w = 0.0;
uniform float isle_y = 0.0;
uniform float wet = 0.0;
varying vec3 wp; varying vec3 wn;
float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*vn(p);p=p*2.03+17.;a*=.5;}return s;}
void vertex(){wp=(MODEL_MATRIX*vec4(VERTEX,1.)).xyz;wn=normalize((MODEL_MATRIX*vec4(NORMAL,0.)).xyz);}
void fragment(){
 float f=fbm(wp.xz*.16),g=fbm(wp.xz*.7+9.),q=vn(wp.xz*9.)*.5+vn(wp.xz*23.)*.5;
 vec3 c=mix(base.rgb,base2.rgb,smoothstep(.35,.62,f+.15*(g-.5)));
 float bl=smoothstep(.5,.54,g)*(1.-smoothstep(.54,.72,g)); // wash tide lines
 c=mix(c,c*.66,bl*.6);
 c*=mix(.9,1.06,q);
 float bs=fbm(vec2(wp.x*.22+f*2.,wp.z*1.9));c=mix(c,c*.66,smoothstep(.55,.75,bs)*.55*smoothstep(.3,.6,f)); // dry brush strokes
 float r0=length(wp.xz);c=mix(c,c*.78,smoothstep(12.,24.,r0+g*5.)*.5);
 // side cliffs: vertical brush strokes (皴法)
 float side=smoothstep(-.02,-.35,wp.y-isle_y);
 float ang=atan(wp.z,wp.x)*14.;
 float st=fbm(vec2(ang*1.6+wp.y*.12,wp.y*.22)),st2=vn(vec2(ang*7.,wp.y*.7));
 vec3 rock=mix(vec3(.80,.79,.75),g_ink.rgb*1.6,smoothstep(.38,.66,st*.75+st2*.3));
 c=mix(c,rock,side);
 c=mix(c,vec3(dot(c,vec3(.3,.59,.11)))*vec3(1.03,1.0,.95),(1.-g_color)*.85);
 ALBEDO=c; ROUGHNESS=mix(1.,.3,wet); EMISSION=c*.06;
}
void light(){
 float d=clamp(dot(NORMAL,LIGHT),0.,1.);
 float s=mix(.5,1.,smoothstep(.3,.7,ATTENUATION));
 DIFFUSE_LIGHT+=.78*smoothstep(.0,.5,d)*LIGHT_COLOR*(LIGHT_IS_DIRECTIONAL?s:ATTENUATION*.6)*.21;
}
