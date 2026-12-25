shader_type spatial;
render_mode diffuse_lambert_wrap, specular_disabled;
#include "scroll.gdshaderinc"
varying vec4 cd; varying vec3 wp;
void vertex(){
	cd=INSTANCE_CUSTOM; float ph=cd.a*20.0; float walk=step(0.0001,cd.a); // a: 相位，0 为静止
	float s=sin(ph)*walk; int part=int(UV.x*4.0+0.1); float ang=0.0; float py=0.10;
	if(part==1) ang=s*0.65; else if(part==2) ang=-s*0.65; else if(part==3){ang=-s*0.55;py=0.205;} else if(part==4){ang=s*0.55;py=0.205;}
	if(part>0){ float y=VERTEX.y-py; float z=VERTEX.z; VERTEX.y=py+y*cos(ang)+z*sin(ang); VERTEX.z=z*cos(ang)-y*sin(ang); }
	VERTEX.y+=abs(cos(ph))*0.008*walk; VERTEX.x+=sin(ph)*0.004*walk;
	wp=(MODEL_MATRIX*vec4(VERTEX,1.0)).xyz;
}
void fragment(){
	int id=int(UV2.x*16.0); vec3 c=pow(clamp(COLOR.rgb,0.0,1.0),vec3(2.2)); if(id==9&&COLOR.r>0.9) c=cd.rgb; c*=mix(0.45,1.0,COLOR.a);
	ALBEDO=OUTC(to_scroll(c,wp,0.0)); ROUGHNESS=1.0;
}
