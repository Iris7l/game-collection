extends Node
# 全部静态数据：方块、物品、配方、敌人、头目、文本
const T := 16
var meta := {}
var tex := {}
var items := {}
var recipes := []
const TN := ["", "dirt","stone","gravel","sand","sandstone","snow","ice","mud","fungrock","deepstone","basalt","crystalrock","obsidian","stonebrick","ruinbrick","tile","snowbrick","lampbrick","wood","palewood","darkwood","clay","glass","coal","copper","iron","frostsilver","gold","glowcap","amethyst","emberite","dawnstone","ruby","sapphire","emerald"]
const TZ := ["", "泥土","石块","砾石","沙子","砂岩","雪块","冰块","淤泥","菌岩","深岩","玄武岩","晶岩","黑曜石","石砖","古砖","方石砖","雪砖","灯砖","木板","桦木板","深色木板","黏土","玻璃","煤","铜矿石","铁矿石","霜银矿石","金矿石","荧菌石","紫晶矿石","烬石","曜日石","红宝石","蓝宝石","祖母绿"]
#            hp, 需要镐力
const THP := [[0,0],[22,0],[45,0],[24,0],[20,0],[45,0],[18,0],[34,0],[22,0],[70,45],[80,45],[110,70],[100,60],[220,130],[50,0],[90,50],[50,0],[40,0],[60,0],[30,0],[30,0],[40,0],[24,0],[15,0],[50,0],[55,25],[65,35],[80,45],[80,45],[100,50],[120,65],[170,95],[240,125],[70,40],[70,40],[70,40]]
const STRAIGHT := [14,15,16,17,18,19,20,21,23,40]
const PLATFORM := 40
const TIERS := ["wood","copper","iron","frost","fungal","crystal","ember","dawn"]
const TIERZ := ["木","铜","铁","霜银","荧菌","紫晶","余烬","曜日"]
const BARZ := {"copper":"铜锭","iron":"铁锭","frost":"霜银锭","fungal":"荧菌锭","crystal":"紫晶锭","ember":"余烬锭","dawn":"曜日锭"}
const OREOF := {"copper":"copper","iron":"iron","frost":"frostsilver","fungal":"glowcap","crystal":"amethyst","ember":"emberite","dawn":"dawnstone"}
const RAR := [Color("cfcad8"),Color("8fd06a"),Color("6ab8ff"),Color("c58bff"),Color("ffb04a"),Color("ff6a6a")]

# 摆放物：w,h 为占格；light 为光色；st 为工作台标识
var objs := {
 "torch":{"w":1,"h":1,"light":[1.0,.72,.36],"any":true,"n":"火把"},
 "candle":{"w":1,"h":1,"light":[.75,.52,.28],"n":"蜡烛"},
 "lantern":{"w":1,"h":1,"light":[1.0,.78,.42],"any":true,"n":"挂灯"},
 "lampstand":{"w":1,"h":3,"light":[1.0,.85,.6],"n":"落地灯"},
 "lanternpost":{"w":1,"h":3,"light":[1.0,.75,.4],"n":"灯柱"},
 "workbench":{"w":2,"h":1,"st":"workbench","n":"工作台","surf":true},
 "furnace":{"w":3,"h":2,"st":"furnace","light":[1.0,.5,.2],"n":"熔炉"},
 "anvil":{"w":2,"h":1,"st":"anvil","n":"铁砧"},
 "alchemy":{"w":1,"h":2,"st":"alchemy","light":[.4,.6,.4],"n":"调药台"},
 "chest":{"w":2,"h":1,"chest":true,"n":"木箱"},
 "chestgold":{"w":2,"h":1,"chest":true,"n":"金边箱"},
 "door":{"w":1,"h":3,"door":true,"n":"木门"},
 "table":{"w":2,"h":1,"n":"桌子","surf":true,"tag":"table"},
 "chair":{"w":1,"h":1,"n":"椅子","tag":"chair"},
 "bed":{"w":3,"h":1,"n":"床","bed":true,"tag":"bed"},
 "sofa":{"w":3,"h":1,"n":"长沙发","tag":"chair"},
 "cabinet":{"w":2,"h":2,"n":"矮柜","tag":"table"},
 "keg":{"w":3,"h":2,"n":"酒桶架"},
 "bookcase":{"w":3,"h":2,"n":"书架"},
 "barrel":{"w":1,"h":1,"n":"木桶","loot":true,"hp":8},
 "crate":{"w":1,"h":1,"n":"木箱子","loot":true,"hp":8},
 "banner":{"w":1,"h":3,"n":"红旗帜"},
 "bannerblue":{"w":1,"h":3,"n":"蓝旗帜"},
 "pillar":{"w":2,"h":4,"n":"石柱"},
 "sign":{"w":1,"h":2,"n":"木牌"},
 "tent":{"w":4,"h":2,"n":"帐篷","bed":true,"tag":"bed"},
 "stall":{"w":4,"h":4,"n":"货摊"},
 "coffin":{"w":3,"h":1,"n":"石棺","loot":true,"hp":20},
 "grave":{"w":1,"h":1,"n":"墓碑","hp":20},
 "gravemark":{"w":1,"h":1,"n":"墓标","hp":14},
 "ribcage":{"w":1,"h":1,"n":"肋骨","drop":["bone",2],"hp":8},
 "skull":{"w":1,"h":1,"n":"烛台头骨","light":[.7,.5,.3],"drop":["bone",1],"hp":8},
 "shrine":{"w":2,"h":2,"n":"小神龛","light":[.8,.6,.35],"hp":60},
 "pumpkin":{"w":1,"h":1,"n":"南瓜灯","light":[.95,.55,.2]},
 "crypt":{"w":6,"h":6,"n":"古墓","fix":true},
 "woodpile":{"w":2,"h":1,"n":"柴堆","drop":["wood",12],"hp":20},
 "altar":{"w":3,"h":2,"n":"祭坛","fix":true,"altar":true,"light":[.5,.35,.6]},
 "tower":{"w":6,"h":13,"n":"长明塔","fix":true,"tower":true},
 "crys_life":{"w":2,"h":1,"n":"生命晶簇","light":[.85,.15,.25],"drop":["lifecrystal",1],"hp":60,"pick":25},
 "crys_mana":{"w":2,"h":1,"n":"魔力晶簇","light":[.15,.3,.95],"drop":["manacrystal",1],"hp":60,"pick":25},
 "crys_big":{"w":2,"h":2,"n":"紫晶簇","light":[.5,.2,.8],"drop":["shard",5],"hp":80,"pick":45},
 "crys_huge":{"w":4,"h":3,"n":"巨型晶簇","light":[.55,.22,.9],"drop":["shard",12],"hp":160,"pick":45},
 "crys_small":{"w":1,"h":1,"n":"碎晶","light":[.25,.25,.7],"drop":["shard",2],"hp":20},
 "minecart":{"w":2,"h":1,"n":"矿车"},"cauldron":{"w":1,"h":1,"n":"炖锅","st":"cook","light":[.3,.2,.1]},"well":{"w":3,"h":3,"n":"水井"},"telescope":{"w":2,"h":2,"n":"望远镜"},"scarecrow":{"w":1,"h":3,"n":"稻草人"},"haystack":{"w":1,"h":1,"n":"干草堆"},
 "rubble":{"w":2,"h":1,"n":"碎石堆","drop":["stone",4],"hp":14},
}
const TREES := {"oak":5,"spruce":3,"snow":3,"birch":3,"dead":2,"cactus":4,"shroom":4}
const DECO := {"d_fern0":0,"d_fern1":0,"d_flower0":0,"d_bush0":1,"d_bush1":1,"d_rock0":2,"d_rock1":2,"d_rock2":2,"d_agaric":3,"d_honey":3,"d_ceps":3,"d_stump":4,"d_log":4,"shroom0":3,"shroom1":3,"shroom2":3,"shroom3":3,"shroom4":3,"shroom5":3,"shroom6":3,"shroom7":3}

