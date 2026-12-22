extends RefCounted
## Master agenda: schedule facts and individual visits, never create currency or goods.
## Generated profile constants mirror data/narrative/visitors.json.
const SCHEMA := 1
const MAX_ROWS := 96
const MAX_TX := 256
const PRIORITY_WINDOW := 2
const PROFILES := {
 "night_cook": {
  "id": "night_cook",
  "npc": "mi_su",
  "name": "米粟",
  "en": "Mi Su",
  "role": "regular",
  "side": "seeks",
  "tier": "neighborhood",
  "faction": "hearth",
  "items": [
   "ration_pack",
   "bottled_water"
  ],
  "quote_bp": 10400,
  "budget_bp": 10400,
  "patience": 2,
  "proof": false,
  "service": "",
  "line_zh": "还有六分钟换班。夜食和封口水都能记同一张餐单。",
  "line_en": "Six minutes to shift change. Supper packs and sealed water can go on the same meal slip."
 },
 "first_clerk": {
  "id": "first_clerk",
  "npc": "pei_sha",
  "name": "裴砂",
  "en": "Pei Sha",
  "role": "mentor",
  "side": "service",
  "tier": "civic",
  "faction": "seal",
  "items": [
   "dock_pass"
  ],
  "quote_bp": 10000,
  "budget_bp": 10000,
  "patience": 1,
  "proof": false,
  "service": "mentor",
  "line_zh": "先看空白收据。柜台的公章只盖本次的结算，不替旧签字。",
  "line_en": "Look at the blank receipt first. The counter stamp closes this sale, not somebody else's old signature."
 },
 "cold_pedlar": {
  "id": "cold_pedlar",
  "npc": "yan_he",
  "name": "晏禾",
  "en": "Yan He",
  "role": "supplier",
  "side": "offers",
  "tier": "independent",
  "faction": "orchard",
  "items": [
   "sun_pear",
   "pear_jelly"
  ],
  "quote_bp": 8750,
  "budget_bp": 10000,
  "patience": 1,
  "proof": false,
  "service": "",
  "line_zh": "这批在冷柜睡了一晚。哪件你能在明早以前交出去？",
  "line_en": "This lot spent a night in the cooler. Which one can you move by morning?"
 },
 "line_mentor": {
  "id": "line_mentor",
  "npc": "mu_lian",
  "name": "牟练",
  "en": "Mu Lian",
  "role": "mentor",
  "side": "service",
  "tier": "guild",
  "faction": "loom",
  "items": [
   "wire_spool"
  ],
  "quote_bp": 10000,
  "budget_bp": 10000,
  "patience": 1,
  "proof": false,
  "service": "mentor",
  "line_zh": "待修件和拆件不在同一封单里。给我看你准备开的栏。",
  "line_en": "Repair stock and salvage don't belong on the same slip. Show me the column you're opening."
 },
 "onboard_ledger": {
  "id": "onboard_ledger",
  "npc": "sang_shi",
  "name": "桑实",
  "en": "Sang Shi",
  "role": "inspector",
  "side": "service",
  "tier": "civic",
  "faction": "seal",
  "items": [
   "harbor_stamp"
  ],
  "quote_bp": 10000,
  "budget_bp": 10000,
  "patience": 1,
  "proof": false,
  "service": "identity",
  "line_zh": "白印的代班单有一处涂改。你可以核对我今天的授权。",
  "line_en": "There's a correction on White Seal's shift slip. You're welcome to check my authority for today."
 },
 "bunk_supply": {
  "id": "bunk_supply",
  "npc": "hen_shi",
  "name": "衡石",
  "en": "Heng Shi",
  "role": "supplier",
  "side": "offers",
  "tier": "guild",
  "faction": "loom",
  "items": [
   "wire_spool",
   "line_harness",
   "brass_dial"
  ],
  "quote_bp": 8900,
  "budget_bp": 10000,
  "patience": 1,
  "proof": false,
  "service": "",
  "line_zh": "账本今天只出一件。我走前你愿意细验，就把灯打开。",
  "line_en": "The ledger releases one unit today. Turn on the lamp if you want a closer look before I go."
 },
 "town_collect": {
  "id": "town_collect",
  "npc": "hua_ji",
  "name": "花霁",
  "en": "Hua Ji",
  "role": "buyer",
  "side": "seeks",
  "tier": "specialist",
  "faction": "echo",
  "items": [
   "rain_bell",
   "choir_radio",
   "memory_tape"
  ],
  "quote_bp": 10900,
  "budget_bp": 11200,
  "patience": 3,
  "proof": true,
  "service": "",
  "line_zh": "不是给厅里摆样子的。请把检验证据跟着实物走。",
  "line_en": "This isn't for the display hall. I need the inspection record to travel with it."
 },
 "salt_supplies": {
  "id": "salt_supplies",
  "npc": "xie_run",
  "name": "解润",
  "en": "Xie Run",
  "role": "supplier",
  "side": "offers",
  "tier": "guild",
  "faction": "tide",
  "items": [
   "bottled_water",
   "mist_lens"
  ],
  "quote_bp": 8650,
  "budget_bp": 10000,
  "patience": 1,
  "proof": false,
  "service": "",
  "line_zh": "这次是封口批次，不接别家半瓶兑付。",
  "line_en": "Sealed batches today. I can't settle anyone else's part bottles."
 },
 "meal_association": {
  "id": "meal_association",
  "npc": "lian_bao",
  "name": "连葆",
  "en": "Lian Bao",
  "role": "buyer",
  "side": "seeks",
  "tier": "institution",
  "faction": "hearth",
  "items": [
   "ration_pack",
   "dawn_bento",
   "warm_shawl"
  ],
  "quote_bp": 10700,
  "budget_bp": 11000,
  "patience": 2,
  "proof": true,
  "service": "",
  "line_zh": "我替三班人买。热食以外，只收有检验单的备用品。",
  "line_en": "I'm buying for three crews. For anything but hot meals I need an inspection record."
 },
 "archive_loader": {
  "id": "archive_loader",
  "npc": "wen_zhou",
  "name": "温舟",
  "en": "Wen Zhou",
  "role": "witness",
  "side": "service",
  "tier": "specialist",
  "faction": "echo",
  "items": [
   "memory_tape"
  ],
  "quote_bp": 10000,
  "budget_bp": 10000,
  "patience": 1,
  "proof": false,
  "service": "archive",
  "line_zh": "这次我来核对回执，不再付一次原带的价。",
  "line_en": "I'm here to check the receipt, not buy the master a second time."
 },
 "return_late": {
  "id": "return_late",
  "npc": "mi_su",
  "name": "米粟",
  "en": "Mi Su",
  "role": "buyer",
  "side": "seeks",
  "tier": "loyal",
  "faction": "hearth",
  "items": [
   "ration_pack",
   "dawn_bento",
   "bottled_water"
  ],
  "quote_bp": 10500,
  "budget_bp": 10800,
  "patience": 3,
  "proof": false,
  "service": "",
  "line_zh": "上回那一份按时吃上了。今天有人顶班，我还想带一份。",
  "line_en": "Last time we ate on schedule. Someone's covering today; I'd like another."
 },
 "seal_circle": {
  "id": "seal_circle",
  "npc": "ruo_qu",
  "name": "若渠",
  "en": "Ruo Qu",
  "role": "witness",
  "side": "service",
  "tier": "civic",
  "faction": "seal",
  "items": [
   "dock_pass"
  ],
  "quote_bp": 10000,
  "budget_bp": 10000,
  "patience": 1,
  "proof": false,
  "service": "witness",
  "line_zh": "别猜那个名字。我只想把真收到通知的时间填进去。",
  "line_en": "Don't guess the name. I just want the time the notice was actually received."
 },
 "night_broker": {
  "id": "night_broker",
  "npc": "zhu_li",
  "name": "祝黎",
  "en": "Zhu Li",
  "role": "broker",
  "side": "seeks",
  "tier": "guild",
  "faction": "ferry",
  "items": [
   "cargo_case",
   "insulated_case",
   "freight_scale"
  ],
  "quote_bp": 10400,
  "budget_bp": 10600,
  "patience": 2,
  "proof": false,
  "service": "",
  "line_zh": "空车过一分钟就得折返。你这件跑哪层？",
  "line_en": "The empty carriage turns back in a minute. Which deck is this going to?"
 },
 "ferry_depot": {
  "id": "ferry_depot",
  "npc": "ji_bai",
  "name": "计白",
  "en": "Ji Bai",
  "role": "supplier",
  "side": "offers",
  "tier": "wholesale",
  "faction": "ferry",
  "items": [
   "cargo_case",
   "insulated_case",
   "freight_scale"
  ],
  "quote_bp": 8300,
  "budget_bp": 10000,
  "patience": 1,
  "proof": false,
  "service": "",
  "line_zh": "这是剩下的平码货。只剩一个出舱号，不拆成两单。",
  "line_en": "Standard stock left over. One release number; I'm not splitting it into two orders."
 },
 "lantern_route": {
  "id": "lantern_route",
  "npc": "ni_fei",
  "name": "倪扉",
  "en": "Ni Fei",
  "role": "buyer",
  "side": "seeks",
  "tier": "institution",
  "faction": "ferry",
  "items": [
   "insulated_case",
   "cargo_case",
   "harbor_stamp"
  ],
  "quote_bp": 11000,
  "budget_bp": 11200,
  "patience": 2,
  "proof": true,
  "service": "",
  "line_zh": "过闸给我那张已经核对的票。货不能换成未签抄件。",
  "line_en": "Give me the checked slip at the gate. No unendorsed copy in place of the goods."
 },
 "surplus_probe": {
  "id": "surplus_probe",
  "npc": "gui_man",
  "name": "桂满",
  "en": "Gui Man",
  "role": "broker",
  "side": "offers",
  "tier": "independent",
  "faction": "hearth",
  "items": [
   "warm_shawl",
   "ration_pack",
   "dawn_bento"
  ],
  "quote_bp": 8100,
  "budget_bp": 10000,
  "patience": 1,
  "proof": false,
  "service": "",
  "line_zh": "散班以后多出来的。带走就照货主签字结算。",
  "line_en": "Left over after the last crew clocked out. If you take it, settle on the owner's signature."
 },
 "dial_hall": {
  "id": "dial_hall",
  "npc": "zhao_kun",
  "name": "兆坤",
  "en": "Zhao Kun",
  "role": "buyer",
  "side": "seeks",
  "tier": "specialist",
  "faction": "drift",
  "items": [
   "relay_chip",
   "signal_lamp",
   "choir_radio"
  ],
  "quote_bp": 10800,
  "budget_bp": 11600,
  "patience": 3,
  "proof": true,
  "service": "",
  "line_zh": "夜间报时位空了一路。检完货，我看能不能替换。",
  "line_en": "We're missing one signal on the night break. I'll see if it can take over after inspection."
 },
 "orchard_clinic": {
  "id": "orchard_clinic",
  "npc": "sui_bian",
  "name": "隋弁",
  "en": "Sui Bian",
  "role": "supplier",
  "side": "offers",
  "tier": "guild",
  "faction": "orchard",
  "items": [
   "sun_pear",
   "moon_seed",
   "pear_jelly"
  ],
  "quote_bp": 8900,
  "budget_bp": 10000,
  "patience": 1,
  "proof": false,
  "service": "",
  "line_zh": "回程舱有两层冷气。一层停车，一层交货，今次只能选后者。",
  "line_en": "Two cooled decks on the return shuttle. One stops early. Today your goods are on the through deck."
 },
 "white_appraise": {
  "id": "white_appraise",
  "npc": "xu_kui",
  "name": "徐葵",
  "en": "Xu Kui",
  "role": "appraiser",
  "side": "service",
  "tier": "civic",
  "faction": "seal",
  "items": [
   "brass_dial",
   "rain_bell",
   "freight_scale"
  ],
  "quote_bp": 10000,
  "budget_bp": 10000,
  "patience": 1,
  "proof": false,
  "service": "appraise",
  "line_zh": "我花钱听判断，不卖这件东西。先看看边和登记戳。",
  "line_en": "I'm paying for an opinion, not selling this. Look at the edge and the catalogue stamp first."
 },
 "dome_dispatch": {
  "id": "dome_dispatch",
  "npc": "chang_yue",
  "name": "常月",
  "en": "Chang Yue",
  "role": "buyer",
  "side": "seeks",
  "tier": "institution",
  "faction": "orchard",
  "items": [
   "bottled_water",
   "sun_pear",
   "pear_jelly"
  ],
  "quote_bp": 11100,
  "budget_bp": 11100,
  "patience": 2,
  "proof": true,
  "service": "",
  "line_zh": "温室分两批收货。我只接已经分过级的这批。",
  "line_en": "The dome receives in two lots. I'm here for the graded one."
 },
 "bench_callback": {
  "id": "bench_callback",
  "npc": "bai_suo",
  "name": "柏索",
  "en": "Bai Suo",
  "role": "technician",
  "side": "service",
  "tier": "guild",
  "faction": "loom",
  "items": [
   "line_harness",
   "wire_spool"
  ],
  "quote_bp": 10000,
  "budget_bp": 10000,
  "patience": 1,
  "proof": false,
  "service": "warranty",
  "line_zh": "我来对原收据，不重算货款。要不要请仓里再来一趟，你定。",
  "line_en": "I'll check the original receipt, not charge you again. Your call if we ask the warehouse to come by."
 },
 "warehouse_second": {
  "id": "warehouse_second",
  "npc": "yan_wei",
  "name": "燕微",
  "en": "Yan Wei",
  "role": "buyer",
  "side": "seeks",
  "tier": "institution",
  "faction": "loom",
  "items": [
   "wire_spool",
   "line_harness",
   "brass_dial"
  ],
  "quote_bp": 10800,
  "budget_bp": 11600,
  "patience": 2,
  "proof": true,
  "service": "",
  "line_zh": "我先看联社票；只收检过、不用返工的货。",
  "line_en": "Union slip first. I need parts that were checked and won't have to come back."
 },
 "deck_public": {
  "id": "deck_public",
  "npc": "yi_miao",
  "name": "仪渺",
  "en": "Yi Miao",
  "role": "witness",
  "side": "service",
  "tier": "civic",
  "faction": "drift",
  "items": [
   "choir_radio",
   "relay_chip"
  ],
  "quote_bp": 10000,
  "budget_bp": 10000,
  "patience": 1,
  "proof": false,
  "service": "witness",
  "line_zh": "播出前还缺一张公开授权。没有也可以报时，不读私档。",
  "line_en": "We still need a release before airing it. Without one, I'll read the time and leave the private file alone."
 },
 "early_water": {
  "id": "early_water",
  "npc": "lu_ning",
  "name": "陆宁",
  "en": "Lu Ning",
  "role": "buyer",
  "side": "seeks",
  "tier": "neighborhood",
  "faction": "tide",
  "items": [
   "bottled_water",
   "mist_lens"
  ],
  "quote_bp": 10200,
  "budget_bp": 10600,
  "patience": 2,
  "proof": false,
  "service": "",
  "line_zh": "今次是替计量班补货，不动上回的录音票。",
  "line_en": "This is restocking for the meter crew. It doesn't touch the recording receipt."
 },
 "echo_supply": {
  "id": "echo_supply",
  "npc": "shan_qu",
  "name": "山渠",
  "en": "Shan Qu",
  "role": "supplier",
  "side": "offers",
  "tier": "guild",
  "faction": "echo",
  "items": [
   "rain_bell",
   "choir_radio",
   "restored_reel"
  ],
  "quote_bp": 9500,
  "budget_bp": 10000,
  "patience": 1,
  "proof": false,
  "service": "",
  "line_zh": "关展之后才清点的馆余。这是准出的一件，不是馆藏母带。",
  "line_en": "Exhibition surplus, counted after closing. Approved stock, not a master from the collection."
 },
 "receipt_keeper": {
  "id": "receipt_keeper",
  "npc": "heng_ji",
  "name": "横纪",
  "en": "Heng Ji",
  "role": "specialist",
  "side": "seeks",
  "tier": "specialist",
  "faction": "seal",
  "items": [
   "last_ticket",
   "dock_pass",
   "harbor_stamp"
  ],
  "quote_bp": 11000,
  "budget_bp": 11600,
  "patience": 3,
  "proof": true,
  "service": "",
  "line_zh": "我买能和登记者对上的原件。做过重新装封也要写出来。",
  "line_en": "I buy originals I can match to the registry. Note any resealing."
 },
 "press_helper": {
  "id": "press_helper",
  "npc": "nan_qu",
  "name": "南渠",
  "en": "Nan Qu",
  "role": "supplier",
  "side": "offers",
  "tier": "guild",
  "faction": "drift",
  "items": [
   "relay_chip",
   "signal_lamp",
   "choir_radio"
  ],
  "quote_bp": 8850,
  "budget_bp": 10000,
  "patience": 1,
  "proof": false,
  "service": "",
  "line_zh": "这次巡播撤掉的库存。吃得下就拿走；不靠两次收听付两次钱。",
  "line_en": "Stock returned from this broadcast tour. Take it if you have room; no second charge for a second listen."
 },
 "seasonal_exchange": {
  "id": "seasonal_exchange",
  "npc": "lai_ru",
  "name": "赖茹",
  "en": "Lai Ru",
  "role": "exchange",
  "side": "offers",
  "tier": "wholesale",
  "faction": "ferry",
  "items": [
   "cargo_case",
   "insulated_case"
  ],
  "quote_bp": 8500,
  "budget_bp": 10000,
  "patience": 1,
  "proof": false,
  "service": "",
  "line_zh": "我先结这箱。若你同意接下一程，我之后再来采购。",
  "line_en": "I’m settling this crate first. If the next leg works for you, I’ll come back to buy."
 },
 "return_desk": {
  "id": "return_desk",
  "npc": "he_lu",
  "name": "何芦",
  "en": "He Lu",
  "role": "customer_service",
  "side": "service",
  "tier": "loyal",
  "faction": "hearth",
  "items": [
   "ration_pack",
   "bottled_water",
   "sun_pear"
  ],
  "quote_bp": 10000,
  "budget_bp": 10000,
  "patience": 1,
  "proof": false,
  "service": "return",
  "line_zh": "我带来之前买到的那张票。先核对，不用先赔。",
  "line_en": "I brought my receipt for the last purchase. Check it before you offer anything."
 },
 "new_freight": {
  "id": "new_freight",
  "npc": "mao_xi",
  "name": "毛汐",
  "en": "Mao Xi",
  "role": "witness",
  "side": "service",
  "tier": "guild",
  "faction": "ferry",
  "items": [
   "cargo_case",
   "dock_pass",
   "last_ticket",
   "harbor_stamp"
  ],
  "quote_bp": 10000,
  "budget_bp": 10000,
  "patience": 1,
  "proof": false,
  "service": "manifest",
  "line_zh": "今天签的是一条班次，不承诺下一个班次能再用。",
  "line_en": "This ticket reserves one departure. It doesn't promise the next one."
 },
 "day_checker": {
  "id": "day_checker",
  "npc": "jiu_jia",
  "name": "仇嘉",
  "en": "Qiu Jia",
  "role": "inspector",
  "side": "service",
  "tier": "civic",
  "faction": "tide",
  "items": [
   "mist_lens"
  ],
  "quote_bp": 10000,
  "budget_bp": 10000,
  "patience": 1,
  "proof": false,
  "service": "identity",
  "line_zh": "柜台有复核职责，你可以先向我索取当日班凭。",
  "line_en": "The counter has a review duty. Ask to see today's shift credential first."
 },
 "trusted_ferry": {
  "id": "trusted_ferry",
  "npc": "lin_qiao",
  "name": "林乔",
  "en": "Lin Qiao",
  "role": "buyer",
  "side": "seeks",
  "tier": "licensed",
  "faction": "ferry",
  "items": [
   "insulated_case",
   "freight_scale"
  ],
  "quote_bp": 10900,
  "budget_bp": 11800,
  "patience": 2,
  "proof": true,
  "service": "",
  "line_zh": "这次有预约回执，按许可的那档收货。",
  "line_en": "I have today's appointment slip. This purchase falls under the licensed rate."
 },
 "ferry_depot_recheck": {
  "id": "ferry_depot_recheck",
  "npc": "ji_bai",
  "name": "计白",
  "en": "Ji Bai",
  "role": "receipt_clerk",
  "side": "service",
  "tier": "wholesale",
  "faction": "ferry",
  "items": [
   "cargo_case",
   "freight_scale",
   "brass_dial",
   "warm_shawl",
   "rain_bell",
   "choir_radio"
  ],
  "quote_bp": 10000,
  "budget_bp": 10000,
  "patience": 1,
  "proof": false,
  "service": "wholesale_receipt",
  "line_zh": "计白：两张单别订厚了。我知道哪家愿为实物写第二张收据。",
  "line_en": "Ji Bai: Don't staple those receipts too thick. I know a shop that'll write another one for the actual item."
 },
 "equipment_depot": {
  "id": "equipment_depot",
  "npc": "song_ce",
  "name": "宋策",
  "en": "Song Ce",
  "role": "equipment_supplier",
  "side": "service",
  "tier": "guild",
  "faction": "loom",
  "items": [
   "filter_mesh"
  ],
  "quote_bp": 10000,
  "budget_bp": 10000,
  "patience": 1,
  "proof": false,
  "service": "equipment",
  "line_zh": "宋策：别把意向票订在收货票上。付了订金只是留一格，真正提到手，才换第二枚印。",
  "line_en": "Song Ce: Keep the booking slip off the collection receipt. A deposit holds one space. The second stamp comes when you take the unit."
 },
 "staple_counter": {
  "id": "staple_counter",
  "npc": "he_shuan",
  "name": "贺栓",
  "en": "He Shuan",
  "role": "staple_storekeeper",
  "side": "service",
  "tier": "guild",
  "faction": "loom",
  "items": [
   "bottled_water",
   "ration_pack"
  ],
  "quote_bp": 10000,
  "budget_bp": 10000,
  "patience": 1,
  "proof": false,
  "service": "staple",
  "line_zh": "贺栓把两块牌翻正：『凉抽屉是水，散班架是饭。今早留在架上的，还照原来的号卖。』",
  "line_en": "He Shuan turns two tags upright. ‘Cold drawer for water, late-shift shelf for supper. What stayed overnight keeps its number.’"
 },
 "lowline_water_check": {
  "id": "lowline_water_check",
  "npc": "an_zi",
  "name": "安梓",
  "en": "An Zi",
  "role": "assessor",
  "side": "service",
  "tier": "civic",
  "faction": "tide",
  "items": [
   "cleansed_water"
  ],
  "quote_bp": 10000,
  "budget_bp": 10000,
  "patience": 1,
  "proof": false,
  "service": "lowline_water",
  "line_zh": "安梓：这是实出的一瓶，不是给滤纹盒留位的那张票。你若留给夜灶，我会把这件的编号带过去。",
  "line_en": "An Zi: This is an actual collected bottle, not the cartridge's booking slip. If the supper crews get it, this unit goes on their receipt."
 },
 "lowline_water_buyer": {
  "id": "lowline_water_buyer",
  "npc": "qiu_ma",
  "name": "邱麻",
  "en": "Qiu Ma",
  "role": "care_buyer",
  "side": "seeks",
  "tier": "institution",
  "faction": "hearth",
  "items": [
   "cleansed_water"
  ],
  "quote_bp": 10200,
  "budget_bp": 10700,
  "patience": 2,
  "proof": true,
  "service": "",
  "line_zh": "邱麻：只收安梓回信里的那一瓶。验过才能柜台签收，不把第二瓶算进散班配额。",
  "line_en": "Qiu Ma: Only the bottle on An Zi's reply. Inspect it before we can sign; a second one does not count toward the relief shift's allowance."
 },
 "second_bottle_check": {
  "id": "second_bottle_check",
  "npc": "an_zi",
  "name": "安梓",
  "en": "An Zi",
  "role": "assessor",
  "side": "service",
  "tier": "civic",
  "faction": "tide",
  "items": [
   "cleansed_water"
  ],
  "quote_bp": 10000,
  "budget_bp": 10000,
  "patience": 1,
  "proof": false,
  "service": "second_bottle",
  "line_zh": "安梓把旧单往左挪了一寸：『第一瓶是我核过的。第二瓶能顶一个班，但不能替第一瓶签名。先说你愿不愿让我把哪号瓶子报给邱麻。』",
  "line_en": "An Zi slides the old receipt left an inch. ‘I checked the first bottle. The second may cover a shift, but it can't sign for the first. Tell me whether I can give Qiu Ma the number I’m looking at.’"
 },
 "second_bottle_buyer": {
  "id": "second_bottle_buyer",
  "npc": "qiu_ma",
  "name": "邱麻",
  "en": "Qiu Ma",
  "role": "care_buyer",
  "side": "seeks",
  "tier": "loyal",
  "faction": "hearth",
  "items": [
   "cleansed_water"
  ],
  "quote_bp": 10200,
  "budget_bp": 10700,
  "patience": 2,
  "proof": true,
  "service": "",
  "line_zh": "邱麻把夜灶的计杯放在一旁：『夜班要这张单上那瓶。另一瓶不用拿来。真到手了，我才签。』",
  "line_en": "Qiu Ma sets down his supper-counter measure. ‘The night shift asked for the bottle on this slip. Leave the other one where it is. I sign only when I take it.’"
 }
}
const SCHEDULE := [
 {
  "profile": "first_clerk",
  "first": 2,
  "every": 0,
  "priority": 300,
  "source": "tutorial",
  "permit": ""
 },
 {
  "profile": "line_mentor",
  "first": 5,
  "every": 0,
  "priority": 300,
  "source": "tutorial",
  "permit": ""
 },
 {
  "profile": "onboard_ledger",
  "first": 4,
  "every": 9,
  "priority": 500,
  "source": "civic",
  "permit": ""
 },
 {
  "profile": "day_checker",
  "first": 10,
  "every": 9,
  "priority": 500,
  "source": "civic",
  "permit": ""
 },
 {
  "profile": "night_cook",
  "first": 3,
  "every": 6,
  "priority": 80,
  "source": "regular",
  "permit": ""
 },
 {
  "profile": "cold_pedlar",
  "first": 3,
  "every": 6,
  "priority": 115,
  "source": "vendor",
  "permit": ""
 },
 {
  "profile": "bunk_supply",
  "first": 4,
  "every": 7,
  "priority": 122,
  "source": "vendor",
  "permit": ""
 },
 {
  "profile": "town_collect",
  "first": 6,
  "every": 8,
  "priority": 110,
  "source": "credential",
  "permit": ""
 },
 {
  "profile": "salt_supplies",
  "first": 5,
  "every": 7,
  "priority": 120,
  "source": "vendor",
  "permit": ""
 },
 {
  "profile": "meal_association",
  "first": 7,
  "every": 8,
  "priority": 105,
  "source": "credential",
  "permit": ""
 },
 {
  "profile": "night_broker",
  "first": 6,
  "every": 6,
  "priority": 95,
  "source": "market",
  "permit": ""
 },
 {
  "profile": "ferry_depot",
  "first": 7,
  "every": 7,
  "priority": 122,
  "source": "vendor",
  "permit": ""
 },
 {
  "profile": "lantern_route",
  "first": 12,
  "every": 9,
  "priority": 120,
  "source": "licensed",
  "permit": "manifest"
 },
 {
  "profile": "surplus_probe",
  "first": 8,
  "every": 7,
  "priority": 115,
  "source": "vendor",
  "permit": ""
 },
 {
  "profile": "dial_hall",
  "first": 9,
  "every": 8,
  "priority": 125,
  "source": "credential",
  "permit": ""
 },
 {
  "profile": "orchard_clinic",
  "first": 9,
  "every": 10,
  "priority": 120,
  "source": "vendor",
  "permit": ""
 },
 {
  "profile": "white_appraise",
  "first": 5,
  "every": 5,
  "priority": 260,
  "source": "service",
  "permit": ""
 },
 {
  "profile": "dome_dispatch",
  "first": 11,
  "every": 7,
  "priority": 130,
  "source": "credential",
  "permit": ""
 },
 {
  "profile": "early_water",
  "first": 8,
  "every": 8,
  "priority": 90,
  "source": "regular",
  "permit": ""
 },
 {
  "profile": "echo_supply",
  "first": 12,
  "every": 11,
  "priority": 115,
  "source": "vendor",
  "permit": ""
 },
 {
  "profile": "receipt_keeper",
  "first": 13,
  "every": 7,
  "priority": 130,
  "source": "credential",
  "permit": ""
 },
 {
  "profile": "press_helper",
  "first": 10,
  "every": 8,
  "priority": 115,
  "source": "vendor",
  "permit": ""
 },
 {
  "profile": "seasonal_exchange",
  "first": 8,
  "every": 9,
  "priority": 120,
  "source": "vendor",
  "permit": ""
 },
 {
  "profile": "new_freight",
  "first": 14,
  "every": 10,
  "priority": 255,
  "source": "licensed",
  "permit": "manifest"
 },
 {
  "profile": "trusted_ferry",
  "first": 19,
  "every": 12,
  "priority": 155,
  "source": "licensed",
  "permit": "manifest"
 },
 {
  "profile": "ferry_depot",
  "first": 3,
  "every": 7,
  "priority": 235,
  "source": "wholesale_calendar",
  "permit": ""
 },
 {
  "profile": "equipment_depot",
  "first": 4,
  "every": 7,
  "priority": 235,
  "source": "equipment_calendar",
  "permit": ""
 },
 {
  "profile": "staple_counter",
  "first": 5,
  "every": 7,
  "priority": 235,
  "source": "staple_calendar",
  "permit": ""
 }
]
const ROTATION := ["cold_pedlar","night_broker","surplus_probe","salt_supplies","dome_dispatch","echo_supply","press_helper"]
const CONSUMABLE := ["bottled_water","ration_pack","dawn_bento","sun_pear","pear_jelly"]
const SELF_USE := ["mi_su","mess_runner","cistern_keeper","gui_man","lu_ning"]
const WHOLESALE := {
 "schema": 1,
 "id": "ferry_depot",
 "vendor": "ferry_depot",
 "npc": "ji_bai",
 "name": {
  "zh": "计白",
  "en": "Ji Bai"
 },
 "role": {
  "zh": "渡光转舱余货承运人",
  "en": "Lightwake return-stock hauler"
 },
 "district": "ferry",
 "first_day": 3,
 "period": 7,
 "page_size": 6,
 "purchase_cap": 3,
 "buyback_cap": 2,
 "budget": 130,
 "restock_per_def": 1,
 "line": {
  "zh": "过闸单按件编号。翻页不划票；等你把两边的货写完，我们才一起结。",
  "en": "Every crossing slip names a single unit. Turning the page changes no receipt; we settle once both sides are written down."
 },
 "calendar": {
  "source": "wholesale_calendar",
  "priority": 235,
  "open_offset": 0,
  "expiry_days": 0,
  "skip_policy": "next_regular_window_no_charge",
  "actual_contact": "committed_wholesale_receipt_or_explicit_conversation"
 },
 "lots": [
  {
   "id": "freight_flat_1",
   "def": "cargo_case",
   "quantity": 1,
   "quality": 82,
   "durability": 80,
   "ask": 103,
   "price": 103,
   "authentic": true,
   "label": {
    "zh": "折叠货匣 · 1号票",
    "en": "Foldflat crate · slip 1"
   }
  },
  {
   "id": "gantry_scale_1",
   "def": "freight_scale",
   "quantity": 1,
   "quality": 85,
   "durability": 83,
   "ask": 132,
   "price": 132,
   "authentic": true,
   "label": {
    "zh": "悬臂秤 · 1号票",
    "en": "Cantilever scale · slip 1"
   }
  },
  {
   "id": "quay_gauge_1",
   "def": "brass_dial",
   "quantity": 1,
   "quality": 88,
   "durability": 86,
   "ask": 103,
   "price": 103,
   "authentic": true,
   "label": {
    "zh": "黄铜表头 · 1号票",
    "en": "Brass gauge · slip 1"
   }
  },
  {
   "id": "warm_roll_1",
   "def": "warm_shawl",
   "quantity": 1,
   "quality": 80,
   "durability": 78,
   "ask": 80,
   "price": 80,
   "authentic": true,
   "label": {
    "zh": "蓄热披肩 · 1号票",
    "en": "Heat shawl · slip 1"
   }
  },
  {
   "id": "rain_clock_1",
   "def": "rain_bell",
   "quantity": 1,
   "quality": 83,
   "durability": 81,
   "ask": 156,
   "price": 156,
   "authentic": true,
   "label": {
    "zh": "雨量钟 · 1号票",
    "en": "Rain bell · slip 1"
   }
  },
  {
   "id": "chorus_set_1",
   "def": "choir_radio",
   "quantity": 1,
   "quality": 86,
   "durability": 84,
   "ask": 180,
   "price": 180,
   "authentic": true,
   "label": {
    "zh": "合唱收音机 · 1号票",
    "en": "Chorus radio · slip 1"
   }
  },
  {
   "id": "freight_flat_2",
   "def": "cargo_case",
   "quantity": 1,
   "quality": 86,
   "durability": 84,
   "ask": 104,
   "price": 104,
   "authentic": true,
   "label": {
    "zh": "折叠货匣 · 2号票",
    "en": "Foldflat crate · slip 2"
   }
  },
  {
   "id": "gantry_scale_2",
   "def": "freight_scale",
   "quantity": 1,
   "quality": 89,
   "durability": 87,
   "ask": 133,
   "price": 133,
   "authentic": true,
   "label": {
    "zh": "悬臂秤 · 2号票",
    "en": "Cantilever scale · slip 2"
   }
  },
  {
   "id": "quay_gauge_2",
   "def": "brass_dial",
   "quantity": 1,
   "quality": 81,
   "durability": 79,
   "ask": 104,
   "price": 104,
   "authentic": true,
   "label": {
    "zh": "黄铜表头 · 2号票",
    "en": "Brass gauge · slip 2"
   }
  },
  {
   "id": "warm_roll_2",
   "def": "warm_shawl",
   "quantity": 1,
   "quality": 84,
   "durability": 82,
   "ask": 81,
   "price": 81,
   "authentic": true,
   "label": {
    "zh": "蓄热披肩 · 2号票",
    "en": "Heat shawl · slip 2"
   }
  },
  {
   "id": "rain_clock_2",
   "def": "rain_bell",
   "quantity": 1,
   "quality": 87,
   "durability": 85,
   "ask": 157,
   "price": 157,
   "authentic": true,
   "label": {
    "zh": "雨量钟 · 2号票",
    "en": "Rain bell · slip 2"
   }
  },
  {
   "id": "chorus_set_2",
   "def": "choir_radio",
   "quantity": 1,
   "quality": 90,
   "durability": 88,
   "ask": 181,
   "price": 181,
   "authentic": true,
   "label": {
    "zh": "合唱收音机 · 2号票",
    "en": "Chorus radio · slip 2"
   }
  },
  {
   "id": "freight_flat_3",
   "def": "cargo_case",
   "quantity": 1,
   "quality": 90,
   "durability": 88,
   "ask": 105,
   "price": 105,
   "authentic": true,
   "label": {
    "zh": "折叠货匣 · 3号票",
    "en": "Foldflat crate · slip 3"
   }
  },
  {
   "id": "gantry_scale_3",
   "def": "freight_scale",
   "quantity": 1,
   "quality": 82,
   "durability": 80,
   "ask": 134,
   "price": 134,
   "authentic": true,
   "label": {
    "zh": "悬臂秤 · 3号票",
    "en": "Cantilever scale · slip 3"
   }
  },
  {
   "id": "quay_gauge_3",
   "def": "brass_dial",
   "quantity": 1,
   "quality": 85,
   "durability": 83,
   "ask": 105,
   "price": 105,
   "authentic": true,
   "label": {
    "zh": "黄铜表头 · 3号票",
    "en": "Brass gauge · slip 3"
   }
  },
  {
   "id": "warm_roll_3",
   "def": "warm_shawl",
   "quantity": 1,
   "quality": 88,
   "durability": 86,
   "ask": 82,
   "price": 82,
   "authentic": true,
   "label": {
    "zh": "蓄热披肩 · 3号票",
    "en": "Heat shawl · slip 3"
   }
  },
  {
   "id": "rain_clock_3",
   "def": "rain_bell",
   "quantity": 1,
   "quality": 80,
   "durability": 78,
   "ask": 158,
   "price": 158,
   "authentic": true,
   "label": {
    "zh": "雨量钟 · 3号票",
    "en": "Rain bell · slip 3"
   }
  },
  {
   "id": "chorus_set_3",
   "def": "choir_radio",
   "quantity": 1,
   "quality": 83,
   "durability": 81,
   "ask": 182,
   "price": 182,
   "authentic": true,
   "label": {
    "zh": "合唱收音机 · 3号票",
    "en": "Chorus radio · slip 3"
   }
  }
 ],
 "approval": {
  "policy": "common_authenticated_only",
  "daily_budget": 130,
  "player_asset_limit": 2,
  "requires_scan": true,
  "minimum_quality": 55,
  "same_shift_inventory_return": false,
  "definition_rule": "catalog legal == 0, not reserved, not rebought from this vendor the same day",
  "examples": [
   "ration_pack",
   "bottled_water",
   "wire_spool",
   "cargo_case",
   "freight_scale",
   "brass_dial",
   "warm_shawl",
   "rain_bell",
   "choir_radio",
   "relay_chip"
  ]
 },
 "callback": {
  "id": "ferry_depot_recheck",
  "source": "wholesale_receipt",
  "after_committed_day": 1,
  "window_days": 2,
  "scope": "once_per_run_and_authoritative_receipt",
  "min_received": 1,
  "only_current_owner_for_forwarding": true,
  "text": {
   "zh": "计白：两张单别订厚了。我知道哪家愿为实物写第二张收据。",
   "en": "Ji Bai: Don't staple those receipts too thick. I know a shop that'll write another one for the actual item."
  },
  "choices": [
   {
    "id": "forward",
    "label": {
     "zh": "为这件原货约独立复核",
     "en": "Book a separate review for this unit"
    },
    "requires": "bound_purchase_uid_still_owned",
    "effects": [
     "appointment_after_actual_contact:+2",
     "same_uid_and_grade",
     "no_automatic_cargo_or_credit"
    ]
   },
   {
    "id": "file",
    "label": {
     "zh": "核签存档，别再派单",
     "en": "File the receipt; no further booking"
    },
    "requires": "verified_committed_receipt",
    "effects": [
     "keep_stock",
     "stop_this_callback",
     "no_automatic_cargo_or_credit"
    ]
   }
  ],
  "followup_buyers": {
   "cargo_case": "night_broker",
   "freight_scale": "night_broker",
   "brass_dial": "warehouse_second",
   "warm_shawl": "meal_association",
   "rain_bell": "town_collect",
   "choir_radio": "dial_hall"
  }
 }
}
const EQUIPMENT := {
 "schema": 1,
 "id": "equipment_depot",
 "vendor": "equipment_depot",
 "npc": "song_ce",
 "name": {
  "zh": "宋策",
  "en": "Song Ce"
 },
 "catalog_label": {
  "zh": "联社设备交接",
  "en": "Cable Union equipment handover"
 },
 "role": {
  "zh": "退相分拣记号师",
  "en": "Reclaim tagger"
 },
 "item": "filter_mesh",
 "variant": {
  "zh": "校签滤纹盒",
  "en": "Verified-pattern cartridge"
 },
 "first_day": 4,
 "period": 7,
 "slot_limit": 1,
 "price": 35,
 "deposit": 12,
 "balance": 23,
 "lead_days": 2,
 "grace_days": 1,
 "quality": 93,
 "durability": 95,
 "early_refund": 10,
 "late_refund": 8,
 "reschedule_fee": 3,
 "reschedule_limit": 1,
 "portal": "additive_after_regular_counter",
 "description": {
  "zh": "宋策：别把意向票订在收货票上。付了订金只是留一格，真正提到手，才换第二枚印。",
  "en": "Song Ce: Keep the booking slip off the collection receipt. A deposit holds one space. The second stamp comes when you take the unit."
 },
 "reservation_copy": {
  "zh": "一格交接位 · 订金 12 C · 领取付 23 C；预计两天后到。",
  "en": "One handover slot · 12 C deposit · 23 C at collection; expected in two days."
 },
 "arrival_copy": {
  "zh": "尚未入店铺仓库，领取后才按具体器材的实例编号追踪。",
  "en": "Not in shop stock yet. Only a collected unit has an inventory identity."
 },
 "handover_copy": {
  "zh": "过窗时核对余款和真实仓格；满仓不扣余款，也不改原预约。",
  "en": "Handover checks the balance and actual warehouse room; a full bay leaves both the balance and booking unchanged."
 },
 "callback": {
  "profile": "lowline_water_check",
  "buyer": "lowline_water_buyer",
  "read_day_offset": 1,
  "second_day_offset": 2,
  "window_days": 2,
  "once": "first_precisely_bound_output_in_run",
  "requires": {
   "vendor": "equipment_depot",
   "rig": "separator",
   "collected_def": "cleansed_water",
   "filter_def": "filter_mesh",
   "recipes": [
    "cold_filter",
    "clean_refinish"
   ],
   "receipt_binding": [
    "order_id",
    "source_uid",
    "job",
    "uid",
    "provenance"
   ]
  },
  "choices": [
   {
    "id": "forward",
    "text": {
     "zh": "为这瓶净水约夜灶签收",
     "en": "Book a meal-counter handover for this bottle"
    },
    "result": "future independent buyer for matching genuine scanned UID"
   },
   {
    "id": "retain",
    "text": {
     "zh": "仅留生产记录，不预约签收",
     "en": "File the production record only"
    },
    "result": "archive the matching production record without claiming custody; no appointment or payment"
   }
  ]
 }
}
const STAPLE := {"vendor":"staple_counter","id":"staple_counter","npc":"he_shuan","first":5,"period":7}
const STAPLE_PROFILE_PATH := "res://data/narrative/staple_heshuan.json"
const OPTIONAL_SOURCES := ["wholesale_calendar","equipment_calendar","staple_calendar"]
const SECOND_PROFILE := "res://data/narrative/second_bottle.json"
const SECOND_SOURCES := ["second_bottle_review","second_bottle_transfer"]
const SECOND_TRIES := 8
const SECOND_PHASES := ["offered","review","contact_wait","contact_ready","buyer","keep_wait","keep_ready","kept_use","archive","no_deal","sold"]
const STATES := ["invited","ready","called","fulfilled","declined","missed"]
const PRODUCTS := {
	"ration_pack":"夜班热食包","bottled_water":"潮汐冷凝水","dawn_bento":"晨前便当","sun_pear":"冬灯梨",
	"pear_jelly":"星梨冻","relay_chip":"中继芯","memory_tape":"潮声母带","restored_reel":"渐清声盘",
	"wire_spool":"月铜线卷","line_harness":"引航线束","mist_lens":"灰雾透镜","cargo_case":"折叠货匣",
	"insulated_case":"保温货匣","dock_pass":"泊位凭单","harbor_stamp":"港签","rain_bell":"雨铃",
	"brass_dial":"黄铜刻盘","freight_scale":"悬臂秤","warm_shawl":"蓄热披肩","choir_radio":"合唱收音机",
	"signal_lamp":"信号灯","last_ticket":"末班船票","moon_seed":"月种",
	"filter_mesh":"滤纹盒","cleansed_water":"澄潮液"
}
const SOURCES := {
	"tutorial":"导师预约","civic":"公共来访","regular":"老客当班","vendor":"定期供货","credential":"有凭据的采购",
	"market":"市场客","licensed":"许可访问","service":"独立鉴物服务","purchased":"交付回信",
	"contact":"兑现人脉","complaint":"售后预约","repeat":"签收复购","followup":"相对日回访","rotation":"轮换访客","route":"夜路单据","wholesale_calendar":"三页调拨台",
	"wholesale_receipt":"已成交复核","wholesale_resale":"实物交接邀约",
	"equipment_calendar":"联社器材交接","staple_calendar":"贺栓常供台","lowline_production":"低水线实产复核","lowline_transfer":"低水线净水签收","second_bottle_review":"水位线第二瓶核对","second_bottle_transfer":"水位线的私人签收"
}
const TIER_LABEL := {"neighborhood":"散客","civic":"公共服务","independent":"独立供货",
	"guild":"行会","specialist":"专业","loyal":"熟客","institution":"机构","wholesale":"大宗接驳","licensed":"许可"}
