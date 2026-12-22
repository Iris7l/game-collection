extends SubViewport
static var atlas:Texture2D
static var sheets:Dictionary={}
var source_name:="faces12"
var glance:=0.0
var clock:=0.0
var mood:=0
var speech:=0.0
var sprite:=Sprite2D.new()
var index:=0
var art:Texture2D
func portrait(key:String)->void:
	size=Vector2i(312,312)
	transparent_bg=true
	disable_3d=true
	render_target_update_mode=SubViewport.UPDATE_WHEN_VISIBLE
	if atlas==null:
		var photo:=Image.new()
		assert(FileAccess.file_exists("res://assets/characters/faces12.bin"))
		var err:=photo.load_png_from_buffer(FileAccess.get_file_as_bytes("res://assets/characters/faces12.bin"))
		if err!=OK:push_error("Portrait atlas unreadable");return
		photo.generate_mipmaps()
		atlas=ImageTexture.create_from_image(photo)
	art=atlas
	var roles={"lease_owner":0,"keeper_lan":1,"civic_inspector":2,"record_keeper":3,"lu_ning":7,"wen_zhou":4,"mi_su":12,"he_shuan":15,"ji_bai":6,"song_ce":13,"yan_he":14,"sang_shi":2,"an_zi":8,"qiu_ma":9}
	index=roles.get(key,4+key.sha256_text().left(7).hex_to_int()%12)
	var keys:Array=["cistern_keeper", "rigging_runner", "greenhouse_runner", "archive_listener", "pier_porter", "mess_runner", "registry_auditor", "radio_refitter", "nc001", "nc002", "nc004", "nc015", "nc051", "nc104", "nc123", "nc146", "lin_du", "gu_xian", "xia_zhi", "he_xun", "zhao_an", "bo_tang", "lu_qi", "you_sheng", "pier_001", "pier_002", "pier_003", "pier_004", "pier_005", "pier_006", "pier_007", "pier_008", "pier_009", "pier_010", "pier_011", "pier_012", "pier_013", "pier_014", "pier_015", "pier_016", "pier_017", "pier_018", "pier_019", "pier_020", "pier_021", "pier_022", "pier_023", "pier_024", "pier_025", "pier_026", "pier_027", "pier_028", "pier_029", "pier_030", "pier_031", "pier_032", "pier_033", "pier_034", "pier_035", "pier_036", "pier_037", "pier_038", "pier_039", "pier_040", "pier_041", "pier_042", "pier_043", "pier_044", "pier_045", "pier_046", "pier_047", "pier_048", "pier_049", "pier_050", "pier_051", "pier_052", "pier_053", "pier_054", "pier_055", "pier_056", "pier_057", "pier_058", "pier_059", "pier_060", "pier_061", "pier_062", "pier_063", "pier_064", "pier_065", "pier_066", "pier_067", "pier_068", "pier_069", "pier_070", "pier_071", "pier_072", "pier_073", "pier_074", "pier_075", "pier_076", "pier_077", "pier_078", "pier_079", "pier_080", "pier_081", "pier_082", "pier_083", "pier_084", "pier_085", "pier_086", "pier_087", "pier_088", "pier_089", "pier_090", "pier_091", "pier_092", "pier_093", "pier_094", "pier_095", "pier_096", "pier_097", "pier_098", "pier_099", "pier_100", "pier_101", "pier_102", "pier_103", "pier_104", "pier_105", "pier_106", "pier_107", "pier_108", "pier_109", "pier_110", "pier_111", "pier_112", "pier_113", "pier_114", "pier_115", "pier_116", "pier_117", "pier_118", "pier_119", "pier_120", "pier_121", "pier_122", "pier_123"]
	var ordinal:=keys.find(key)
	var side:=4
	if ordinal>=0:
		if ordinal<144:
			source_name="portraits"+str(ordinal/36)
			index=ordinal%36
			side=6
		else:
			source_name="wards"
			index=ordinal-144
		if not sheets.has(source_name):
			var sheet:=Image.new()
			if sheet.load_png_from_buffer(FileAccess.get_file_as_bytes("res://assets/characters/"+source_name+".bin"))!=OK:
				push_error("Missing "+source_name)
				return
			sheet.generate_mipmaps()
			sheets[source_name]=ImageTexture.create_from_image(sheet)
		art=sheets[source_name]
	var cell:=art.get_size()/float(side)
	sprite.scale=Vector2(301,301)/(cell-Vector2(8,7))
	sprite.texture=art
	sprite.region_enabled=true
	sprite.region_filter_clip_enabled=true
	sprite.region_rect=Rect2(Vector2(index%side,index/side)*cell+Vector2(4,4),cell-Vector2(8,7))
	sprite.texture_filter=CanvasItem.TEXTURE_FILTER_LINEAR_WITH_MIPMAPS
	add_child(sprite)
	_process(0)
func react(m:int,t:float=.6)->void:
	mood=m
	speech=t
func _process(dt:float)->void:
	clock+=dt
	speech=maxf(0,speech-dt)
	sprite.position=Vector2(156+glance*4,158+1.6*sin(clock*2.1)+speech*4*mood)
