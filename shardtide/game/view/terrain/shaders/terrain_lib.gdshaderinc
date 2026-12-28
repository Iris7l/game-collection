// 地形、水面、礁石、草木共用：高度场、潮水历史、岸线距离。所有 uniform 由 TerrainView 统一喂入。
uniform sampler2D height_tex : repeat_disable, filter_linear;   // r 高度 g 平滑高度 b 法线x a 法线z
uniform sampler2D basin_tex : repeat_disable, filter_linear;    // r 积水溢出高度 g 凹凸(正=崖顶 负=崖脚) b 坡道/古道 a 礁岩
uniform sampler2D shore_tex : repeat_disable, filter_linear;    // r 上次 g 本次：到水边的距离，水侧为正（米）
uniform sampler2D tide_lut : repeat_disable, filter_linear;     // 按高度查：r 露出秒数 g 最近一次被淹的深浅 b 曾到达(潮间带) a 漂积线
uniform sampler2D noise_tex : repeat_enable, filter_linear_mipmap;
uniform vec4 field_rect;      // 高度场原点 xz 与尺寸 xz（含外海边缘）
uniform vec4 field_uv;        // xy 缩放 zw 偏移（格点中心对齐）
uniform vec4 shore_uv;
uniform vec4 map_rect;        // 可玩区域原点与尺寸
uniform vec2 lut_range = vec2(-4.0, 8.0);
uniform float tide_level = 0.0;
uniform float tide_rate = 0.0;       // 米/秒，涨为正
uniform float tide_time = 0.0;
uniform float shore_mix = 1.0;
uniform float swash_amp = 0.055;

vec4 t_height(vec2 p) { return textureLod(height_tex, (p - field_rect.xy) * field_uv.xy + field_uv.zw, 0.0); }
vec4 t_basin(vec2 p) { return textureLod(basin_tex, (p - field_rect.xy) * field_uv.xy + field_uv.zw, 0.0); }
float t_shore(vec2 p) { vec2 d = textureLod(shore_tex, (p - field_rect.xy) * shore_uv.xy + shore_uv.zw, 0.0).rg; return mix(d.r, d.g, shore_mix); }
vec4 t_history(float h) { return textureLod(tide_lut, vec2(clamp((h - lut_range.x) / (lut_range.y - lut_range.x), 0.0, 1.0), 0.5), 0.0); }

// 冲流：浪舌快上慢退，沿岸错落。返回 0..1
float t_swash(vec2 p) {
	float n = textureLod(noise_tex, p * 0.0115, 0.0).r * 2.6 + textureLod(noise_tex, p * 0.041 + 0.37, 0.0).g * 0.55;
	float f = fract(tide_time * 0.135 + n);
	return smoothstep(0.0, 0.30, f) * (1.0 - smoothstep(0.34, 1.0, f));
}
float t_local_level(vec2 p, float dist) { return tide_level + swash_amp * t_swash(p) * smoothstep(-9.0, -1.0, dist) * smoothstep(16.0, 2.0, dist); }

// 缓慢涌浪：三列长波。xyz = 高度、对 x 偏导、对 z 偏导
vec3 t_swell(vec2 p) {
	vec3 r = vec3(0.0); float w = textureLod(noise_tex, p * 0.004 + tide_time * 0.0006, 0.0).r;
	vec2 d; float k, a, ph;
	d = vec2(0.86, 0.51); k = 0.36; a = 0.045; ph = dot(p, d) * k - tide_time * 0.95 + w * 5.0; r += vec3(sin(ph) * a, d * cos(ph) * a * k);
	d = vec2(0.42, 0.91); k = 0.61; a = 0.026; ph = dot(p, d) * k - tide_time * 1.25 - w * 7.0; r += vec3(sin(ph) * a, d * cos(ph) * a * k);
	d = vec2(0.99, -0.14); k = 0.21; a = 0.050; ph = dot(p, d) * k - tide_time * 0.62 + w * 3.0; r += vec3(sin(ph) * a, d * cos(ph) * a * k);
	return r;
}