const CONTACT := {"mi_su":"night_cook","wen_zhou":"town_collect","rigging_runner":"bunk_supply",
	"loom_runner":"bunk_supply","cistern_keeper":"salt_supplies","zhu_li":"seasonal_exchange",
	"lu_ning":"early_water","bai_suo":"warehouse_second","ni_fei":"trusted_ferry","gui_man":"surplus_probe"}

static func init(day:int=1)->Dictionary:
	return {"schema":SCHEMA,"day":maxi(1,day),"clocked":0,"seed":0,"serial":0,"active":"","calls":0,"called_npc":{},
		"rows":{},"keys":{},"trade_seen":{},"observed":0,"trust":{},"favor":{},"history":[],
		"tape_uid":"","last_return":{},"last_contact":{},"milestones":{},"meta":{"permits":{},"standing":{},"reputation":0}}

static func wholesale_profile()->Dictionary:
	return WHOLESALE.duplicate(true)

static func equipment_profile()->Dictionary:
	return EQUIPMENT.duplicate(true)

static func staple_profile()->Dictionary:
	var resource:Variant=JSON.parse_string(FileAccess.get_file_as_string(STAPLE_PROFILE_PATH))
	return resource if resource is Dictionary and resource.get("vendor")==STAPLE.vendor else {}

