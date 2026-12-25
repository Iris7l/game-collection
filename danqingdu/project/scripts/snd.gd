extends Node
var pool: Array[AudioStreamPlayer] = []
var mus: AudioStreamPlayer; var mus2: AudioStreamPlayer; var cur := ""
var cache := {}; var last := {}
func _ready() -> void:
	process_mode = PROCESS_MODE_ALWAYS
	for i in 20:
		var p := AudioStreamPlayer.new(); add_child(p); pool.append(p)
	mus = AudioStreamPlayer.new(); mus2 = AudioStreamPlayer.new(); add_child(mus); add_child(mus2)
func _st(n: String) -> AudioStream:
	if not cache.has(n):
		var p := "res://assets/audio/%s.ogg" % n
		cache[n] = load(p) if ResourceLoader.exists(p) else null
	return cache[n]
func play(n: String, vol := 0.0, pitch := 1.0, vary := .08) -> void:
	var t := Time.get_ticks_msec()
	if t - last.get(n, -999) < 45: return
	last[n] = t
	var s := _st(n)
	if s == null: return
	for p in pool:
		if not p.playing:
			p.stream = s; p.volume_db = vol + linear_to_db(maxf(Game.opt.sfx, .0001)); p.pitch_scale = pitch * randf_range(1 - vary, 1 + vary); p.play(); return
func one(a: Array, vol := 0.0, pitch := 1.0) -> void: play(a.pick_random(), vol, pitch)
func music(n: String, fade := 1.4) -> void:
	if n == cur: return
	cur = n
	var old := mus; mus = mus2; mus2 = old
	var tw := create_tween().set_parallel()
	tw.tween_property(old, "volume_db", -60.0, fade); tw.chain().tween_callback(old.stop)
	if n == "": return
	var s := _st("bgm_" + n)
	if s == null: return
	if s is AudioStreamOggVorbis: s.loop = true
	mus.stream = s; mus.volume_db = -40; mus.play(); create_tween().tween_property(mus, "volume_db", _mv(), fade)
func _mv() -> float: return -7.0 + linear_to_db(maxf(Game.opt.music, .0001))
func refresh() -> void: mus.volume_db = _mv()
