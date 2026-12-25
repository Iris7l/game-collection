extends "res://tests/arc.gd"
func _ready() -> void:
	Main.boot = {"seed": 7, "start": 1}
	m = Main.new()
	add_child(m)
	m.set_process(false)
	var x := a(0)
	tele(x, Region.GATES[1] + Vector3(-4, 0, 8))
	var g: Actor
	for o in G.actors.values(): if o.p.squad == "西门": g = o
	x.brain.command({"k": "打", "t": g.p.id})
	await run(90, func(): return x.p.down)
	for i in 8:
		await run(4)
		print(x.p.note, " ", x.brain.robbed, x.brain.claimed.keys(), x.p.wanted, " carrier ", x.carrier)
		for o in Actor.near(x.position, 16.0): if o != x: print("   ", o.p.name, o.p.role, o.p.squad, " ", Actor.S.keys()[o.st], " ", o.brain.act.get("k"), " foe ", o.foe.p.name if o.foe else "", " ", o.brain.hates(x) if o.brain.has_method("hates") else o.hates(x))
	get_tree().quit()