# 敌人：ai, 血, 伤害, 防御, 速度, 掉落[[物品,概率,最少,最多]]
var ene := {
 "slime":{"n":"苔藓史莱姆","s":"e_slime","ai":"hop","hp":28,"dmg":10,"def":0,"sp":85,"coin":3,"w":26,"h":20,"drop":[["gel",1.0,1,3]],"snd":"slime"},
 "slimefrost":{"n":"霜冻史莱姆","s":"e_slimefrost","ai":"hop","hp":48,"dmg":15,"def":3,"sp":95,"coin":5,"w":26,"h":20,"drop":[["gel",1.0,1,3]],"snd":"slime"},
 "slimeember":{"n":"炙热史莱姆","s":"e_slimeember","ai":"hop","hp":190,"dmg":46,"def":14,"sp":120,"coin":16,"w":28,"h":22,"drop":[["gel",1.0,2,4],["ember",.35,1,1]],"fire":true,"light":[.9,.35,.1],"snd":"slime"},
 "slimecrys":{"n":"棘晶史莱姆","s":"e_slimecrys","ai":"hop","hp":130,"dmg":34,"def":10,"sp":105,"coin":12,"w":28,"h":22,"drop":[["shard",.7,1,3]],"snd":"slime","shoot":"shardlet"},
 "bunny":{"n":"野兔","s":"e_bunny","ai":"critter","hp":6,"dmg":0,"def":0,"sp":70,"coin":0,"w":14,"h":18,"drop":[["meat",.7,1,1]]},
 "bat":{"n":"洞蝠","s":"e_bat","ai":"fly","hp":26,"dmg":13,"def":1,"sp":120,"coin":4,"w":22,"h":16,"drop":[["wing",.25,1,1]],"snd":"bat"},
 "wraith":{"n":"夜行魂","s":"e_wraith","ai":"ghost","hp":46,"dmg":16,"def":2,"sp":70,"coin":7,"w":26,"h":34,"drop":[["silk",.6,1,2],["eye",.12,1,1]],"snd":"ghost"},
 "ghost":{"n":"寒灵","s":"e_ghost","ai":"ghost","hp":80,"dmg":22,"def":4,"sp":85,"coin":10,"w":26,"h":34,"drop":[["silk",.6,1,2]],"snd":"ghost","light":[.1,.35,.5]},
 "moth":{"n":"尘翼","s":"e_moth","ai":"fly","hp":70,"dmg":20,"def":4,"sp":130,"coin":9,"w":26,"h":22,"drop":[["feather",.5,1,2]],"snd":"bat"},
 "shroom":{"n":"蘑菇仔","s":"e_shroom","ai":"hop","hp":78,"dmg":21,"def":6,"sp":95,"coin":8,"w":22,"h":24,"drop":[["spore",.8,1,3],["mushroom",.3,1,1]],"snd":"slime"},
 "shroombig":{"n":"刺冠菇","s":"e_shroombig","ai":"spit","hp":125,"dmg":26,"def":8,"sp":50,"coin":13,"w":30,"h":36,"drop":[["spore",1.0,2,4]],"shoot":"spore","snd":"slime"},
 "myco":{"n":"菌人","s":"e_myco","ai":"walk","hp":110,"dmg":28,"def":8,"sp":75,"coin":12,"w":24,"h":40,"drop":[["spore",.8,2,4]],"snd":"hit2"},
 "yeti":{"n":"雪怪","s":"e_yeti","ai":"walk","hp":120,"dmg":26,"def":6,"sp":80,"coin":12,"w":28,"h":44,"drop":[["silk",.6,1,3],["meat",.4,1,2]],"snd":"roar2"},
 "frog":{"n":"沼蛙","s":"e_frog","ai":"hop","hp":40,"dmg":14,"def":2,"sp":130,"coin":4,"w":26,"h":24,"drop":[["meat",.4,1,1]],"snd":"slime"},
 "raider":{"n":"沙匪","s":"e_raider","ai":"walk","hp":62,"dmg":19,"def":5,"sp":95,"coin":14,"w":24,"h":40,"drop":[["silk",.4,1,2],["bomb",.3,1,3]],"snd":"hit2"},
 "drake":{"n":"幼龙","s":"e_drake","ai":"flyshoot","hp":170,"dmg":42,"def":12,"sp":140,"coin":22,"w":28,"h":22,"drop":[["ember",.5,1,2],["fang",.4,1,1]],"shoot":"fireball","snd":"roar2"},
 "imp":{"n":"灼翼魔","s":"e_imp","ai":"flyshoot","hp":240,"dmg":50,"def":16,"sp":110,"coin":28,"w":34,"h":36,"drop":[["ember",.7,1,3]],"shoot":"fireball","snd":"roar2","light":[.6,.2,.05]},
 "squid":{"n":"晶触","s":"e_squid","ai":"flyshoot","hp":150,"dmg":36,"def":9,"sp":100,"coin":18,"w":30,"h":30,"drop":[["shard",.8,1,3],["eye",.2,1,1]],"shoot":"shardlet","snd":"crystal"},
 "skel":{"n":"游荡骸骨","s":"e_skel","ai":"fighter","hp":58,"dmg":18,"def":5,"sp":78,"coin":8,"w":18,"h":38,"drop":[["bone",.9,1,3]],"snd":"bones"},
 "skelwar":{"n":"骸骨卫士","s":"e_skelwar","ai":"fighter","hp":105,"dmg":27,"def":11,"sp":82,"coin":14,"w":20,"h":40,"drop":[["bone",1.0,2,4]],"snd":"bones"},
 "skelmage":{"n":"骸骨术士","s":"e_skelmage","ai":"caster","hp":70,"dmg":24,"def":4,"sp":60,"coin":16,"w":18,"h":38,"drop":[["bone",.7,1,2],["p_mana",.25,1,1]],"shoot":"bolt","snd":"bones"},
 "skelrog":{"n":"骸骨弩手","s":"e_skelrog","ai":"archer","hp":64,"dmg":22,"def":5,"sp":80,"coin":14,"w":18,"h":38,"drop":[["bone",.7,1,2],["arrow",.8,6,14]],"shoot":"earrow","snd":"bones"},
 "frostwar":{"n":"霜骨武士","s":"e_frostwar","ai":"fighter","hp":150,"dmg":32,"def":14,"sp":90,"coin":20,"w":20,"h":40,"drop":[["bone",1.0,2,4],["frostsilver",.4,1,3]],"snd":"bones"},
 "embermage":{"n":"烬术士","s":"e_embermage","ai":"caster","hp":210,"dmg":48,"def":12,"sp":70,"coin":30,"w":20,"h":40,"drop":[["ember",.8,1,3]],"shoot":"fireball","snd":"bones","light":[.6,.25,.08]},
}
var bosses := {
 "king":{"n":"苔冠史莱姆王","hp":2000,"dmg":18,"def":4,"w":88,"h":70,"music":"boss","ember":0,"coin":180,"drop":[["crownfrag",1.0,3,3],["gel",1.0,20,32]]},
 "keeper":{"n":"守墓人","hp":2700,"dmg":23,"def":10,"w":44,"h":100,"music":"boss","ember":1,"coin":320,"drop":[["sigil",1.0,3,3],["bone",1.0,24,36]]},
 "myco":{"n":"菌冠母王","hp":4000,"dmg":31,"def":12,"w":80,"h":96,"music":"boss","ember":2,"coin":460,"drop":[["mycoheart",1.0,3,3],["spore",1.0,20,32]]},
 "golem":{"n":"晶岩巨像","hp":9200,"dmg":41,"def":20,"w":84,"h":110,"music":"boss2","ember":3,"coin":700,"drop":[["core",1.0,3,3],["amethyst",1.0,24,36]]},
 "worm":{"n":"熔心长虫","hp":9800,"dmg":50,"def":18,"w":52,"h":44,"music":"boss2","ember":4,"coin":1100,"drop":[["wormfang",1.0,3,3],["ember",1.0,16,26]]},
 "eater":{"n":"食光者","hp":40000,"dmg":62,"def":26,"w":90,"h":150,"music":"boss2","ember":-1,"coin":3000,"drop":[["dawnstone",1.0,40,60]]},
}
const BORDER := ["king","keeper","myco","golem","worm","eater"]
const EMBERS := [["flame1","苔火","青绿色的小火苗，摸上去只有一点温热。"],["flame2","霜火","火焰是蓝的，靠近时能听见极轻的风声。"],["flame3","菌火","它像在呼吸，一明一暗，节奏很慢。"],["flame4","晶火","火光落在哪里，哪里就浮出细小的棱角。"],["flame5","熔火","握着它，手心里仿佛有另一颗心在跳。"]]
const PREFIX := [["",1,1,0,1,0],["锋利的",1.08,1,3,1,1],["轻便的",1,1.14,0,1,1],["沉重的",1.15,.9,0,1.25,1],["钝口的",.88,1,0,1,-1],["老练的",1.08,1.06,3,1.05,2],["致命的",1.06,1,9,1,2],["迅疾的",1.02,1.2,2,1,3],["凶悍的",1.18,1.04,4,1.1,3],["长明的",1.16,1.12,7,1.15,5],["破旧的",.85,.95,0,.9,-2]]
const NPCS := {
 "elder":{"n":"老守灯人","s":"n_elder"},"trader":{"n":"行商阿莱","s":"n_trader"},"smith":{"n":"铁匠敖大","s":"n_smith"},"healer":{"n":"药师青禾","s":"n_healer"},"miner":{"n":"矿工石生","s":"n_miner"},"guard":{"n":"巡夜人闻朔","s":"n_guard"}}

