class_name Player extends Node3D
signal water_off
signal landed(hard: float)
signal flapped
signal dashed
signal bumped(force: float)
signal crowed(big: bool)
signal skim_end(score: float)
signal feather_back
enum {FLY, GROUND, PERCH, SWIM, RIDE, HELD}
var world: World
var bird: Rooster
var st := PERCH
var vel := Vector3.ZERO
var spd := 0.0
var yaw := 0.0
var pit := 0.0
var aim_yaw := 0.0
var aim_pit := 0.0
var bank := 0.0
var lift := 0.0
var feathers := 3.0
var total := 3
var gift := {"dash": false, "warm": false, "horn": false, "still": false}
var on_perch := {}
var target_perch := {}
var alt := 0.0          # height over ground or water
var skim := 0.0         # 0..1 how close
var meter := 0.0
var score := 0.0
var mult := 1.0
var grace := 0.0
var thermals: Array[Dictionary] = []
var streams: Array[Dictionary] = []
var ride := {}
var ride_t := 0.0
var ride_off := Vector2.ZERO
var tumble := 0.0
var flap_t := 9.0
var dash_t := 9.0
var crow_t := 9.0
var air_t := 0.0
var idle_t := 0.0
var walk_ph := 0.0
var mouse := Vector2.ZERO
var mouse_t := 9.0
var sens := 1.0
var invert := false
var locked := false       # no input (cutscene)
var auto := {}            # bot: {yaw,pit,jump,dash}
var updraft := 0.0
var top_speed := 0.0
var wet := false
var gy := 0.0
var shape := SphereShape3D.new()
var perch_cd := 0.0
var land_from := Vector3.ZERO
var land_t := 1.0
var ember := 0.0
var no_flap := false
var swim_t := 0.0
var hold_nose := false    # W still held from walking or swimming: it must not turn into a dive
var free := false
var no_ride := false
func _init() -> void:
	bird = Rooster.new()
	add_child(bird)
	shape.radius = .42
func fwd() -> Vector3:
	return Vector3(-sin(yaw)*cos(pit), sin(pit), -cos(yaw)*cos(pit))
func aim() -> Vector3:
	return Vector3(-sin(aim_yaw)*cos(aim_pit), sin(aim_pit), -cos(aim_yaw)*cos(aim_pit))
func flying() -> bool:
	return st == FLY or st == RIDE
func set_total(n: int) -> void:
	total = n
	bird.set_total(n)
	feathers = n
func ax(a: String, b: String) -> float:
	return 0.0 if locked else Input.get_axis(a, b)
func hit(a: String) -> bool:
	if auto.has(a):
		var v = auto[a]
		auto.erase(a)
		return v
	return not locked and Input.is_action_just_pressed(a)
func surface(x: float, z: float) -> float:
	return maxf(world.ground(x, z), world.water_at(x, z))
func put_perch(p: Dictionary, snap := true) -> void:
	on_perch = p
	st = PERCH
	land_from = position
	land_t = 1.0 if snap else 0.0
	vel = Vector3.ZERO
	spd = 0
	lift = 0
	pit = 0
	if snap:
		position = p.p
func hold(at: Vector3) -> void:
	st = HELD
	position = at
	vel = Vector3.ZERO
	spd = 0
func launch(s := 11.0, up := 8.5) -> void:
	if st == GROUND or st == SWIM: # start clear of the surface, or the first frame counts as touching down again
		position.y = maxf(position.y, surface(position.x, position.z) + .75)
		aim_pit = maxf(aim_pit, .12)
		hold_nose = true
		spd = 0
		var o := position + Vector3.UP*.5
		if get_world_3d().direct_space_state.intersect_ray(PhysicsRayQueryParameters3D.create(o, o + Vector3(-sin(yaw), .25, -cos(yaw))*8.0, 2)) or surface(position.x - sin(yaw)*7.0, position.z - cos(yaw)*7.0) > position.y + 3.5:
			s = 5.0 # something in the way: go straight up instead
			up = maxf(up, 15.0)
	st = FLY
	spd = maxf(spd, s)
	lift = up
	pit = maxf(pit, .05)
	yaw = aim_yaw if absf(wrapf(aim_yaw-yaw, -PI, PI)) < 2.2 else yaw
	air_t = 0
	flap_t = 0
	perch_cd = .5
	on_perch = {}
	if aim_pit < -.5:
		aim_pit = -.1
	flapped.emit()
