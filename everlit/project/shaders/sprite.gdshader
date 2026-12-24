shader_type canvas_item;
render_mode unshaded;
// 所有角色、摆件共用：贴图上半是颜色，下半是法线
uniform sampler2D light : filter_linear, repeat_disable;
uniform vec2 win_org; uniform vec2 win_size; uniform float amb=0.0; uniform bool use_n=true;
varying vec2 wp; varying float sx; varying vec4 vc;
void vertex(){ wp=(MODEL_MATRIX*vec4(VERTEX,0.,1.)).xy; sx=MODEL_MATRIX[0].x<0.?-1.:1.; vc=COLOR; }
vec3 lit(vec2 p){ vec3 L=pow(texture(light,(p/16.-win_org)/win_size).rgb,vec3(.9))*1.06; return mix(L,vec3(dot(L,vec3(.4,.45,.15))),.32); }
void fragment(){
	vec4 c=texture(TEXTURE,UV); if(c.a<.02) discard;
	vec3 n=use_n?texture(TEXTURE,UV+vec2(0,.5)).rgb*2.-1.:vec3(0,0,1); n.x*=sx; float k=9.; vec3 w=vec3(.35,.45,.2);
	vec3 L=lit(wp); vec2 g=vec2(dot(lit(wp+vec2(k,0))-lit(wp-vec2(k,0)),w),dot(lit(wp+vec2(0,k))-lit(wp-vec2(0,k)),w));
	float s=1.+clamp(dot(n.xy,vec2(g.x,-g.y))*6.5+n.y*.1,-.45,.8);
	float lum=max(c.r,max(c.g,c.b)); 
	COLOR=vec4(mix(c.rgb*(L*1.45*s+amb), c.rgb, clamp(vc.b*0.,0.,1.))*vc.rgb, c.a*vc.a);
}