static func second_bottle_profile()->Dictionary:
	var d:Variant=JSON.parse_string(FileAccess.get_file_as_string(SECOND_PROFILE))
	return d if d is Dictionary and d.get("id")=="well_second_bottle" else {}

static func catalog_entries()->Array:
	var entries:Array=[]
	var seen:Dictionary={}
	for id in PROFILES:
		var p:Dictionary=PROFILES[id]
		if seen.has(p.npc): continue
		seen[p.npc]=true
		entries.append({"id":p.npc,"name":p.name,"en":p.en,"role":p.role,"faction":p.faction,"need":[],
			"patience":p.patience,"weight":0,"tutorial":true})
	return entries

static func is_special_npc(npc:String)->bool:
	for p in PROFILES.values():
		if p.npc==npc: return true
	return false

static func _profile(p:String)->Dictionary:
	return PROFILES.get(p,{})

static func _pname(npc:String)->String:
	for p in PROFILES.values():
		if p.npc==npc: return p.name
	return {"cistern_keeper":"水表记录员","rigging_runner":"空轨换线员","mess_runner":"夜灶接班人",
		"archive_listener":"鉴听师","radio_refitter":"天线调律人","registry_auditor":"配额公证人"}.get(npc,npc)

static func _num(v:Variant,small:int,big:int)->bool:
	return (typeof(v)==TYPE_INT or (typeof(v)==TYPE_FLOAT and is_finite(v) and floor(v)==v)) and v>=small and v<=big

