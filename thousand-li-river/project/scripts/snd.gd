class_name Snd
extends Node
## 音乐、环境声、音效
static var me:Snd; static var vol:={"bgm":0.7,"sfx":0.8,"amb":0.7}
var pool:=[]; var bg:=[]; var cur:=""; var bi:=0; var amb:={}; var cache:={}; var last:={}; var note_:=0; var notet:=0.0; var gapt:=0.0
func _ready():
	me=self; process_mode=Node.PROCESS_MODE_ALWAYS
	for i in 14: var p=AudioStreamPlayer.new(); add_child(p); pool.append(p)
	for i in 2: var p=AudioStreamPlayer.new(); p.volume_db=-80; add_child(p); bg.append(p)
	for k in ["river","rain","market","birds","night","wind"]:
		var p=AudioStreamPlayer.new(); var s=snd("amb_"+k); s.loop=true; p.stream=s; p.volume_db=-80; add_child(p); amb[k]=[p,0.0,0.0]
func snd(n:String)->AudioStream:
	if not cache.has(n): var p="res://assets/audio/%s.ogg"%n; cache[n]=load(p) if ResourceLoader.exists(p) else null
	return cache[n]
static func play(n:String,v:=0.0,pitch:=1.0,cool:=0.05):
	if me==null or vol.sfx<=0.01: return
	var t=Time.get_ticks_msec()*0.001; if me.last.has(n) and t-me.last[n]<cool: return
	var s=me.snd(n); if s==null: return
	me.last[n]=t
	for p in me.pool: if not p.playing: p.stream=s; p.volume_db=v+linear_to_db(vol.sfx); p.pitch_scale=pitch; p.play(); return
static func ui(n:String): play("ui_"+n,-9.0 if n=="hover" else -2.0,randf_range(0.97,1.03),0.04)
static func pluck(up:=true): # 连续营造时，音阶依次上行
	if me==null: return
	var t=Time.get_ticks_msec()*0.001
	if t-me.notet>1.4: me.note_=randi()%4
	else: me.note_=(me.note_+(1 if randf()<0.72 else 2))%12
	me.notet=t; play("pluck%d"%me.note_,-3.0,1.0,0.03)
static func jingle(n:String): play("jingle_"+n,0.0,1.0,0.5)
func music(n:String):
	if n==cur: return
	cur=n; bi=1-bi; var p=bg[bi]; var s=snd("bgm_"+n)
	if s==null: return
	s.loop=true; p.stream=s; p.play()
func ambience(d:Dictionary): for k in amb: amb[k][2]=float(d.get(k,0.0))
func _process(dt:float):
	dt=dt/maxf(Engine.time_scale,0.01) if Engine.time_scale>0 else 0.016
	for i in 2:
		var tgt=linear_to_db(maxf(vol.bgm*0.75,0.0001)) if i==bi and cur!="" else -60.0; bg[i].volume_db=move_toward(bg[i].volume_db,tgt,dt*22.0)
		if bg[i].volume_db<=-59 and bg[i].playing: bg[i].stop()
	for k in amb:
		var a=amb[k]; a[1]=move_toward(a[1],a[2],dt*0.6); var on=a[1]>0.01 and vol.amb>0.01
		if on and not a[0].playing: a[0].play()
		if not on and a[0].playing: a[0].stop()
		if on: a[0].volume_db=linear_to_db(a[1]*vol.amb)
