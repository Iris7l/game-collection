shader_type canvas_item;
render_mode unshaded;
uniform vec3 top=vec3(.2,.3,.6); uniform vec3 mid=vec3(.6,.6,.8); uniform vec3 bot=vec3(1.,.7,.5); uniform float stars=0.; uniform float t=0.; uniform vec2 view=vec2(960,540); uniform vec3 aur=vec3(0.); uniform float hor=.62;
float h(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
void fragment(){ vec2 p=floor(UV*view/2.); float y=UV.y/hor; float d=(mod(p.x+p.y*2.,4.)/4.-.4)*.05; y=floor((y+d)*26.)/26.;
	vec3 c= y<.55? mix(top,mid,clamp(y/.55,0.,1.)) : mix(mid,bot,clamp((y-.55)/.45,0.,1.));
	float s=h(p); if(s>.9975) c+=stars*(.4+.6*sin(t*2.+s*9000.))*clamp(1.2-y,0.,1.)*vec3(.9,.95,1.)*(s>.9992?1.:.55);
	// 云
	float cl=vn(vec2(p.x*.012+t*.012,p.y*.05))*.6+vn(vec2(p.x*.03+t*.02,p.y*.11))*.4; float m=smoothstep(.56,.62,cl)*.35+smoothstep(.66,.7,cl)*.25; c=mix(c,mix(mid,vec3(1.),.35)*(.5+.5*length(bot)),m*clamp(1.1-abs(y-.45)*1.6,0.,1.));
	float a=vn(vec2(p.x*.02+t*.05,t*.05)); float b=clamp(1.-abs(y-.25-a*.25)*7.,0.,1.)*(.5+.5*vn(vec2(p.x*.2,t*.4))); c+=aur*b;
	COLOR=vec4(c,1.); }