static func _txt(v:Variant,limit:int=128)->bool:
	return v is String and v.length()<=limit

static func validate(s:Variant)->bool:
	if not s is Dictionary or s.get("schema")!=SCHEMA: return false
	for k in ["day","clocked","seed","serial","calls","observed"]:
		var lo:int=-9223372036854775807 if k=="seed" else (1 if k=="day" else 0)
		var hi:int=9223372036854775807 if k=="seed" else 10000000
		if not _num(s.get(k),lo,hi): return false
	if s.clocked>s.day or s.calls>PRIORITY_WINDOW or not _txt(s.get("active",null)) or not _txt(s.get("tape_uid",null)):
		return false
	for k in ["rows","keys","trade_seen","trust","favor","called_npc","last_return","last_contact","milestones","meta"]:
		if not s.get(k) is Dictionary: return false
	if s.rows.size()>MAX_ROWS or s.keys.size()>MAX_TX or s.trade_seen.size()>MAX_TX or not s.get("history") is Array or s.history.size()>30:
		return false
	if not s.meta.get("permits") is Dictionary or not s.meta.get("standing") is Dictionary or not _num(s.meta.get("reputation"),0,100000):
		return false
	for key in ["wholesale_day","wholesale_entered_day","wholesale_skipped_day","equipment_day","equipment_entered_day","equipment_skipped_day","staple_day","staple_entered_day","staple_skipped_day"]:
		if s.meta.has(key) and not _num(s.meta[key],0,int(s.day)): return false
	for key in ["staple_day","staple_entered_day","staple_skipped_day"]:
		if int(s.meta.get(key,0))>0 and not _staple_scheduled(int(s.meta[key])): return false
	if s.has("second_bottle") and not _validate_second(s.second_bottle,int(s.day)):return false
	if s.has("second_bottle_tried"):
		if not s.second_bottle_tried is Dictionary or s.second_bottle_tried.size()>SECOND_TRIES*2:return false
		for uid in s.second_bottle_tried:
			if not _landed_uid(uid) or not _num(s.second_bottle_tried[uid],1,int(s.day)):return false
	var n_active:=0
	for key in s.rows:
		var row:Variant=s.rows[key]
		if not _txt(key) or not row is Dictionary or row.get("ticket")!=key or not str(row.get("profile","")) in PROFILES or not str(row.get("state","")) in STATES:
			return false
		if not SOURCES.has(row.get("source")) or not _txt(row.get("key")) or not _txt(row.get("item")) or not _txt(row.get("required_permit")) or not row.get("checked") is bool:
			return false
		if not row.get("fact") is Dictionary or not _txt(row.get("reply"),512):
			return false
		var evidence:Dictionary=row.fact
		for tag in ["anchor","def","npc","want","return_npc","site","origin_ticket","receipt_id","order_id","order_uid","source_uid","job","provenance"]:
			if evidence.has(tag) and not _txt(evidence[tag]): return false
		if evidence.has("anchor") and (str(evidence.anchor).is_empty() or str(evidence.get("def","")).is_empty()): return false
		for tag in ["day","paid","settlement_day","pickup_due_day"]:
			if evidence.has(tag) and not _num(evidence[tag],0,10000000): return false
		if evidence.has("require_anchor") and (not evidence.require_anchor is bool or not evidence.has("anchor")): return false
		if evidence.has("force_proof") and not evidence.force_proof is bool: return false
		if not row.item in PROFILES[row.profile].items and not row.item in CONSUMABLE:
			return false
		for k in ["planned_day","due","called_day","seen_day","retries","priority","serial","signal"]:
			var lower:int=1 if k in ["planned_day","due"] or (k=="serial" and row.source!="staple_calendar" and row.source not in SECOND_SOURCES) else 0
			if not _num(row.get(k),lower,10000000): return false
		if row.source=="staple_calendar":
			if row.profile!=STAPLE.id or row.serial!=0 or row.signal!=0 or row.due!=row.planned_day or not _staple_scheduled(int(row.planned_day)): return false
			if key!=_staple_ticket(int(row.planned_day)) or row.key!="optional-staple:"+str(int(row.planned_day)): return false
		elif row.profile==STAPLE.id: return false
		if row.source in SECOND_SOURCES:
			var expected:String="second_bottle_check" if row.source=="second_bottle_review" else "second_bottle_buyer"
			if row.profile!=expected or row.serial!=0 or not str(key).begins_with("t-second-"):return false
			if not _landed_uid(row.fact.get("anchor")) or not _landed_uid(row.fact.get("b_uid")) or row.fact.anchor==row.fact.b_uid:return false
		elif row.profile in ["second_bottle_check","second_bottle_buyer"]:return false
		if row.due<row.planned_day or row.serial>s.serial or row.called_day>s.day or row.seen_day>s.day or row.retries>1 or row.signal>99:
			return false
		if row.state=="called":
			n_active+=1
			if key!=s.active or row.called_day!=s.day: return false
	if n_active!=(0 if s.active.is_empty() else 1): return false
	for h in s.history:
		if not h is Dictionary or not _txt(h.get("name")) or not _txt(h.get("text"),512):return false
		if not _txt(h.get("ticket")) or not SOURCES.has(h.get("source")) or not str(h.get("state","")) in STATES:return false
		for day_key in ["day","planned_day","seen_day"]:
			if not _num(h.get(day_key),0,10000000):return false
	for k in ["trust","favor","last_return","last_contact","trade_seen","keys"]:
		var limit:int=20 if k in ["trust","favor"] else 10000000
		var floor_:int=-20 if k=="trust" else 0
		for key in s[k]:
			if not _txt(key,300) or not _num(s[k][key],floor_,limit): return false
	return true

static func _random(seed:int,day:int,salt:int,modulo:int)->int:
	var x:int=posmod(posmod(seed,2147483647)+ day*11887 + salt*17497 + 3,2147483647)
	x=posmod(x*x%2147483647+24161*x+17,2147483647)
	x=posmod(x*x%2147483647+17891*x+128,2147483647)
	return posmod(x,maxi(1,modulo))

static func _trim(data:Dictionary,max_size:int)->void:
	if data.size()>=max_size: data.erase(data.keys()[0])

static func _trust(s:Dictionary,npc:String,points:int)->void:
	if not npc.is_empty(): s.trust[npc]=clampi(int(s.trust.get(npc,0))+points,-20,20)

static func _favor(s:Dictionary,npc:String,points:int)->void:
	if not npc.is_empty(): s.favor[npc]=clampi(int(s.favor.get(npc,0))+points,0,20)

static func _terminal(state:String)->bool:
	return state in ["fulfilled","declined","missed"]

static func _record(s:Dictionary,r:Dictionary,msg:String)->void:
	if s.history.size()>=30: s.history.pop_front()
	s.history.append({"day":s.day,"ticket":r.ticket,"name":_profile(r.profile).name,"text":msg,
		"source":r.source,"state":r.state,"seen_day":r.seen_day,"planned_day":r.planned_day,
		"fulfilled_day":s.day if r.state=="fulfilled" else 0})

static func _resolve(s:Dictionary,r:Dictionary,status:String,reply:String,contact:bool=true)->void:
	r.state=status
	r.reply=reply
	if contact and r.seen_day==0: r.seen_day=s.day
	if s.active==r.ticket: s.active=""
	_record(s,r,reply)
	if r.source in SECOND_SOURCES and status in ["missed","declined"] and s.has("second_bottle"):
		if r.ticket in [s.second_bottle.review_ticket,s.second_bottle.buyer_ticket]:
			s.second_bottle.phase="no_deal"

static func _prune(s:Dictionary)->void:
	for key in s.rows.keys():
		var r:Dictionary=s.rows[key]
		if _terminal(r.state) and s.day-int(r.due)>12: s.rows.erase(key)

static func _add(s:Dictionary,profile:String,day:int,window:int,source:String,priority:int,token:String,
		fact:Dictionary={},ask:bool=false,permit:String="")->String:
	if not PROFILES.has(profile) or not SOURCES.has(source) or s.keys.has(token): return ""
	if s.rows.size()>=MAX_ROWS: return ""
	var p:Dictionary=_profile(profile)
	if source in ["rotation","credential","vendor","regular","market","licensed"]:
		for r in s.rows.values():
			if r.profile==profile and r.state in ["invited","ready","called"] and r.planned_day<=day and day<=r.due: return ""
	s.serial+=1
	_trim(s.keys,MAX_TX)
	s.keys[token]=day
	var id:String="t%07d"%int(s.serial)
	var item:String=p.items[_random(int(s.seed),day,int(s.serial),p.items.size())]
	var exact:Variant=fact.get("want","")
	if exact is String and (exact in p.items or exact in CONSUMABLE): item=exact
	s.rows[id]={"ticket":id,"serial":s.serial,"profile":profile,"source":source,"priority":priority,
		"key":token,"item":item,"planned_day":day,"due":day+window,"called_day":0,"seen_day":0,"retries":0,
		"state":"invited" if ask else "ready","checked":false,"signal":_random(int(s.seed),day,int(s.serial)*13+11,100),
		"reply":"","fact":fact.duplicate(true),"required_permit":permit}
	return id

static func _permit_map(c:Dictionary)->Dictionary:
	var result:Dictionary={}
	var direct:Variant=c.get("permits")
	if direct is Dictionary:
		for id in direct:
			result[str(id)]=bool(direct[id])
	var lore:Variant=c.get("lore")
	if lore is Dictionary:
		var l:Variant=lore.get("permits",[])
		if l is Array:
			for p in l:
				if p is Dictionary and p.has("id"): result[str(p.id)]=bool(p.get("usable",p.get("acquired",false)))
		elif l is Dictionary:
			for id in l: result[str(id)]=not bool(lore.get("hold",false))
	return result