func look(rel: Vector2) -> void:
	if locked:
		return
	mouse_t = 0
	aim_yaw -= rel.x * .0026 * sens
	aim_pit = clampf(aim_pit - rel.y * .0024 * sens * (-1.0 if invert else 1.0), -1.35, 1.1)
func step(dt: float) -> void:
	mouse_t += dt
	flap_t += dt
	dash_t += dt
	crow_t += dt
	perch_cd -= dt
	tumble = maxf(0, tumble - dt)
	gy = surface(position.x, position.z)
	wet = gy <= world.water_at(position.x, position.z) + .01
	alt = position.y - gy
	var jx := Input.get_joy_axis(0, JOY_AXIS_RIGHT_X)
	var jy := Input.get_joy_axis(0, JOY_AXIS_RIGHT_Y)
	if not locked and Vector2(jx, jy).length() > .18:
		look(Vector2(jx, jy) * dt * 900.0)
	var tx := ax("left", "right")
	var ty := ax("dive", "rise")
	if hold_nose:
		if st == FLY and ty < 0:
			ty = 0.0
		elif st == FLY and air_t > .1:
			hold_nose = false
	if auto.has("yaw"):
		aim_yaw = auto.yaw
		aim_pit = auto.pit
		mouse_t = 0
		tx = 0
		ty = 0
	match st:
		FLY:
			_fly(dt, tx, ty)
		RIDE:
			_ride(dt, tx, ty)
		GROUND, SWIM:
			_ground(dt, tx, ty)
		PERCH:
			_perch(dt, tx, ty)
	_pose(dt)
	if hit("crow") and crow_t > .7:
		crow_t = 0
		crowed.emit(gift.horn)
	_regen(dt)
func _regen(dt: float) -> void:
	var b := int(feathers)
	if st == GROUND or st == PERCH or st == SWIM:
		feathers = minf(total, feathers + dt * 7.0)
	elif updraft > 2.0:
		feathers = minf(total, feathers + dt * 2.2)
	if int(feathers) > b:
		feather_back.emit()
func _steer(dt: float, tx: float, ty: float) -> void:
	aim_yaw -= tx * dt * lerpf(2.1, 1.55, clampf(spd/45.0, 0, 1))
	if ty != 0.0:
		aim_pit = move_toward(aim_pit, -1.15 if ty < 0 else .85, dt * 2.3 * absf(ty))
	elif mouse_t > .5:
		aim_pit = Lib.damp(aim_pit, -.10, 2.2, dt)
func _fly(dt: float, tx: float, ty: float) -> void:
	air_t += dt
	_steer(dt, tx, ty)
	# what the air allows at this speed
	var mxp := remap(clampf(spd, 7.0, 17.0), 7.0, 17.0, -.34, 1.0)
	var tp := clampf(aim_pit, -1.3, mxp)
	if tumble > 0:
		tp = -.5
	var dy := wrapf(aim_yaw - yaw, -PI, PI)
	var rate := lerpf(3.0, 1.9, clampf((spd-14)/30.0, 0, 1)) * (1.3 if updraft > 3.0 else 1.0) * (.35 if tumble > 0 else 1.0)
	var ty_ := clampf(dy * 3.4, -rate, rate)
	yaw = wrapf(yaw + ty_ * dt, -PI, PI)
	bank = Lib.damp(bank, clampf(ty_ * .52, -1.15, 1.15), 6.0, dt)
	pit = Lib.damp(pit, tp, 4.6 if tp > pit else 5.4, dt)
	var sp := sin(pit)
	var g := 17.5 if sp < 0 else 14.0
	spd += -sp * g * dt
	var still: bool = gift.still
	spd -= (.0052 if still else .0068) * spd * spd * dt * (1.0 + absf(ty_)*.12)
	if spd > 46:
		spd = Lib.damp(spd, 46.0, 1.6, dt)
	spd = maxf(spd, 5.0)
	lift = Lib.damp(lift, 0.0, 1.35, dt)
	var stall := clampf((10.0 - spd)/4.0, 0, 1) * 4.0
	# rising air
	updraft = 0.0
	for t in thermals:
		if not t.get("on", true):
			continue
		var d := Vector2(position.x - t.p.x, position.z - t.p.z).length()
		if d < t.r and position.y > t.p.y - 4 and position.y < t.top:
			updraft = maxf(updraft, t.s * smoothstep(t.r, t.r*.7, d) * smoothstep(t.top, t.top - 14.0, position.y))
	if updraft > lift:
		lift = Lib.damp(lift, updraft, 3.2, dt)
	vel = fwd() * spd + Vector3.UP * (lift - stall - (.0 if still else .35))
	if hit("jump") and flap_t > .22 and not no_flap:
		if feathers >= 1.0:
			feathers -= 1.0
			lift = maxf(lift, 0) * .35 + 10.6
			spd = minf(spd + 2.6, maxf(spd, 26.0))
			pit = maxf(pit, -.12)
			aim_pit = maxf(aim_pit, -.12)
			flap_t = 0
			flapped.emit()
		elif flap_t > .5:
			flap_t = .1
			lift = maxf(lift, 1.6)
			bumped.emit(0.0)
	if gift.dash and hit("dash") and dash_t > .45 and feathers >= 1.0:
		feathers -= 1.0
		spd = minf(spd + 17.0, 52.0)
		dash_t = 0
		pit = clampf(aim_pit, -1.2, .7)
		dashed.emit()
	_skim(dt)
	_enter_stream()
	_find_perch()
	if target_perch and hit("use"):
		put_perch(target_perch, false)
		landed.emit(4.0)
		return
	_move(dt)
