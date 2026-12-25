shader_type spatial;
render_mode cull_disabled, specular_disabled, diffuse_lambert;
uniform sampler2D tex : source_color, filter_linear_mipmap_anisotropic, repeat_enable;
uniform vec4 tint : source_color = vec4(1.0);
uniform float alpha_cut = 0.0;
uniform float keep_color = 0.0;      // characters keep their colors
uniform float ink_edge = 0.55;
uniform float sway = 0.0;
uniform float flash = 0.0;
uniform vec4 flash_col : source_color = vec4(1.0);
uniform float dissolve = 0.0;
uniform float bright = 1.0;
global uniform float g_color;
global uniform vec4 g_tint : source_color;
global uniform vec4 g_ink : source_color;
varying vec3 wpos;
float h31(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float vn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),
 mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z);}
void vertex(){
 wpos=(MODEL_MATRIX*vec4(VERTEX,1.)).xyz;
 if(sway>0.){float a=sin(TIME*1.1+wpos.x*.35+wpos.z*.27)+.5*sin(TIME*2.3+wpos.x*.9);VERTEX+=(inverse(MODEL_MATRIX)*vec4(a,0.,a*.6,0.)).xyz*sway*pow(max(VERTEX.y,0.),1.4)*.012;}
}
void fragment(){
 vec4 t=texture(tex,UV)*tint;
 if(alpha_cut>0.&&t.a<alpha_cut)discard;
 float n=vn(wpos*2.3)*.6+vn(wpos*7.)*.4;
 if(dissolve>0.){float d=vn(wpos*4.)*.7+vn(wpos*13.)*.3;if(d<dissolve)discard;t.rgb=mix(g_ink.rgb,t.rgb,smoothstep(dissolve,dissolve+.12,d));}
 float l=dot(t.rgb,vec3(.3,.59,.11));
 vec3 ink=mix(g_ink.rgb,vec3(.86,.85,.82),smoothstep(.0,.75,l));
 vec3 col=mix(ink,mix(vec3(l),t.rgb,1.15),max(g_color,keep_color));
 col*=mix(.86,1.08,n);
 float nv=abs(dot(normalize(NORMAL),normalize(VIEW)));
 float e=1.-smoothstep(.12+.2*n,.5+.12*n,nv);
 col=mix(col,g_ink.rgb,e*ink_edge);
 ALBEDO=col*bright;
 EMISSION=mix(vec3(0.),flash_col.rgb,flash)+col*bright*.18;
 ROUGHNESS=1.;
}
void light(){
 float n=vn(wpos*3.1)*.22-.11;
 float d=dot(NORMAL,LIGHT)*.5+.5+n;
 float a=mix(.55,1.,ATTENUATION);
 float b=smoothstep(.34,.42,d)*.45+smoothstep(.56,.66,d)*.35+.2;
 DIFFUSE_LIGHT+=b*LIGHT_COLOR*(LIGHT_IS_DIRECTIONAL?a:ATTENUATION)*.32*3.14159*.6;
}
