extends Node
var g; var out := "user://shots/"
func _ready()->void: DirAccess.make_dir_recursive_absolute("user://shots"); run.call_deferred()
func fr(n:int)->void: for i in n: await get_tree().process_frame
func shot(n:String)->void:
	await RenderingServer.frame_post_draw; get_viewport().get_texture().get_image().save_png(out+n+".png"); print("shot ",n)
func go(x:float,y:float)->void: g.pl.p=Vector2(x*16+8,y*16-20); g.pl.v=Vector2.ZERO; g.pl.fall_y=g.pl.p.y; g.snap_cam()
func run()->void: pass
