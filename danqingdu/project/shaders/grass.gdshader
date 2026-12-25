shader_type spatial;
render_mode cull_disabled, specular_disabled, shadows_disabled;
global uniform float g_color; global uniform vec3 g_player; global uniform vec4 g_ink : source_color;
varying float hh; varying vec4 cc;
void vertex(){
 vec3 w=(MODEL_MATRIX*vec4(VERTEX,1.)).xyz;hh=UV.y;cc=COLOR;
 float s=sin(TIME*1.7+w.x*.6+w.z*.4)+.5*sin(TIME*3.1+w.x*1.7);
 vec2 d=w.xz-g_player.xz;float p=smoothstep(1.3,.0,length(d));
 w.x+=(s*.07+normalize(d+.001).x*p*.5)*hh;w.z+=(s*.04+normalize(d+.001).y*p*.5)*hh;w.y-=p*.22*hh;
 VERTEX=(inverse(MODEL_MATRIX)*vec4(w,1.)).xyz;NORMAL=vec3(0.,1.,0.);
}
void fragment(){vec3 c=cc.rgb;float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l*.8),c,.25+.75*g_color);ALBEDO=mix(c*1.0,c*1.7,hh);ROUGHNESS=1.;EMISSION=ALBEDO*.35;}
