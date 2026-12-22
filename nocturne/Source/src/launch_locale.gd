extends RefCounted
## Optional display locale for the explicitly bounded launch UI. Never held in Core or SaveSlots.
const LANGUAGES:=["zh_CN","en"]
const DEFAULT_LANGUAGE:="zh_CN"
const CATALOG:="res://data/launch_ui.json"
const SETTINGS:="user://presentation.cfg"

var language:="zh_CN"
var ready:=false
var _settings:=""
var _tables:Dictionary={}
var _resources:Array[Translation]=[]

func _init(settings_path:String=SETTINGS) -> void:
	_settings=settings_path
	var raw:Variant=JSON.parse_string(FileAccess.get_file_as_string(CATALOG))
	var packaged:Dictionary=raw.get("strings",{}) if raw is Dictionary else {}
	if packaged.get("zh_CN") is Dictionary and packaged.get("en") is Dictionary:
		for locale in LANGUAGES:
			var available:Dictionary=packaged[locale]
			var entry:=Translation.new()
			entry.locale=locale
			for k in available:
				if available[k] is String: entry.add_message(StringName(k),available[k])
			_resources.append(entry)
			_tables[locale]=entry
			TranslationServer.add_translation(entry)
		ready=true
	var payload:=ConfigFile.new()
	if ready and payload.load(_settings)==OK:
		var stored:Variant=payload.get_value("presentation","language",DEFAULT_LANGUAGE)
		if stored is String and stored in LANGUAGES: language=stored
	TranslationServer.set_locale(language)

func close() -> void:
	for entry in _resources: TranslationServer.remove_translation(entry)
	_resources.clear()
	_tables.clear()

func offers_english() -> bool: return ready

func is_english() -> bool: return language=="en"

func next_language() -> String: return DEFAULT_LANGUAGE if is_english() else "en"

func choose(code:String) -> bool:
	if not ready or code not in LANGUAGES: return false
	if code==language: return true
	var value:=ConfigFile.new()
	if FileAccess.file_exists(_settings) and value.load(_settings)!=OK:return false
	value.set_value("presentation","language",code)
	var pending:=_settings+".next"
	if value.save(pending)!=OK:return false
	var check:=ConfigFile.new()
	if check.load(pending)!=OK or check.get_value("presentation","language","")!=code:return false
	if DirAccess.rename_absolute(ProjectSettings.globalize_path(pending),ProjectSettings.globalize_path(_settings))!=OK:return false
	language=code
	TranslationServer.set_locale(code)
	return true

func has_key(key:String) -> bool:
	var t:Translation=_tables.get(language)
	return is_instance_valid(t) and not str(t.get_message(StringName(key))).is_empty()

func text(key:String,fallback:String,args:Dictionary={}) -> String:
	var t:Translation=_tables.get(language)
	var raw:=str(t.get_message(StringName(key))) if is_instance_valid(t) else ""
	if raw.is_empty():raw=fallback
	return raw if args.is_empty() else raw.format(args)

func item(id:String,display:String) -> String:
	return text("items."+id,display)

func condition(original:String) -> String:
	if not is_english():return original
	var names:Dictionary={"未检查":"unchecked","外观未验":"unchecked","良好":"good","磨损":"worn","破损":"damaged","优良":"excellent","完好":"excellent"}
	var key:=str(names.get(original,""))
	return text(("booth." if key=="unchecked" else "booth.condition_")+key,original) if not key.is_empty() else original

func authenticity(original:String) -> String:
	if not is_english():return original
	if original=="真品":return text("booth.original",original)
	if original in ["仿件","仿品","伪品","赝品"]:return text("booth.fake",original)
	return original

func hint(original:String) -> String:
	if original=="封印有二次处理痕迹":return text("bench.hit",original)
	if original=="触点磨损与铭牌大致一致":return text("bench.plate_match",original)
	return original

