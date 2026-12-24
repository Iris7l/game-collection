shader_type canvas_item;
render_mode unshaded;
uniform sampler2D win : filter_nearest, repeat_disable;
uniform sampler2D emit : filter_nearest, repeat_disable;
uniform sampler2D prev : filter_nearest, repeat_disable;
uniform vec2 win_size; uniform float win_y; uniform bool first=false;
uniform vec3 sky=vec3(1.); uniform sampler2D surf : filter_nearest; uniform vec2 win_org; uniform float air=.925; uniform float solid=.66;
float dec(ivec2 q){ vec4 s=texelFetch(win,clamp(q,ivec2(0),ivec2(win_size)-1),0)*255.; int t=int(s.r+.5); if(t>0&&t!=40&&t!=23) return solid; if(s.b>.5&&s.b<127.) return air*.93; return air; }
vec3 at(ivec2 q){ return texelFetch(prev,clamp(q,ivec2(0),ivec2(win_size)-1),0).rgb; }
void fragment(){
	ivec2 q=ivec2(UV*win_size); 
	if(first){ vec4 s=texelFetch(win,q,0)*255.; vec3 e=texelFetch(emit,q,0).rgb; int t=int(s.r+.5);
		if((t==0||t==40||t==23)&&s.g<.5&&win_org.y+float(q.y)<texelFetch(surf,ivec2(int(win_org.x)+q.x,0),0).r) e=max(e,sky);
		if(s.b>127.) e=max(e,vec3(1.,.45,.14)*.95);
		if(t==7) e=max(e,vec3(.05,.13,.26)); if(t==12) e=max(e,vec3(.15,.07,.25)); if(t==9) e=max(e,vec3(.03,.13,.11));
		if(t==11) e=max(e,vec3(.34,.12,.05)); if(t==31) e=max(e,vec3(.6,.28,.1)); if(t==29) e=max(e,vec3(.12,.5,.34)); if(t==30) e=max(e,vec3(.34,.14,.42)); if(t==32) e=max(e,vec3(.6,.5,.25));
		int g=int(s.a+.5)%4; if(g==2) e=max(e,vec3(.05,.24,.26));
		COLOR=vec4(e,1.); }
	else { vec3 c=at(q); float d=dec(q); vec3 m=vec3(0);
		ivec2 X=ivec2(1,0),Y=ivec2(0,1);
		m=max(m,max(max(at(q+X),at(q-X)),max(at(q+Y),at(q-Y))));
		vec3 g=max(max(at(q+X+Y),at(q-X-Y)),max(at(q+X-Y),at(q-X+Y)));
		vec3 r=max(m*d,g*pow(d,1.414));
		// 第二步：隔一格传播，减少所需遍数
		r=max(r,max(max(at(q+2*X)*dec(q+X),at(q-2*X)*dec(q-X)),max(at(q+2*Y)*dec(q+Y),at(q-2*Y)*dec(q-Y)))*d);
		float d5=pow(d,2.236);
		for(int sx=-1;sx<=1;sx+=2) for(int sy=-1;sy<=1;sy+=2){ ivec2 S=ivec2(sx,sy); float k=dec(q+S)/air; k*=k;
			r=max(r,max(at(q+S*2)*d*d*pow(k,.7)*pow(d,.828),max(at(q+S*ivec2(2,1)),at(q+S*ivec2(1,2)))*d5*k)); }
		COLOR=vec4(max(c,r-.0085),1.); }
}
