extends SceneTree
## 把导入好的模型改存成未压缩格式。引擎自带的压缩率低，外层 xz 压得更小。打包前由 pack_mac.py 调用
func _init() -> void:
	var d := "res://.godot/imported/"
	for f in DirAccess.get_files_at(d):
		if not f.ends_with(".scn"): continue
		var h := FileAccess.open(d + f, FileAccess.READ).get_buffer(4).get_string_from_ascii()
		if h != "RSCC": continue
		var r = ResourceLoader.load(d + f, "", ResourceLoader.CACHE_MODE_IGNORE)
		if r == null or ResourceSaver.save(r, d + f, 0) != OK:
			printerr("ERROR 改存失败 ", f)
			continue
		var m := d + f.get_basename() + ".md5"
		if FileAccess.file_exists(m):   # 校验值一并更新，否则导出时会重新导入
			var t := FileAccess.get_file_as_string(m)
			var o := FileAccess.open(m, FileAccess.WRITE)
			o.store_string(RegEx.create_from_string("dest_md5=\"[0-9a-f]+\"").sub(t, "dest_md5=\"%s\"" % FileAccess.get_md5(d + f)))
		print(f)
	quit()