func I(id:String, n:String, type:String, icon:String, d:Dictionary = {}) -> void:
	var it := {"id":id,"n":n,"t":type,"icon":icon,"r":0,"stack":999,"desc":""}
	it.merge(d, true)
	items[id] = it

func R(out:String, cnt:int, st:String, need:Array) -> void:
	recipes.append({"o":out,"c":cnt,"st":st,"need":need})

func _enter_tree() -> void:
	meta = JSON.parse_string(FileAccess.get_file_as_string("res://art/meta.json"))
	_items(); _recipes()

func t(nm:String) -> Texture2D:
	if not tex.has(nm):
		var p := "res://art/%s.png" % nm
		tex[nm] = load(p) if ResourceLoader.exists(p) else null
	return tex[nm]

func tname(id:int) -> String:
	return "木平台" if id == PLATFORM else TZ[id]
func tdrop(id:int) -> String:
	return "platform" if id == PLATFORM else TN[id]

func _items() -> void:
	for i in range(1, TN.size()):
		var r := 0
		if i >= 27: r = 1
		if i >= 30: r = 2
		I(TN[i], TZ[i], "tile", "#%d" % i, {"tile":i,"r":r})
	items["ruby"].t = "mat"; items["sapphire"].t = "mat"; items["emerald"].t = "mat"
	items["ruby"].icon = "gem_red"; items["sapphire"].icon = "gem_blue"; items["emerald"].icon = "gem_green"; items["coal"].icon = "coalitem"
	for k in OREOF: items[OREOF[k]].icon = "ore_" + k
	I("platform","木平台","tile","#40",{"tile":PLATFORM,"desc":"可以从下方跳上去，按住下键穿过。"})
	for w in ["wood","stonebrick","ruinbrick","lampbrick","snowbrick","palewood","darkwood","glass","dirt","stone"]:
		I("w_"+w, items[w].n+"墙", "wall", "#%d" % items[w].tile, {"wall":items[w].tile})
	for k in objs:
		if objs[k].get("fix", false) or k.begins_with("crys") or k in ["ribcage","skull","rubble","coffin"]: continue
		I("o_"+k, objs[k].n, "obj", "@"+k, {"obj":k})
	# 材料
	I("gel","凝胶","mat","gel",{"desc":"黏手，但很好烧。"}); I("bone","骨片","mat","bone"); I("spore","荧光孢子","mat","spore",{"r":1}); I("shard","晶屑","mat","shard",{"r":1})
	I("ember","余烬","mat","ember",{"r":2,"desc":"离开火以后，它还能烫上好几天。"}); I("silk","旧布","mat","silk"); I("feather","羽毛","mat","feather"); I("wing","蝠翼","mat","wing"); I("fang","兽牙","mat","fang",{"r":1}); I("eye","浑浊的眼珠","mat","eye",{"r":1})
	I("crownfrag","苔冠碎片","mat","crownfrag",{"r":3}); I("sigil","守墓徽记","mat","sigil",{"r":3}); I("mycoheart","菌心","mat","mycoheart",{"r":3}); I("core","晶核","mat","core",{"r":4}); I("wormfang","熔牙","mat","wormfang",{"r":4})
	I("goldbar","金锭","mat","bar_dawn",{"r":1})
	for k in BARZ: I(k+"bar", BARZ[k], "mat", "bar_"+k, {"r":TIERS.find(k)/2})
	for i in 5: I("flame%d" % (i+1), EMBERS[i][1], "key", EMBERS[i][0], {"r":5,"stack":1,"desc":EMBERS[i][2]+"\n把它带回长明塔。"})
	# 工具与武器
	var pw := [32,42,55,65,80,105,135,210]; var dm := [9,12,16,22,28,38,54,78]; var cost := [0,8,10,10,12,12,14,14]
	for i in 8:
		var k:String = TIERS[i]; var z:String = TIERZ[i]; var r:int = [0,0,1,1,2,3,4,5][i]
		I("pick_"+k, z+"镐","tool","pick_"+k,{"pick":pw[i],"dmg":int(dm[i]*.45)+2,"ut":.26-.012*i,"r":r,"stack":1,"cls":"melee","kb":110})
		I("axe_"+k, z+"斧","tool","axe_"+k,{"axe":pw[i],"dmg":int(dm[i]*.7)+2,"ut":.36-.012*i,"r":r,"stack":1,"cls":"melee","kb":180})
		I("sword_"+k, z+"剑","weapon","sword_"+k,{"dmg":dm[i],"ut":[.4,.38,.36,.36,.34,.34,.33,.3][i],"r":r,"stack":1,"cls":"melee","kb":210,"reach":[40,42,44,50,46,52,54,60][i],"proj":["","","","frostwave","","crystalwave","emberwave","dawnwave"][i]})
		I("bow_"+k, z+"弓","weapon","bow_"+k,{"dmg":int(dm[i]*.82)+1,"ut":[.62,.56,.5,.46,.42,.4,.36,.28][i],"r":r,"stack":1,"cls":"ranged","kb":120,"ammo":"arrow","vel":[430,470,520,560,600,640,700,780][i],"proj":"arrow","multi":[1,1,1,1,1,1,2,3][i]})
		I("staff_"+k, (z+"法杖") if i>0 else "枯枝法杖","weapon","staff_"+k,{"dmg":int(dm[i]*1.05)+1,"ut":[.5,.48,.46,.44,.4,.4,.38,.34][i],"r":r,"stack":1,"cls":"magic","kb":120,"mana":[4,5,6,7,8,10,12,13][i],"vel":[330,350,370,400,400,440,460,520][i],"proj":["spark","spark","spark","icebolt","sporebolt","crysbolt","firebolt","dawnbolt"][i]})
	items["sword_wood"].stack = 1
	I("moss_blade","苔冠大剑","weapon","swordboss",{"dmg":24,"ut":.42,"r":3,"stack":1,"cls":"melee","kb":300,"reach":56,"proj":"gelshot","desc":"挥动时会甩出几团有弹性的凝胶。"})
	I("tomb_axe","守墓人之斧","weapon","axeboss",{"dmg":40,"ut":.52,"r":3,"stack":1,"cls":"melee","kb":360,"reach":60,"axe":90,"proj":"soulwave","desc":"斧刃划过，会带出一道苍白的魂光。"})
	I("spore_staff","菌母之杖","weapon","staffspore",{"dmg":26,"ut":.3,"r":3,"stack":1,"cls":"magic","kb":80,"mana":7,"vel":300,"proj":"homing","desc":"孢子会自己寻找活物。"})
	I("crystal_bow","晶簇长弓","weapon","bowcrys",{"dmg":34,"ut":.44,"r":4,"stack":1,"cls":"ranged","kb":140,"ammo":"arrow","vel":680,"proj":"crysarrow","multi":2,"desc":"箭矢命中后会碎成晶片。"})
	I("worm_lance","熔牙长枪","weapon","spearworm",{"dmg":62,"ut":.4,"r":4,"stack":1,"cls":"melee","kb":260,"reach":78,"proj":"emberwave","fire":true,"desc":"枪尖永远是红的。"})
	I("eater_blade","蚀光","weapon","swordeater",{"dmg":104,"ut":.28,"r":5,"stack":1,"cls":"melee","kb":240,"reach":66,"proj":"darkwave","desc":"它把周围的光吃进去，再还给挥剑的人。"})
	I("eater_staff","长夜","weapon","staffeater",{"dmg":92,"ut":.22,"r":5,"stack":1,"cls":"magic","kb":120,"mana":9,"vel":520,"proj":"homingdark","desc":"夜里读它的名字，会听见有人答应。"})
	I("arrow","箭","ammo","arrow",{"dmg":4}); I("firearrow","火箭","ammo","arrow",{"dmg":8,"fire":true,"r":1})
	I("bomb","炸药包","throw","bomb",{"dmg":80,"ut":.6,"vel":330,"proj":"bomb","r":1,"desc":"能炸开大片岩石，记得站远一点。"})
	I("dagger","飞刀","throw","dagger",{"dmg":14,"ut":.24,"vel":520,"proj":"dagger","cls":"ranged"})
	# 防具
	var sets := [["copper","铜","copper",[2,3,2],0,"防御 +2"],["iron","铁","iron",[3,5,3],1,"防御 +3，受到的击退减半"],["bone","霜骨","bone",[4,5,4],2,"远程伤害 +15%，25% 几率不消耗箭矢"],["fungal","荧菌","fungus",[4,5,4],2,"魔法伤害 +15%，魔力上限 +60，缓慢发光"],["crystal","紫晶","crystal",[6,9,6],3,"暴击率 +12%，受击时迸出晶刺"],["ember","余烬","magma",[8,12,8],4,"近战伤害 +18%，免疫灼烧，可在熔岩中短暂停留"],["dawn","曜日","dawn",[11,16,11],5,"全部伤害 +18%，生命恢复加快，身上带着日光"]]
	for s in sets:
		var pn := [["head","头盔"],["body","胸甲"],["legs","护腿"]]
		if s[0]=="fungal": pn = [["head","尖帽"],["body","长袍"],["legs","长裤"]]
		if s[0]=="bone": pn = [["head","兜帽"],["body","皮甲"],["legs","皮裤"]]
		for j in 3: I(s[0]+"_"+pn[j][0], s[1]+pn[j][1],"armor",s[2]+"_"+pn[j][0],{"slot":pn[j][0],"def":s[3][j],"set":s[0],"look":s[2],"r":s[4],"stack":1,"setdesc":s[5]})
	# 灯
	I("lamp1","旧提灯","lamp","lantern",{"lamp":[.90,.74,.52],"r":0,"stack":1,"desc":"老守灯人年轻时用的那一盏。"})
	I("lamp2","霜银提灯","lamp","lantern",{"lamp":[.90,.84,.78],"r":2,"stack":1,"desc":"光很白，照得远一些。"})
	I("lamp3","晶芯提灯","lamp","lantern",{"lamp":[1.0,.88,1.0],"r":3,"stack":1,"desc":"灯芯是一小块晶核，黑暗不敢离它太近。"})
	I("lamp4","曜日提灯","lamp","lantern",{"lamp":[1.0,1.0,.9],"r":5,"stack":1,"aura":true,"desc":"提着它，就像提着一个早晨。靠近的敌人会被灼伤。"})
	# 饰品
	I("cloudjar","云瓶","acc","cloud",{"r":2,"stack":1,"djump":1,"desc":"空中可以再跳一次。"})
	I("boots","疾行靴","acc","boots",{"r":1,"stack":1,"speed":.22,"desc":"移动速度 +22%"})
	I("boots2","踏焰靴","acc","bootsfire",{"r":4,"stack":1,"speed":.38,"djump":1,"desc":"移动速度 +38%，空中可再跳一次，跑动时留下火星。"})
	I("band","再生指环","acc","band",{"r":1,"stack":1,"regen":1.6,"desc":"缓慢恢复生命。"})
	I("bandmana","蓄魔指环","acc","bandmana",{"r":1,"stack":1,"manamax":40,"manaregen":4.0,"desc":"魔力上限 +40，恢复更快。"})
	I("feathercharm","羽坠","acc","featherch",{"r":1,"stack":1,"nofall":true,"desc":"从高处落下不会受伤。"})
	I("cape","影步披风","acc","cape",{"r":3,"stack":1,"dash":true,"desc":"按 Shift 向前闪避，途中不会受伤。"})
	I("magnet","磁石","acc","magnet",{"r":1,"stack":1,"magnet":140.0,"desc":"更远处的掉落物也会飞过来。"})
	I("glove","力士手套","acc","glove",{"r":2,"stack":1,"melee":.12,"atkspd":.1,"desc":"近战伤害 +12%，攻击速度 +10%"})
	I("clover","四叶草","acc","clover",{"r":2,"stack":1,"crit":8,"luck":.25,"desc":"暴击率 +8%，敌人更容易掉落物品。"})
	I("shell","坚壳","acc","shell",{"r":2,"stack":1,"adef":6,"desc":"防御 +6"})
	I("necklace","齿链","acc","necklace",{"r":3,"stack":1,"alldmg":.1,"desc":"全部伤害 +10%"})
	I("medal","守灯徽章","acc","medal",{"r":4,"stack":1,"alldmg":.08,"adef":4,"regen":1.2,"desc":"伤害 +8%，防御 +4，缓慢恢复生命。"})
	I("minerlens","矿工目镜","acc","lens",{"r":2,"stack":1,"minespd":.25,"spelunk":true,"desc":"挖掘速度 +25%，附近的矿石会微微发亮。"})
	I("hook","抓钩","hook","hook",{"r":2,"stack":1,"range":19,"hspd":900,"desc":"放进抓钩栏，按 E 朝鼠标方向射出，跳跃键松开。"})
	I("hook2","晶链抓钩","hook","hook",{"r":4,"stack":1,"range":28,"hspd":1300,"desc":"更快，更远。"})
	# 消耗品
	I("p_heal","治疗药水","use","p_heal",{"heal":80,"r":0,"stack":30}); I("p_heal2","强效治疗药水","use","p_heal",{"heal":160,"r":3,"stack":30}); I("p_mana","魔力药水","use","p_mana",{"mana_":100,"stack":30})
	I("p_speed","疾步药水","use","p_speed",{"buff":["speed",240],"stack":30,"desc":"4 分钟内移动更快。"}); I("p_iron","铁皮药水","use","p_iron",{"buff":["iron",240],"stack":30,"desc":"4 分钟内防御 +8。"}); I("p_light","明目药水","use","p_light",{"buff":["light",240],"stack":30,"desc":"4 分钟内身边更亮。"}); I("p_might","勇力药水","use","p_might",{"buff":["might",240],"stack":30,"desc":"4 分钟内伤害 +12%。"})
	I("meat","生肉","mat","meat"); I("mushroom","蘑菇","mat","mushroom"); I("stew","蘑菇炖肉","use","food",{"buff":["fed",480],"heal":30,"stack":30,"desc":"8 分钟内恢复生命更快，攻防略有提升。"})
	I("lifecrystal","生命晶石","use","heart",{"maxhp":20,"r":2,"stack":20,"desc":"生命上限永久 +20（最高 400）。"}); I("manacrystal","魔力晶石","use","star",{"maxmp":20,"r":2,"stack":20,"desc":"魔力上限永久 +20（最高 200）。"})
	I("mirror","归途镜","use","mirror",{"r":2,"stack":1,"recall":true,"desc":"镜子里是长明塔的样子，看久一点就到家了。"})
	I("letter","残信","letter","letter",{"r":2,"stack":99,"desc":"对折过很多次。使用后收进手记。"})
	I("sum_king","黏稠贡品","summon","slime_sum",{"boss":"king","r":2,"stack":20,"desc":"献给苔冠史莱姆王。在地表使用。"}); I("sum_keeper","断裂的墓钥","summon","key",{"boss":"keeper","r":2,"stack":20,"desc":"在地下的雪原古墓使用。"}); I("sum_myco","腐熟菌块","summon","mushroom",{"boss":"myco","r":3,"stack":20,"desc":"在荧菌林中使用。"}); I("sum_golem","共鸣晶片","summon","shard",{"boss":"golem","r":3,"stack":20,"desc":"在晶窟中使用。"}); I("sum_worm","滚烫的饵","summon","ember",{"boss":"worm","r":4,"stack":20,"desc":"在熔岩层使用。"}); I("sum_eater","熄灭的灯","summon","lantern",{"boss":"eater","r":5,"stack":20,"desc":"五枚火种归位后，夜里在长明塔使用。"})

