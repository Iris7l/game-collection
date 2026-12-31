extends Node
# 全局：存档、设置、音频、模型与材质缓存
const COLS := [Color("ff2e88"), Color("19e3ff"), Color("ffd21f"), Color("b45cff"), Color("7dff3a"), Color("ff5a1f"), Color("e8f4ff")]
var save := {}
var rng := RandomNumberGenerator.new()
var f_head: Font
var f_num: Font
var f_body: Font
var models := {}
var toon: ShaderMaterial
var ink: ShaderMaterial
var tex := {}
var bot := false
var shot_dir := ""
var args := {}

func _ready() -> void:
	process_mode = Node.PROCESS_MODE_ALWAYS
	for a in OS.get_cmdline_user_args():
		var kv := a.split("=")
		args[kv[0]] = kv[1] if kv.size() > 1 else "1"
	bot = args.has("bot")
	rng.randomize()
	if args.has("seed"): rng.seed = int(args.seed)
	f_head = load("res://assets/fonts/head.ttf")
	f_num = load("res://assets/fonts/Bangers.ttf")
	f_body = load("res://assets/fonts/body.ttf")
	f_num.fallbacks = [f_head]
	f_head.fallbacks = [f_body]
	toon = ShaderMaterial.new(); toon.shader = load("res://shaders/toon.gdshader")
	ink = ShaderMaterial.new(); ink.shader = load("res://shaders/ink.gdshader")
	toon.next_pass = ink
	load_save()
	setup_audio()

func t(n: String) -> Texture2D:
	if not tex.has(n): tex[n] = load("res://assets/art/%s" % (n if n.contains(".") else n + ".webp"))
	return tex[n]

func icon(i: int) -> AtlasTexture:
	var a := AtlasTexture.new(); a.atlas = t("icons.png")
	# 图集左半为 A 组，右半为 B 组
	var g := i / 16; var k := i % 16
	a.region = Rect2((k % 4 + g * 4) * 160, (k / 4) * 160, 160, 160)
	return a

func mesh(n: String) -> Mesh:
	if not models.has(n):
		var s: Node = (load("res://assets/models/%s.glb" % n) as PackedScene).instantiate()
		var q: Array[Node] = [s]
		while q:
			var c: Node = q.pop_back()
			if c is MeshInstance3D: models[n] = c.mesh; break
			q.append_array(c.get_children())
		s.free()
	return models[n]

func model(n: String, own := false) -> MeshInstance3D:
	var m := MeshInstance3D.new(); m.mesh = mesh(n)
	m.material_override = mat() if own else toon
	m.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	return m

func mat(haze := 0.0, w := 3.0) -> ShaderMaterial:
	var a: ShaderMaterial = toon.duplicate()
	if haze > 0.0: a.set_shader_parameter("haze", haze)
	var b: ShaderMaterial = ink.duplicate(); b.set_shader_parameter("width", w); a.next_pass = b
	return a

# ---------- 存档 ----------
const DEF := {"scrap": 0, "up": {}, "pilots": ["moxie"], "pilot": "moxie", "heat": {}, "best": {}, "runs": 0, "wins": 0, "stickers": [], "seen": {}, "cleared": 0,
	"kills": 0, "mods": {}, "vol_m": 0.7, "vol_s": 0.8, "shake": 1.0, "auto_dead": false, "diff": 1, "hitbox": true, "full": false, "flash": true, "touch": 1.2}

func load_save() -> void:
	save = DEF.duplicate(true)
	if args.has("fresh") or bot: return
	var f := FileAccess.open("user://save.json", FileAccess.READ)
	if f:
		var d = JSON.parse_string(f.get_as_text())
		if d is Dictionary:
			for k in d: if save.has(k): save[k] = d[k]

func store() -> void:
	if bot: return
	var f := FileAccess.open("user://save.json", FileAccess.WRITE)
	if f: f.store_string(JSON.stringify(save))

func up(k: String) -> int: return int(save.up.get(k, 0))
func heat(k: String) -> int: return int(save.heat.get(k, 0))

# ---------- 音频 ----------
var pool: Array[AudioStreamPlayer] = []
var pi := 0
var snd := {}
var last := {}
var mus: AudioStreamPlayer
var mut: AudioStreamPlayer
var mname := ""
var bpm := 120.0
var mlen := 1.0
var mt := 0.0        # 音乐时钟（秒）
var layer := 1.0     # 0 = 闷，1 = 全开
var duck := 1.0
const BPM := {"stage1": 150.0, "stage2": 150.0, "stage3": 161.2, "stage4": 150.0, "stage5": 170.0, "boss": 170.0, "final": 180.1, "menu": 110.0}

func setup_audio() -> void:
	for i in 20:
		var p := AudioStreamPlayer.new(); add_child(p); pool.append(p)
	mus = AudioStreamPlayer.new(); mut = AudioStreamPlayer.new(); add_child(mus); add_child(mut)

func sfx(n: String, vol := 0.0, pitch := 1.0, gap := 45) -> void:
	var now := Time.get_ticks_msec()
	if now - int(last.get(n, -9999)) < gap: return
	last[n] = now
	if not snd.has(n):
		var p := "res://assets/audio/%s.ogg" % n
		snd[n] = load(p) if ResourceLoader.exists(p) else null
	if snd[n] == null or save.vol_s <= 0.01: return
	var a: AudioStreamPlayer = pool[pi]; pi = (pi + 1) % pool.size()
	a.stream = snd[n]; a.volume_db = vol + linear_to_db(save.vol_s); a.pitch_scale = pitch; a.play()

func music(n: String) -> void:
	if n == mname: return
	mname = n; bpm = BPM[n]; mt = 0.0
	mus.stop(); mut.stop()
	var s: AudioStreamOggVorbis = load("res://assets/audio/m_%s.ogg" % n); s.loop = true
	mlen = s.get_length()
	mus.stream = s; mus.play()
	var p := "res://assets/audio/n_%s.ogg" % n
	if ResourceLoader.exists(p):
		var q: AudioStreamOggVorbis = load(p); q.loop = true; mut.stream = q; mut.play()

func _process(dt: float) -> void:
	mt += dt
	duck = move_toward(duck, 1.0, dt * 1.2)
	var v: float = save.vol_m * duck * 0.8
	var has_m := mut.playing
	mus.volume_db = linear_to_db(maxf(0.0001, v * (layer if has_m else 1.0)))
	if has_m: mut.volume_db = linear_to_db(maxf(0.0001, v * (1.0 - layer) * 0.95))

func fmt(n: int) -> String:
	var s := str(n); var o := ""
	while s.length() > 3: o = "," + s.right(3) + o; s = s.left(-3)
	return s + o

# 中文排版：标点不落在行首，左引号不留在行尾
func wrap(s: String, f: Font, sz: int, w: float) -> String:
	var out := ""
	for par in s.split("\n"):
		var line := ""
		for ch in par:
			if line != "" and f.get_string_size(line + ch, HORIZONTAL_ALIGNMENT_LEFT, -1, sz).x > w:
				var keep := ""
				if "，。！？；：、”’）…".contains(ch) or "“‘（".contains(line.right(1)):
					keep = line.right(1); line = line.left(-1)
					while line != "" and ("，。！？；：、”’）…".contains(keep.left(1)) or "“‘（".contains(line.right(1))):
						keep = line.right(1) + keep; line = line.left(-1)
				out += line + "\n"; line = keep
			line += ch
		out += line + "\n"
	return out.trim_suffix("\n")
