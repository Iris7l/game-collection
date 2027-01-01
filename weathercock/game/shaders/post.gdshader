shader_type canvas_item;
uniform sampler2D scr : hint_screen_texture, filter_linear_mipmap, repeat_disable;
uniform vec2 sunuv=vec2(.5); uniform vec3 suncol=vec3(1.0,.7,.4); uniform float rays=0.0; uniform float speed=0.0; uniform float sat=1.12; uniform float bloom=.3; uniform float fade=0.0; uniform vec3 fadecol=vec3(.03,.06,.09); uniform float vig=.26; uniform float lines=1.0; uniform float hq=1.0;
float h(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
void fragment(){ vec2 uv=SCREEN_UV; vec2 q=uv-.5; vec3 c=texture(scr,uv).rgb; if(speed>.01){ vec3 a=vec3(0.0); float dd=dot(q,q); for(int i=1;i<5;i++) a+=texture(scr,uv-q*dd*speed*.06*float(i)).rgb; c=mix(c,a*.25,smoothstep(.02,.2,dd)*speed); }
 vec3 b=textureLod(scr,uv,3.0).rgb*.5+textureLod(scr,uv,4.5).rgb*.3+textureLod(scr,uv,6.0).rgb*.2; c+=max(b-.70,0.0)*bloom*1.5; c=mix(c,1.0-(1.0-c)*(1.0-b*.30),bloom*.35);
 if(rays>.01){ vec2 dv=(sunuv-uv)/22.0; vec2 p=uv+dv*h(uv*917.0); float r=0.0; float w=1.0; for(int i=0;i<20;i++){ vec3 s=textureLod(scr,p,2.0).rgb; r+=smoothstep(.72,1.0,dot(s,vec3(.33)))*w; w*=.94; p+=dv; } c+=suncol*r*.045*rays*smoothstep(1.1,.1,distance(uv,sunuv)); }
 float y=dot(c,vec3(.3,.59,.11)); c=max(mix(vec3(y),c,sat),0.0); float mx=max(c.r,max(c.g,c.b)); if(mx>.74){ float nm=.74+.26*(1.0-exp(-(mx-.74)/.26)); c=mix(c*nm/mx,vec3(nm),clamp((mx-.95)*.55,0.0,.8)); } c=c*c*(3.0-2.0*c)*.45+c*.55; c=mix(c*vec3(.94,1.0,1.06),c*vec3(1.05,1.0,.94),smoothstep(.15,.75,y)); c*=1.0-vig*smoothstep(.18,.62,dot(q,q)*1.5);
 c+=(h(uv*vec2(1280.0,720.0)+fract(TIME))-.5)*.012; COLOR=vec4(mix(c,fadecol,fade),1.0); }