func _skim(dt: float) -> void:
	var near := INF
	near = alt - .4
	var close := clampf(1.0 - near/5.0, 0, 1)
	if close < .5 and spd > 15: # walls and roofs count as well
		var sp := get_world_3d().direct_space_state
		for s in [-1.0, 1.0]:
			var side: Vector3 = Vector3(cos(yaw), 0, -sin(yaw)) * s
			var q := PhysicsRayQueryParameters3D.create(position, position + side*4.5 + Vector3.DOWN*.4, 2)
			var h := sp.intersect_ray(q)
			if h:
				close = maxf(close, 1.0 - position.distance_to(h.position)/5.0)
	var ok := close > 0 and spd > 15.0
	skim = Lib.damp(skim, close if ok else 0.0, 8.0, dt)
	if ok:
		var gain := (spd - 10.0) * close * dt
		score += gain * 1.6 * mult
		mult = minf(8.0, 1.0 + score / 260.0)
		grace = 1.6
		meter += gain * 2.0
		if meter >= 100.0:
			meter = 0
			if feathers < total:
				feathers = minf(total, feathers + 1.0)
				feather_back.emit()
	else:
		grace -= dt
		if grace <= 0 and score > 0:
			skim_end.emit(score)
			score = 0
			mult = 1.0
func _enter_stream() -> void:
	if no_ride:
		return
	for s in streams:
		if not s.get("on", true) or s.get("cd", 0.0) > 0:
			continue
		if position.distance_squared_to(s.mid) > s.rad2:
			continue
		var c: Curve3D = s.curve
		var o := c.get_closest_offset(position)
		var p := c.sample_baked(o)
		if p.distance_to(position) < 6.5 and o < c.get_baked_length() - 12:
			var q := c.sample_baked(o + 3.0)
			if (q-p).normalized().dot(vel.normalized()) < -.55:
				continue
			ride = s
			ride_t = o
			st = RIDE
			var f := (q-p).normalized()
			var r := f.cross(Vector3.UP).normalized()
			var u := r.cross(f)
			ride_off = Vector2((position-p).dot(r), (position-p).dot(u))
			return
