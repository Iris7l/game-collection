// 兼容渲染（网页版）要求着色器出口为 sRGB，source_color 取样也不解码；以下宏抹平差异
#if CURRENT_RENDERER == RENDERER_COMPATIBILITY
#define OUTC(c) pow(max(c,vec3(0.0)),vec3(0.4545))
#define INC(c) pow(max(c,vec3(0.0)),vec3(2.2))
#else
#define OUTC(c) (c)
#define INC(c) (c)
#endif
global uniform sampler2D paint_tex : filter_linear, repeat_disable;
global uniform sampler2D silk_tex : filter_linear_mipmap, repeat_enable;
global uniform sampler2D noise_tex : filter_linear_mipmap, repeat_enable;
global uniform float map_n;
global uniform float snow;
global uniform float night;
global uniform float wet;
global uniform float autumn;
global uniform float spring;
global uniform float far_paint;
const vec3 SILK = vec3(0.60,0.455,0.245); // 线性空间绢色
float paint_at(vec2 xz){
	vec2 uv = xz/map_n;
	vec3 n = texture(noise_tex, xz*0.021).rgb;
	float p = texture(paint_tex, clamp(uv,vec2(0.002),vec2(0.998))).r;
	vec2 q = max(vec2(0.0), abs(uv-0.5)-0.47);
	float o = clamp(length(q)*14.0,0.0,1.0);
	p = mix(p, max(p*(1.0-o),far_paint*(0.55+0.45*n.r)), o);
	return smoothstep(0.30,0.62, p + (n.r-0.5)*0.42 + (n.g-0.5)*0.16);
}
vec3 silk_at(vec2 uv){ float s = texture(silk_tex, uv).r; return SILK*(0.62+0.76*s); }
// 未着色处退为绢本墨线稿
vec3 to_scroll(vec3 col, vec3 wpos, float ink){
	float p = paint_at(wpos.xz);
	vec3 s = silk_at(wpos.xz*0.11);
	float l = dot(col,vec3(0.3,0.59,0.11));
	vec3 sketch = mix(s*vec3(0.20,0.21,0.24), s, clamp(smoothstep(0.0,0.26,l)*0.85+0.15,0.0,1.0)) * mix(1.0,0.34,clamp(ink*1.3,0.0,1.0));
	vec3 c = mix(sketch, col*mix(vec3(1.0), s/SILK, 0.35), p);
	float edge = smoothstep(0.0,0.5,p)*(1.0-smoothstep(0.5,1.0,p));
	return mix(c, c*vec3(0.62,0.66,0.66), edge*0.35);
}