static func _expire(s:Dictionary,closing:bool)->void:
	for id in s.rows.keys():
		var r:Dictionary=s.rows[id]
		# The two optional Second Bottle windows have inclusive due dates. A ready
		# or invited row has never been called, so called_day=0 cannot expire it at dawn.
		if r.source in SECOND_SOURCES:
			var current_day:int=int(s.day)
			var stale_call:bool=r.state=="called" and (closing or int(r.called_day)<current_day)
			var closed_window:bool=r.state in ["ready","invited"] and (int(r.due)<current_day or (closing and int(r.due)==current_day))
			if stale_call or closed_window:
				_resolve(s,r,"missed","柜台未接待这张约；没有完成记录或费用。",false)
			continue
		if r.state=="called" or (r.state in ["ready","invited"] and int(r.due)<=int(s.day)):
			if closing or r.called_day<s.day or r.due<s.day:
				var text:String="柜台未接待这张约；没有完成记录或费用。"
				_resolve(s,r,"missed",text,false)

static func tick(s:Dictionary,ctx:Dictionary)->void:
	var day:Variant=ctx.get("day",s.day)
	if not _num(day,int(s.day),10000000): return
	if s.clocked==day: return
	s.day=int(day)
	s.clocked=int(day)
	s.seed=int(ctx.get("seed",s.seed))
	_expire(s,false)
	_prune(s)
	if s.has("second_bottle"):
		var q:Dictionary=s.second_bottle
		if int(q.choice_day)>0 and int(s.day)>int(q.choice_day):
			if q.phase=="contact_wait":q.phase="contact_ready"
			if q.phase=="keep_wait":q.phase="keep_ready"
	s.calls=0
	s.called_npc={}
	var rep:int=clampi(int(ctx.get("reputation",ctx.get("rep",0))),0,100000)
	var offered:int=int(s.meta.get("wholesale_day",0))
	var entered:int=int(s.meta.get("wholesale_entered_day",0))
	var skipped:int=int(s.meta.get("wholesale_skipped_day",0))
	if offered>0 and offered!=entered and int(day)>offered: skipped=offered
	var equip_offered:int=int(s.meta.get("equipment_day",0))
	var equip_entered:int=int(s.meta.get("equipment_entered_day",0))
	var equip_skipped:int=int(s.meta.get("equipment_skipped_day",0))
	if equip_offered>0 and equip_offered!=equip_entered and int(day)>equip_offered: equip_skipped=equip_offered
	var equip_window:bool=bool(ctx.get("equipment",false)) and s.day>=EQUIPMENT.first_day and (int(s.day)-int(EQUIPMENT.first_day))%int(EQUIPMENT.period)==0
	var staple_offered:int=int(s.meta.get("staple_day",0))
	var staple_entered:int=int(s.meta.get("staple_entered_day",0))
	var staple_skipped:int=int(s.meta.get("staple_skipped_day",0))
	if staple_offered>0 and staple_offered!=staple_entered and int(day)>staple_offered: staple_skipped=staple_offered
	var staple_window:bool=bool(ctx.get("staple",false)) and not bool(ctx.get("staple_enabled",false)) and _staple_scheduled(int(day))
	var has_window:bool=bool(ctx.get("wholesale",false)) and s.day>=WHOLESALE.first_day and (int(s.day)-int(WHOLESALE.first_day))%int(WHOLESALE.period)==0
	s.meta={"reputation":rep,"permits":_permit_map(ctx),"standing":ctx.get("standing",{}).duplicate(true),
		"wholesale_day":int(s.day) if has_window else 0,"wholesale_entered_day":entered,"wholesale_skipped_day":skipped,
		"equipment_day":int(s.day) if equip_window else 0,"equipment_entered_day":equip_entered,"equipment_skipped_day":equip_skipped}
	# Preserve the old saved shape for ordinary days before the channel is seen.
	if staple_window: s.meta["staple_day"]=int(day)
	if staple_entered>0: s.meta["staple_entered_day"]=staple_entered
	if staple_skipped>0: s.meta["staple_skipped_day"]=staple_skipped
	var skip:bool=bool(ctx.get("skip_tutorial",false))
	for rule in SCHEDULE:
		if rule.source=="tutorial" and skip: continue
		# An optional wholesale timetable never allocates a normal ticket or alters its serial.
		if rule.source in OPTIONAL_SOURCES: continue
		if s.day<rule.first or (s.day!=rule.first and (rule.every==0 or (int(s.day)-int(rule.first))%int(rule.every)!=0)): continue
		if not str(rule.permit).is_empty() and not bool(s.meta.permits.get(rule.permit,false)): continue
		var prio:int=rule.priority
		var window:int=0 if rule.source in ["tutorial","service","civic","wholesale_calendar"] else 1
		_add(s,rule.profile,s.day,window,rule.source,prio,"day:%s:%d"%[rule.profile,int(s.day)],{},false,rule.permit)
	if s.day>=4 and _random(int(s.seed),int(s.day),4,100)<(35+mini(rep,24)):
		var id:String=ROTATION[_random(int(s.seed),int(s.day),21,ROTATION.size())]
		_add(s,id,s.day,0,"rotation",45,"rotation:%d"%int(s.day))

static func _cmp(a:Dictionary,b:Dictionary)->bool:
	if a.priority!=b.priority: return a.priority>b.priority
	if a.due!=b.due: return a.due<b.due
	return a.serial<b.serial

static func _public_current(r:Dictionary)->Dictionary:
	var p:Dictionary=_profile(r.profile)
	var npc:String=str(r.fact.get("return_npc",p.npc))
	var name:String=_pname(npc) if npc!=p.npc else p.name
	var note:String=p.line_zh
	var line_en:String=p.line_en
	if r.source=="wholesale_calendar":
		note=WHOLESALE.line.zh
		line_en=WHOLESALE.line.en
	elif r.source=="wholesale_resale":
		note="这次不是随便一件。我要核对昨天那张单对应的原货，检查合格再付款。"
		line_en="Not just any unit this time. I will match the original to yesterday's slip, then pay if it passes."
	elif r.source=="repeat":
		note="上回那张收据我保存着。这次另买一件，不退换上次的。"
	elif r.source=="complaint": note="上次那件货和票面不太一样。请核对那张交易回执。"
	var vendor:String=""
	match r.source:
		"wholesale_calendar": vendor=WHOLESALE.vendor
		"equipment_calendar": vendor=EQUIPMENT.vendor
		"staple_calendar": vendor=STAPLE.vendor
	var tier:String="loyal" if r.source in ["repeat","complaint"] else p.tier
	return {"ticket":r.ticket,"id":r.ticket,"profile":p.id,"npc":npc,"name":name,"en":p.en,
		"role":p.role,"side":p.side,"item":r.item,"want":r.item,"tier":tier,"tier_label":TIER_LABEL.get(tier,""),
		"source":r.source,"source_label":SOURCES[r.source],"service":p.service,"quote_bp":p.quote_bp,
		"price_bp":p.quote_bp,"budget_bp":p.budget_bp,"patience":p.patience,
		"proof":bool(p.proof or r.fact.get("force_proof",false)),
		"vendor":vendor,
		"quality":(77+int(r.signal)%16) if tier in ["institution","specialist","guild","licensed","wholesale"] else (60+int(r.signal)%25),
		"fake":tier in ["independent","neighborhood"] and int(r.signal)<7,
		"known":tier in ["institution","licensed"],"provenance":"counter_visit:"+p.faction,
		"planned_day":r.planned_day,"due":r.due,"line_zh":note,"line_en":line_en}

static func take(s:Dictionary,c:Dictionary={}) -> Dictionary:
	if not _num(c.get("day",s.day),int(s.day),int(s.day)) or s.clocked!=s.day: return {}
	if s.day==1 and int(c.get("slot",0))<=3: return {}
	if not s.active.is_empty(): return {}
	if s.calls>=PRIORITY_WINDOW: return {}
	var options:Array=[]
	for r in s.rows.values():
		if r.source in OPTIONAL_SOURCES+SECOND_SOURCES or r.state!="ready" or r.planned_day>s.day or r.due<s.day: continue
		if not r.required_permit.is_empty() and not bool(s.meta.permits.get(r.required_permit,false)): continue
		var profile:Dictionary=_profile(r.profile)
		var npc:String=str(r.fact.get("return_npc",profile.npc))
		if s.called_npc.has(npc): continue
		options.append(r)
	if options.is_empty(): return {}
	options.sort_custom(_cmp)
	var next:Dictionary=options[0]
	next.state="called"
	next.called_day=s.day
	s.active=next.ticket
	s.calls+=1
	var out:=_public_current(next)
	s.called_npc[out.npc]=true
	return out

static func wholesale_ready(s:Dictionary)->bool:
	if s.is_empty() or not str(s.get("active","")).is_empty() or s.get("clocked",0)!=s.get("day",-1): return false
	var meta:Dictionary=s.get("meta",{})
	return int(meta.get("wholesale_day",0))==int(s.day) and int(meta.get("wholesale_entered_day",0))!=int(s.day)

static func take_wholesale(s:Dictionary,c:Dictionary={}) -> Dictionary:
	if not _num(c.get("day",s.get("day",0)),int(s.get("day",0)),int(s.get("day",0))) or not wholesale_ready(s): return {}
	var id:=_add(s,WHOLESALE.id,int(s.day),0,"wholesale_calendar",int(WHOLESALE.calendar.priority),"optional-wholesale:"+str(int(s.day)))
	if id.is_empty(): return {}
	var row:Dictionary=s.rows[id]
	row["state"]="called"
	row["called_day"]=int(s.day)
	s.active=row.ticket
	s.meta["wholesale_entered_day"]=int(s.day)
	return _public_current(row)

static func equipment_ready(s:Dictionary)->bool:
	if s.is_empty() or not str(s.get("active","")).is_empty() or s.get("clocked",0)!=s.get("day",-1): return false
	var meta:Dictionary=s.get("meta",{})
	return int(meta.get("equipment_day",0))==int(s.day) and int(meta.get("equipment_entered_day",0))!=int(s.day)

static func take_equipment(s:Dictionary,c:Dictionary={}) -> Dictionary:
	if not _num(c.get("day",s.get("day",0)),int(s.get("day",0)),int(s.get("day",0))) or not equipment_ready(s): return {}
	var id:=_add(s,EQUIPMENT.id,int(s.day),0,"equipment_calendar",235,"optional-equipment:"+str(int(s.day)))
	if id.is_empty(): return {}
	var row:Dictionary=s.rows[id]
	row["state"]="called"
	row["called_day"]=int(s.day)
	s.active=row.ticket
	s.meta["equipment_entered_day"]=int(s.day)
	return _public_current(row)

static func _staple_scheduled(day:int)->bool:
	return day>=int(STAPLE.first) and (day-int(STAPLE.first))%int(STAPLE.period)==0

static func _staple_ticket(day:int)->String:
	return "t-staple-%07d"%day

static func staple_ready(s:Dictionary)->bool:
	if s.is_empty() or not str(s.get("active","")).is_empty() or s.get("clocked",0)!=s.get("day",-1): return false
	var day:int=int(s.day)
	var meta:Dictionary=s.get("meta",{})
	return _staple_scheduled(day) and int(meta.get("staple_day",0))==day and int(meta.get("staple_entered_day",0))!=day

static func take_staple(s:Dictionary,c:Dictionary={}) -> Dictionary:
	var day:int=int(s.get("day",0))
	if not _num(c.get("day",day),day,day) or not staple_ready(s) or s.rows.size()>=MAX_ROWS: return {}
	var id:=_staple_ticket(day)
	if s.rows.has(id): return {}
	# Vendor calendar is not drawn from the ordinary ticket serial or its RNG.
	var row:Dictionary={"ticket":id,"serial":0,"profile":STAPLE.id,"source":"staple_calendar","priority":235,
		"key":"optional-staple:"+str(day),"item":"bottled_water","planned_day":day,"due":day,"called_day":day,"seen_day":0,
		"retries":0,"state":"called","checked":false,"signal":0,"reply":"","fact":{},"required_permit":""}
	s.rows[id]=row
	s.active=id
	s.meta["staple_entered_day"]=day
	return _public_current(row)

static func _validate_second(q:Variant,day:int)->bool:
	if not q is Dictionary or not q.get("phase") in SECOND_PHASES:return false
	if not _num(q.get("owner_day"),1,day) or not _num(q.get("a_day"),int(q.owner_day),day):return false
	if not _num(q.get("b_day"),int(q.a_day),day) or not _num(q.get("choice_day"),0,day):return false
	if not _landed_uid(q.get("a_uid")) or not _landed_uid(q.get("b_uid")) or q.a_uid==q.b_uid:return false
	for k in ["a_job","b_job","review_ticket","buyer_ticket","receipt"]:
		if not _txt(q.get(k)):return false
	if not _second_job(q.a_job) or not _second_job(q.b_job) or q.a_job==q.b_job or str(q.review_ticket).is_empty():return false
	if q.phase in ["contact_wait","contact_ready","buyer","sold"] and (int(q.choice_day)<=0 or str(q.buyer_ticket).is_empty()):return false
	if q.phase in ["keep_wait","keep_ready","kept_use","archive"] and (int(q.choice_day)<=0 or not str(q.buyer_ticket).is_empty()):return false
	return (not str(q.receipt).is_empty())==(q.phase in ["sold","kept_use"])

static func _second_job(code:String)->bool:
	return code.length()>=7 and code.length()<=16 and code.begins_with("n") and code.substr(1).is_valid_int() and code.substr(1).to_int()>0

