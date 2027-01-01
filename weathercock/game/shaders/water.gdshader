shader_type spatial;
render_mode unshaded,shadows_disabled;
#include "atmos.gdshaderinc"
uniform float level=0.0; uniform float river=0.0; uniform vec4 bolt=vec4(0.0);
varying vec3 wp;
void vertex(){ wp=(MODEL_MATRIX*vec4(VERTEX,1.0)).xyz; }
void fragment(){ vec2 p=wp.xz; float l=clamp(live(p)*.8+g_base*.5,0.0,1.0)*(river>.5?0.6:1.0); vec3 cam=CAMERA_POSITION_WORLD; float dist=distance(cam,wp);
 vec2 n1=vec2(nz(p*.021+g_wt*vec2(.012,.009)),nz(p*.019-g_wt*vec2(.01,.013)+.5))-.5; vec2 n2=vec2(nz(p*.09+g_wt*vec2(-.03,.02)),nz(p*.083+g_wt*vec2(.028,.022)+.3))-.5;

 float cl=smoothstep(95.0,8.0,dist); vec2 n3=vec2(nz(p*.31+g_wt*vec2(.05,-.04)+TIME*vec2(.006,.004)),nz(p*.29+vec2(.41,.17)-TIME*vec2(.005,.007)))-.5; vec2 n4=vec2(nz(p*.83-TIME*vec2(.012,.009)),nz(p*.79+.6+TIME*vec2(.010,.013)))-.5; n1+=n3*cl*.55*(1.0-l*.75); n2+=n4*cl*.45*(1.0-l*.65);
 vec2 rp=p-g_pl.xz; float rd=length(rp); float near=smoothstep(9.0,1.0,g_pl.y-wp.y)*g_pl.w; float wake_=near*exp(-rd*.22)*sin(rd*2.4-TIME*11.0);
 vec3 n=normalize(vec3((n1*.30+n2*.22)*(.16+l*.46)/(1.0+dist*.0035)+rp/max(rd,.1)*wake_*.22,1.0).xzy);
 vec3 v=normalize(cam-wp); vec3 r=reflect(-v,n); r.y=abs(r.y)+.004; r=normalize(r); vec3 sky=sky_grad(r);
 // stars and island silhouettes in the mirror
 float st=g_star*(1.0-l*.8); if(st>.01){ vec2 q=r.xz/(r.y+.35)*42.0; vec2 c=floor(q); float h=fract(sin(dot(c,vec2(12.98,78.2)))*43758.5); sky+=step(.985,h)*smoothstep(.16,.0,length(fract(q)-.5))*st*.8; }
 float hit=0.0; vec3 q=wp; float stp=4.0; if(river<.5){ for(int i=0;i<18;i++){ q+=r*stp; stp*=1.27; if(q.y>345.0||abs(q.x)>799.0||abs(q.z)>799.0) break; float hh=hgt(q.xz); if(hh>q.y+.2&&hh>.3){ hit=1.0; break; } } }
 if(hit>.5){ vec4 bi=textureLod(g_biome,muv(q.xz),0.0); vec3 k=mix(vec3(.30,.40,.28),vec3(.66,.45,.25),bi.b); k=mix(k,vec3(.76,.80,.86),smoothstep(120.0,170.0,q.y)); k=waken(k,q.xz)*(g_amb*.95+g_sun*.15); vec4 f=fog_of(q,cam); sky=mix(k,f.rgb,f.a); }
 float dep=level-hgt(p); if(river>.5) dep=1.2; float fr=.04+.96*pow(1.0-max(dot(n,v),0.0),4.0); fr=mix(.12,1.0,fr);
 vec3 deep=g_mid*.52+g_zen*.30; vec3 shal=mix(g_mid,vec3(.38,.74,.70)*(g_amb*.9+g_sun*.2),.6); vec3 body=mix(shal,deep,smoothstep(.0,7.0,dep)); body=mix(waken(body,p),body,.3);
 vec3 c=mix(body,sky,fr); vec3 hv=normalize(v+normalize(g_sundir)); c+=g_sun*pow(max(dot(n,hv),0.0),mix(420.0,90.0,l))*(.5+l)*g_glow;
 float fo=nz(p*.11+g_wt*.02)*.6+nz(p*.33-g_wt*.03)*.4; float sh=smoothstep(1.5,.0,dep)*step(-.6,dep); float lap=.5+.5*sin(dep*5.0+g_wt*1.4*(.15+l)+fo*3.0); if(river<.5||true) c=mix(c,(g_amb*.9+g_sun*.45+.05)*vec3(.95,1.0,1.0),clamp(sh*(smoothstep(.45,.62,fo+sh*.35)*.7+lap*sh*.35),0.0,.85));
 float cap=smoothstep(.70,.80,nz(p*.05+g_wt*vec2(.02,.012))*.6+nz(p*.17-g_wt*.03)*.4)*l*smoothstep(4.0,9.0,dep); c=mix(c,g_amb+g_sun*.5,cap*.35); c+=near*exp(-rd*.5)*g_hor*.35;

 float wa=nz(p*.045+TIME*vec2(.0035,.002)),wb=nz(p*.115-TIME*vec2(.005,.004)+wa*.25); float ridge=1.0-smoothstep(.0,.030+dist*.0006,abs(wa*.45+wb*.55-.5)); float ridge2=1.0-smoothstep(.0,.018+dist*.0006,abs(wb*.7+nz(p*.27+TIME*.006)*.3-.52));
 vec3 lt=mix(g_hor,vec3(1.0),.25)*(.55+.45*g_glow); c+=lt*(ridge*.20+ridge2*.09*(1.0-l*.7))*smoothstep(mix(170.0,120.0,l),12.0,dist)*(.45+.10*l); // light nets drawn on the surface
 float sw=smoothstep(1.4,.5,g_pl.y-wp.y)*step(.01,g_pl.w)*step(g_pl.w,.36); float rr=rd+(nz(p*.6+TIME*.02)-.5)*.35; float ring=0.0; for(int i=0;i<3;i++){ float q0=fract(TIME*.42+float(i)*.333); ring+=smoothstep(.10,.0,abs(rr-(.7+q0*4.2)))*.8*(1.0-q0)*(1.0-q0); } ring+=smoothstep(.16,.0,abs(rr-.62))*.9; c=mix(c,mix(g_hor,vec3(1.0),.55),clamp(ring*sw,0.0,1.0)*.8);
 vec4 f=fog_of(wp,cam); ALBEDO=mix(c,f.rgb,f.a); }
