class_name Chunk extends RefCounted
## 结构里的一块：可受伤、着火、断开。机关部件与城砖共用。
var id := ""
var body: Assembly
var lx := Transform3D.IDENTITY      ## 相对刚体
var shapes: Array = []              ## [[Shape3D, Transform3D(相对块)]]
var vis: Array = []                 ## [[mesh, slot, Transform3D]]
var links: Array[Chunk] = []
var mat: Dictionary
var mass := 1.0
var hp := 10.0
var hp_max := 10.0
var hit := 1.0                      ## 撞击倍率
var buoy := 1.0
var boom := 0.0
var anchored := false
var alive := true
var char_ := 0.0
var heat := 0.0
var burning := false
var fuel := 0.0
var seed_ := randf()
var part = null                     ## 所属机关部件 Machine.Part
var tag := ""
var slick := false
var lit := false                    ## 火盆已点燃
var turret_cd := 0.0
var last_hit_by_player := false

func gx() -> Transform3D: return body.global_transform * lx if body else lx
func pos() -> Vector3: return body.global_transform * lx.origin if body else lx.origin
