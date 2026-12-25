extends "res://tests/arc.gd"
func _ready() -> void:
	Main.boot = {"seed": 7, "start": 1}
	m = Main.new()
	add_child(m)
	m.set_process(false)
	var c := Vector3(238, 0, 196)
	for i in G.us().size(): tele(a(i), c + Vector3(i, 0, 0))
	G.stock = {"木料": 200, "废铁": 120, "口粮": 60, "绷带": 20}
	var k := 0
	for n in ["仓棚", "卤井", "盐池", "苗圃", "灶房", "织棚", "冶炉"]:
		m.world_api.put(n, World.on_ground(c + Vector3((k % 3) * 13 - 13, 0, (k / 3) * 13 - 13)), 0.0, true)
		k += 1
	G.store = {}
	for i in 8:
		await run(12)
		print("—— ", G.store, " 口粮", G.count("口粮"))
		for p in G.us():
			var x := G.act(p.id)
			print("   ", p.name, " ", p.note, " ", Actor.S.keys()[x.st], " ", x.position.round(), " act ", x.brain.act.get("k"), "/", x.brain.act.get("job"), " at ", x.brain.act.get("at"), " t ", x.brain.act.get("t"), "/", x.brain.act.get("need"), " 令 ", x.brain.order)
	get_tree().quit()
