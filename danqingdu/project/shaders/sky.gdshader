shader_type sky;
global uniform vec4 g_paper : source_color;
global uniform vec4 g_ink : source_color;
global uniform vec4 g_tint : source_color;
global uniform float g_color;
uniform float seed = 1.0;
uniform float mount = 1.0;
uniform float storm = 0.0; uniform vec3 sun_dir = vec3(-.45,.32,-.8); uniform vec4 sun_col : source_color = vec4(.80,.22,.14,1.); uniform float sun_size = 0.055;
float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*vn(p);p=p*2.03+17.;a*=.5;}return s;}
vec4 ridge(float az,float el,float sd,float fr,float pk,float base,float far){
 float x=az*fr+sd*13.7;
 float r=vn(vec2(x,sd)),r2=vn(vec2(x*2.7+3.,sd+5.));
 float R=(pow(r,1.8)*.75+pow(r2,2.2)*.22+(fbm(vec2(x*7.,sd))-.4)*.10)*pk;
 float d=R-(el-base);
 float a=smoothstep(0.,.0035+.004*vn(vec2(x*50.,el*30.)),d);
 float st=fbm(vec2(x*16.+el*18.,el*26.+sd));
 float wash=exp(-d*mix(9.,14.,far))*(.35+1.0*st)+exp(-d*170.)*.4;
 wash*=smoothstep(-.16,.03,el-base+.02);
 vec3 ink=mix(mix(g_ink.rgb*1.4,g_tint.rgb*.62,g_color*.7),g_paper.rgb,far*.62);
 return vec4(mix(g_paper.rgb*.985,ink,clamp(wash,0.,1.)),a);
}
void sky(){
 if(AT_CUBEMAP_PASS){COLOR=g_paper.rgb;}else{
 vec3 d=EYEDIR;vec2 p=d.xz/max(d.y+.25,.05);
 float c=fbm(p*1.3+TIME*.006);
 vec3 col=mix(g_paper.rgb,g_paper.rgb*mix(vec3(.9,.93,.96),g_tint.rgb*1.8,.25*g_color),smoothstep(0.,.7,d.y));
 col=mix(col,g_ink.rgb*2.2,smoothstep(.5,.85,c)*.3*smoothstep(-.05,.35,d.y));
 float s=distance(d,normalize(sun_dir));
 float ed=sun_size*(1.+.05*fbm(d.xy*40.));
 col=mix(col,sun_col.rgb,(1.-smoothstep(ed*.97,ed,s))*.85*(1.-smoothstep(.45,.75,c)*.7));
 col=mix(col,sun_col.rgb,.18*exp(-s*5.));
 col=mix(col,g_ink.rgb*(1.+1.8*c),storm*smoothstep(-.1,.3,d.y));
 if(mount>0.){
  float az=atan(d.x,-d.z)/6.28318+.5,el=d.y/max(length(d.xz),.001);
  vec4 m=ridge(az,el,seed,30.,.30,.0,.95);col=mix(col,m.rgb,m.a*mount);
  m=ridge(az,el,seed+3.1,26.,.24,-.03,.62);col=mix(col,m.rgb,m.a*mount);
  m=ridge(az,el,seed+7.7,34.,.17,-.07,.28);col=mix(col,m.rgb,m.a*mount);
  m=ridge(az,el,seed+5.2,40.,.13,-.13,.0);col=mix(col,m.rgb,m.a*mount);
  col=mix(col,g_paper.rgb*.98,smoothstep(-.06,-.24,el)*.95);
 }
 COLOR=col;}
}