static func _second_row(s:Dictionary,q:Dictionary,buyer:bool,day:int,ask:bool)->String:
	var id:String=("t-second-q-" if buyer else "t-second-a-")+q.a_uid+"-"+q.b_uid
	if s.rows.has(id) or s.rows.size()>=MAX_ROWS:return ""
	var profile:String="second_bottle_buyer" if buyer else "second_bottle_check"
	var source:String="second_bottle_transfer" if buyer else "second_bottle_review"
	var f:Dictionary={"anchor":q.a_uid,"b_uid":q.b_uid,"def":"cleansed_water","want":"cleansed_water","require_anchor":buyer,"force_proof":buyer}
	s.rows[id]={"ticket":id,"serial":0,"profile":profile,"source":source,"priority":180,"key":id,"item":"cleansed_water",
		"planned_day":day,"due":day+1,"called_day":0,"seen_day":0,"retries":0,"state":"invited" if ask else "ready",
		"checked":false,"signal":0,"reply":"","fact":f,"required_permit":""}
	return id

static func second_bottle_offer(s:Dictionary,f:Dictionary)->Dictionary:
	# Direct Core-only invocation after confirming a reopened title and both true receipt identities and possession.
	var day:int=int(s.get("day",0))
	if not _num(f.get("day"),day,day) or not _num(f.get("owner_day"),1,day):return _result(false,"SECOND_TITLE")
	var q:Dictionary={"phase":"offered","owner_day":f.owner_day,"a_uid":f.get("a_uid"),"b_uid":f.get("b_uid"),
		"a_job":f.get("a_job"),"b_job":f.get("b_job"),"a_day":f.get("a_day"),"b_day":f.get("b_day"),
		"choice_day":0,"review_ticket":"pending","buyer_ticket":"","receipt":""}
	if not _validate_second(q,day):return _result(false,"SECOND_MISSING_PROOF")
	var old:Dictionary=s.get("second_bottle",{})
	var past:Dictionary=s.get("second_bottle_tried",{})
	if not old.is_empty() and old.phase not in ["archive","no_deal"]:return _result(false,"SECOND_EXISTS")
	if past.size()+2>SECOND_TRIES*2 or past.has(q.a_uid) or past.has(q.b_uid):return _result(false,"SECOND_ALREADY_TRIED")
	if _other_water_invite(s,q.a_uid,"lowline_transfer"):return _result(false,"SECOND_ALREADY_INVITED")
	var id:=_second_row(s,q,false,day+1,false)
	if id.is_empty():return _result(false,"SECOND_QUEUE")
	q.review_ticket=id
	s["second_bottle"]=q
	past[q.a_uid]=day
	past[q.b_uid]=day
	s["second_bottle_tried"]=past
	return {"ok":true,"id":id,"ticket":id,"day":day+1,"due":day+2,"advance":false,"cost":0,"reward":0,
		"code":"SECOND_REQUESTED","message":"已申请次日核对两张原件记录。没有成交、出货或改变产权。"}

static func _second_next(s:Dictionary)->Dictionary:
	if s.is_empty() or not str(s.get("active","")).is_empty() or s.get("clocked",0)!=s.get("day",-1):return {}
	var q:Dictionary=s.get("second_bottle",{})
	if q.is_empty():return {}
	var key:String=q.review_ticket if q.phase=="offered" else (q.buyer_ticket if q.phase=="contact_ready" else "")
	var r:Dictionary=s.rows.get(key,{})
	if r.is_empty() or r.state!="ready" or int(s.day)<int(r.planned_day) or int(s.day)>int(r.due):return {}
	return r

static func second_bottle_ready(s:Dictionary)->bool:
	return not _second_next(s).is_empty()

static func take_second_bottle(s:Dictionary,c:Dictionary={}) -> Dictionary:
	if not _num(c.get("day",s.get("day",0)),int(s.get("day",0)),int(s.get("day",0))):return {}
	var r:=_second_next(s)
	if r.is_empty():return {}
	r.state="called"
	r.called_day=s.day
	s.active=r.ticket
	s.second_bottle.phase="review" if r.source=="second_bottle_review" else "buyer"
	return _public_current(r)

static func _other_water_invite(s:Dictionary,uid:String,source:String)->bool:
	for r in s.rows.values():
		if r.source==source and not _terminal(r.state) and r.fact.get("anchor")==uid:return true
	return false

static func _second_owns(s:Dictionary,c:Dictionary)->bool:
	var q:Dictionary=s.get("second_bottle",{})
	if q.is_empty() or not bool(c.get("owned",false)) or c.get("owner_day")!=q.owner_day:return false
	var a:=false
	var b:=false
	var held:Variant=c.get("items")
	if not held is Array:return false
	for item in held:
		if not item is Dictionary or item.get("def")!="cleansed_water" or bool(item.get("fake",true)):continue
		if item.get("uid")==q.a_uid:a=true
		if item.get("uid")==q.b_uid:b=true
	return a and b

static func second_bottle_view(s:Dictionary)->Dictionary:
	var q:Dictionary=s.get("second_bottle",{})
	if q.is_empty():return {}
	var review:Dictionary=s.rows.get(q.review_ticket,{})
	var buyer:Dictionary=s.rows.get(q.buyer_ticket,{}) if q.phase!="contact_wait" else {}
	return {"phase":q.phase,"a_uid":q.a_uid,"b_uid":q.b_uid,"a_day":q.a_day,"b_day":q.b_day,"a_job":q.a_job,"b_job":q.b_job,
		"review_ticket":q.review_ticket,"review_day":review.get("planned_day",0),"review_due":review.get("due",0),
		"actual_seen":review.get("seen_day",0),"buyer_ticket":buyer.get("ticket",""),"buyer_day":buyer.get("planned_day",0),
		"buyer_due":buyer.get("due",0),"choice_day":q.choice_day,"ready":second_bottle_ready(s),"receipt":q.receipt}

static func _masked(r:Dictionary)->Dictionary:
	var face:=_public_current(r)
	for hidden in ["fake","quality","budget_bp"]: face.erase(hidden)
	return face


static func handles_feedback(s:Dictionary,uid:String)->bool:
	if uid.is_empty(): return false
	for row in s.get("rows",{}).values():
		if row.get("source","")=="complaint" and row.get("fact",{}).get("anchor","")==uid: return true
	return false

static func current(s:Dictionary)->Dictionary:
	if str(s.get("active","")).is_empty() or not s.rows.has(s.active): return {}
	return _masked(s.rows[s.active])

static func accepts(s:Dictionary,ticket:String,item:Dictionary)->bool:
	if ticket.is_empty(): return true
	if s.active!=ticket or not s.rows.has(ticket): return false
	var r:Dictionary=s.rows[ticket]
	var p:=_profile(r.profile)
	if p.side!="seeks": return true
	if item.get("def","")!=r.item: return false
	if r.fact.get("anchor","")==item.get("uid","") and r.source=="repeat": return false
	if bool(r.fact.get("require_anchor",false)) and r.fact.get("anchor","")!=item.get("uid",""): return false
	if not bool(p.proof or r.fact.get("force_proof",false)): return true
	return bool(item.get("scanned",false)) and not bool(item.get("fake",true)) and int(item.get("quality",0))>=55

static func observe(s:Dictionary,event:String,f:Dictionary)->void:
	if s.is_empty() or not _num(f.get("day",s.day),int(s.day),int(s.day)): return
	if event=="close":
		var offered:int=int(s.meta.get("wholesale_day",0))
		if offered==int(s.day) and int(s.meta.get("wholesale_entered_day",0))!=offered:
			s.meta["wholesale_skipped_day"]=offered
			s.meta["wholesale_day"]=0
		var equipment_day:int=int(s.meta.get("equipment_day",0))
		if equipment_day==int(s.day) and int(s.meta.get("equipment_entered_day",0))!=equipment_day:
			s.meta["equipment_skipped_day"]=equipment_day
			s.meta["equipment_day"]=0
		var staple_day:int=int(s.meta.get("staple_day",0))
		if staple_day==int(s.day) and int(s.meta.get("staple_entered_day",0))!=staple_day:
			s.meta["staple_skipped_day"]=staple_day
			s.meta.erase("staple_day")
		_expire(s,true)
		return
	if event=="wholesale":
		_wholesale_observed(s,f)
		return
	if event=="equipment_reserved":
		_equipment_booked(s,f)
		return
	if event=="second_bottle_used":
		_second_used(s,f)
		return
	if event=="staple_registered":
		_staple_registered(s,f)
		return
	if event=="equipment_production":
		_lowline_production(s,f)
		return
	if event=="route":
		var def:String=str(f.get("def",""))
		var uid:String=str(f.get("uid",""))
		if f.get("location")!="exchange_post" or f.get("authorized",false)!=true or uid.is_empty() or def not in ["dock_pass","last_ticket","harbor_stamp"]:
			return
		_add(s,"new_freight",s.day+1,2,"route",395,"route:"+uid,
			{"anchor":uid,"def":def,"want":def,"day":s.day,"site":"exchange_post"},true,"manifest")
		return
	if event=="seen":
		var key:String=str(f.get("ticket",""))
		if key==s.active and s.rows.has(key) and s.rows[key].seen_day==0: s.rows[key].seen_day=s.day
		return
	var key:String=str(f.get("ticket",""))
	var r:Dictionary=s.rows.get(key,{}) if key==s.active else {}
	if event=="decline":
		if not r.is_empty():
			var p:=_profile(r.profile)
			_resolve(s,r,"declined","婉拒这次，未改变货款。")
			if r.source=="contact": _trust(s,p.npc,-1)
		return
	if not event in ["buy","sale","sell"]: return
	if event=="sell": event="sale"
	var uid:String=str(f.get("uid",""))
	var product:String=str(f.get("def",""))
	var npc:String=str(f.get("npc",""))
	if uid.is_empty() or product.is_empty() or npc.is_empty(): return
	# This vendor keeps its own purchase/return ledgers; a generic customer transaction
	# cannot resolve the registration or grant personal standing by targeting its ticket.
	if npc==STAPLE.npc or (not r.is_empty() and r.source=="staple_calendar"): return
	if not r.is_empty() and r.source in SECOND_SOURCES:
		_second_sale(s,r,event,f)
		return
	var second_case:Dictionary=s.get("second_bottle",{})
	if not key.is_empty() and key==second_case.get("buyer_ticket",""):return
	# Transactions are notified after Core has resolved the exact commodity and payment.
	var dedup:String="%s:%s"%[event,uid]
	if s.trade_seen.has(dedup): return
	_trim(s.trade_seen,MAX_TX)
	s.trade_seen[dedup]=s.day
	s.observed+=1
	var fake:bool=bool(f.get("fake",false))
	var exact:Dictionary={"anchor":uid,"def":product,"paid":clampi(int(f.get("credits",0)),0,100000),"day":s.day,"npc":npc}
	if not r.is_empty():
		var act:Dictionary=_public_current(r)
		if act.npc==npc:
			_resolve(s,r,"fulfilled","柜台货款已和预约编号配对。")
			if act.source=="followup" and not fake:
				_favor(s,npc,1)
			if r.profile=="seasonal_exchange" and event=="buy":
				_add(s,"night_broker",s.day+2,1,"followup",230,"exchange:"+uid,exact)
			if act.source=="licensed" and not fake: _favor(s,npc,1)
	if event=="buy":
		if npc=="lu_ning" and product=="memory_tape": s.tape_uid=uid
		return
	if not fake:
		_trust(s,npc,1)
	if npc=="wen_zhou" and not fake and uid==s.tape_uid and product=="memory_tape":
		_add(s,"archive_loader",s.day+1,2,"purchased",380,"archival:"+uid,exact)
	if not fake and bool(f.get("scanned",false)) and product in ["wire_spool","line_harness"] and npc in ["rigging_runner","loom_runner","yan_wei"]:
		_add(s,"bench_callback",s.day+1,2,"followup",310,"warranty:"+uid,exact)
	if npc not in SELF_USE or product not in CONSUMABLE or (not r.is_empty() and r.source=="repeat"): return
	var last:int=int(s.last_return.get(npc,-100))
	if s.day-last<4: return
	var roll:int=_random(int(s.seed),int(s.day),int(s.observed)*61,100)
	if fake or int(f.get("quality",75))<=55:
		exact["return_npc"]=npc
		exact["want"]=product
		if not _add(s,"return_desk",s.day+1,1,"complaint",355,"complaint:"+uid,exact).is_empty():
			s.last_return[npc]=s.day
	elif not fake and s.trust.get(npc,0)>=2 and roll<70:
		exact["return_npc"]=npc
		exact["want"]=product
		if not _add(s,"return_late",s.day+1,2,"repeat",275,"repeat:"+uid,exact).is_empty():
			s.last_return[npc]=s.day

static func _wholesale_observed(s:Dictionary,f:Dictionary)->void:
	if f.get("vendor","")!=WHOLESALE.vendor or f.get("npc","")!=WHOLESALE.npc or f.get("side","")!="wholesale": return
	if not _txt(f.get("id"),120) or str(f.id).is_empty(): return
	var key:String=str(f.get("ticket",""))
	if key.is_empty() or key!=s.active or not s.rows.has(key): return
	var r:Dictionary=s.rows[key]
	if r.source!="wholesale_calendar" or r.profile!=WHOLESALE.id or r.state!="called": return
	if not f.get("received") is Array or not f.get("handed_over") is Array: return
	if f.received.is_empty() and f.handed_over.is_empty(): return
	var receipt:String=f.id
	var dedup:String="wholesale:"+receipt
	if s.trade_seen.has(dedup): return
	var spec:Dictionary=WHOLESALE.callback
	var eligible:Dictionary={}
	var purchases:=0
	var sales:=0
	for line in f.received:
		if not line is Dictionary: return
		var def:String=str(line.get("def",""))
		var uid:String=str(line.get("uid",""))
		if not _txt(uid) or uid.is_empty() or not _num(line.get("amount"),1,100000): return
		purchases+=int(line.amount)
		if spec.followup_buyers.has(def) and eligible.is_empty():
			eligible={"anchor":uid,"def":def,"want":def,"paid":line.amount,"day":s.day,"npc":WHOLESALE.npc,"receipt_id":receipt}
	for line in f.handed_over:
		if not line is Dictionary or not _num(line.get("amount"),1,100000): return
		sales+=int(line.amount)
	if not _num(f.get("purchases"),purchases,purchases) or not _num(f.get("sales"),sales,sales): return
	_trim(s.trade_seen,MAX_TX)
	s.trade_seen[dedup]=s.day
	s.observed+=1
	r.fact["receipt_id"]=receipt
	r.fact["settlement_day"]=s.day
	_resolve(s,r,"fulfilled","批发收据已经入账。翻页、未装走的货和未送出的回购单保留原状。")
	_trust(s,WHOLESALE.npc,1)
	if eligible.is_empty() or s.milestones.has("ji_bai_receipt_visit"): return
	var echo:=_add(s,spec.id,int(s.day)+int(spec.after_committed_day),int(spec.window_days),"wholesale_receipt",
		420,"wholesale-receipt:"+receipt,eligible)
	if not echo.is_empty(): s.milestones["ji_bai_receipt_visit"]=int(s.day)

