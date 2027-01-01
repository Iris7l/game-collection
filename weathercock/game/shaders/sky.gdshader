shader_type spatial;
render_mode unshaded,cull_front,shadows_disabled,depth_draw_never;
#include "atmos.gdshaderinc"
varying vec3 d0;
uniform float cloud=.55; uniform float aurora=0.0; uniform vec3 moon=vec3(0.0,1.0,0.0); uniform float moon_a=0.0;
void vertex(){ d0=VERTEX; }
void fragment(){ vec3 d=normalize(d0); vec3 c=sky_grad(vec3(d.x,max(d.y,0.0),d.z)); vec3 sd=normalize(g_sundir); float s=dot(d,sd);
 if(d.y>-.05){ vec2 q=d.xz/(d.y+.35)*42.0; vec2 k=floor(q); float h=fract(sin(dot(k,vec2(12.98,78.2)))*43758.5); float tw=.7+.3*sin(TIME*1.5+h*90.0); c+=step(.982,h)*smoothstep(.16*fract(h*91.0)+.03,.0,length(fract(q)-.5))*g_star*tw*smoothstep(.02,.35,d.y); 
 vec2 u=d.xz/(d.y+.16); float t=g_ct; float a=nz(u*.055+t*vec2(.0035,.0012)),b=nz(u*.16+t*vec2(.006,.002)+a*.12),e=nz(u*.52-t*vec2(.004,.0)); float m=a*.58+b*.30+e*.12; float cv=smoothstep(cloud,cloud+.17,m)*smoothstep(.015,.16,d.y);
 float lit=smoothstep(-.02,.12,m-(nz((u+sd.xz*.35)*.055+t*vec2(.0035,.0012))*.58+nz((u+sd.xz*.35)*.16+t*vec2(.006,.002)+a*.12)*.30+e*.12)+.03); vec3 cc=mix(g_mid*.62+g_zen*.42,g_hor*.85+g_sun*.25*(.35+.65*pow(max(s,0.0),2.0)),lit); c=mix(c,cc,cv*.82);
 if(aurora>.01){ float w=nz(vec2(u.x*.05+TIME*.004,.3))*2.0+u.x*.12; float ba=exp(-pow((u.y*.35+w-1.2)*1.4,2.0))*nz(vec2(u.x*.9,TIME*.02))*smoothstep(.1,.4,d.y); c+=ba*vec3(.15,.75,.5)*aurora; } }

 if(moon_a>.01){ vec3 mu=normalize(cross(vec3(0.0,1.0,0.0),moon)),mv=cross(moon,mu); vec2 m2=vec2(dot(d,mu),dot(d,mv))/.052; float mr=length(m2); if(dot(d,moon)>0.0){ float lit2=smoothstep(1.0,.965,mr); float sh2=smoothstep(.98,1.04,length(m2-vec2(-.42,.20))/1.02); float cr=nz(m2*.11+.3)*.6+nz(m2*.31)*.4; vec3 mc=vec3(1.0,.97,.86)*mix(1.0,.84,smoothstep(.46,.6,cr)); c=mix(c,mix(c*1.12+.03,mc,sh2),lit2*moon_a); c+=vec3(.70,.85,.95)*(exp(-max(mr-1.0,0.0)*.85)*.20+exp(-max(mr-1.0,0.0)*.16)*.10)*moon_a*(1.0-lit2); } }
 float disc=smoothstep(.99915,.99945,s)*step(.005,sd.y+.06); c=mix(c,vec3(1.0,.93,.78),disc*g_glow*.95); c+=g_sun*pow(max(s,0.0),260.0)*.3*g_glow; ALBEDO=c; DEPTH=0.00001; }