func _recipes() -> void:
	R("platform",2,"",[["wood",1]]); R("o_torch",4,"",[["wood",1],["gel",1]]); R("o_torch",5,"",[["wood",1],["coal",1]]); R("o_workbench",1,"",[["wood",10]])
	R("w_wood",4,"workbench",[["wood",1]]); R("o_door",1,"workbench",[["wood",6]]); R("o_table",1,"workbench",[["wood",8]]); R("o_chair",1,"workbench",[["wood",4]]); R("o_chest",1,"workbench",[["wood",8],["iron",2]]); R("o_bed",1,"workbench",[["wood",15],["silk",5]]); R("o_furnace",1,"workbench",[["stone",20],["wood",4],["o_torch",3]]); R("o_anvil",1,"workbench",[["ironbar",5]]); R("o_alchemy",1,"workbench",[["wood",12],["glass",6],["gel",10]])
	for k in ["pick","axe","sword","bow","staff"]: R(k+"_wood",1,"workbench",[["wood",{"pick":8,"axe":7,"sword":7,"bow":10,"staff":9}[k]]] + ([["gel",3]] if k=="staff" else []))
	R("arrow",25,"workbench",[["wood",1],["stone",1]]); R("firearrow",25,"workbench",[["arrow",25],["o_torch",2]])
	for i in range(1,8):
		var k:String = TIERS[i]; var st:String = "furnace" if i < 6 else "furnace"
		R(k+"bar",1,st,[[OREOF[k], 3 if i<5 else 4]] + ([["ember",1]] if i==6 else []) + ([["shard",1]] if i==7 else []))
		var an := "workbench" if i==1 else "anvil"
		var c:int = [0,8,9,10,10,12,12,14][i]
		R("pick_"+k,1,an,[[k+"bar",c],["wood",4]]); R("axe_"+k,1,an,[[k+"bar",c-2],["wood",4]]); R("sword_"+k,1,an,[[k+"bar",c-1]]); R("bow_"+k,1,an,[[k+"bar",c-2],["silk",2]]); R("staff_"+k,1,an,[[k+"bar",c-2],[["gel","gel","gel","sapphire","spore","shard","ember","shard"][i],[0,6,8,2,10,14,10,20][i]]])
	for s in [["copper","copperbar","",0],["iron","ironbar","",0],["bone","frostbar","bone",8],["fungal","fungalbar","spore",8],["crystal","crystalbar","shard",8],["ember","emberbar","ember",5],["dawn","dawnbar","shard",10]]:
		var an2 := "workbench" if s[0]=="copper" else "anvil"
		var q := {"head":10,"body":16,"legs":12}
		for p in q: R(s[0]+"_"+p,1,an2,[[s[1],q[p]]] + ([[s[2],s[3]]] if s[2]!="" else []))
	R("glass",2,"furnace",[["sand",3]]); R("stonebrick",4,"furnace",[["stone",4]]); R("lampbrick",4,"furnace",[["clay",3],["gold",1]]); R("snowbrick",4,"workbench",[["snow",4]]); R("tile",4,"furnace",[["stone",3],["clay",1]]); R("ruinbrick",4,"furnace",[["deepstone",4]]); R("goldbar",1,"furnace",[["gold",3]]); R("darkwood",4,"workbench",[["wood",4],["coal",1]]); R("palewood",4,"workbench",[["wood",4],["clay",1]])
	for w in ["stonebrick","ruinbrick","lampbrick","snowbrick","palewood","darkwood","glass","dirt","stone"]: R("w_"+w,4,"workbench",[[w,1]])
	R("lamp2",1,"anvil",[["lamp1",1],["frostbar",8],["glass",4]]); R("lamp3",1,"anvil",[["lamp2",1],["core",1],["crystalbar",8]]); R("lamp4",1,"anvil",[["lamp3",1],["dawnbar",12]])
	R("hook",1,"anvil",[["ironbar",8],["crownfrag",1],["silk",6]]); R("hook2",1,"anvil",[["hook",1],["core",1],["shard",20]])
	R("moss_blade",1,"anvil",[["crownfrag",2],["ironbar",12],["gel",20]]); R("tomb_axe",1,"anvil",[["sigil",2],["frostbar",14],["bone",20]]); R("spore_staff",1,"anvil",[["mycoheart",2],["fungalbar",12],["spore",20]]); R("crystal_bow",1,"anvil",[["core",2],["crystalbar",14],["shard",20]]); R("worm_lance",1,"anvil",[["wormfang",2],["emberbar",14]])
	R("cloudjar",1,"anvil",[["glass",6],["feather",8],["sapphire",2]]); R("boots",1,"anvil",[["silk",10],["feather",4],["ironbar",4]]); R("boots2",1,"anvil",[["boots",1],["cloudjar",1],["ember",12],["wormfang",1]]); R("band",1,"anvil",[["goldbar",4],["ruby",3]]); R("bandmana",1,"anvil",[["goldbar",4],["sapphire",3]]); R("feathercharm",1,"anvil",[["feather",10],["goldbar",2]]); R("cape",1,"anvil",[["silk",16],["sigil",1],["wing",6]]); R("magnet",1,"anvil",[["ironbar",10],["emerald",2]]); R("glove",1,"anvil",[["silk",10],["fang",4],["frostbar",4]]); R("shell",1,"anvil",[["mycoheart",1],["fungalbar",8]]); R("necklace",1,"anvil",[["fang",8],["crystalbar",4]]); R("minerlens",1,"anvil",[["glass",6],["goldbar",4],["emerald",3]]); R("medal",1,"anvil",[["crownfrag",1],["sigil",1],["mycoheart",1],["core",1],["wormfang",1]])
	R("p_heal",2,"alchemy",[["glass",1],["mushroom",1],["gel",2]]); R("p_heal2",2,"alchemy",[["p_heal",2],["shard",2],["spore",2]]); R("p_mana",2,"alchemy",[["glass",1],["gel",2],["mushroom",1]]); R("p_speed",1,"alchemy",[["glass",1],["feather",1],["mushroom",1]]); R("p_iron",1,"alchemy",[["glass",1],["iron",2],["mushroom",1]]); R("p_light",1,"alchemy",[["glass",1],["spore",2]]); R("p_might",1,"alchemy",[["glass",1],["fang",1],["mushroom",1]]); R("stew",1,"cook",[["meat",1],["mushroom",2]])
	R("bomb",2,"workbench",[["coal",4],["gel",4],["silk",1]]); R("dagger",20,"workbench",[["ironbar",1]])
	for o in [["candle",[["gel",2],["wood",1]]],["lantern",[["ironbar",2],["o_torch",1]]],["lampstand",[["wood",6],["o_torch",1],["silk",1]]],["lanternpost",[["wood",8],["o_torch",1]]],["sofa",[["wood",12],["silk",6]]],["cabinet",[["wood",12]]],["keg",[["wood",16],["ironbar",1]]],["bookcase",[["wood",14],["silk",3]]],["banner",[["silk",4],["wood",2]]],["bannerblue",[["silk",4],["wood",2]]],["pillar",[["stone",16]]],["minecart",[["ironbar",4],["wood",6]]],["cauldron",[["ironbar",6]]],["well",[["stone",20],["wood",10]]],["telescope",[["ironbar",3],["glass",3],["wood",4]]],["scarecrow",[["wood",6],["silk",3]]],["haystack",[["wood",4]]],["sign",[["wood",5]]],["tent",[["silk",12],["wood",8]]],["barrel",[["wood",6]]],["crate",[["wood",6]]],["pumpkin",[["gel",4],["wood",4],["o_torch",1]]],["grave",[["stone",8]]],["shrine",[["stone",20],["goldbar",2]]],["chestgold",[["o_chest",1],["goldbar",4]]],["stall",[["wood",24],["silk",8]]]]: R("o_"+o[0],1,"workbench",o[1])
	R("sum_king",1,"workbench",[["gel",20]]); R("sum_keeper",1,"anvil",[["bone",20],["frostbar",2]]); R("sum_myco",1,"anvil",[["spore",16],["mushroom",6]]); R("sum_golem",1,"anvil",[["shard",20],["crystalbar",2]]); R("sum_worm",1,"anvil",[["ember",12],["meat",4]]); R("sum_eater",1,"anvil",[["lamp1",1],["dawnbar",4],["ember",10]])
	R("lamp1",1,"workbench",[["ironbar",3],["glass",2],["o_torch",1]])

