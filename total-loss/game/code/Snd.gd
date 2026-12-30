class_name Snd
extends Node3D
var bank := {}; var pool: Array[AudioStreamPlayer3D] = []; var ui: Array[AudioStreamPlayer] = []; var i := 0; var u := 0; var last := {}; var ear := AudioListener3D.new()
var ma := AudioStreamPlayer.new(); var mb := AudioStreamPlayer.new(); var cur := ""; var lp: AudioEffectLowPassFilter; var cut := 20000.; var want_cut := 20000.; var pit := 1.; var want_pit := 1.; var vol := {"master": .9, "music": .75, "sfx": .9}; var beat_t := 0.; var on_beat: Callable = func(): pass
const BPM := {"title": 80, "hub": 100, "ch1a": 110, "ch1b": 129, "ch2a": 95, "ch2b": 145, "ch3a": 110, "ch3b": 112, "ch4a": 140, "ch4b": 87, "ch5a": 120, "ch5b": 88, "ch6a": 154, "ch6b": 120, "boss": 170, "boss2": 155, "final": 189, "night": 180, "credits": 93.5, "ch1c": 120, "ch2c": 95, "ch3c": 110, "ch4c": 110, "ch5c": 87, "ch6c": 100, "ch7a": 80, "ch7b": 87, "ch7c": 120, "drive": 120, "boss3": 150, "boss4": 139.5, "boss5": 139.5, "zero": 150, "night2": 143, "night3": 130, "night4": 127, "night5": 102, "night6": 128, "night7": 137, "night8": 78, "shop": 83.5, "codex": 130, "ending": 120}
const QUIET := {"gl": -3., "rail": -3.5, "harpoon": -2.5, "whistle": -5., "tray": -2., "flame": -9., "soda": -10., "saw": -7., "tommy": -4., "silenced": -4., "skid": -12., "wrench": -8., "zap": -5., "impact": -9., "step": -14., "ui_move": -8., "empty": -4., "spot": -10., "smg": -5., "lmg": -4., "rifle": -4., "pistol": -4., "nail": -5., "kill": -3., "door": -6., "clink": -8.}
func _ready():
	for b in ["Music", "Sfx"]: AudioServer.add_bus(); AudioServer.set_bus_name(AudioServer.bus_count - 1, b)
	lp = AudioEffectLowPassFilter.new(); lp.cutoff_hz = 20000; AudioServer.add_bus_effect(AudioServer.get_bus_index("Music"), lp); var lim := AudioEffectHardLimiter.new(); AudioServer.add_bus_effect(0, lim)
	for f in ResourceLoader.list_directory("res://audio/sfx"):
		if f.ends_with(".wav"): var n := f.trim_suffix(".wav"); var k := n.substr(0, n.rfind("_")); if not bank.has(k): bank[k] = []
		if f.ends_with(".wav"): var n := f.trim_suffix(".wav"); bank[n.substr(0, n.rfind("_"))].append(load("res://audio/sfx/" + f))
	for k in 30: var p := AudioStreamPlayer3D.new(); p.bus = "Sfx"; p.unit_size = 26.; p.max_db = 0.; p.attenuation_filter_cutoff_hz = 20500; p.panning_strength = .7; add_child(p); pool.append(p)
	for k in 6: var p := AudioStreamPlayer.new(); p.bus = "Sfx"; add_child(p); ui.append(p)
	add_child(ear); ear.make_current()
	for m in [ma, mb]: m.bus = "Music"; add_child(m)
func apply(): 
	for q in [["Master", "master"], ["Music", "music"], ["Sfx", "sfx"]]: var b := AudioServer.get_bus_index(q[0]); AudioServer.set_bus_volume_db(b, linear_to_db(maxf(vol[q[1]], .0001))); AudioServer.set_bus_mute(b, vol[q[1]] < .01)
func play(n: String, p = null, v := 1., r := 1.):
	if not bank.has(n): return
	var now := Time.get_ticks_msec(); if now - last.get(n, -999) < 28: return
	last[n] = now; var st: AudioStream = bank[n][randi() % bank[n].size()]; var db: float = linear_to_db(v) + QUIET.get(n, 0.); var pt := randf_range(.94, 1.06) * r * (1. if want_pit > .9 else .62)
	if p is Vector2 and p != Vector2.ZERO: var a := pool[i]; i = (i + 1) % pool.size(); a.stream = st; a.volume_db = db; a.pitch_scale = pt; a.position = Vector3(p.x, 0, p.y); a.play()
	else: var a := ui[u]; u = (u + 1) % ui.size(); a.stream = st; a.volume_db = db; a.pitch_scale = pt; a.play()
func music(n: String, fade := .8):
	if n == cur: return
	cur = n; var old := ma; ma = mb; mb = old
	var tw := create_tween(); tw.tween_property(mb, "volume_db", -50., fade); tw.tween_callback(mb.stop)
	if n != "" and ResourceLoader.exists("res://audio/music/%s.ogg" % n): var s: AudioStreamOggVorbis = load("res://audio/music/%s.ogg" % n); s.loop = true; ma.stream = s; ma.volume_db = -30.; ma.play(); var t2 := create_tween(); t2.tween_property(ma, "volume_db", 0., fade * .6); beat_t = 0.
func muffle(on: bool): want_cut = 420. if on else 20000.
func _process(d):
	cut = lerpf(cut, want_cut, 1. - exp(-d * (9. if want_cut < cut else 4.))); lp.cutoff_hz = cut; pit = lerpf(pit, want_pit, 1. - exp(-d * 9.)); if ma.playing: ma.pitch_scale = maxf(.05, pit)
	if ma.playing: var b: float = 60. / BPM.get(cur, 120); var q := int(ma.get_playback_position() / b); if q != int(beat_t): beat_t = q; on_beat.call()
