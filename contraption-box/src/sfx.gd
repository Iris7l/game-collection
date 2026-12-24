extends Node
## 音效与音乐
var pool: Array[AudioStreamPlayer3D] = []; var ui: Array[AudioStreamPlayer] = []; var loops := {}
var m1: AudioStreamPlayer; var m2: AudioStreamPlayer; var cur := ""; var cache := {}; var pi := 0; var ui_i := 0
var vol_sfx := 1.0; var vol_mus := .7
func _ready() -> void:
	process_mode = PROCESS_MODE_ALWAYS
	for n in ["SFX", "Music"]:
		AudioServer.add_bus(); AudioServer.set_bus_name(AudioServer.bus_count - 1, n)
	var lim := AudioEffectLimiter.new(); AudioServer.add_bus_effect(0, lim)
	for i in 22:
		var p := AudioStreamPlayer3D.new(); p.unit_size = 22; p.max_db = 0; p.attenuation_model = AudioStreamPlayer3D.ATTENUATION_INVERSE_DISTANCE; p.bus = "SFX"; p.panning_strength = .6; add_child(p); pool.append(p)
	for i in 6: var p := AudioStreamPlayer.new(); p.bus = "SFX"; add_child(p); ui.append(p)
	m1 = AudioStreamPlayer.new(); m2 = AudioStreamPlayer.new()
	for m in [m1, m2]: m.bus = "Music"; m.volume_db = -60; add_child(m)
func get_s(n: String) -> AudioStream:
	if not cache.has(n):
		var s = load("res://assets/audio/%s.ogg" % n)
		if s is AudioStreamOggVorbis and (n.contains("loop") or n.begins_with("bgm")): s.loop = true
		cache[n] = s
	return cache[n]
func at(n: String, p: Vector3, db := 0.0, pitch := 1.0) -> void:
	var a := pool[pi]; pi = (pi + 1) % pool.size(); a.stream = get_s(n); a.global_position = p; a.volume_db = db; a.pitch_scale = maxf(.2, pitch); a.play()
func play(n: String, db := 0.0, pitch := 1.0) -> void:
	var a := ui[ui_i]; ui_i = (ui_i + 1) % ui.size(); a.stream = get_s(n); a.volume_db = db; a.pitch_scale = pitch; a.play()
func loop(n: String, v: float, pitch := 1.0) -> void:
	if not loops.has(n):
		if v <= .01: return
		var p := AudioStreamPlayer.new(); p.stream = get_s(n); p.bus = "SFX"; add_child(p); loops[n] = [p, 0.0]; p.volume_db = -60; p.play()
	loops[n][1] = v; loops[n][0].pitch_scale = pitch
func stop_loops() -> void: for k in loops: loops[k][1] = 0.0
func music(n: String) -> void:
	if n == cur: return
	cur = n; var t := m1; m1 = m2; m2 = t; m1.stream = get_s(n); m1.play()
func _process(dt: float) -> void:
	AudioServer.set_bus_volume_db(AudioServer.get_bus_index("SFX"), linear_to_db(maxf(vol_sfx, .001)))
	AudioServer.set_bus_volume_db(AudioServer.get_bus_index("Music"), linear_to_db(maxf(vol_mus, .001)))
	m1.volume_db = move_toward(m1.volume_db, -7, dt * 30); m2.volume_db = move_toward(m2.volume_db, -60, dt * 30)
	if m2.volume_db < -55 and m2.playing: m2.stop()
	for k in loops: loops[k][0].volume_db = move_toward(loops[k][0].volume_db, linear_to_db(maxf(loops[k][1], .001)) - 6, dt * 90)
