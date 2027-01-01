shader_type spatial;
render_mode ambient_light_disabled,specular_disabled;
#include "atmos.gdshaderinc"
#include "ground.gdshaderinc"
uniform sampler2D chalk : filter_linear, repeat_disable; uniform vec4 chalk_rect=vec4(-395.0,112.0,96.0,64.0);
varying vec3 wp;
void vertex(){ wp=(MODEL_MATRIX*vec4(VERTEX,1.0)).xyz; float sk=VERTEX.y; wp.y=hgt(wp.xz)+sk; VERTEX=(inverse(MODEL_MATRIX)*vec4(wp,1.0)).xyz; }
void fragment(){ vec2 uv=muv(wp.xz); vec4 nn=texture(g_nrm,uv); vec3 n=normalize(vec3(nn.r*2.0-1.0,nn.g,nn.b*2.0-1.0)); vec4 bi=texture(g_biome,uv),de=texture(g_detail,uv); float gr;
 vec3 c=ground_col(wp.xz,wp.y,n,bi,de,gr);
 vec2 cu=(wp.xz-chalk_rect.xy)/chalk_rect.zw*.5+.5; if(cu.x>0.0&&cu.x<1.0&&cu.y>0.0&&cu.y<1.0){ vec2 ck=texture(chalk,cu).rg; float e=nz(wp.xz*.12)*.35; c=mix(c,vec3(.55,.57,.47),smoothstep(.35,.6,ck.r-e*.5)*.45); c=mix(c,vec3(.97,.97,.93),smoothstep(.3,.55,min(ck.r,ck.g)-e*.4)); }
 c*=mix(.62,1.12,nn.a); c=waken(c,wp.xz); float wet=smoothstep(.9,.1,wp.y); c*=1.0-wet*.35;
 c*=mix(1.0,.72,gr*smoothstep(75.0,20.0,distance(wp.xz,g_pl.xz)));
 vec3 bump=vec3(nz(wp.xz*.09)-.5,0.0,nz(wp.xz*.09+.5)-.5)*.35; n=normalize(n+bump);
 NORMAL=normalize((VIEW_MATRIX*vec4(n,0.0)).xyz); ALBEDO=c; ROUGHNESS=1.0; EMISSION=c*ambient_at(n)*de.r; FOG=fog_of(wp,CAMERA_POSITION_WORLD); }
#include "light.gdshaderinc"
