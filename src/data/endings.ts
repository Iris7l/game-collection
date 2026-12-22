import type { EndingDefinition, EndingId } from '../types';

export const ENDINGS: Record<EndingId, EndingDefinition> = {
  E01_STARVED_ADRIFT: {
    id: 'E01_STARVED_ADRIFT',
    code: 'E-01',
    title: '枯骨漂舟',
    subtitle: 'STARVED & PARCHED AT SEA',
    tier: 'bad',
    visual: 'skeleton',
    epilogue:
      '最后一个空罐头滚落舱底，干裂的嘴唇再也发不出声音。一个月后，一艘过路货轮在浓雾边缘捞起空荡荡的木质救生艇——船体尚且完好，唯有船头端坐着一具紧紧攥着空水瓶的枯骨。',
    hint: '饥饿或严重脱水耗尽生命时触发。'
  },
  E02_BLACK_SEA_CORPSE: {
    id: 'E02_BLACK_SEA_CORPSE',
    code: 'E-02',
    title: '黑海之骸',
    subtitle: 'CLAIMED BY THE BLACK TIDE',
    tier: 'bad',
    visual: 'kraken',
    epilogue:
      '伤痕累累的木质救生艇最终没能撑过盲海的狂浪与暗影。浪头合拢后，海面恢复得宛如一块漆黑的玻璃，只剩几块漂浮的碎木与油布，等待下一艘误入雾区的船。',
    hint: '船体解体、深海感染剧痛不治或死于怪物/劫匪袭击时触发。'
  },
  E03_WHITE_NOISE_MADNESS: {
    id: 'E03_WHITE_NOISE_MADNESS',
    code: 'E-03',
    title: '白噪癫狂',
    subtitle: 'LOST IN STATIC',
    tier: 'bad',
    visual: 'smiling_moon',
    epilogue:
      '三周后，一艘过路邮轮在盲海边缘发现了完好无损的救生艇。甲板上干粮尚有结余，短波电台却循环播放着一串歇斯底里的笑声。木板内壁布满指甲抓痕，写着同一句话：“月亮在看我们。”',
    hint: '主角理智归零陷入彻底癫狂崩溃时触发。'
  },
  E04_MUTINY_EXILE: {
    id: 'E04_MUTINY_EXILE',
    code: 'E-04',
    title: '放逐船长',
    subtitle: 'ADRIFT WITHOUT A COMPASS',
    tier: 'bad',
    visual: 'fog_figure',
    epilogue:
      '黎明前的寒雾中，你被粗糙的绳索绑上了没有桨的破木筏。曾经同生共死的同伴站在船舷后冷冷注视着你被暗流拖远——在恐惧与猜忌的催化下，对方认定你才是那头伪装成船长的怪物。',
    hint: '同伴信任跌入谷底且猜忌失控（第 10 天后）引发兵变并未能镇压时触发。'
  },
  E05_SILENT_COAST_GUARD: {
    id: 'E05_SILENT_COAST_GUARD',
    code: 'E-05',
    title: '静默的海岸警卫队',
    subtitle: 'RESCUED INTO SILENCE',
    tier: 'good',
    visual: 'coast_guard',
    epilogue:
      '炽热的红色信号弹撕开漆黑天幕。十分钟后，海岸警卫队巡逻艇的强光探照灯将你们笼罩。你活着回到了陆地，可一周后的海事通报只轻描淡写地写着“恶劣天气致船只搁浅”。半夜醒来时，你的耳边依然回荡着每秒一次的水下心跳。',
    hint: '常规生还：累积求救信号 ≥ 90，坚持存活至第 24 天后回应海岸警卫队巡逻艇。'
  },
  E06_COMPANY_RECOVERY: {
    id: 'E06_COMPANY_RECOVERY',
    code: 'E-06',
    title: '公司回收协议',
    subtitle: 'CONTRACT UNFULFILLED',
    tier: 'dark',
    visual: 'company_ship',
    epilogue:
      '印着 HSM 徽章的黑色回收船准时破雾而来。武装人员礼貌地接过加密黑匣子，随后冰冷的舱门在你们身后反锁。“感谢您保全了公司资产，大副。”广播里传来毫无温度的男声，“您的新一轮盲海航期将于明晨六点开始。”',
    hint: '黑暗结局：持有【加密黑匣子】，存活至第 18 天后向 HSM 黑色回收船交出黑匣子登船。'
  },
  E07_BREAK_THE_FOG: {
    id: 'E07_BREAK_THE_FOG',
    code: 'E-07',
    title: '冲破盲雾',
    subtitle: 'BY YOUR OWN COMPASS',
    tier: 'good',
    visual: 'lighthouse',
    epilogue:
      '改装后的应急推进马达发出震耳咆哮，木质救生艇沿着《暗流海图》标注的窄道硬生生撕开浓雾！身后深海巨影的触须擦着船尾滑落，前方地平线上，真实而温暖的海岸灯塔正缓缓旋转。你们没有等待施舍——你们自己杀出了盲海。',
    hint: '自力突围：持有【暗流海图】并将应急马达改装至 100%，存活至第 26 天后全速冲向灯塔。'
  },
  E08_GHOST_SHIP_SHIFT: {
    id: 'E08_GHOST_SHIP_SHIFT',
    code: 'E-08',
    title: '幽灵船的下一班',
    subtitle: 'BOARDED THE 1991 SHIFT',
    tier: 'dark',
    visual: 'ghost_ship',
    epilogue:
      '你满怀希望地朝那艘静默滑行的老式货船挥动光源，踏上冰冷湿滑的舷梯。直到甲板铁门合上，你才看清船舷锈迹斑驳的名字——“长夜号 · 1991”。围拢过来的十余名水手摘下帽檐，每一张脸都与失踪前船长达米安如出一辙。',
    hint: '黑暗陷阱：第 16 天后且深海凝视较高时，误对无灯号幽灵船挥灯登船触发。'
  },
  E09_ABYSSAL_HYMN: {
    id: 'E09_ABYSSAL_HYMN',
    code: 'E-09',
    title: '归渊颂歌',
    subtitle: 'ONE WITH THE BLACK TIDE',
    tier: 'dark',
    visual: 'blood_moon',
    epilogue:
      '血红满月垂落海面，海浪瞬间静止如黑曜石之镜。耳鸣化作庄严低沉的远古合唱，饥饿、寒冷与猜忌全部消散。你解下救生衣，迈入漆黑温柔的潮水——从此盲海又多了一座永不熄灭的血色浮标。',
    hint: '黑暗结局：第 20 天后且深海凝视 ≥ 85 时顺从血月深海呼唤触发。'
  },
  E10_DAWN_BREAKER: {
    id: 'E10_DAWN_BREAKER',
    code: 'E-10',
    title: '断契黎明',
    subtitle: 'TRUE ENDING · CONTRACT SEVERED',
    tier: 'true',
    visual: 'the_one',
    epilogue:
      '在黑潮中苦撑整整三十个日夜后，深渊巨瞳终于破浪升海。你将青铜声呐核心接入短波电台，输入前船长残页拼出的反相频率全功率发射！刺目的青白电弧劈开盲海百年不散的浓雾，海底契约信标在剧烈共鸣中轰然崩碎。黎明照亮真实的大西洋，你终于彻底终结了 HSM 公司的深海血债。',
    hint: '真结局：苦撑至第 30 天后，集齐【加密黑匣子 + 青铜声呐核 + 至少2份达米安残页】并持有完好电台，直面深渊核心发动反相广播！'
  },
  E11_FEATHER_ASCENSION: {
    id: 'E11_FEATHER_ASCENSION',
    code: 'E-11',
    title: '羽化群鸥',
    subtitle: 'BORNE BY BLACK-EYED WINGS',
    tier: 'secret',
    visual: 'fog_figure',
    epilogue:
      '数百只纯黑眼眸的海鸥遮蔽了灰白苍穹。它们没有啄食你的血肉，而是用坚韧的喙齐齐叼住缆绳与你的大衣领口，扇动巨浪般的羽翼将整艘救生艇托举进云层之上的白色悬崖岛。海面再无你们的踪迹——只有过路船偶尔听见高空传来人类的笑声与鸥鸣。',
    hint: '隐藏结局：善待并喂养黑眼海鸥，让船舷聚集满 3 只黑眼海鸥后，在第 18 天后触发“百鸥遮天”并选择顺从。'
  },
  E12_MERCHANT_STOWAWAY: {
    id: 'E12_MERCHANT_STOWAWAY',
    code: 'E-12',
    title: '鱼舱偷渡客',
    subtitle: 'SMUGGLED OUT OF THE FOG',
    tier: 'good',
    visual: 'rescue_ship',
    epilogue:
      '那艘循着你的漂流瓶摸黑赶来的老式拖网渔船悄然熄灯靠帮。船老大收下信物，把你们藏进腥冷的冰鱼底舱，硬生生绕过了 HSM 公司的封锁舰队。三天后，你在陌生的清晨渔港重见阳光——没有英雄勋章，但你们真正摆脱了公司的监视。',
    hint: '漂流瓶支线：投出至少 2 封漂流瓶并与夜航渔船建立联系，存活至第 22 天后藏入鱼舱逃离盲海。'
  },
  E13_LINLAN_WHISTLEBLOWER: {
    id: 'E13_LINLAN_WHISTLEBLOWER',
    code: 'E-13',
    title: '白衣吹哨人',
    subtitle: 'LIN LAN · EXPOSED TO THE WORLD',
    tier: 'good',
    visual: 'coast_guard',
    epilogue:
      '林岚攥紧那支同批号神经血清与沉钟号黑匣子，在公海记者调查船的聚光灯下按下了录音播放键。半个月后，HSM 航运集团深海违禁试验丑闻震动全球——虽然姐姐的名字永远留在了失踪名单上，但林岚看着码头晨雾轻声说：“至少不会再有下一艘沉钟号了。”',
    hint: '林岚专属：完成林岚全部 3 阶段个人剧情，保持高信任并持有【黑匣子】，存活至第 24 天后截停公海调查船公开真相。'
  },
  E14_GREG_IRON_VOYAGE: {
    id: 'E14_GREG_IRON_VOYAGE',
    code: 'E-14',
    title: '铁骨冲浪手',
    subtitle: 'OLD GREG · RAMMING THE WALL',
    tier: 'good',
    visual: 'lighthouse',
    epilogue:
      '“去他妈的求救信号！”老格雷格把长夜号拆来的旧钢板焊死在船头，一脚踹满改装柴油机油门！破木艇在黑涛里咆哮着撞碎最后一排冰冷暗礁，顶着漫天水花硬生生冲进真实的湛蓝洋流。老水手叼着淋湿的烟卷哈哈大笑：“三十年的老债，今天连本带利撞烂了！”',
    hint: '老格雷格专属：完成老格雷格 3 阶段个人剧情，高信任且马达进度 ≥ 70%，存活至第 24 天后硬撞雾墙突围。'
  },
  E15_ISAAC_NEW_KEEPER: {
    id: 'E15_ISAAC_NEW_KEEPER',
    code: 'E-15',
    title: '盲海守钟人',
    subtitle: 'ISAAC · THE THIRTEENTH TOLL',
    tier: 'secret',
    visual: 'the_one',
    epilogue:
      '艾萨克展开湿透的古老海图，将青铜声呐核按进雾墙裂缝。第十三声钟鸣荡平万里黑潮——不是献祭，而是封印。你们没有回到喧嚣的陆地，救生艇在寂静的灯塔礁边停泊下来；从此以后，凡误入盲海的迷航船只，都会在危急关头听见两声温柔引路的铜钟回响。',
    hint: '艾萨克专属：完成艾萨克 3 阶段个人剧情，高信任并持有【青铜声呐核】，存活至第 24 天后共同敲响封海钟。'
  },
  E16_CARNIVAL_OF_HUNGER: {
    id: 'E16_CARNIVAL_OF_HUNGER',
    code: 'E-16',
    title: '血宴独行者',
    subtitle: 'SURVIVED AT ANY COST',
    tier: 'dark',
    visual: 'shadow_crew',
    epilogue:
      '搜救艇把独自蜷缩在血渍甲板上的你拉出浓雾。医生惊叹你熬过了二十余天的绝境饥荒，只可惜记录簿上同伴那一栏写着“失足落海”。回到陆地后的每个深夜，你都咽不下任何热汤与面包——只要闭上眼，总听见船头空位传来湿冷的咀嚼声。',
    hint: '黑暗结局：犯下食人禁忌后孤身苦撑至第 22 天后迎来过路搜救艇时触发。'
  },
  E17_NIGHT_TRADER_APPRENTICE: {
    id: 'E17_NIGHT_TRADER_APPRENTICE',
    code: 'E-17',
    title: '提灯摆渡人',
    subtitle: 'LANTERN OF THE BLACK TIDE',
    tier: 'secret',
    visual: 'night_trader',
    epilogue:
      '第三次禁忌交易落下帷幕，披着湿黑雨衣的提灯人没有划走，而是默默递给你第二盏幽绿油灯。你接过木桨，饥渴、严寒与恐惧刹那远去。此后每一个浓雾深夜，若有人在盲海绝望漂流，漆黑浪尖便会缓缓亮起一盏安静晃动的绿灯。',
    hint: '隐藏结局：与提灯渡鸦舟、苍白巨手或老潜艇累计完成 3 次以上交易，存活至第 20 天后接下提灯人的绿灯。'
  },
  E18_DEBT_COLLECTED: {
    id: 'E18_DEBT_COLLECTED',
    code: 'E-18',
    title: '债期已至',
    subtitle: 'DEBT OVERDUE · CLAIMED BELOW',
    tier: 'bad',
    visual: 'kraken',
    epilogue:
      '你在盲海逗留得太久了。十二条比船身还粗的墨黑触须悄无声息扣住船舷，没有咆哮，没有挣扎——像收账员合上一本泛潮的旧账簿般，整艘木船被垂直拖入无光海沟。水面上只浮起一只停摆的铜怀表，指针死死卡在六十秒。',
    hint: '直面深海巨鱿索债却缺乏防具，或在后期（第 34 天后）滞留过久遭深渊收账吞噬时触发。'
  }
};

export const ALL_ENDING_IDS: EndingId[] = [
  'E01_STARVED_ADRIFT',
  'E02_BLACK_SEA_CORPSE',
  'E03_WHITE_NOISE_MADNESS',
  'E04_MUTINY_EXILE',
  'E05_SILENT_COAST_GUARD',
  'E06_COMPANY_RECOVERY',
  'E07_BREAK_THE_FOG',
  'E08_GHOST_SHIP_SHIFT',
  'E09_ABYSSAL_HYMN',
  'E10_DAWN_BREAKER',
  'E11_FEATHER_ASCENSION',
  'E12_MERCHANT_STOWAWAY',
  'E13_LINLAN_WHISTLEBLOWER',
  'E14_GREG_IRON_VOYAGE',
  'E15_ISAAC_NEW_KEEPER',
  'E16_CARNIVAL_OF_HUNGER',
  'E17_NIGHT_TRADER_APPRENTICE',
  'E18_DEBT_COLLECTED'
];
