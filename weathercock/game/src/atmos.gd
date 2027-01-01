class_name Atmos extends Node
# palettes in linear colour. stage 0 still blue .. 4 rose .. 5 sunrise .. 6 day .. 7 dusk .. 8 night
var P := [
 {"z":"153f5c","m":"2f7384","h":"86b9b0","s":"e8a987","a":"5a93a6","g":"27505a","f":[.00135,.011,.80],"sun":[-2.0,.35],"st":1.0,"gl":.55,"ex":.30,"cl":.56},
 {"z":"1a4668","m":"40809a","h":"a6c4b0","s":"f0b190","a":"6799aa","g":"33585c","f":[.00115,.011,.78],"sun":[-.5,.5],"st":.8,"gl":.7,"ex":.42,"cl":.56},
 {"z":"2c5480","m":"6890ac","h":"cfae9c","s":"f8b594","a":"7a9ab2","g":"41585a","f":[.00098,.011,.75],"sun":[1.0,.65],"st":.5,"gl":.85,"ex":.55,"cl":.55},
 {"z":"43659a","m":"8d9cbe","h":"ecb098","s":"ffb58e","a":"8f9fba","g":"505f5c","f":[.00085,.010,.72],"sun":[2.4,.8],"st":.3,"gl":1.0,"ex":.7,"cl":.545},
 {"z":"5476ac","m":"a8a6c6","h":"f8b592","s":"ffbb90","a":"9da6c0","g":"5c6862","f":[.00078,.010,.70],"sun":[3.8,.95],"st":.12,"gl":1.1,"ex":.85,"cl":.54},
 {"z":"5a90c0","m":"a3c2d2","h":"ffd6ac","s":"ffc590","a":"b4c4d6","g":"7d8468","f":[.00055,.009,.66],"sun":[13.0,1.15],"st":0.0,"gl":1.0,"ex":1.15,"cl":.54},
 {"z":"4f93cc","m":"8fc4e2","h":"d9ebe4","s":"fff0cf","a":"b8d0e2","g":"868f6c","f":[.00042,.008,.62],"sun":[48.0,1.5],"st":0.0,"gl":.7,"ex":1.65,"cl":.55},
 {"z":"3a3f7c","m":"a06a92","h":"ff9e6a","s":"ff7f42","a":"9a86a6","g":"4c4a50","f":[.0006,.009,.68],"sun":[7.0,3.9],"st":.1,"gl":1.2,"ex":1.05,"cl":.53},
 {"z":"081a36","m":"143a5c","h":"3f6f86","s":"9fc4e8","a":"34587c","g":"122434","f":[.0008,.010,.72],"sun":[34.0,4.6],"st":1.0,"gl":.35,"ex":.42,"cl":.58}]
var cur := {}
var stage := 0.0
var sun: DirectionalLight3D
var wt := 0.0
var ct := 0.0
var wake := Vector4.ZERO
var base := 0.0
func _ready() -> void:
	sun = DirectionalLight3D.new()
	sun.shadow_enabled = true
	sun.directional_shadow_mode = DirectionalLight3D.SHADOW_PARALLEL_4_SPLITS
	sun.directional_shadow_max_distance = 260
	sun.directional_shadow_split_1 = .06
	sun.directional_shadow_split_2 = .18
	sun.directional_shadow_split_3 = .45
	sun.shadow_bias = .14
	sun.shadow_normal_bias = 3.0
	sun.shadow_blur = 1.6
	add_child(sun)
	apply(0.0)
func lin(h: String) -> Vector3:
	var c := Color(h)  # authored and lit in display space
	return Vector3(c.r, c.g, c.b)
func apply(s: float) -> void:
	stage = s
	var i := clampi(int(floor(s)), 0, P.size()-1)
	var j := mini(i+1, P.size()-1)
	var t := smoothstep(0.0, 1.0, s - i)
	var A: Dictionary = P[i]
	var B: Dictionary = P[j]
	for k in ["z","m","h","s","a","g"]:
		cur[k] = lin(A[k]).lerp(lin(B[k]), t)
	var f := Vector3(A.f[0], A.f[1], A.f[2]).lerp(Vector3(B.f[0], B.f[1], B.f[2]), t)
	var el := lerpf(A.sun[0], B.sun[0], t)
	var az := lerpf(A.sun[1], B.sun[1], t)
	var d := Vector3(cos(az)*cos(deg_to_rad(el)), sin(deg_to_rad(el)), sin(az)*cos(deg_to_rad(el)))
	cur.dir = d
	cur.st = lerpf(A.st, B.st, t)
	cur.gl = lerpf(A.gl, B.gl, t)
	cur.ex = lerpf(A.ex, B.ex, t)
	Lib.gset("g_zen", cur.z)
	Lib.gset("g_mid", cur.m)
	Lib.gset("g_hor", cur.h)
	Lib.gset("g_sun", cur.s)
	Lib.gset("g_sundir", d)
	Lib.gset("g_amb", cur.a * .74)
	Lib.gset("g_gnd", cur.g * .92)
	Lib.gset("g_fog", Vector4(f.x, f.y, f.z, 0))
	Lib.gset("g_star", cur.st)
	Lib.gset("g_glow", cur.gl)
	(Lib.smat("sky") as ShaderMaterial).set_shader_parameter("cloud", lerpf(A.cl, B.cl, t))
	(Lib.smat("sky") as ShaderMaterial).set_shader_parameter("aurora", maxf(0, 1.0 - absf(s-8.0)) + maxf(0, .35-s*.35))
	var ld := Vector3(d.x, maxf(d.y, .20), d.z).normalized()
	var moon := clampf(1.0 - s/2.2, 0, 1) if s < 7.0 else 0.0
	var md := Vector3(-.62, .52, .60).normalized()
	ld = ld.slerp(md, smoothstep(0.0, .5, moon))
	(Lib.smat("sky") as ShaderMaterial).set_shader_parameter("moon", md)
	(Lib.smat("sky") as ShaderMaterial).set_shader_parameter("moon_a", smoothstep(0.0, .6, moon))
	sun.look_at_from_position(Vector3.ZERO, -ld, Vector3.UP)
	var c: Vector3 = (cur.s as Vector3).lerp(Vector3(.78, .92, 1.0), moon)
	cur.ex = lerpf(cur.ex, 1.05, moon)
	Lib.gset("g_amb", cur.a * lerpf(.74, .60, moon))
	sun.light_color = Color(c.x, c.y, c.z).linear_to_srgb()
	sun.light_energy = cur.ex * .44
func live(p: Vector3) -> float:
	var w := base
	var q := Vector2(p.x, p.z)
	var c := [[Vector2(-420,130), wake.x], [Vector2(430,170), wake.y], [Vector2(-440,-320), wake.z], [Vector2(430,-300), wake.w]]
	for e in c:
		if e[1] > .001:
			w = maxf(w, 1.0 - smoothstep(e[1]*430.0-90.0*e[1]-1.0, e[1]*430.0, q.distance_to(e[0])))
	return clampf(w, 0, 1)
func tick(dt: float) -> void:
	wt += dt * (.12 + .88*maxf(base, maxf(maxf(wake.x, wake.y), maxf(wake.z, wake.w))))
	ct += dt * (.05 + 1.2*base)
	wt = fmod(wt, 100000.0)
	Lib.gset("g_wt", wt)
	Lib.gset("g_ct", ct)
	Lib.gset("g_wake", wake)
	Lib.gset("g_base", base)
