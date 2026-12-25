shader_type spatial;
render_mode diffuse_lambert_wrap, specular_disabled, cull_disabled, depth_draw_opaque;
#include "scroll.gdshaderinc"
uniform sampler2D leaf_tex : source_color, filter_linear_mipmap;
uniform float evergreen=0.0;
uniform float crop=0.0;
varying vec3 wp; varying vec3 org; varying vec4 cd;
void vertex(){
	org=MODEL_MATRIX[3].xyz; wp=(MODEL_MATRIX*vec4(VERTEX,1.0)).xyz; cd=INSTANCE_CUSTOM;
	float w=sin(TIME*1.3+org.x*0.35+org.z*0.28)*0.6+sin(TIME*2.9+wp.x*2.0+wp.z)*0.25; float k=max(0.0,VERTEX.y)*max(0.0,VERTEX.y);
	VERTEX.x+=w*0.035*min(k,0.9)*(1.0+wet*1.6); VERTEX.z+=w*0.02*min(k,0.9);
}
void fragment(){
	int id=int(UV2.x*16.0); vec3 c=pow(clamp(COLOR.rgb,0.0,1.0),vec3(2.2)); vec3 n=texture(noise_tex,org.xz*0.08).rgb; float h=fract(sin(dot(org.xz,vec2(12.9,78.2)))*43758.5); float ink=0.0;
	if(id==11){ vec4 t=texture(leaf_tex,UV); t.rgb=INC(t.rgb); if(t.a<0.42) discard; c=mix(vec3(dot(c,vec3(0.3,0.59,0.11))),c,0.72)*vec3(1.0,0.90,0.82); c*=0.34+1.05*t.r; ink=1.0-t.r;
		if(crop>0.5){ c=cd.rgb*(0.5+0.95*t.r); }
		else{ float w=1.0-evergreen; float bl=step(c.g*1.22,c.r); c=mix(c,mix(vec3(0.10,0.20,0.05)*(0.4+1.1*t.r),c,clamp(spring*1.6,0.0,1.0)),bl); c*=mix(1.0,1.15,bl*spring); c*=0.82+0.36*h; vec3 red=mix(vec3(0.62,0.17,0.035),vec3(0.66,0.40,0.06),step(0.45,h)); c=mix(c,red*(0.5+0.9*t.r),autumn*w*smoothstep(0.15,0.55,n.r+h*0.4)*0.92); c=mix(c,c*vec3(1.35,1.45,0.75),spring*w*0.5); if(snow>0.05&&w>0.5&&UV2.y>1.0-snow*0.62) discard; }
		float up=smoothstep(-0.1,0.7,(INV_VIEW_MATRIX*vec4(NORMAL,0.0)).y); c=mix(c,vec3(0.80,0.83,0.86),snow*up*0.72*(1.0-crop*0.5));
	} else { c*=0.75+0.4*texture(noise_tex,UV*3.0).b; }
	c*=mix(1.0,0.75,wet*0.6); ALBEDO=OUTC(to_scroll(c,wp,ink*0.35));
	ROUGHNESS=1.0; if(!FRONT_FACING) NORMAL=-NORMAL; if(id==11) BACKLIGHT=OUTC(c*0.35);
}