static func _second_sale(s:Dictionary,r:Dictionary,event:String,f:Dictionary)->void:
	var q:Dictionary=s.get("second_bottle",{})
	if q.get("phase")!="buyer" or r.ticket!=q.buyer_ticket or r.source!="second_bottle_transfer":return
	if event!="sale" or f.get("npc")!="qiu_ma" or f.get("def")!="cleansed_water" or f.get("uid")!=q.a_uid:return
	if not f.get("scanned",false) or f.get("fake",true) or not _num(f.get("quality"),55,100) or not _num(f.get("credits"),1,100000):return
	q.phase="sold"
	q.receipt=str(f.get("receipt_id","counter:"+str(f.get("visit",r.ticket))+":"+str(q.a_uid)))
	_resolve(s,r,"fulfilled","邱麻签收的是这张请帖上的第一瓶。本次交割不处理第二瓶。")

static func _second_used(s:Dictionary,f:Dictionary)->void:
	var q:Dictionary=s.get("second_bottle",{})
	if q.get("phase")!="keep_ready" or f.get("uid")!=q.b_uid or int(s.day)<=int(q.choice_day):return
	if f.get("kind")!="industry_output" or not _txt(f.get("receipt_id"),120) or str(f.receipt_id).is_empty():return
	q.phase="kept_use"
	q.receipt=f.receipt_id

static func _staple_registered(s:Dictionary,f:Dictionary)->void:
	# Only after Core's candidate has received the actual first stock and zero-cost sign-up.
	if not _num(f.get("day"),int(s.day),int(s.day)) or f.get("vendor")!=STAPLE.vendor or f.get("npc")!=STAPLE.npc: return
	if not _num(f.get("cost"),0,0) or not _num(f.get("total"),0,0): return
	var key:Variant=f.get("ticket")
	if not _txt(key) or key!=_staple_ticket(int(s.day)) or key!=s.active or not s.rows.has(key): return
	var r:Dictionary=s.rows[key]
	if r.source!="staple_calendar" or r.profile!=STAPLE.id or r.state!="called" or int(r.called_day)!=int(s.day): return
	_resolve(s,r,"fulfilled","常供台登记完成。初批货已记入货架；没有扣款、领货或另送奖励。")

static func _equipment_booked(s:Dictionary,f:Dictionary)->void:
	if f.get("vendor")!=EQUIPMENT.vendor or f.get("npc")!=EQUIPMENT.npc or f.get("def")!=EQUIPMENT.item: return
	var key:String=str(f.get("ticket",""))
	if key.is_empty() or key!=s.active or not s.rows.has(key): return
	var r:Dictionary=s.rows[key]
	if r.source!="equipment_calendar" or r.profile!=EQUIPMENT.id or r.state!="called": return
	var due:int=int(s.day)+int(EQUIPMENT.lead_days)
	if not _num(f.get("deposit"),EQUIPMENT.deposit,EQUIPMENT.deposit) or not _num(f.get("balance"),EQUIPMENT.balance,EQUIPMENT.balance) or not _num(f.get("arrive_day"),due,due): return
	if not _txt(f.get("id"),120) or str(f.id).is_empty(): return
	r.fact["order_id"]=f.id
	r.fact["pickup_due_day"]=due
	_resolve(s,r,"fulfilled","只核对已付的订金与交接日。货还没进店，不会生成生产收据或低水线回访。")

static func _landed_uid(v:Variant)->bool:
	return v is String and v.length()==8 and v.begins_with("i") and v.substr(1).is_valid_int() and v.substr(1).to_int()>0

static func _lowline_production(s:Dictionary,f:Dictionary)->void:
	# The host is authoritative: this event is emitted after actual collection from the
	# separator AND a completed job that spent capacity from a collected vendor cartridge.
	var policy:Dictionary=EQUIPMENT.callback.requires
	if f.get("vendor")!=policy.vendor or f.get("npc")!=EQUIPMENT.npc or f.get("def")!=policy.collected_def: return
	var uid:Variant=f.get("uid")
	var parent:Variant=f.get("source_uid",f.get("order_uid"))
	var order:Variant=f.get("order_id")
	var job:Variant=f.get("job")
	var provenance:Variant=f.get("provenance")
	if not _landed_uid(uid) or not _landed_uid(parent) or uid==parent: return
	if not _txt(order,120) or str(order).is_empty() or not _txt(job,48) or str(job).is_empty(): return
	if not _txt(provenance,128): return
	var parts:PackedStringArray=str(provenance).split("/",false)
	if parts.size()!=5 or parts[0]!="industry" or parts[1]!=policy.rig or not parts[2] in policy.recipes or parts[3]!=job or str(parts[4]).is_empty(): return
	if f.has("rig") and f.rig!=policy.rig: return
	if s.milestones.has("lowline_receipt_first"): return
	var exact:Dictionary={"anchor":uid,"def":policy.collected_def,"want":policy.collected_def,"day":s.day,"npc":"an_zi",
		"order_id":order,"source_uid":parent,"order_uid":parent,"job":job,"provenance":provenance}
	var next:=_add(s,EQUIPMENT.callback.profile,int(s.day)+int(EQUIPMENT.callback.read_day_offset),int(EQUIPMENT.callback.window_days),
		"lowline_production",370,"lowline-production:"+str(uid),exact)
	if not next.is_empty(): s.milestones["lowline_receipt_first"]=int(s.day)

static func _result(ok:bool,code:String,msg:String="",advance:bool=false,cost:int=0,reward:int=0)->Dictionary:
	return {"ok":ok,"code":code,"message":msg,"advance":advance,"cost":cost,"reward":reward}

static func respond(s:Dictionary,action:String,c:Dictionary)->Dictionary:
	if not _num(c.get("day",s.day),int(s.day),int(s.day)): return _result(false,"VISIT_DATE","已经换班，请看新的来客簿。")
	var id:String=str(c.get("id",c.get("ticket","")))
	var choice:String=str(c.get("choice",""))
	if action=="visit_contact": return _contact(s,id)
	if not s.rows.has(id): return _result(false,"VISIT_NO_TICKET","这张预约不在来客簿。")
	var r:Dictionary=s.rows[id]
	if action=="visit_rsvp":
		if r.source=="second_bottle_review":return _result(false,"SECOND_OPTIONAL","请在来客离柜后自愿开启核对。")
		if r.source=="second_bottle_transfer" and choice in ["hold","defer"]:
			var q:Dictionary=s.get("second_bottle",{})
			if q.get("phase")!="contact_ready" or not _second_owns(s,c):return _result(false,"SECOND_NO_BOTTLES","次班确认时，两张单对应的原瓶仍须在店；可以取消。")
		if r.source in OPTIONAL_SOURCES: return _result(false,"VISIT_OPTIONAL","额外商贩窗口只在读完当日来客后自愿开启，无需预约费。")
		if r.state=="called" or _terminal(r.state) or s.day>r.due: return _result(false,"VISIT_NOT_PLANNED","这张预约已不在可调整时段。")
		if choice=="hold" and r.state=="invited":
			r.state="ready"
			return _result(true,"VISIT_CONFIRMED","已安排到店。尚未发生付款。")
		if choice=="defer" and r.retries==0 and r.source not in ["civic","tutorial"] and s.day<=r.planned_day:
			r.retries=1
			r.planned_day+=1
			r.due+=1
			return _result(true,"VISIT_DEFERRED","来客同意延后一班。这张约只可改一次。")
		if choice=="cancel":
			_resolve(s,r,"declined","已提前取消，未把它记作见过。",false)
			return _result(true,"VISIT_CANCELLED","已取消预约，货款未变。")
		return _result(false,"VISIT_NO_CHANGE","这个预约不能再作这项修改。")
	if action!="visit_respond" or s.active!=id or r.state!="called":
		return _result(false,"VISIT_NOT_AT_COUNTER","这位来客此刻不在柜台。")
	var p:=_profile(r.profile)
	if choice=="hello":
		if r.seen_day!=0: return _result(false,"VISIT_ALREADY_SEEN","已经记录本次到场。")
		r.seen_day=s.day
		return _result(true,"VISIT_SEEN","已记录实际接待日，尚未成交。")
	if p.side!="service": return _result(false,"VISIT_TRADE_REQUIRED","请在交易窗确认这笔委托的商品。")
	if choice=="inspect" and p.service in ["appraise","identity","return","archive","warranty","witness","manifest","wholesale_receipt","lowline_water","second_bottle"]:
		if r.checked: return _result(false,"VISIT_ALREADY_CHECKED","该回执已经核对。")
		r.checked=true
		r.seen_day=s.day
		var checked_out:=_result(true,"VISIT_CHECKED",_hint(r))
		if p.service=="second_bottle":
			checked_out["second_bottle"]={"choice":"inspect","kind":"inspect","ticket":r.ticket,"review_ticket":r.ticket}
		return checked_out
	if choice=="decline":
		_resolve(s,r,"declined","此次会面未成交或授权。")
		return _result(true,"VISIT_DECLINED","已礼貌结束本次来访。",true)
	return _service(s,r,p,choice,c)

static func _contact(s:Dictionary,npc:String)->Dictionary:
	var profile:String=CONTACT.get(npc,"")
	if profile.is_empty() or s.day<3 or int(s.favor.get(npc,0))<2 or s.day-int(s.last_contact.get(npc,-100))<5:
		return _result(false,"CONTACT_NOT_READY","需要真正的履约或在场回执积累人脉。")
	var id:=_add(s,profile,s.day+1,2,"contact",290,"contact:%s:%d"%[npc,int(s.day)],{},true)
	if id.is_empty(): return _result(false,"VISIT_UNAVAILABLE","来客簿目前排不开这张邀请。")
	s.favor[npc]-=2
	s.last_contact[npc]=s.day
	return _result(true,"CONTACT_INVITED","已递邀请。请在来客簿确认时段。")

static func _hint(r:Dictionary)->String:
	var p:=_profile(r.profile)
	if p.service=="identity":
		return "值班印和今日班表对不上，需要转送复核。" if r.signal<32 else "值班印与今日班表同号。有权核对，不代表有权替你签货。"
	if p.service=="appraise":
		if r.signal<28: return "内缘有脱层，目录戳与材质组不吻合。估值偏低。"
		if r.signal<78: return "齿边有正常磨损；登记与出厂组一致。估值普通。"
		return "封边和登记无缺，存放记录完整。估值较高。"
	if p.service=="second_bottle":
		return "第一瓶匹配滤纹盒与真实工单；第二瓶是另一次实产。这里只核对凭据，不更改库存或合同。"
	if p.service=="lowline_water":
		return "已核对三处：器材领用编号、净化台的实际工单，以及你领到仓格里的这一瓶。不会把别的物品算进这张单。"
	if r.fact.has("anchor"):
		return "%s 的原回执已核对。你可以记录现况，不得把同号货款再结算一次。" % PRODUCTS.get(r.fact.def,r.fact.def)
	return "日期与柜台号相符；此记录不转移任何货权。"

