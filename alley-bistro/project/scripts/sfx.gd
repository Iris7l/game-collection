class_name Sfx extends Node
var pool: Array[AudioStreamPlayer] = []
var loops := {}
var music: AudioStreamPlayer
var mus_name := ""
var vol_m := 0.7
var vol_s := 0.9
var cache := {}
func _ready() -> void:
	process_mode = Node.PROCESS_MODE_ALWAYS
	for i in 14:
		var p := AudioStreamPlayer.new(); add_child(p); pool.append(p)
	music = AudioStreamPlayer.new(); add_child(music)
func _stream(n: String) -> AudioStream:
	if not cache.has(n):
		var p := "res://assets/audio/%s.ogg" % n
		cache[n] = load(p) if ResourceLoader.exists(p) else null
	return cache[n]
func hit(n: String, vol := 1.0, pitch := 1.0, vary := 0.06) -> void:
	var s := _stream(n)
	if s == null: return
	for p in pool:
		if not p.playing:
			p.stream = s; p.volume_db = linear_to_db(maxf(0.001, vol * vol_s)); p.pitch_scale = pitch * randf_range(1 - vary, 1 + vary); p.play(); return
func loop(n: String, vol: float) -> void:
	if not loops.has(n):
		var s := _stream(n)
		if s == null: return
		if s is AudioStreamOggVorbis: s.loop = true
		var p := AudioStreamPlayer.new(); add_child(p); p.stream = s; p.volume_db = -60; loops[n] = [p, 0.0]
	loops[n][1] = vol
func bgm(n: String) -> void:
	if n == mus_name: return
	mus_name = n
	var tw := create_tween()
	if music.playing: tw.tween_property(music, "volume_db", -50.0, 0.8)
	tw.tween_callback(func():
		var s := _stream(n)
		music.stop()
		if s == null: return
		if s is AudioStreamOggVorbis: s.loop = true
		music.stream = s; music.volume_db = -30; music.play())
	tw.tween_property(music, "volume_db", _mdb(), 1.0)
func _mdb() -> float: return linear_to_db(maxf(0.001, vol_m * 0.55))
func refresh() -> void: music.volume_db = _mdb()
func _process(dt: float) -> void:
	for k in loops:
		var p: AudioStreamPlayer = loops[k][0]; var v: float = loops[k][1] * vol_s
		var c := db_to_linear(p.volume_db); c = lerpf(c, v, 1.0 - exp(-6.0 * dt)); p.volume_db = linear_to_db(maxf(0.0008, c))
		if v > 0.01 and not p.playing: p.play()
		elif v <= 0.01 and c < 0.004 and p.playing: p.stop()
