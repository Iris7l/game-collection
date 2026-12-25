class_name Blank extends Node3D
## 离镜头太远的人不生成模型，用它顶着接口
func setup(_p: Person) -> void: visible = false
func play(_n: String, _s := 1.0, _b := -1.0, _f := -1.0) -> void: pass
func tick(_d: float, _m := false) -> void: pass
func wounds() -> void: pass
func strike() -> void: pass
func refresh() -> void: pass
func weapon(_n: String, _o: bool) -> void: pass
func drive(_a: Actor, _d: float) -> void: pass
