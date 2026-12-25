shader_type spatial;
render_mode unshaded, cull_disabled, depth_draw_never, shadows_disabled, blend_mix;
uniform vec4 col : source_color = vec4(1.);
uniform float fade = 1.;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
void fragment(){float y=abs(UV.x*2.-1.);float k=n(vec2(UV.x*6.,UV.y*9.-TIME*9.));
 float a=smoothstep(1.,.3,y+k*.45);ALBEDO=mix(col.rgb,vec3(1.),smoothstep(.55,.1,y+k*.2));ALPHA=a*fade*col.a;}
