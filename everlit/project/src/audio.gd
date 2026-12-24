extends Node
var bus := {"mus":.7,"sfx":.8}
var pool := []; var pi := 0
var a: AudioStreamPlayer; var b: AudioStreamPlayer; var amb: AudioStreamPlayer
var cur := ""; var last := {}; var acur := ""
func _ready()->void:
	process_mode=PROCESS_MODE_ALWAYS
	for i in 20: var p:=AudioStreamPlayer.new(); add_child(p); pool.append(p)
	a=AudioStreamPlayer.new(); b=AudioStreamPlayer.new(); amb=AudioStreamPlayer.new()
	for q in [a,b,amb]: add_child(q); q.volume_db=-60
func st(n:String)->AudioStream:
	var p:="res://audio/%s.ogg"%n; return load(p) if ResourceLoader.exists(p) else null
func play(n:String,vol:=0.0,pitch:=1.0,vary:=.08)->void:
	var t:=Time.get_ticks_msec(); if last.has(n) and t-last[n]<45: return
	last[n]=t; var s:=st(n); if s==null or bus.sfx<=0.01: return
	var p:AudioStreamPlayer=pool[pi]; pi=(pi+1)%pool.size(); p.stream=s; p.volume_db=vol+linear_to_db(bus.sfx)-4; p.pitch_scale=pitch*randf_range(1-vary,1+vary); p.play()
func at(n:String,pos:Vector2,ear:Vector2,vol:=0.0,pitch:=1.0)->void:
	var d:=pos.distance_to(ear); if d<760: play(n,vol-d*.028,pitch)
func music(n:String)->void:
	if n==cur: return
	cur=n; var t:=a; a=b; b=t
	if n!="": var s:=st("m_"+n); if s: s.loop=true; a.stream=s; a.volume_db=-50; a.play()
func ambience(n:String)->void:
	if n==acur: return
	acur=n
	if n=="": amb.stop()
	else: var s:=st("a_"+n); s.loop=true; amb.stream=s; amb.volume_db=-40; amb.play()
func _process(dt:float)->void:
	var g:=linear_to_db(maxf(bus.mus,.0001))-9
	a.volume_db=move_toward(a.volume_db,g if cur!="" else -60.0,dt*26); b.volume_db=move_toward(b.volume_db,-60,dt*22); if b.volume_db<=-59 and b.playing: b.stop()
	amb.volume_db=move_toward(amb.volume_db,linear_to_db(maxf(bus.sfx,.0001))-8,dt*20)
