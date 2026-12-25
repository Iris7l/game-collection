extends Node
## 驱动真实主场景：do=步骤逗号分隔；每个 shot:名 存图
var A:={"do":"wait:5,shot:t","f":"/tmp/c0.sav"}; var M:Main
func _ready():
	for a in OS.get_cmdline_user_args():
		var p=a.split("=",true,1); if p.size()==2: A[p[0]]=p[1]
	M=load("res://scenes/main.tscn").instantiate(); add_child(M); await fr(3)
	for q in A.do.split(","):
		var z=q.split(":"); var v=z[1] if z.size()>1 else ""
		match z[0]:
			"wait": await fr(int(v))
			"shot": await RenderingServer.frame_post_draw; get_viewport().get_texture().get_image().save_png("res://shots/%s.png"%v)
			"map": M.ui.map_screen()
			"begin": M.begin(int(v),1)
			"skip": while M.ui.modals.size()>0: M.ui.unmodal()
			"load": var s=Sim.new(); s.load_from(FileAccess.open(A.f,FileAccess.READ).get_var()); M._open(s,8)
			"done": M.prof.done=[0,1]
			"cat": M.ui.open_cat(v)
			"tool": M.set_tool(v)
			"mouse": var e=v.split("x"); Input.warp_mouse(Vector2(float(e[0]),float(e[1]))); await fr(3)
			"press": M._press()
			"rel": M._release()
			"call": M.ui.call(v)
			"pick": for b in M.sim.blds.values(): if b.k==v: M.pick(b.id); M.cam.jump(M.sim.center(b)); break
			"ev": M.sim.ev=D.EVENTS[int(v)]
			"offer": M.sim.offers=[["carts","kiln","tea"]]
			"fest": M.sim.fest={"i":0,"t":50.0,"at":-1.0}
			"trib": M.sim.trib={"rice":40,"silk":5}
			"day":
				M.view.fixday=float(v)
			"nopost":
				M.cam.cam.get_child(0).visible=false
			"tick": for i in int(v)*4: M.sim.tick(0.25)
			"letter": M.ui.win_panel(D.CH[0].outro)
			"tut": M.sim.tut=int(v)
			"full": for l in M.ui.modals[-1].find_children("*","Label",true,false): l.visible_ratio=1.0
			"dist": M.cam.zoom(float(v)/M.cam.t_dist)
			"key": M._key(OS.find_keycode_from_string(v))
	get_tree().quit()
func fr(n:int): for i in n: await get_tree().process_frame
