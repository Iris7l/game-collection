shader_type spatial;
render_mode unshaded, cull_disabled, depth_draw_never, shadows_disabled, blend_mix;
global uniform vec4 g_ink : source_color;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
void vertex(){
 mat4 mw=mat4(normalize(INV_VIEW_MATRIX[0]),normalize(INV_VIEW_MATRIX[1]),normalize(INV_VIEW_MATRIX[2]),MODEL_MATRIX[3]);
 float s=length(MODEL_MATRIX[0].xyz);float a=INSTANCE_CUSTOM.x;
 mw=mw*mat4(vec4(cos(a),-sin(a),0,0),vec4(sin(a),cos(a),0,0),vec4(0,0,1,0),vec4(0,0,0,1));
 mw=mw*mat4(vec4(s,0,0,0),vec4(0,s,0,0),vec4(0,0,s,0),vec4(0,0,0,1));
 MODELVIEW_MATRIX=VIEW_MATRIX*mw;
}
void fragment(){
 vec2 p=UV*2.-1.;float r=length(p);float k=n(p*2.5+COLOR.rg*9.)*.65+n(p*7.)*.35;
 float a=smoothstep(.95,.35,r+k*.55);
 ALBEDO=COLOR.rgb;ALPHA=a*COLOR.a;
}