func _ride(dt: float, tx: float, ty: float) -> void:
	var c: Curve3D = ride.curve
	spd = Lib.damp(spd, ride.get("v", 38.0), 1.8, dt)
	ride_t += spd * dt
	var L := c.get_baked_length()
	var p := c.sample_baked(ride_t, true)
	var q := c.sample_baked(minf(ride_t + 3.0, L), true)
	var f := (q-p).normalized() if q.distance_to(p) > .1 else fwd()
	var r := f.cross(Vector3.UP).normalized()
	var u := r.cross(f)
	var ma := Vector2(wrapf(yaw - aim_yaw, -PI, PI), aim_pit - pit) if mouse_t < .4 else Vector2.ZERO
	ride_off += (Vector2(tx, ty) * 7.0 + ma * 5.0) * dt
	ride_off = Lib.damp(ride_off, Vector2.ZERO, .7, dt)
	ride_off = ride_off.limit_length(4.2)
	var want := p + r*ride_off.x + u*ride_off.y
	vel = (want - position) / maxf(dt, .001)
	if vel.length() > 70:
		vel = vel.normalized()*70
	position += vel * dt
	var oy := yaw
	yaw = lerp_angle(yaw, atan2(-f.x, -f.z), 1.0-exp(-7.0*dt))
	pit = Lib.damp(pit, asin(clampf(f.y, -1, 1)), 7.0, dt)
	bank = Lib.damp(bank, clampf(wrapf(yaw-oy, -PI, PI)/maxf(dt,.001)*.6 - tx*.4, -1.1, 1.1), 5.0, dt)
	if mouse_t > .3:
		aim_yaw = lerp_angle(aim_yaw, yaw, 1.0-exp(-4.0*dt))
		aim_pit = Lib.damp(aim_pit, pit, 4.0, dt)
	feathers = minf(total, feathers + dt*1.5)
	lift = 0
	air_t += dt
	if ride_t > L - 1.5 or hit("jump") or hit("dash"):
		ride.cd = 1.6
		st = FLY
		lift = 4.0
		vel = f * spd
		ride = {}
func _find_perch() -> void:
	target_perch = {}
	if perch_cd > 0:
		return
	var best := 1e9
	var f := fwd()
	for p in world.perches:
		var d: Vector3 = p.p - position
		var l := d.length()
		if l < 16.0 and l > .1 and d.normalized().dot(f) > .1:
			var c := l * (1.6 - d.normalized().dot(f))
			if c < best:
				best = c
				target_perch = p
	if target_perch and position.distance_to(target_perch.p) < 1.5 and spd < 24:
		put_perch(target_perch, false)
		landed.emit(5.0)
func _move(dt: float) -> void:
	if st != FLY:
		return
	var d := vel * dt
	var sp := get_world_3d().direct_space_state
	var n := 0
	while n < 3 and d.length() > .0005:
		n += 1
		var q := PhysicsShapeQueryParameters3D.new()
		q.shape = shape
		q.transform = Transform3D(Basis(), position)
		q.motion = d
		q.collision_mask = 2
		var r := sp.cast_motion(q)
		position += d * r[0]
		if r[0] >= .999:
			break
		q.transform = Transform3D(Basis(), position + d.normalized() * .06)
		q.motion = Vector3.ZERO
		var ri := sp.get_rest_info(q)
		var nn: Vector3 = ri.normal if ri else -d.normalized()
		if ri == {}:
			nn = -d.normalized()
		var imp := -vel.dot(nn)
		if nn.y > .62 and (spd < 24 or imp > 9):
			_touch(position, nn, imp, true)
			return
		if imp > 13:
			bumped.emit(imp)
			vel = vel.bounce(nn) * .42
			tumble = .55
			lift = 3.0
		else:
			vel = vel.slide(nn)
			if imp > 3:
				bumped.emit(imp*.5)
		_revel()
		position += nn * .05
		d = vel * dt * (1.0 - r[1])
	# terrain and water
	gy = surface(position.x, position.z)
	var w := world.water_at(position.x, position.z)
	var on_w := gy <= w + .01
	if position.y < gy + .42:
		var nn := Vector3.UP if on_w else world.gnormal(position.x, position.z)
		var imp := -vel.dot(nn)
		if imp < 0 and air_t < .6: # still leaving the surface
			position.y = gy + .43
			return
		position.y = gy + .43
		if on_w:
			if spd > 17 and imp < 16:
				vel = vel.bounce(nn)
				vel.y = clampf(vel.y*.7, 2.0, 7.0)
				spd *= .94
				_revel()
				bumped.emit(-1.0)
			else:
				st = SWIM
				vel *= .2
				spd = 0
				lift = 0
				pit = 0
				landed.emit(-1.0)
		elif spd > 19 and imp < 15 and nn.y > .45:
			vel = vel.slide(nn) + nn * 1.8
			spd *= 1.0 - .5*dt - imp*.008
			_revel()
			if imp > 2:
				bumped.emit(minf(imp, 6)*.4)
		elif nn.y > .5:
			_touch(position, nn, imp, false)
		else:
			vel = vel.slide(nn) + nn*3.0
			_revel()
			if imp > 12:
				bumped.emit(imp)
				tumble = .5
	var lim := 790.0
	if not free and (absf(position.x) > lim or absf(position.z) > lim or position.y > 470): # the edge of the map: air simply turns you round
		var c := Vector3(-position.x, 0, -position.z).normalized()
		aim_yaw = lerp_angle(aim_yaw, atan2(-c.x, -c.z), 1.0-exp(-2.5*dt))
		if position.y > 470:
			lift = minf(lift, -4.0)
		position.x = clampf(position.x, -870, 870)
		position.z = clampf(position.z, -870, 870)
	top_speed = maxf(top_speed, spd)
