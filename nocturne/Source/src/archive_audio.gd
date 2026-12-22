extends RefCounted
## Tiny original, offline in-world recordings. Rendering is presentation only.
const RATE:=22050
const CATALOG={
	"memory_tape":{"name":"零站的报站音","notes":[146.8,196.0,220.0,196.0,130.8,146.8,0.0,98.0],"step":0.28},
	"restored_reel":{"name":"旧线回拨","notes":[123.5,164.8,185.0,246.9,0.0,164.8,138.6,123.5],"step":0.42}
}
static func stream(id:String)->AudioStreamWAV:
	if not CATALOG.has(id): return null
	var row:Dictionary=CATALOG[id]
	var step:float=float(row.step)
	var frames:=int(RATE*step*row.notes.size())
	var pcm:=PackedByteArray()
	pcm.resize(frames*2)
	for n in range(frames):
		var t:=float(n)/RATE
		var slot:=mini(row.notes.size()-1,int(t/step))
		var local:=fmod(t,step)
		var f:=float(row.notes[slot])
		var envelope:=minf(local*90.0,1.0)*clampf((step-local)*8.0,0.0,1.0)
		var v:=0.0
		if f>0: v=(sin(TAU*f*t)+0.24*sin(TAU*(f*2.01)*t)+0.1*sin(TAU*(f*3.99)*t))*envelope*0.16
		var grit:=sin(TAU*847.0*t)*sin(TAU*23.0*t)*0.004
		pcm.encode_s16(n*2,roundi(clampf(v+grit,-1.0,1.0)*32767.0))
	var a:=AudioStreamWAV.new()
	a.format=AudioStreamWAV.FORMAT_16_BITS
	a.mix_rate=RATE
	a.data=pcm
	return a
