shader_type spatial;
render_mode ambient_light_disabled,specular_disabled,cull_disabled,shadows_disabled;
#include "atmos.gdshaderinc"
#include "ground.gdshaderinc"
uniform float T=90.0; uniform float tulip=0.0;
varying vec3 wp; varying vec3 col; varying vec3 gn; varying float tip;
void vertex(){ vec2 o=INSTANCE_CUSTOM.xy*T; vec2 cam=g_pl.xz; vec2 p=o+floor((cam-o)/T+.5)*T; vec2 uv=muv(p); vec4 bi=textureLod(g_biome,uv,0.0),de=textureLod(g_detail,uv,0.0),nn=textureLod(g_nrm,uv,0.0); gn=normalize(vec3(nn.r*2.0-1.0,nn.g,nn.b*2.0-1.0));
 float y=hgt(p); float gr; col=ground_col(p,y,gn,bi,de,gr); float d=distance(p,cam); float fade=smoothstep(T*.5,T*.30,d); float s=gr*fade*mix(.55,1.25,INSTANCE_CUSTOM.z); vec4 f=field(p);
 if(tulip>.5){ s=bi.g*smoothstep(.5,.8,bi.g)*de.b*f.a*fade*mix(.9,1.25,INSTANCE_CUSTOM.z); s*=mix(.7,1.0,live(p)); } else { s*=mix(1.0,.35,bi.g*f.a); s*=mix(.75,1.3,nz(p*.03)); }
 if(s<.12) s=0.0; float a=INSTANCE_CUSTOM.w*6.283; float h=tulip>.5?VERTEX.y/.75:VERTEX.y; vec3 v=VERTEX; v.xz=mat2(vec2(cos(a),sin(a)),vec2(-sin(a),cos(a)))*v.xz; v*=s*(tulip>.5?vec3(1.0):vec3(1.25,.72,1.25));
 float lv=live(p); float gs=gust(p); vec2 w=windv(p,g_wt*1.6)*.22+vec2(.5,.22)*smoothstep(.45,.75,gs); vec2 dp=p-g_pl.xz; float push=smoothstep(4.5,.4,length(vec3(dp,(y-g_pl.y)*.8)))*g_pl.w; v.xz+=(w*(.05+lv)*.75+normalize(dp+.001)*push*.8)*h*h*s; v.y-=push*.35*h*s;
 wp=vec3(p.x,y,p.y)+v; tip=h; vec3 gc=col; if(tulip>.5){ col=h>.6?pow(f.rgb,vec3(.5))*mix(.85,1.08,INSTANCE_CUSTOM.z):vec3(.34,.50,.27); } else { col=mix(gc*.86,gc*1.13+vec3(.02,.03,.0),h)*mix(.93,1.07,INSTANCE_CUSTOM.z); col+=smoothstep(.55,.8,gs)*h*lv*vec3(.10,.11,.05); }
 col=waken(col,p); VERTEX=(inverse(MODEL_MATRIX)*vec4(wp,1.0)).xyz; }
void fragment(){ NORMAL=normalize((VIEW_MATRIX*vec4(gn,0.0)).xyz); ALBEDO=col; ROUGHNESS=1.0; vec3 v=normalize(CAMERA_POSITION_WORLD-wp); float bk=pow(max(dot(-v,normalize(g_sundir)),0.0),4.0); EMISSION=col*ambient_at(gn)*mix(.7,1.05,tip)+col*g_sun*bk*tip*.2*g_glow; FOG=fog_of(wp,CAMERA_POSITION_WORLD); }
#include "light.gdshaderinc"