func _revel() -> void:
	var v := vel - Vector3.UP*lift*.0
	spd = maxf(5.0, v.length())
	if v.length() > .5:
		yaw = atan2(-v.x, -v.z)
		pit = asin(clampf(v.normalized().y, -1, 1))
		lift = minf(lift, 3.0)
	if tumble > 0:
		aim_yaw = yaw
func _touch(p: Vector3, _n: Vector3, imp: float, _solid: bool) -> void:
	st = GROUND
	landed.emit(imp)
	vel = Vector3(vel.x, 0, vel.z).limit_length(6.0)
	spd = 0
	lift = 0
	pit = 0
	tumble = .35 if imp > 14 else 0.0
	bird.squash = clampf(imp/14.0, .15, .8)
	position = p
func floor_at(p: Vector3, up := .7) -> Array: # y, is_water
	var g := surface(p.x, p.z)
	var q := PhysicsRayQueryParameters3D.create(p + Vector3.UP*up, p + Vector3.DOWN*30, 2)
	q.hit_back_faces = true
	var h := get_world_3d().direct_space_state.intersect_ray(q)
	if h and h.position.y > g:
		return [h.position.y, false]
	return [g, g <= world.water_at(p.x, p.z) + .01]
func _ground(dt: float, tx: float, ty: float) -> void:
	air_t = 0
	var f := Vector3(-sin(aim_yaw), 0, -cos(aim_yaw))
	var r := Vector3(cos(aim_yaw), 0, -sin(aim_yaw))
	var w := (r*tx - f*ty).limit_length(1.0)
	if auto.has("walk"):
		w = auto.walk
	if mouse_t > 1.4 and absf(tx) > .1 and w.length() > .1:
		aim_yaw -= tx*dt*.9
	var mx := (7.5 if st == GROUND else 3.2) * (0.0 if tumble > 0 else 1.0)
	vel = Vector3(Lib.damp(vel.x, w.x*mx, 9.0, dt), 0, Lib.damp(vel.z, w.z*mx, 9.0, dt))
	if w.length() > .1:
		yaw = lerp_angle(yaw, atan2(-w.x, -w.z), 1.0-exp(-11.0*dt))
		idle_t = 0
	else:
		idle_t += dt
	aim_pit = Lib.damp(aim_pit, -.15, 1.0, dt) if mouse_t > 2.0 else aim_pit
	var p := position + vel*dt
	var sp := get_world_3d().direct_space_state
	var q := PhysicsRayQueryParameters3D.create(position + Vector3.UP*.45, position + Vector3.UP*.45 + (vel.normalized()*.55 if vel.length() > .1 else Vector3.ZERO) + vel*dt, 2)
	var h := sp.intersect_ray(q) if vel.length() > .1 else {}
	if h:
		var nn: Vector3 = h.normal
		nn.y = 0
		p = position + vel.slide(nn.normalized())*dt if nn.length() > .1 else position
	if not h and world.gnormal(p.x, p.z).y < .55 and world.ground(p.x, p.z) > position.y - .2:
		p = position
	var fl := floor_at(p)
	var y: float = fl[0]
	if y < position.y - 1.1:
		position = p
		launch(6.0, 1.0)
		return
	position = Vector3(p.x, Lib.damp(position.y, y, 22.0, dt), p.z)
	var ns := SWIM if fl[1] else GROUND
	if ns == SWIM:
		position.y = y - .22
	st = ns
	walk_ph += vel.length() * dt * 2.6
	alt = 0
	swim_t = swim_t + dt if st == SWIM else 0.0
	if hit("jump") or (swim_t > .35 and not locked and Input.is_action_pressed("jump")):
		if st == SWIM:
			water_off.emit()
			launch(14.0, 12.5)
		else:
			launch(12.0, 10.5)
	elif gift.dash and hit("dash"):
		launch(26.0, 6.5)
		dash_t = 0
		dashed.emit()