static func _service(s:Dictionary,r:Dictionary,p:Dictionary,choice:String,c:Dictionary)->Dictionary:
	var wallet:int=int(c.get("wallet",0))
	if p.service not in ["mentor"] and not r.checked:
		return _result(false,"VISIT_NEEDS_CHECK","请先核对柜台展示的虚构文件或所托物，再选择。")
	var note:=""
	var code:="VISIT_FILED"
	var cost:=0
	var reward:=0
	var stock:Dictionary={}
	var exact:Array=[]
	match p.service:
		"mentor":
			if choice!="learn": return _result(false,"VISIT_UNKNOWN","没有这项指导。")
			note="导师把一条规则写在来客簿：只签已经成交的那一张。"
			s.milestones[p.id]=s.day
			_favor(s,p.npc,1)
		"identity":
			if not choice in ["verify","refer"]: return _result(false,"VISIT_UNKNOWN","这张班凭只有核准或转送复核。")
			var correct:bool=(choice=="verify")==bool(r.signal>=32)
			if correct:
				_favor(s,p.npc,1)
				_trust(s,p.npc,1)
				note="柜台见证与登记一致。下一班可能来核对你所记录的日期。"
				_add(s,"seal_circle",s.day+2,2,"followup",370,"identity:"+r.ticket,{"origin_ticket":r.ticket})
			else:
				_trust(s,p.npc,-1)
				note="口头说法与台账不符；没有货被没收，改由录事核实。"
				_add(s,"seal_circle",s.day+3,1,"followup",285,"identity:"+r.ticket,{"origin_ticket":r.ticket})
		"appraise":
			if not choice in ["low","fair","high"]: return _result(false,"VISIT_UNKNOWN","请报低、普通、较高之一。")
			var target:String="low" if r.signal<28 else ("fair" if r.signal<78 else "high")
			if choice==target:
				reward=9
				_favor(s,p.npc,1)
				note="来客核准你的判断并付 9 点服务费，带着自有货离开。"
			else:
				_trust(s,p.npc,-1)
				note="判断偏离可见凭据。这件货仍由顾客保管，没有服务收入。"
		"return":
			if not choice in ["record","voucher","replace"]: return _result(false,"VISIT_UNKNOWN","请记录、补偿或提交实物替换。")
			var npc:String=str(r.fact.get("return_npc",p.npc))
			if choice=="voucher":
				cost=clampi(int(r.fact.get("paid",0))/8,1,8)
				if wallet<cost: return _result(false,"VISIT_NO_FUNDS","余额不足，未扣款；可只记录。")
				_trust(s,npc,1)
				note="小额售后补偿已记录，原物的归属没有变动。"
			elif choice=="replace":
				var target:String=str(c.get("uid",""))
				var product:String=str(r.fact.get("def",""))
				for obj in c.get("items",[]):
					if obj.get("uid","")==target and obj.get("def","")==product and obj.get("scanned",false) and not obj.get("fake",true) and target!=r.fact.get("anchor",""):
						exact=[target]
						stock={product:-1}
						break
				if exact.is_empty(): return _result(false,"VISIT_NO_REPLACEMENT","须从店内选择另一件同款已验真商品。原交易物不能再入账。")
				_trust(s,npc,2)
				_favor(s,npc,1)
				note="已提交一件实际在库的替换品，不退钱、不再生成原物。"
			else:
				note="已记录顾客反馈，没有货款、货权或虚假到场的变化。"
		"archive":
			if choice not in ["appoint","file"]: return _result(false,"VISIT_UNKNOWN","请选择预约复听或只核对原回执。")
			_favor(s,p.npc,1)
			if choice=="appoint":
				_add(s,"deck_public",s.day+2,2,"followup",320,"archive-post:"+r.ticket,r.fact,true)
				note="预约已登记。播报员到店前仍须确认时段，不公开私人声音。"
			else: note="仅核对实物和两张回执，没有预约播报或二次付款。"
		"warranty":
			if choice not in ["certify","file"]: return _result(false,"VISIT_UNKNOWN","请选择确认质保回执或只归档。")
			if choice=="certify":
				_favor(s,p.npc,2)
				_add(s,"warehouse_second",s.day+2,2,"followup",305,"repair-post:"+r.ticket,r.fact,true)
				note="联社认可原单；仓内采购员可另来，需另备一件已查验的好货。"
			else:
				note="返修记录留档。没有承诺再供货，也不会撤销前单。"
		"witness":
			if choice not in ["register","file"]: return _result(false,"VISIT_UNKNOWN","请选择核对实际到场时间或只归档。")
			if choice=="register":
				_favor(s,p.npc,1)
				s.milestones[p.id]=int(s.day)
				note="刚才的到场日期已写入公告；旧预约日仍保留在原记录上。"
			else: note="只保留签收，不向公开公告写入任何其他东西。"
		"second_bottle":
			var q:Dictionary=s.get("second_bottle",{})
			if q.get("phase")!="review" or r.ticket!=q.review_ticket or r.seen_day!=s.day:return _result(false,"SECOND_VISIT","需要当班实际见到安梓。")
			if choice not in ["keep","forward","archive"]:return _result(false,"SECOND_UNKNOWN","请选择仅报第一瓶、两瓶留店，或仅归档。")
			if choice!="archive" and not _second_owns(s,c):return _result(false,"SECOND_NO_BOTTLES","两张单对应的原瓶必须仍在店。仅存生产记录不需在库。")
			match choice:
				"forward":
					if _other_water_invite(s,q.a_uid,"lowline_transfer"):
						return _result(false,"SECOND_ALREADY_INVITED","第一瓶已有一张有效的签收邀约；可以留店或仅归档，不能再约同一件。")
					var later:=_second_row(s,q,true,int(r.seen_day)+2,true)
					if later.is_empty():return _result(false,"SECOND_QUEUE","目前没有独立签收窗；未排约、未扣款。")
					q.buyer_ticket=later
					q.phase="contact_wait"
					note="只允向邱麻递第一瓶的编号。次日可确认签收约；今天没有发货或付款。"
				"keep":
					q.phase="keep_wait"
					note="两瓶现仍在店；不告知任何买家。明日可在自己的工位或已有合同里另作安排。"
				"archive":
					q.phase="archive"
					note="只保存发生过的生产记录，不主张仍持有原件，也不预约或扣款。"
			q.choice_day=s.day
			_resolve(s,r,"fulfilled",note)
			var result:=_result(true,"SECOND_CHOICE",note,true)
			var invite:Dictionary=s.rows.get(q.buyer_ticket,{})
			result["second_bottle"]={"choice":choice,"kind":choice,"ticket":r.ticket,"review_ticket":r.ticket,
				"a_uid":q.a_uid,"b_uid":q.b_uid,"buyer_ticket":q.buyer_ticket,"transfer_ticket":q.buyer_ticket,
				"transfer_due":int(invite.get("planned_day",0))}
			return result
		"lowline_water":
			if choice not in ["forward","retain"]: return _result(false,"VISIT_UNKNOWN","请选择安排真货签收或仅保存生产记录。")
			if not r.fact.has("anchor") or not r.fact.has("source_uid") or not r.fact.has("order_id") or not r.fact.has("job"):
				return _result(false,"VISIT_NO_TICKET","缺少已领净水的完整凭据。")
			if choice=="forward":
				if _other_water_invite(s,str(r.fact.anchor),"second_bottle_transfer"):
					return _result(false,"SECOND_ALREADY_INVITED","这瓶已有一张有效的签收邀约，不能再预约同一件。可以仅存旧工单。")
				var held:=false
				for selected in c.get("items",[]):
					if selected is Dictionary and selected.get("uid","")==r.fact.anchor and selected.get("def","")==r.fact.def:
						held=true
						break
				if not held: return _result(false,"VISIT_MISSING_UNIT","这瓶原水不在仓里。不能用同类的另一瓶代替。")
				var record:Dictionary=r.fact.duplicate(true)
				record["require_anchor"]=true
				record["force_proof"]=true
				var date:int=int(s.day)+int(EQUIPMENT.callback.second_day_offset)
				var arranged:=_add(s,EQUIPMENT.callback.buyer,date,1,"lowline_transfer",344,"lowline-buyer:"+r.fact.anchor,record,true)
				if arranged.is_empty(): return _result(false,"VISIT_NO_COUNTER","目前不能再排窗口；未扣款，原水仍在本店。")
				note="已留夜灶签收请帖，尚未成交。确认日期并检验这件原货后，它才可能换成钱。"
			else: note="仅保留这批水的生产记录，不预约签收。没有移动物品、扣款或改动供水。"
		"wholesale_receipt":
			if choice not in ["forward","file"]: return _result(false,"VISIT_UNKNOWN","只可约一位独立采购者或把真实收据存档。")
			if not r.fact.has("anchor") or not r.fact.has("receipt_id"):
				return _result(false,"VISIT_NO_TICKET","没有匹配的成交回执。")
			if choice=="forward":
				var in_custody:=false
				for row in c.get("items",[]):
					if row is Dictionary and row.get("uid","")==r.fact.anchor and row.get("def","")==r.fact.def:
						in_custody=true
						break
				if not in_custody: return _result(false,"VISIT_MISSING_UNIT","原货不在本店。可以私下归档，不能把同款当作这件。")
				var next:Dictionary=r.fact.duplicate(true)
				next["require_anchor"]=true
				next["force_proof"]=true
				var buyer:String=str(WHOLESALE.callback.followup_buyers.get(r.fact.def,""))
				var bumped:=_add(s,buyer,int(s.day)+2,1,"wholesale_resale",355,"wholesale-resale:"+r.fact.receipt_id,next,true)
				if bumped.is_empty(): return _result(false,"VISIT_NO_COUNTER","目前排不开采购窗口。没有扣钱，原货仍归你。")
				note="写了一张新的采购请帖。先确认约期；查验过此次原货后，另一位买家才会独立付款。"
			else: note="只核对已付清的批发单。没有扣钱，没有派单，也没有发新货。"
		"manifest":
			if choice!="register": return _result(false,"VISIT_UNKNOWN","只可登记一次符合许可的班次。")
			if not bool(s.meta.permits.get("manifest",false)): return _result(false,"VISIT_PERMIT_REQUIRED","当前跨区货单不可用。")
			var fact_:Dictionary=r.fact.duplicate(true)
			var target:String="trusted_ferry"
			if r.source=="route":
				target="receipt_keeper"
				fact_["require_anchor"]=true
				fact_["want"]=str(r.fact.get("def","dock_pass"))
			_add(s,target,s.day+2,1,"licensed",370,"manifest-post:"+r.ticket,fact_,true,"manifest")
			_favor(s,p.npc,2)
			note="跨区采购预约已开放。按新的时段接待，不复制现有订单。"
		
		_:
			return _result(false,"VISIT_UNKNOWN_SERVICE","此服务尚未开放。")
	_resolve(s,r,"fulfilled",note)
	var result:=_result(true,code,note,true,cost,reward)
	if not stock.is_empty():
		result.stock=stock
		result.consumed_uids=exact
	return result

static func _button(verb:String,id:String,choice:String,label:String)->Dictionary:
	return {"action":verb,"label":label,"args":{"id":id,"choice":choice}}

static func view(s:Dictionary)->Dictionary:
	if s.is_empty(): return {}
	var lines:Array=["来客簿 · 第 %d 天 · 专属窗口使用 %d / %d" % [int(s.day),int(s.calls),PRIORITY_WINDOW]]
	var rows:Array=[]
	var buttons:Array=[]
	var at:Array=[]
	var pending:Array=[]
	var ids:Array=s.rows.values()
	ids.sort_custom(_cmp)
	for r in ids:
		if _terminal(r.state): continue
		if r.source=="second_bottle_transfer" and s.get("second_bottle",{}).get("phase")=="contact_wait":continue
		var p:=_profile(r.profile)
		var v:=_masked(r)
		v["state"]=r.state
		v["seen_day"]=r.seen_day
		rows.append(v)
		var state_ln:String={"invited":"未确认","ready":"待接待","called":"正在柜台"}.get(r.state,"")
		lines.append("%s · %s · %s · 第 %d–%d 天 · %s" % [v.name,v.tier_label,v.source_label,r.planned_day,r.due,state_ln])
		if str(r.state)=="invited" and (r.source!="second_bottle_transfer" or s.get("second_bottle",{}).get("phase")=="contact_ready"):
			pending.append(_button("visit_rsvp",r.ticket,"hold","确认到店 · "+v.name))
		if r.state in ["invited","ready"] and r.source not in ["civic","tutorial"]+OPTIONAL_SOURCES+SECOND_SOURCES and r.planned_day>=s.day:
			if r.retries==0: pending.append(_button("visit_rsvp",r.ticket,"defer","顺延一班 · "+v.name))
			pending.append(_button("visit_rsvp",r.ticket,"cancel","取消约见 · "+v.name))
		if r.state=="called":
			at=_service_buttons(r,p)
			if not at.is_empty():
				lines.append(v.line_zh)
				if r.checked: lines.append(_hint(r))
	var summary:String="%d 个待接待或待确认的专属预约" % rows.size()
	if int(s.meta.get("wholesale_day",0))==s.day and int(s.meta.get("wholesale_entered_day",0))!=s.day:
		lines.append("计白今天有自愿的调拨窗口；当班常规来客结束后才可开启。")
	if int(s.meta.get("equipment_day",0))==s.day and int(s.meta.get("equipment_entered_day",0))!=s.day:
		lines.append("宋策今天有一格器材交接位；当班其他来客结束后才可进去。")
	if staple_ready(s):
		lines.append("贺栓今天可以登记常供台；其他来客离柜后再选择是否登记。")
	var second:=second_bottle_view(s)
	if not second.is_empty():
		if second.phase=="contact_ready":
			lines.append("第二瓶记录 · 私人签收邀约仅指第一瓶，尚未成交。")
			var qr:Dictionary=s.rows.get(second.buyer_ticket,{})
			if not qr.is_empty() and int(qr.retries)==0 and int(qr.planned_day)>=int(s.day):
				pending.append(_button("visit_rsvp",second.buyer_ticket,"defer","签收顺延一班 · 邱麻"))
			pending.append(_button("visit_rsvp",second.buyer_ticket,"cancel","撤回第一瓶的邀约"))
		elif second.phase=="keep_ready":lines.append("第二瓶记录 · 没有通知买家。可按当日条件查看已有合同或使用本店工位。")
	buttons.append_array(at)
	buttons.append_array(pending)
	for npc in CONTACT:
		var trust:int=s.trust.get(npc,0)
		var favor:int=s.favor.get(npc,0)
		if trust!=0 or favor>0: lines.append("%s · 信任 %+d · 恩惠 %d" % [_pname(npc),trust,favor])
		if s.day>=3 and favor>=2 and s.day-int(s.last_contact.get(npc,-100))>=5:
			buttons.append(_button("visit_contact",npc,"","请一位相识的来客 · "+_pname(npc)))
	if not s.history.is_empty():
		lines.append("最近已经办结或错过的会面：")
		for i in range(maxi(0,s.history.size()-5),s.history.size()):
			var h:Dictionary=s.history[i]
			lines.append("第 %d 天 · %s：%s" % [h.day,h.name,h.text])
	return {"day":s.day,"summary":summary,"lines":lines,"rows":rows,"buttons":buttons,"active":current(s),"active_buttons":at,
		"events":s.history.slice(maxi(0,s.history.size()-5)).duplicate(true),"second_bottle":second}

static func _service_buttons(r:Dictionary,p:Dictionary)->Array:
	var out:Array=[]
	if p.side!="service" or p.service in ["equipment","staple"]: return out
	var choices:= {}
	if r.checked or p.service=="mentor":
		match p.service:
			"mentor": choices={"learn":"听取本班的柜台提醒"}
			"identity": choices={"verify":"登记这张值班凭证","refer":"转送登记处复核"}
			"appraise": choices={"low":"报估值：低","fair":"报估值：普通","high":"报估值：较高"}
			"return": choices={"record":"记录售后异议","voucher":"发放一次小额补偿","replace":"以当前选中的已验实物替换"}
			"archive": choices={"appoint":"预约公共听音时段","file":"只核对回执"}
			"warranty": choices={"certify":"确认质保，请仓里来","file":"只留原单，不另约"}
			"witness": choices={"register":"登记实际接待日","file":"只给来信盖签收章"}
			"manifest": choices={"register":"登记一个跨区班次"}
			"wholesale_receipt": choices={"forward":WHOLESALE.callback.choices[0].label.zh,"file":WHOLESALE.callback.choices[1].label.zh}
			"second_bottle": choices={"forward":"仅向邱麻报第一瓶","keep":"两瓶留店，不报给任何人","archive":"只存已发生的记录"}
			"lowline_water": choices={"forward":EQUIPMENT.callback.choices[0].text.zh,"retain":EQUIPMENT.callback.choices[1].text.zh}
	else: choices={"inspect":"核对这次来访的凭证"}
	choices["decline"]="礼貌结束本次来访"
	for choice in choices: out.append(_button("visit_respond",r.ticket,choice,choices[choice]))
	return out
