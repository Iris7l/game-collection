class_name FollowCam extends Camera3D
var pl: Player
var world: World
var dist := 6.0
var yaw := 0.0
var pit := 0.0
var shake := 0.0
var kick := 0.0
var focus := Vector3.ZERO
var over := {}       # cutscene: {p, t, fov}
var blend := 0.0
var last := Transform3D()
var fly_t := 0.0
func snap() -> void:
	yaw = pl.aim_yaw
	pit = pl.aim_pit
	focus = pl.position
	dist = 6.0
	tick(.0001)
func tick(dt: float) -> void:
	var fl := pl.flying()
	var s := pl.spd if fl else 0.0
	fly_t = fly_t + dt if fl else 0.0
	yaw = lerp_angle(yaw, pl.aim_yaw, 1.0-exp(-(14.0 if pl.mouse_t < .3 else 6.0)*dt))
	pit = Lib.damp(pit, pl.aim_pit*(.72 if fl else .9) - (.10 if fl else .16), 9.0 if pl.mouse_t < .3 else 5.0, dt)
	focus = focus.lerp(pl.position + Vector3.UP*(.55 if not fl else .25), 1.0-exp(-22.0*dt))
	if focus.distance_to(pl.position) > 6:
		focus = pl.position
	var want := (4.0 if not fl else 4.3 + s*.05)
	dist = Lib.damp(dist, want, 3.0, dt)
	kick = Lib.damp(kick, 0.0, 3.0, dt)
	var d := Vector3(-sin(yaw)*cos(pit), sin(pit), -cos(yaw)*cos(pit))
	var o := focus + Vector3.UP*(1.05 + (.3 if fl else 0.0))
	var p := o - d*(dist + kick*1.5)
	var q := PhysicsRayQueryParameters3D.create(o, p, 2)
	var h := get_world_3d().direct_space_state.intersect_ray(q)
	if h:
		p = o + (h.position - o)*.88
	var g := world.ground(p.x, p.z) + .55
	if p.y < g:
		p.y = g
	p.y = maxf(p.y, .7)
	var t := Transform3D(Basis.looking_at((o + d*9.0 - p).normalized(), Vector3.UP), p)
	t.basis = t.basis * Basis(Vector3.BACK, pl.bank*.10 if fl else 0.0)
	var fv := (60.0 + clampf(s-14, 0, 36)*.62 + kick*9.0) if fl else 58.0
	if over:
		blend = minf(1.0, blend + dt*over.get("sp", 1.2))
	else:
		blend = maxf(0.0, blend - dt*1.2)
	if over:
		last = Transform3D(Basis.looking_at((over.t - over.p).normalized(), Vector3.UP), over.p)
		set_meta("fv", over.get("fov", 50.0))
	if blend > 0:
		var e := smoothstep(0.0, 1.0, blend)
		t = Transform3D(Basis(t.basis.get_rotation_quaternion().slerp(last.basis.get_rotation_quaternion(), e)), t.origin.lerp(last.origin, e))
		fv = lerpf(fv, float(get_meta("fv", 50.0)), e)
	shake = Lib.damp(shake, 0.0, 6.0, dt)
	var ti := Time.get_ticks_msec()*.001
	t.origin += t.basis * Vector3(sin(ti*41.0), sin(ti*37.0+1.0), 0) * shake * .12
	transform = t
	fov = Lib.damp(fov, fv, 7.0, dt) if dt > .001 else fv