const LETTERS := [
 ["给后来的人","我在这座塔里守了三十一年灯。起初每晚都有船队从山谷里经过，远远地朝塔顶挥手，后来只剩下几户人家，再后来就只剩我自己了。灯灭的那天没有风，火苗是一点一点低下去的，像一个人说着话慢慢睡着。如果你找到了这封信，请不要责怪谁。塔底的门没有锁。"],
 ["写在矿井壁上","石生，要是你先回到这里，就沿着有铜绿的那条道往上走，不要往下。下面的石头是黑的，我们敲了一整天，只敲出一点火星。老周说听见更深的地方有人在唱歌，我没有听见，可他昨晚收拾东西的时候，一直在跟着哼。"],
 ["药师的笔记","荧菌喜欢安静。我在洞里坐了半个下午，它们才肯重新亮起来。把孢子晒干后泡水，味道像雨天的木头，喝下去眼睛会清楚很多，夜里能看见自己的手。青禾要是问起，就说这是我试过的最后一种方子。"],
 ["没有寄出的家书","母亲，这里的雪很厚，走路时声音都被它收走了。我们给逝去的守灯人修了墓，挑了一位最老实的弟兄留下看门，说好开春来换他。可是今年的春天一直没有来。我常常想起他送我们下山时的样子，他说没关系，他不怕黑。"],
 ["石匠的留言","这尊石像不是我们雕的，我们只是把它从岩壁里清了出来。它的胸口有一块晶石，凑近了能看见里面有光在走。领头的说要把它带回塔上，当第四枚火种用。那天夜里它坐了起来，我们谁也没敢出声。"],
 ["烧去一半的纸","……火种一共有五枚，分开的时候只是火，放在一起才是灯。先人把它们送到五个地方，不是为了藏起来，是因为那时候每个地方都需要光。如今它们各自守着各自的角落，忘记了原来是一盏灯……"],
 ["塔顶的刻字","它不是从外面来的。每一盏灯熄灭以后，总有一点光无处可去，年深日久，就成了它。它吃光，是因为它冷。写下这些的时候，我已经不再恨它了，但是天总得亮。"],
 ["孩子的字迹","今天爷爷教我认星星。他说塔上的灯也是一颗星星，只是离我们近一些，所以要有人照看。我问他会不会累，他想了很久，说看见有人顺着光走回家的时候，就不累了。"],
]
