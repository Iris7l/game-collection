shader_type canvas_item;
render_mode unshaded;
uniform sampler2D light : filter_linear, repeat_disable;
uniform float under=0.0; uniform vec3 tint=vec3(1.); uniform float scroll=0.; uniform vec2 rep=vec2(1.);
uniform vec3 fog=vec3(0.);uniform float fogk=0.; uniform vec2 cam_uv; uniform vec2 uv_k; uniform float fade=1.;
void fragment(){ vec2 uv=vec2(fract(UV.x*rep.x+scroll),UV.y*rep.y); vec4 c= uv.y>1.? texture(TEXTURE,vec2(uv.x,.995)) : textureLod(TEXTURE,uv,0.); 
	vec3 L=under>.5? textureLod(light,cam_uv+SCREEN_UV*uv_k,0.).rgb*1.15+.0 : vec3(1.);
	vec3 k=mix(c.rgb*tint,fog,fogk*clamp(uv.y*1.2-.3,0.,1.)); COLOR=vec4(k*L,c.a*fade); }
