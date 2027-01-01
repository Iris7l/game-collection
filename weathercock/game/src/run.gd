class_name Run extends Node3D
# one timed course: a line of rings, medals by average speed
var g
var id := 0
var nm := ""
var rings := []
var i := 0
var t := 0.0
var miss := 0
var lost := 0.0
var gold := 0.0
var over_t := -1.0
var medal := 0
static func defs() -> Array:
	return [
 [[-10,250,30],[-60,290,14],[-90,345,12],[-40,385,8],[20,372,14],[62,350,13],[100,335,12],[112,290,14],[60,262,16],[10,290,34]],
 [[40,350,14],[40,410,5],[10,470,4],[-60,520,5],[-170,520,6],[-150,600,5],[-20,640,6],[90,610,6],[165,600,14],[210,520,8],[120,440,5],[60,400,9]],
 [[-250,200,14],[-310,150,8],[-360,100,7],[-440,90,7],[-500,40,9],[-450,-30,9],[-360,-40,8],[-300,30,8],[-350,120,8],[-430,150,8],[-400,220,12]],
 [[215,285,14],[262,200,7],[300,120,15],[360,80,6],[470,22,14],[540,90,6],[590,170,7],[560,235,16],[480,260,6],[400,200,7],[320,220,6],[270,265,12]],
 [[180,330,8],[190,260,6],[205,180,6],[230,100,6],[290,40,8],[350,-10,8],[420,-40,10],[470,20,8],[420,90,7],[340,150,6],[260,220,8]],
 [[-420,-220,18],[-470,-280,16],[-440,-340,20],[-520,-400,14],[-620,-420,18],[-690,-340,14],[-660,-240,12],[-570,-200,12],[-500,-250,18]],
 [[-150,-90,10],[-110,-130,4],[-60,-160,4],[-10,-190,5],[40,-240,12],[0,-290,16],[-80,-270,12],[-140,-210,8],[-150,-140,5],[-90,-110,6]],
 [[250,-130,14],[310,-180,8],[360,-240,9],[430,-250,8],[500,-290,10],[520,-370,14],[440,-400,14],[360,-360,9],[300,-300,9],[260,-220,12]],
 [[-160,-330,30],[-190,-440,34],[-130,-560,38],[0,-610,46],[130,-560,44],[190,-450,46],[140,-340,50],[20,-300,56],[-90,-350,60]],
 [[20,-440,40],[60,-330,60],[-60,-300,60],[-150,-400,60],[-130,-530,60],[0,-600,60],[150,-560,60],[215,-430,60],[180,-280,60],[60,-200,40],[-60,-150,20]]]
func build(game, k: int) -> void:
	g = game
	id = k
	nm = Txt.RACE[k]
	g.world.add_child(self)
	var P := []
	for a in defs()[k]:
		P.append(Vector3(a[0], maxf(g.world.surface_y(a[0], a[1]), 0) + a[2], a[1]))
	var c: Curve3D = g.con.curve(P, false)
	var L := c.get_baked_length()
	var n := int(L/58.0)
	gold = L/31.0
	for j in n+1:
		var o := L*j/n
		var p := c.sample_baked(o, true)
		var q := c.sample_baked(minf(o+2, L), true)
		var r := c.sample_baked(maxf(o-2, 0), true)
		if k == 9: # the last course runs downhill, round the mountain
			p.y = lerpf(378.0, 40.0, pow(float(j)/n, .8))
		p.y = maxf(p.y, maxf(g.world.surface_y(p.x, p.z), 0) + (3.4 if k != 9 else 12.0))
		var m := MeshInstance3D.new()
		m.mesh = g.con.ring_mesh(4.6, .22)
		m.material_override = g.con.glow(Color(1,.8,.4), .5)
		add_child(m)
		m.position = p
		m.basis = Basis.looking_at((q-r).normalized()) * Basis(Vector3.RIGHT, PI*.5)
		rings.append({"p": p, "n": m, "d": (q-r).normalized()})
	_mark()
func _mark() -> void:
	for j in rings.size():
		var m: ShaderMaterial = rings[j].n.material_override
		var on: bool = j == i
		rings[j].n.visible = j >= i and j < i+3
		m.set_shader_parameter("col", Vector3(1.15,.62,.25) if on else Vector3(.55,.75,.8))
		m.set_shader_parameter("a", .95 if on else .35)
func tick(dt: float) -> void:
	if over_t >= 0:
		over_t += dt
		if over_t > 4.5:
			g.end_run()
		return
	if i > 0:
		t += dt
	var r: Dictionary = rings[i]
	var d: Vector3 = g.pl.position - r.p
	r.n.rotate_object_local(Vector3.UP, dt*.8)
	r.n.scale = Vector3.ONE*(1.0+.06*sin(Time.get_ticks_msec()*.008))
	var got := d.length() < 5.8
	var passed: bool = i + 1 < rings.size() and i > 0 and (g.pl.position.distance_to(rings[i+1].p) < 9.0 or (d.dot(r.d) > 5.0 and d.length() < 45.0))
	if got or passed:
		if got:
			g.snd.play("pin", .8, 1.0 + (i % 8)*.05)
			g.pl.spd = minf(g.pl.spd + 3.5, 48.0)
			g.pl.feathers = minf(g.pl.total, g.pl.feathers + .5)
			g.cam.kick = .35
		else:
			miss += 1
			t += 2.0
			g.snd.play("clang", .3, .7)
			g.ui.popup("漏过一个光环", "罚时两秒", 1.4)
		i += 1
		if i >= rings.size():
			finish()
			return
		_mark()
	lost = lost + dt if d.length() > 170 else 0.0
	if lost > 5.0:
		g.ui.tip("已离开航线，本次挑战结束。")
		g.end_run()
func finish() -> void:
	over_t = 0
	medal = 3 if t <= gold else (2 if t <= gold*1.25 else (1 if t <= gold*1.7 else 0))
	for q in rings:
		q.n.visible = false
	var F: Dictionary = g.save.F
	var k := "race%d" % id
	var best: float = F.get(k+"_t", 9999.0)
	if medal > 0:
		F[k] = maxi(int(F.get(k, 0)), medal)
	if t < best:
		F[k+"_t"] = t
	g.snd.play("j_medal" if medal > 0 else "tin", .9)
	g.ui.popup(["未获奖牌","铜牌","银牌","金牌"][medal], "%s　%.2f 秒%s" % [nm, t, "　新纪录" if t < best and best < 9000 else ""], 4.2)
	g.store()
func draw(ui, vs: Vector2) -> void:
	if over_t >= 0:
		return
	ui.txt(Vector2(vs.x*.5, 70), "%.1f" % t, 48, UI.PAPER, ui.title_f)
	ui.txt(Vector2(vs.x*.5, 102), "%s　%d / %d　金牌 %.0f 秒" % [nm, i, rings.size(), gold], 20, UI.PAPER)
	var p: Vector3 = rings[i].p
	if not g.cam.is_position_behind(p):
		return
	var l: Vector3 = g.cam.global_transform.affine_inverse() * p
	ui.txt(Vector2(vs.x*.5 + signf(l.x)*vs.x*.38, vs.y*.5), "›" if l.x > 0 else "‹", 90, UI.GOLD, ui.title_f)
