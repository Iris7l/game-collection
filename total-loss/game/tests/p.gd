extends SceneTree
func _initialize():
	var L := Campaign.load_level(1); var st := Stage.new(); root.add_child(st); await process_frame; st.build(L, "proving"); print(L.props.size(), " stat children ", st.stat.get_child_count()); quit()
