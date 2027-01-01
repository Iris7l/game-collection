vec4 field(vec2 p){ // rgb flower, a=row mask
 vec2 c=floor(p/vec2(33.0,47.0)); float h=hash1(c+3.0); vec3 k= h<.2?vec3(.78,.06,.07):h<.38?vec3(.95,.55,.05):h<.56?vec3(.86,.22,.38):h<.72?vec3(.9,.84,.72):h<.86?vec3(.36,.12,.45):vec3(.93,.29,.06);
 vec2 f=fract(p/vec2(33.0,47.0))*vec2(33.0,47.0); float e=min(min(f.x,33.0-f.x),min(f.y,47.0-f.y)); float r=(hash1(c)>.5)?p.x:p.y; return vec4(k,smoothstep(1.2,2.0,e)*smoothstep(.12,.3,abs(fract(r/2.4)-.5))); }
vec3 ground_col(vec2 p,float y,vec3 n,vec4 bi,vec4 de,out float grass){
 float n1=nz(p*.011),n2=nz(p*.047+.3),n3=nz(p*.19); float m=n1*.6+n2*.4;
 vec3 g=mix(vec3(.075,.165,.055),vec3(.26,.34,.085),smoothstep(.3,.7,m)); 
 g=mix(g,mix(vec3(.16,.27,.075),vec3(.36,.42,.13),m),bi.r);
 g=mix(g,mix(vec3(.30,.13,.035),vec3(.62,.30,.06),smoothstep(.3,.7,m)),bi.b*.92);
 vec4 f=field(p); float fm=bi.g*smoothstep(.5,.8,bi.g)*de.b; g=mix(g,vec3(.13,.24,.06),bi.g); g=mix(g,f.rgb*.62,fm*f.a*.72);
 grass=de.b; float hx=abs(n.x)/(abs(n.x)+abs(n.z)+.001); vec2 ra=vec2(p.x+p.y*.3,y),rb=vec2(p.y-p.x*.3,y); float rn=mix(nz(rb.yx*vec2(.011,.030)),nz(ra.yx*vec2(.011,.030)),step(.5,1.0-hx)); float r2=nz(vec2(y*.03+rn*.35,p.x*.0021)); vec3 rock=mix(vec3(.13,.15,.19),vec3(.30,.31,.34),smoothstep(.25,.75,rn)); rock*=.8+.4*smoothstep(.35,.65,r2)-.1*n3; rock=mix(rock,vec3(.15,.17,.22),de.a*.6);
 float sl=1.0-n.y; float rk=smoothstep(.20,.34,sl+(n2-.5)*.16)*(1.0-bi.g); vec3 c=mix(g,rock,rk); grass*=1.0-rk;
 vec3 sand=mix(vec3(.50,.42,.29),vec3(.62,.55,.40),n3); float sm_=smoothstep(2.6,1.1,y+(n2-.5)*1.6)*(1.0-rk); c=mix(c,sand,sm_); grass*=1.0-sm_;
 vec3 path=mix(vec3(.38,.29,.18),vec3(.52,.42,.27),n3); c=mix(c,path,de.g*.9*(1.0-rk*.5));
 float sn=smoothstep(118.0,170.0,y+(n1-.5)*90.0)*smoothstep(.52,.30,sl+(n3-.5)*.1); c=mix(c,vec3(.80,.86,.95),sn); grass*=1.0-sn;
 return pow(max(c,vec3(0.0)),vec3(.53)); }
