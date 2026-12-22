extends RefCounted
## Neutral pictures only. No conditions, events, ownership, UI actions or buttons.
const Table=preload("res://src/runtime_art01_table.gd")

static func stock(sku:String)->Texture2D:
	return _texture(sku,"stock")

static var extra:Dictionary={}
static var loaded:Dictionary={}

static func detail(sku:String,reverse:bool=false)->Texture2D:
	var key:=sku+("_back" if reverse else "_front")
	if sku in ["bottled_water","memory_tape","filter_mesh","brass_dial","relay_chip"]:
		if extra.is_empty(): extra=JSON.parse_string(FileAccess.get_file_as_string("res://data/details.json"))
		if not loaded.has(key) and extra.has(key):
			var picture:=Image.new()
			if picture.load_png_from_buffer(Marshalls.base64_to_raw(extra[key]))==OK:loaded[key]=ImageTexture.create_from_image(picture)
		return loaded.get(key)
	return _texture(sku,"back" if reverse else "front")

static func _texture(sku:String,kind:String)->Texture2D:
	var entry:Dictionary=Table.ENTRIES.get(sku,{})
	var tile:Array=entry.get(kind,[])
	if tile.size()!=2:return null
	var path:String=Table.ATLAS_BASE+str(tile[0])
	var region:Rect2i=tile[1]
	if not region.has_area() or not ResourceLoader.exists(path,"Texture2D"):return null
	var sheet:=ResourceLoader.load(path,"Texture2D") as Texture2D
	if sheet==null or not Rect2i(Vector2i.ZERO,Vector2i(sheet.get_size())).encloses(region):return null
	var chosen:=AtlasTexture.new()
	chosen.atlas=sheet
	chosen.region=Rect2(region)
	chosen.filter_clip=true
	return chosen
