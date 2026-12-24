shader_type canvas_item;
render_mode unshaded;
// 一个全屏四边形画完全部方块、背景墙、草和液体
uniform sampler2D win : filter_nearest, repeat_disable;   // R 方块 G 墙 B 液体 A 标记
uniform sampler2D atlas : filter_nearest;                 // 上半颜色，下半法线
uniform sampler2D light : filter_linear, repeat_disable;
uniform vec2 win_org; uniform vec2 win_size; uniform vec2 cam; uniform vec2 view;
uniform int pass_id = 0;  // 0 地形 1 液体
uniform float spelunk = 0.0;
varying vec2 wp;
void vertex(){ wp = cam + UV*view; }
float h21(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y); }
vec4 cell(vec2 c){ return texelFetch(win, ivec2(clamp(c-win_org,vec2(0),win_size-1.)),0)*255.; }
int ID(float v){ return int(v+.5); }
bool straight(int t){ return (t>=14&&t<=21)||t==23||t==40; }
bool full(int t){ return t>0&&t!=40; }
vec3 lit(vec2 p){ vec3 L=pow(texture(light,(p/16.-win_org)/win_size).rgb,vec3(.9))*1.06; return mix(L,vec3(dot(L,vec3(.4,.45,.15))),.32); }
vec4 mat(int id, vec2 p, out vec3 n){
	int k=id-1; vec2 o=vec2(float(k%8),float(k/8)); vec2 q=mod(p,128.); vec2 uv=(o*128.+floor(q)+.5)/vec2(1024.,1280.);
	n=texture(atlas,vec2(uv.x,uv.y+.5)).rgb*2.-1.; return texture(atlas,uv); }
// 到最近空格的距离；k=0 看方块，1 看墙
float edge(vec2 c, vec2 l, int k, out vec2 dir){
	float d=20.; dir=vec2(0);
	for(int y=-1;y<=1;y++) for(int x=-1;x<=1;x++){ if(x==0&&y==0) continue;
		vec4 s=cell(c+vec2(float(x),float(y))); bool e = k==0 ? !full(ID(s.r)) : (ID(s.g)==0 && !full(ID(s.r)));
		if(e){ vec2 v=vec2(x==0?0.:(x<0?l.x+.5:15.5-l.x), y==0?0.:(y<0?l.y+.5:15.5-l.y)); float q=length(v); if(q<d){d=q;dir=vec2(float(x),float(y));} } }
	return d; }
vec3 shade(vec3 c, vec3 n, vec2 p, float em){
	vec3 L=lit(p); float k=9.; vec3 w=vec3(.35,.45,.2);
	vec2 g=vec2(dot(lit(p+vec2(k,0))-lit(p-vec2(k,0)),w),dot(lit(p+vec2(0,k))-lit(p-vec2(0,k)),w));
	float s=1.+clamp(dot(n.xy,vec2(g.x,-g.y))*5.5,-.5,.7);
	vec3 r=c*L*1.42*s; return mix(r, c*(1.15+.15*sin(TIME*1.7+p.x*.05+p.y*.03)), em); }
