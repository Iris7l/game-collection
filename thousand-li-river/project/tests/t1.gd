extends SceneTree
func _init():
	for ch in 4:
		var s=Sim.new(); s.start(ch,1); s.pop=500; var k=D.CH[ch].wonder; var n=0; var why={}; var ex=null
		for y in range(1,94): for x in range(1,94):
			var r=s.best_rot(k,x,y,0); var e=s.can_place(k,x,y,r)
			if e=="": n+=1; if ex==null: ex=[x,y,r]
			why[e]=why.get(e,0)+1
		var dep=[0,0]; for v in s.w.dep: if v>0: dep[v-1]+=1
		var land=0; for i in 96*96: if s.w.water[i]==0: land+=1
		var y=s.blds[1]; print(ch," ",k," 可选位 ",n," ",ex," 县衙 ",y.x,",",y.y," h ",y.h," 矿 ",dep," 陆地 ",land," 树 ",s.w.trees0," ",why)
		var t=Time.get_ticks_usec(); for i in 400: s.step(0.25)
		print("  step us ",(Time.get_ticks_usec()-t)/400)
	quit()
