extends Node
## 随机操作主场景：f=存档 n=帧数 sd=种子
var A:={"f":"/tmp/c0.sav","n":"1500","sd":"1","new":"-1"}; var M:Main; var R:=RandomNumberGenerator.new()
func _ready():
	for a in OS.get_cmdline_user_args():
		var p=a.split("=",true,1); if p.size()==2: A[p[0]]=p[1]
	R.seed=int(A.sd); M=load("res://scenes/main.tscn").instantiate(); add_child(M); await get_tree().process_frame
	if int(A.new)>=0: M.begin(int(A.new),R.randi()%3)
	else: var s=Sim.new(); s.load_from(FileAccess.open(A.f,FileAccess.READ).get_var()); M._open(s,s.ch)
	var st={}; var T=Time.get_ticks_msec(); var mx=0
	for i in int(A.n):
		var t0=Time.get_ticks_usec(); await get_tree().process_frame; mx=maxi(mx,Time.get_ticks_usec()-t0)
		if M.sim==null: M.enter(0); continue
		if i%6==0: act(st)
		M.set_speed(4)
		if M.ui.modals.size()>0 and R.randf()<0.5: 
			if M.ui.modals.size()>0 and M.wint<=0: M.ui.unmodal()
	print("actions ",st," 年 ",M.sim.year if M.sim else 0," 人 ",M.sim.pop if M.sim else 0," ms/frame ",(Time.get_ticks_msec()-T)/float(A.n)," max ",mx/1000," ags ",M.view.ag.size() if M.view else 0); get_tree().quit()
func act(st:Dictionary):
	var a=["pick","tool","tool","place","place","drag","over","panel","follow","key","cat","ev","offer","demo","undo","save"][R.randi()%16]; st[a]=st.get(a,0)+1
	var bl=M.sim.blds.keys(); M.cam.jump(Vector2(M.sim.blds[1].x+R.randf_range(-22,22),M.sim.blds[1].y+R.randf_range(-15,20)),R.randf_range(8,60))
	match a:
		"pick": M.pick(bl[R.randi()%bl.size()])
		"tool": M.set_tool(D.B.keys()[1+R.randi()%(D.B.size()-1)])
		"place": 
			if M.tool!="" and not D.B[M.tool].has("tool"): M._place(true)
		"drag":
			if M.tool!="" and D.B[M.tool].has("tool") and M.tool!="demolish": M.hov=Vector2i(R.randi_range(20,70),R.randi_range(20,70)); M._press(); M.hov+=Vector2i(R.randi_range(-6,6),R.randi_range(-6,6)); M._release()
		"over": M.ui.set_over(["flood","bty","soil"][R.randi()%3])
		"panel": M.ui.call(["trade_panel","gov_panel","menu","settings","help","cards_panel","fest_panel","trib_panel","order_panel","event_panel"][R.randi()%10])
		"follow": if M.sim.people.size()>0: M.follow(M.sim.people.keys()[R.randi()%M.sim.people.size()])
		"key": M._key([KEY_R,KEY_C,KEY_V,KEY_SPACE,KEY_ESCAPE,KEY_1,KEY_X,KEY_F2,KEY_H,KEY_H][R.randi()%10])
		"cat": M.ui.open_cat(D.CATS[R.randi()%8][0])
		"ev": if not M.sim.ev.is_empty(): M.sim.choose_event(0 if M.sim.opt_ok(0)=="" else 1)
		"offer": if M.sim.offers.size()>0: M.sim.choose_card(M.sim.offers[0][0])
		"demo": var b=M.sim.blds[bl[R.randi()%bl.size()]]; if b.k!="yamen": M.sim.demolish(b.x,b.y)
		"undo": M.undo()
		"save": M.save_town(); if R.randf()<0.2: M.load_last()
