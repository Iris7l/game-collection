shader_type spatial;
render_mode unshaded, cull_disabled, depth_draw_never, shadows_disabled, fog_disabled;
uniform vec4 col : source_color = vec4(1.);
uniform vec4 ink : source_color = vec4(.06,.07,.09,1.);
uniform float prog = 0.; // 0..1
uniform float seed = 0.;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
void fragment(){
 float x=UV.x,y=UV.y;
 float head=smoothstep(0.,.35,prog)*1.25;
 float tail=smoothstep(.2,1.,prog)*1.3-.2;
 float a=smoothstep(tail,tail+.35,x)*(1.-smoothstep(head-.05,head,x));
 float br=n(vec2(x*5.+seed,y*26.))*.6+n(vec2(x*14.+seed,y*60.))*.4;       // dry brush streaks
 float body=smoothstep(.0,.25,y)*smoothstep(1.,.9,y);
 a*=body*smoothstep(.15+.6*(1.-x)+prog*.35,.75,br+y*.75);
 float edge=smoothstep(.55,.95,y);
 vec3 c=mix(ink.rgb,col.rgb*1.25,edge);
 ALBEDO=mix(c,vec3(1.),smoothstep(.86,.95,y)*.8);ALPHA=clamp(a,0.,1.);
}
