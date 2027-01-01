class_name Inp
# one place for every binding: keyboard schemes, mouse, gamepad
const ACT := ["left","right","dive","rise","jump","dash","crow","use","point","book","map","photo","pause"]
const NAMES := {"left":"左转","right":"右转","dive":"俯冲","rise":"拉起","jump":"起跳／扇翅","dash":"疾冲","crow":"啼叫","use":"停落／交谈","point":"指路","book":"风闻册","map":"地图","photo":"拍照","pause":"暂停"}
const SCHEME := [
 {"left":KEY_A,"right":KEY_D,"dive":KEY_W,"rise":KEY_S,"jump":KEY_SPACE,"dash":KEY_SHIFT,"crow":KEY_Q,"use":KEY_E,"point":KEY_R,"book":KEY_J,"map":KEY_M,"photo":KEY_P,"pause":KEY_ESCAPE},
 {"left":KEY_LEFT,"right":KEY_RIGHT,"dive":KEY_UP,"rise":KEY_DOWN,"jump":KEY_Z,"dash":KEY_X,"crow":KEY_C,"use":KEY_V,"point":KEY_B,"book":KEY_TAB,"map":KEY_M,"photo":KEY_P,"pause":KEY_ESCAPE}]
const PAD := {"jump":JOY_BUTTON_A,"dash":JOY_BUTTON_X,"crow":JOY_BUTTON_Y,"use":JOY_BUTTON_B,"point":JOY_BUTTON_RIGHT_SHOULDER,"book":JOY_BUTTON_BACK,"map":JOY_BUTTON_DPAD_UP,"photo":JOY_BUTTON_DPAD_DOWN,"pause":JOY_BUTTON_START}
static var keys := {}
static var pad := false
static func setup(custom := {}) -> void:
	for a in ACT:
		if not InputMap.has_action(a):
			InputMap.add_action(a, .3)
		InputMap.action_erase_events(a)
		keys[a] = int(custom.get(a, SCHEME[0][a]))
		for code in [keys[a], SCHEME[1][a]]:
			var e := InputEventKey.new()
			e.physical_keycode = code
			InputMap.action_add_event(a, e)
		if PAD.has(a):
			var j := InputEventJoypadButton.new()
			j.button_index = PAD[a]
			InputMap.action_add_event(a, j)
	for q in [["left",JOY_AXIS_LEFT_X,-1.0],["right",JOY_AXIS_LEFT_X,1.0],["dive",JOY_AXIS_LEFT_Y,-1.0],["rise",JOY_AXIS_LEFT_Y,1.0],["dash",JOY_AXIS_TRIGGER_RIGHT,1.0]]:
		var m := InputEventJoypadMotion.new()
		m.axis = q[1]
		m.axis_value = q[2]
		InputMap.action_add_event(q[0], m)
static func label(a: String) -> String:
	if pad:
		return {"jump":"A","dash":"X","crow":"Y","use":"B","point":"RB","book":"View","map":"↑","photo":"↓","pause":"Menu","left":"左摇杆","right":"左摇杆","dive":"左摇杆↑","rise":"左摇杆↓"}[a]
	var k: int = keys[a]
	return {KEY_SPACE:"空格",KEY_SHIFT:"Shift",KEY_ESCAPE:"Esc",KEY_LEFT:"←",KEY_RIGHT:"→",KEY_UP:"↑",KEY_DOWN:"↓"}.get(k, OS.get_keycode_string(k))