func _perch(dt: float, tx: float, _ty: float) -> void:
	land_t = minf(1.0, land_t + dt*3.6)
	var e := smoothstep(0, 1, land_t)
	position = land_from.lerp(on_perch.p, e) + Vector3.UP*sin(e*PI)*.5 if land_t < 1 else on_perch.p
	aim_yaw -= tx*dt*1.9
	yaw = lerp_angle(yaw, aim_yaw, 1.0-exp(-3.5*dt))
	idle_t += dt
	if mouse_t > 2.0:
		aim_pit = Lib.damp(aim_pit, -.12, .8, dt)
	if land_t >= 1 and hit("jump"):
		launch(11.5, 7.0)
	elif land_t >= 1 and (Input.is_action_just_pressed("dive") and not locked):
		launch(12.0, 2.0)
		aim_pit = -.75
		pit = -.3
	elif land_t >= 1 and gift.dash and hit("dash"):
		launch(26.0, 4.0)
		dash_t = 0
		dashed.emit()
func _pose(dt: float) -> void:
	var b := bird
	var fl := flying()
	b.lit = feathers
	b.ember = ember
	b.spread = Lib.damp(b.spread, (1.0 if fl else (.10 if st == SWIM else 0.0)), 9.0 if fl else 7.0, dt)
	if crow_t < .8 and not fl:
		b.spread = maxf(b.spread, sin(crow_t/.8*PI)*.8)
	var dv := clampf((-pit-.35)*1.3, 0, 1) if st == FLY else 0.0
	b.sweep = Lib.damp(b.sweep, maxf(dv, clampf(1.0-dash_t*2.0, 0, 1)*.7), 6.0, dt)
	var fw := 0.0
	if flap_t < .55:
		fw = sin(flap_t/.55*TAU)*1.15*(1.0-flap_t*.7)
	elif fl and spd < 12:
		fw = sin(Time.get_ticks_msec()*.012)*.35
	else:
		fw = -.06 + sin(Time.get_ticks_msec()*.0021)*.05 - clampf(lift*.02, -.1, .2)
	b.flap = Lib.damp(b.flap, fw, 26.0, dt)
	b.tuck = Lib.damp(b.tuck, 1.0 if (fl and air_t > .15) or st == SWIM else 0.0, 8.0, dt)
	b.fan = Lib.damp(b.fan, clampf(1.1 - spd/38.0 + absf(bank)*.4, .1, 1.0) if fl else .55, 5.0, dt)
	b.squash = Lib.damp(b.squash, 0.0, 9.0, dt)
	var hy := clampf(wrapf(aim_yaw - yaw, -PI, PI), -1.1, 1.1)
	var hp := clampf(aim_pit - pit, -.6, .6)*.6 if fl else sin(Time.get_ticks_msec()*.0013)*.05
	if st == GROUND and vel.length() > .5:
		hp = sin(walk_ph*2.0)*.12
	if crow_t < .8:
		hp = sin(crow_t/.8*PI)*.75
	if idle_t > 3.0 and not fl:
		hy += sin(idle_t*.7)*.5*smoothstep(3.0, 4.0, idle_t)
	b.head = b.head.lerp(Vector3(hp + (pit*-.45 if fl else 0.0), hy*.8, 0), 1.0-exp(-9.0*dt))
	var pp := pit if fl else 0.0
	var tb := tumble*11.0 if tumble > 0 and fl else 0.0
	b.basis = (Basis(Vector3.UP, yaw) * Basis(Vector3.RIGHT, pp*.92 + tb) * Basis(Vector3.BACK, bank + tb*.6 if fl else (sin(walk_ph)*.07 if st == GROUND and vel.length() > .5 else 0.0)))
	b.position = Vector3(0, -.42 if fl else (absf(sin(walk_ph))*.06 if st == GROUND else (-.30 + sin(idle_t*1.9)*.05 if st == SWIM else 0.0)), 0)
	if not fl:
		bank = Lib.damp(bank, 0, 8.0, dt)
	var sq := b.squash
	b.tick(dt)
	b.basis = b.basis.orthonormalized().scaled_local(Vector3(1.0+sq*.25, 1.0-sq*.35, 1.0+sq*.25))