void fragment(){
	vec2 p=floor(wp); vec2 c=floor(p/16.); vec2 l=p-c*16.; vec4 s=cell(c); int t=ID(s.r); int fl=ID(s.a);
	COLOR=vec4(0);
	if(pass_id==1){
		int q=ID(s.b); if(q>0&&!full(t)){ bool lava=q>=128; float a=float(q%128)/100.; int up=ID(cell(c-vec2(0,1)).b);
			float top=(1.-a)*16.; if(up>0) top=-1.; float wav=sin(p.x*.35+TIME*2.4)*.8+sin(p.x*.13-TIME*1.6)*.7; if(up==0) top+=wav*step(.2,a);
			if(l.y>=top){ bool sf=up==0&&l.y<top+1.6; 
				if(lava){ float f=vn(p*.12+vec2(TIME*.25,-TIME*.12))*.6+vn(p*.3-vec2(TIME*.3,0))*.4; vec3 k=f<.35?vec3(.55,.13,.12):f<.55?vec3(.82,.28,.14):f<.72?vec3(.96,.5,.2):vec3(1.,.8,.4); COLOR=vec4(sf?vec3(1.,.9,.6):k,.97);} 
				else { vec3 L=lit(p); float f=vn(vec2(p.x*.08+TIME*.3,p.y*.25)); vec3 k=mix(vec3(.12,.32,.58),vec3(.2,.5,.74),step(.55,f)*.6); COLOR=vec4((sf?vec3(.75,.93,1.):k)*(L*1.35+.02),sf?.8:.56);} } }
	} else {
	bool drawn=false; vec2 dir; vec3 n; float nz=vn(p*.21)*.65+h21(floor(p*.5))*.35;
	if(full(t)){
		bool st=straight(t); float d=edge(c,l,0,dir); float er=st?0.:nz*2.3; 
		// 圆角
		if(!st){ vec2 a=vec2(l.x<8.?-1.:1.,l.y<8.?-1.:1.); bool ex=!full(ID(cell(c+vec2(a.x,0)).r)), ey=!full(ID(cell(c+vec2(0,a.y)).r)); if(ex&&ey){ vec2 v=vec2(a.x<0.?l.x+.5:15.5-l.x,a.y<0.?l.y+.5:15.5-l.y); float R=5.5; if(v.x<R&&v.y<R) d=min(d,R-length(vec2(R)-v)); } }
		if(d>er){ int m=t;
			if(!st){ vec2 o=(vec2(vn(p*.17+7.),vn(p*.17+31.))-.5)*11.; int m2=ID(cell(floor((p+o)/16.)).r); if(full(m2)&&!straight(m2)) m=m2; }
			vec4 k=mat(m,p,n); float em=clamp((1.-k.a)*2.,0.,1.); vec3 col=k.rgb; if(m==11&&em>0.){ float hot=smoothstep(.42,.78,vn(p*.012+3.)*.7+vn(p*.045)*.3); em*=hot; col=mix(col*.42,col,hot); } float e=d-er; vec2 dd=dir;
			if(st){ if(e<1.) col*=.55; else if(e<2.&&dd.y<0.) col*=1.2; }
			else { if(e<1.3) {col*=.36; em*=.3;} else if(e<3.2) col*= dd.y<0.?1.28:(dd.y>0.?.72:.95); }
			n.xy+=dir*vec2(1.,-1.)*clamp(1.-e/7.,0.,1.)*.8;
			int g=fl%4; 
			if(g>0&&!full(ID(cell(c-vec2(0,1)).r))){ float dep=4.+nz*5.+2.*sin(p.x*.9); float ty=l.y-er; if(ty<dep){ float v=h21(p)*.5+ (1.-ty/dep)*.6; vec3 a=g==1?vec3(.17,.33,.22):g==2?vec3(.1,.36,.42):vec3(.62,.72,.86); vec3 b=g==1?vec3(.46,.68,.3):g==2?vec3(.3,.86,.78):vec3(.96,.97,1.); col=mix(a,b,floor(v*4.)/4.); if(dep-ty<1.3) col*=.6; em=g==2?.25*v:0.; } }
			int cr=(fl/4)%4; if(cr>0){ float v1=abs(vn(p*.28+c*3.)-.5),v2=abs(vn(p*.2+c*5.+9.)-.5); float w=.02+.028*float(cr); if(v1<w||v2<w*.8) col*=.25; }
			COLOR=vec4(shade(col,n,p,em),1.);
			if(spelunk>.5&&t>=24) COLOR.rgb+=col*(.16+.1*sin(TIME*3.+p.x*.1));
			drawn=true; } }
	else if(t==40&&l.y<6.){ vec4 k=mat(19,vec2(p.x,l.y+8.),n); vec3 col=k.rgb; if(l.y<1.||l.y>4.) col*=.6; bool L_=ID(cell(c-vec2(1,0)).r)==0,R_=ID(cell(c+vec2(1,0)).r)==0; if((L_&&l.x<1.)||(R_&&l.x>14.)) col*=.5; COLOR=vec4(shade(col,n,p,0.),1.); drawn=true; }
	if(!drawn){
		int b=ID(cell(c+vec2(0,1)).a)%4; int bt=ID(cell(c+vec2(0,1)).r);
		if(b>0&&bt>0&&!full(t)&&b!=3){ float wind=sin(TIME*1.8+p.x*.06)*(16.-l.y)*.14; float x=floor(p.x+wind); float hh=h21(vec2(x,c.y+3.)); float H=2.+hh*hh*8.+2.*vn(vec2(x*.2,1.)); if(16.-l.y<H){ float v=(16.-l.y)/H; vec3 a=b==1?vec3(.2,.38,.24):vec3(.12,.4,.46); vec3 bb=b==1?vec3(.55,.74,.34):vec3(.5,1.,.88); vec3 col=mix(a,bb,floor(v*3.)/3.*(.5+.5*hh)); COLOR=vec4(shade(col,vec3(0,0,1),p,b==2?.35*v:0.),1.); drawn=true; } } }
	if(!drawn){
		int w=ID(s.g); if(w>0||full(t)){ bool st=straight(w); float d=edge(c,l,1,dir); float er=st?0.:nz*3.4; if(w==0) w=t;
			if(d>er){ int m=w; if(!st){ vec2 o=(vec2(vn(p*.17+7.),vn(p*.17+31.))-.5)*11.; vec4 z=cell(floor((p+o)/16.)); int m2=ID(z.g); if(m2>0&&!straight(m2)) m=m2; }
				vec4 k=mat(m,p+vec2(37.,21.),n); vec3 col=mix(k.rgb,vec3(dot(k.rgb,vec3(.33))),.25)*vec3(.40,.40,.47); if(d-er<1.3) col*=.4;
				// 贴着实心方块的地方压暗，拉开前后层次
				float ao=20.; for(int y=-1;y<=1;y++) for(int x=-1;x<=1;x++){ if(full(ID(cell(c+vec2(float(x),float(y))).r))){ vec2 v=vec2(x==0?0.:(x<0?l.x+.5:15.5-l.x),y==0?0.:(y<0?l.y+.5:15.5-l.y)); ao=min(ao,length(v)); } }
				col*=mix(.45,1.,clamp(ao/10.,0.,1.)); COLOR=vec4(shade(col,n*vec3(.7,.7,1.),p,clamp((1.-k.a)*.5,0.,.2)),1.); } } }
	}
}
