class_name Snd extends Node
var on := {}            # looped players
var vol := {"m": .8, "s": .9}
var want := {}
var pool: Array[AudioStreamPlayer] = []
var pi := 0
var cache := {}
var started := false
const STEMS := ["m_base","m_west","m_south","m_north","m_east","m_race"]
const LOOPS := ["wind_lo","wind_hi","sea","birds","night","rain","skim","rush","purr","gallop"]
func st(n: String) -> AudioStream:
	if not cache.has(n):
		cache[n] = load("res://assets/%s/%s.ogg" % ["mus" if n[1] == "_" else "snd", n])
	return cache[n]
func _ready() -> void:
	for b in ["Music","Sfx"]:
		AudioServer.add_bus()
		AudioServer.set_bus_name(AudioServer.bus_count-1, b)
	for i in 14:
		var p := AudioStreamPlayer.new()
		p.bus = "Sfx"
		add_child(p)
		pool.append(p)
	for n in STEMS + ["m_storm"] + LOOPS:
		var p := AudioStreamPlayer.new()
		var s: AudioStreamOggVorbis = st(n)
		s.loop = true
		p.stream = s
		p.volume_db = -80
		p.bus = "Music" if n[1] == "_" else "Sfx"
		add_child(p)
		on[n] = p
		want[n] = 0.0
	apply_vol()
func apply_vol() -> void:
	AudioServer.set_bus_volume_db(AudioServer.get_bus_index("Music"), linear_to_db(maxf(.0001, vol.m)))
	AudioServer.set_bus_volume_db(AudioServer.get_bus_index("Sfx"), linear_to_db(maxf(.0001, vol.s)))
func start() -> void:
	if started:
		return
	started = true
	for n in on:
		on[n].play()
func play(n: String, v := 1.0, pitch := 1.0) -> void:
	var p := pool[pi]
	pi = (pi+1) % pool.size()
	p.stream = st(n)
	p.volume_db = linear_to_db(maxf(.001, v))
	p.pitch_scale = pitch
	p.play()
func at(n: String, p: Vector3, ear: Vector3, r := 60.0, v := 1.0, pitch := 1.0) -> void:
	var d := p.distance_to(ear)
	if d < r:
		play(n, v * pow(1.0 - d/r, 1.5), pitch)
func lvl(n: String, v: float) -> void:
	want[n] = v
func tick(dt: float) -> void:
	for n in on:
		var p: AudioStreamPlayer = on[n]
		var c := db_to_linear(p.volume_db)
		var k := 1.1 if n[1] == "_" else 4.0
		c = Lib.damp(c, want[n], k, dt)
		p.volume_db = linear_to_db(maxf(.00012, c))
