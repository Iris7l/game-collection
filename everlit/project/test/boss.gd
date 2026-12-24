extends "res://test/base.gd"
# 机器人打头目：同一套简单操作，不同阶段的装备
const S := {"king":[["sword_iron","bow_iron"],"iron",140,60,["boots"]],"keeper":[["sword_frost","bow_frost"],"iron",200,60,["boots","cloudjar"]],"myco":[["sword_fungal","tomb_axe"],"fungal",240,80,["boots","cloudjar","cape"]],"golem":[["sword_crystal","spore_staff"],"crystal",300,100,["boots","cloudjar","cape","band"]],"worm":[["crystal_bow","sword_crystal"],"crystal",360,120,["boots","cloudjar","cape","band","shell"]],"eater":[["sword_dawn","bow_dawn"],"dawn",400,160,["boots2","cape","medal","necklace","shell"]]}
var inp := {}; var hp0 := 0.0; var lost := 0.0; var dodge := 0.0; var tk := 0
func bot()->Dictionary:
	g.ui.capture=false; var p=g.pl; var i:={"x":0.0,"jp":false,"jh":false,"down":false,"dash":false,"use":true,"usep":true,"alt":false}
	if g.bosses.is_empty(): return i
	var b=g.bosses[0]; var d:Vector2=b.p-p.p; g.mouse=b.p; if b.k=="worm" and b.p.distance_to(p.p)>260: g.mouse=b.p
	if b.shield>0 and g.motes.size()>0: var m:Vector2=g.motes[0]; i.x=signf(m.x-p.p.x) if absf(m.x-p.p.x)>8 else 0.0; i.jp=tk%14==0; i.jh=tk%14<11; i.down=m.y>p.p.y+30; tk+=1; return i
	var near:=absf(d.x)<130; p.sel=0 if near or b.k in ["golem"] else 1; tk+=1
	var danger:=false
	for q in g.projs: if not q.m and q.p.distance_to(p.p)<90 and (p.p-q.p).dot(q.v)>0: danger=true
	for q in b.tele: if absf(q.x-p.p.x)<34: i.x=1.0 if p.p.x>q.x else -1.0
	if b.k in ["king","myco","golem","keeper"]:
		if i.x==0: i.x=signf(d.x) if absf(d.x)>85 else (-signf(d.x) if absf(d.x)<48 else 0.0)
		if absf(d.x)<60 and b.v.y<-50: i.x=-signf(d.x)
	else: if i.x==0: i.x=signf(sin(tk*.02))
	if b.st in ["chop","punch","slam","up","tired"] and b.k!="king" and b.s<.9 and absf(d.x)<170 and b.st!="tired": i.x=-signf(d.x) if absf(d.x)>14 else 1.0
	if b.k=="king" and b.st in ["up","slam"] and absf(d.x)<90: i.x=-signf(d.x) if d.x!=0 else 1.0
	if b.st in ["spin","charge"] and absf(d.x)<150 and dodge<=0: i.jp=true; dodge=.5; i.dash=true
	if b.k in ["worm","eater"] and d.length()<110 and dodge<=0: i.dash=true; i.jp=true; dodge=.5
	if p.p.x<b.home.x-480: i.x=1.0
	if p.p.x>b.home.x+480: i.x=-1.0
	if danger and dodge<=0: i.jp=true; dodge=.5; i.dash=randf()<.5
	dodge-=1/60.0; i.jh=dodge>.2
	if p.hp<p.maxhp()*.45 and p.potcd<=0: g.ui.quick("heal")
	return i
func run()->void:
	await g.new_game(4242); g.ui.mode=""; g.set_process(false); var ks:=OS.get_environment("B").split(",")
	for k in ks:
		for tr in int(OS.get_environment("N") if OS.has_environment("N") else "3"):
			g.enemies=[]; g.projs=[]; g.drops=[]; g.bosses=[]; g.motes=[]; g.time=.8 if k=="eater" else .4; var c:Array=S[k]; var p=g.pl; p.inv.fill(null); for q in p.eq: p.eq[q]=null
			p.dead=0; p.buffs={}; p.bhp=c[2]; p.bmp=c[3]; for i in 5: g.embers[i]=i<D.BORDER.find(k); 
			p.inv[0]={"id":c[0][0],"c":1,"pre":0}; p.inv[1]={"id":c[0][1],"c":1,"pre":0}; p.inv[2]={"id":"arrow","c":900,"pre":0}; p.inv[3]={"id":"p_heal","c":9,"pre":0}
			for sl in ["head","body","legs"]: p.eq[sl]={"id":c[1]+"_"+sl,"c":1,"pre":0}
			for i in c[4].size(): p.eq["a%d"%i]={"id":c[4][i],"c":1,"pre":0}
			p.eq.lamp={"id":"lamp1","c":1,"pre":0}; var s:Vector2i=g.world.sites[k]; p.pos_reset(s+Vector2i(9,-1 if k!="king" else 0)); p.recalc(); p.hp=p.maxhp(); p.mp=p.maxmp(); g.boss_kills={}; g.won=false; g.hitstop=0
			g.zone=g.zone_at(p.p); if not g.summon(k,false): print(k," 召唤失败"); break
			var b=g.bosses[0]; var t:=0.0; var tot:=0.0; var ph:float=p.hp; tk=0; var sts:={}
			while t<150 and not g.bosses.is_empty() and p.dead<=0:
				g.step(1/60.0,bot()); t+=1/60.0; tot+=maxf(0,ph-p.hp); ph=p.hp; sts[b.st]=sts.get(b.st,0)+1
				if int(t*60)%600==0: await get_tree().process_frame
			print("%s 第%d次: %s 用时%.0f秒 受伤%d(上限%d) 剩余%d/%d 位置%s"%[k,tr,"死亡" if p.dead>0 else ("胜" if g.boss_kills.has(k) else "未完"),t,tot,p.maxhp(),b.hp,b.mhp,(b.p/16).round()-Vector2(s)]," ",sts.keys())
	get_tree().quit()
