shader_type spatial;
render_mode unshaded, cull_disabled, depth_draw_never, shadows_disabled, blend_mix;
uniform vec4 col : source_color = vec4(.8,.15,.08,1.);
uniform float prog = 0.;
uniform int shape = 0;     // 0 circle 1 sector 2 rect 3 ring wave 4 field 5 ink pool
uniform float cosw = 0.;
uniform float fade = 1.;
uniform float inner = 0.;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
void fragment(){
 vec2 p=UV*2.-1.;float r=length(p);float a=0.;vec3 c=col.rgb;
 float ns=n(p*9.)*.5+n(p*23.)*.5;
 if(shape==2){float e=max(abs(p.x),abs(p.y));float ed=smoothstep(.82,.97,abs(p.x)+ns*.06);a=.16+ed*.6+step(UV.y,prog)*.26;a*=step(e,1.);}
 else if(shape==3){a=smoothstep(.13,.0,abs(r-.86)+ns*.05)*.95+smoothstep(.5,.86,r)*step(r,.86)*.28;}
 else if(shape==4){float s=sin(atan(p.y,p.x)*6.+TIME*.8+r*7.);a=smoothstep(1.,.93,r+ns*.05)*(.16+.12*s*ns)+smoothstep(.05,.0,abs(r-.93)+ns*.03)*.7;}
 else if(shape==5){float rr=r+ns*.3-.12;a=smoothstep(1.,.86,rr)*.9;c=mix(col.rgb,col.rgb*2.2,smoothstep(.7,.98,rr));}
 else{
  float m=step(r,1.);if(shape==1){float d=dot(normalize(p+1e-5),vec2(0.,-1.));m*=step(cosw,d);}
  if(r<inner)m=0.;
  a=(.14+smoothstep(.10,.0,abs(r-.95)+ns*.03)*.75+step(r,prog)*.24)*m;
 }
 ALBEDO=c;ALPHA=clamp(a*fade*(.75+.5*ns),0.,1.);
}
